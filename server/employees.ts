import ExcelJS from 'exceljs';
import {inflateRawSync} from 'node:zlib';
import {ApiError,TENANT_ID,type Role} from './config.js';
import type {Identity} from './auth.js';
import {MAX_WORKBOOK_BYTES} from './sharepoint.js';

type Row=Record<string,ExcelJS.CellValue>;
type Employee={id:string;code:string;oid:string;name:string;status:string;portal:string;expectedRole:string};
export type Profile={accountKind?:'Employee'|'HROfficer'|'AdminCEOTest';employeeId:string;employeeCode:string;displayName:string;department:string;grade:string;status:'Active';effectiveRoles:Role[];roleSource:'Entra'|'ActiveEmployee'|'Application';approver:{employeeCode:string;displayName:string}|null;approvalSetup:'CEO_SELF'|'CONFIGURED'|'NEEDS_CONFIGURATION'|'NOT_APPLICABLE';asOf:string};
const bad=()=>new ApiError(503,'employee_data_invalid');

// Reject oversized/ZIP64/encrypted archives and inflated-size bombs before the
// XLSX library allocates data. No files are extracted to disk.
export function checkArchive(bytes:Buffer):void {
  if(bytes.length<22||bytes.length>MAX_WORKBOOK_BYTES)throw bad();
  let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){if(bytes.readUInt32LE(i)===0x06054b50&&i+22+bytes.readUInt16LE(i+20)===bytes.length){end=i;break;}}
  if(end<0||bytes.readUInt16LE(end+4)!==0||bytes.readUInt16LE(end+6)!==0)throw bad();
  const count=bytes.readUInt16LE(end+10),offset=bytes.readUInt32LE(end+16),size=bytes.readUInt32LE(end+12);
  if(!count||count>1500||bytes.readUInt16LE(end+8)!==count||offset+size!==end)throw bad();
  let at=offset,total=0;const names=new Set<string>();
  for(let i=0;i<count;i++){
    if(at+46>end||bytes.readUInt32LE(at)!==0x02014b50)throw bad();
    const flags=bytes.readUInt16LE(at+8),method=bytes.readUInt16LE(at+10),compressed=bytes.readUInt32LE(at+20),expanded=bytes.readUInt32LE(at+24),nameSize=bytes.readUInt16LE(at+28),extra=bytes.readUInt16LE(at+30),comment=bytes.readUInt16LE(at+32),local=bytes.readUInt32LE(at+42);
    if((flags&1)||compressed===0xffffffff||expanded>12*1024*1024||expanded>Math.max(1024*1024,compressed*300)||at+46+nameSize+extra+comment>end)throw bad();
    const name=bytes.subarray(at+46,at+46+nameSize).toString('utf8');
    if(names.has(name)||name.startsWith('/')||name.includes('\\')||name.split('/').includes('..'))throw bad();names.add(name);
    total+=expanded;if(total>32*1024*1024)throw bad();
    if(local+30>offset||bytes.readUInt32LE(local)!==0x04034b50||bytes.readUInt16LE(local+8)!==method||(bytes.readUInt16LE(local+6)&1)||bytes.readUInt16LE(local+26)!==nameSize)throw bad();
    const start=local+30+nameSize+bytes.readUInt16LE(local+28);
    if(start+compressed>offset||!bytes.subarray(local+30,local+30+nameSize).equals(bytes.subarray(at+46,at+46+nameSize))||![0,8].includes(method))throw bad();
    let plain:Buffer;
    try {const data=bytes.subarray(start,start+compressed);plain=method===8?inflateRawSync(data,{maxOutputLength:Math.max(1,expanded)}):data;}
    catch{throw bad();}
    if(plain.length!==expanded)throw bad();
    if(name.endsWith('.xml')&&/<!DOCTYPE|<!ENTITY/i.test(plain.toString('utf8')))throw bad();
    at+=46+nameSize+extra+comment;
  }
  if(at!==end||!names.has('xl/workbook.xml'))throw bad();
}
export function text(value:ExcelJS.CellValue,optional=false):string {
  if(value===null||value===undefined||value===''){if(optional)return '';throw bad();}
  // Formula results and hyperlinks do not define identity/authorization fields.
  if(typeof value!=='string'&&typeof value!=='number')throw bad();
  const result=String(value).trim();if((!optional&&!result)||result.length>200)throw bad();return result;
}
export function date(value:ExcelJS.CellValue,date1904:boolean,optional=false):string {
  if((value===null||value===undefined||value==='')&&optional)return '';
  let out:string;
  if(value instanceof Date)out=value.toISOString().slice(0,10);
  else if(typeof value==='number'&&Number.isFinite(value))out=new Date((value-(date1904?24107:25569))*86400000).toISOString().slice(0,10);
  else out=text(value);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(out)||!Number.isFinite(Date.parse(out))||new Date(out).toISOString().slice(0,10)!==out)throw bad();return out;
}
export function rows(book:ExcelJS.Workbook,name:string,fields:string[]):Row[] {
  const sheet=book.getWorksheet(name);if(!sheet||sheet.rowCount>20000||sheet.columnCount>100)throw bad();
  const columns=new Map<string,number>();
  sheet.getRow(1).eachCell((cell,col)=>{const key=text(cell.value);if(columns.has(key))throw bad();columns.set(key,col);});
  if(fields.some(key=>!columns.has(key)))throw bad();
  const output:Row[]=[];
  for(let i=2;i<=sheet.rowCount;i++){
    const row=sheet.getRow(i);let populated=false;row.eachCell(cell=>{if(cell.value!==null&&cell.value!=='')populated=true;});if(!populated)continue;
    output.push(Object.fromEntries(fields.map(key=>[key,row.getCell(columns.get(key)!).value])));
  }
  return output;
}
export function optionalRows(book:ExcelJS.Workbook,name:string,required:string[],optional:string[]):Row[]{
  const sheet=book.getWorksheet(name);if(!sheet)throw bad();const present=new Set<string>();
  sheet.getRow(1).eachCell(c=>present.add(text(c.value)));
  return rows(book,name,[...required,...optional.filter(k=>present.has(k))]);
}
export function employmentDates(book:ExcelJS.Workbook,id:string){
  const infos=optionalRows(book,'EmployeePrivate',['EmployeeId','StartDate'],['StartDateStatus']).filter(r=>text(r.EmployeeId)===id);
  if(infos.length>1)throw bad();const info=infos[0],status=text(info?.StartDateStatus,true);
  if(status&&!['Known','Unknown'].includes(status))throw bad();
  const actual=info?.StartDate?date(info.StartDate,Boolean(book.properties.date1904)):'';
  if(status==='Unknown'&&actual||status==='Known'&&!actual)throw bad();
  const coverage=rows(book,'EmploymentHistory',['EmployeeId','EffectiveFrom']).filter(r=>text(r.EmployeeId)===id).map(r=>date(r.EffectiveFrom,Boolean(book.properties.date1904))).sort()[0];
  if(!coverage)throw new ApiError(409,'employment_history_invalid');
  // Unknown hire dates are explicit. Legacy books retain their old behavior.
  return {startDate:status==='Unknown'?'':actual||coverage,coverageStart:coverage,startKnown:status!=='Unknown'};
}
export async function employeeProfile(bytes:Buffer,identity:Identity,now=new Date()):Promise<Profile> {
  if(identity.tenantId!==TENANT_ID)throw new ApiError(403,'employee_not_registered');
  checkArchive(bytes);let book:ExcelJS.Workbook;
  // Share the bounded parser, including valid prefixed SpreadsheetML emitted
  // by the workbook builder. Dynamic import avoids a module initialization cycle.
  try {book=await (await import('./ot-workbook.js')).readBook(bytes);}catch{throw bad();}
  return employeeProfileBook(book,identity,now);
}
export function employeeProfileBook(book:ExcelJS.Workbook,identity:Identity,now=new Date()):Profile {
  if(identity.tenantId!==TENANT_ID)throw new ApiError(403,'employee_not_registered');
  const employees=optionalRows(book,'Employees',['EmployeeId','EmployeeCode','EntraObjectId','DisplayName','Status'],['PortalAccess','ExpectedRole']).map((r):Employee=>{
    const status=text(r.Status),portal=text(r.PortalAccess,true),expectedRole=text(r.ExpectedRole,true),oid=text(r.EntraObjectId,true).toLowerCase();
    if(portal&&!['Enabled','Disabled'].includes(portal)||expectedRole&&!['Junior','Senior','HR','CEO'].includes(expectedRole)||!oid&&status==='Active'&&portal!=='Disabled')throw bad();
    return {id:text(r.EmployeeId),code:text(r.EmployeeCode,status!=='Active'),oid,name:text(r.DisplayName),status,portal,expectedRole};
  });
  if(employees.length>5000||new Set(employees.map(e=>e.id)).size!==employees.length)throw bad();
  const matched=employees.filter(e=>e.oid===identity.objectId.toLowerCase());
  if(!matched.length)throw new ApiError(403,'employee_not_registered');
  if(matched.length!==1)throw new ApiError(503,'employee_identity_ambiguous');
  const employee=matched[0];if(departureDate(book,employee.id)&&departureDate(book,employee.id)<new Date(now.getTime()+7*3600000).toISOString().slice(0,10))throw new ApiError(403,'employee_not_active');if(employee.status!=='Active')throw new ApiError(403,'employee_not_active');
  if(employee.portal==='Disabled')throw new ApiError(403,'employee_portal_disabled');
  if(employee.expectedRole){const expected=employee.expectedRole,actual=identity.roles.length?identity.roles:['Junior'];
    if(!actual.includes(expected as Role)||actual.some(r=>r!=='Junior'&&r!==expected))throw new ApiError(403,'employee_role_mismatch');}
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const jobs=rows(book,'EmploymentHistory',['EmployeeId','Department','Grade','ApproverEmployeeId','EffectiveFrom','EffectiveTo']);
  const effective=(id:string)=>jobs.filter(r=>text(r.EmployeeId)===id).map((r):Row&{from:string;to:string}=>({...r,from:date(r.EffectiveFrom,Boolean(book.properties.date1904)),to:date(r.EffectiveTo,Boolean(book.properties.date1904),true)})).filter(r=>r.from<=today&&(!r.to||r.to>=today));
  const current=effective(employee.id);if(current.length!==1)throw new ApiError(503,'employment_history_invalid');
  const job=current[0],grade=text(job.Grade);if(!['Junior','Senior'].includes(grade))throw bad();
  const roles=identity.roles.length?[...identity.roles]:['Junior' as const];
  const approverId=text(job.ApproverEmployeeId,true);let approver:Profile['approver']=null;
  const ceo=roles.includes('CEO');
  if(!ceo&&approverId&&approverId!==employee.id){
    const boss=employees.find(e=>e.id===approverId&&e.status==='Active'),bossJobs=boss?effective(boss.id):[];
    if(boss&&bossJobs.length===1&&text(bossJobs[0].Grade)==='Senior')approver={employeeCode:boss.code,displayName:boss.name};
  }
  return {employeeId:employee.id,employeeCode:employee.code,displayName:employee.name,department:text(job.Department),grade,status:'Active',effectiveRoles:roles,roleSource:identity.roles.length?'Entra':'ActiveEmployee',approver,approvalSetup:ceo?'CEO_SELF':approver?'CONFIGURED':'NEEDS_CONFIGURATION',asOf:today};
}

export function departureDate(book:ExcelJS.Workbook,id:string){
 const sheet=book.getWorksheet('EmployeePrivate');if(!sheet)return '';const headers=new Set<string>();sheet.getRow(1).eachCell(c=>{if(typeof c.value==='string')headers.add(c.value);});if(!headers.has('LastWorkingDate'))return '';const found=rows(book,'EmployeePrivate',['EmployeeId','LastWorkingDate']).filter(r=>r.EmployeeId===id);if(found.length>1)throw bad();return found[0]?.LastWorkingDate?date(found[0].LastWorkingDate,Boolean(book.properties.date1904)):'';
}
