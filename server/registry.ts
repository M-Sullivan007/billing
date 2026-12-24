import {roleTargets,roleDetails,manageRole} from './role-manager.js';
import {roleHistory} from './app-roles.js';
import {insuranceHistory,insuranceAt,manageInsurance} from './insurance.js';
import {hydrateRegistry} from './structured-store.js';
import {POLICY34,POLICY_RATE_FIELDS,NEW_POLICY_PERIOD} from '../shared/ot-policy.js';
import {submissionPeriod} from '../shared/calendar.js';
import {policySchedule,parsePolicyRates,policyFrom} from './policy-rates.js';
import {RATE_FIELDS,parseRates,rateSchedule,applyRate} from './employee-rates.js';
import {companyEmail,type AccountLookup,type CompanyAccount} from './directory.js';
import {DAY} from '../shared/calendar.js';
import type ExcelJS from 'exceljs';
import {ApiError} from './config.js';import type {Identity} from './auth.js';
import {rows,optionalRows,text,date,departureDate} from './employees.js';import {workflow,appendWorkflow,hash,replay,type WorkflowEvent} from './workflow-ledger.js';
import {patchOT,readOT,type OTData} from './ot-workbook.js';import type {Context} from './ot.js';import type {Store} from './drive.js';import {registeredEmployees,assignmentAt,baseJobAt,headHistory} from './assignments.js';
function fail(code='people_input_invalid',status=400):never{throw new ApiError(status,code);}
const BASIC=['FirstName','LastName','DisplayNameThai','DisplayNameEnglish','Position','Email','ContractNumber'];
const PRIVATE=['StartDate','StartDateStatus','NationalId','BirthDate','HospitalName','PreviouslyInsured'];
export function peopleAccess(identity:Identity){if(!identity.roles.some(r=>r==='HR'||r==='CEO'))fail('people_not_allowed',403);}
export const peopleVersion=(c:Context)=>hash([c.masterSnapshot.etag,c.snapshot.etag]);
const day=(now:Date)=>new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
function sheet(book:ExcelJS.Workbook,name:string){const s=book.getWorksheet(name);if(!s)fail('employee_data_invalid',503);return s!;}
function columns(s:ExcelJS.Worksheet,fields:string[]){const out=new Map<string,number>();s.getRow(1).eachCell((c,n)=>out.set(text(c.value),n));for(const f of fields)if(!out.has(f)){const col=s.columnCount+1;s.getCell(1,col).value=f;out.set(f,col);}return out;}
function put(book:ExcelJS.Workbook,name:string,id:string,values:Record<string,any>,append=false){const s=sheet(book,name),cols=columns(s,['EmployeeId',...Object.keys(values)]);const matches:number[]=[];s.eachRow((r,n)=>{if(n>1&&String(r.getCell(cols.get('EmployeeId')!).value||'')===id)matches.push(n);});if(!append&&matches.length>1)fail('employee_data_invalid',503);const row=s.getRow(append||!matches.length?s.rowCount+1:matches[0]);row.getCell(cols.get('EmployeeId')!).value=id;for(const [k,v]of Object.entries(values))row.getCell(cols.get(k)!).value=v;}
// A single OT CAS stores HR changes and their audit. MasterData is the immutable
// seed, never a second write. Every production context composes this overlay.
export function applyRegistry(book:ExcelJS.Workbook,data:OTData,now:Date,options:{evaluateExit?:boolean}={}){
 if(data.structured){hydrateRegistry(book,data.structured);data.structuredNow=now;}
 for(const {value:e}of (data.structured?[]:workflow(data))){
  const p=e.payload,id=p.employeeId;if(['Employee','Exit','Rate'].includes(e.kind)&&typeof id!=='string')fail('workflow_data_invalid',503);
  if(e.kind==='Employee'){
   if(!p.basic||!p.private||typeof p.create!=='boolean')fail('workflow_data_invalid',503);
   put(book,'Employees',id,p.basic);put(book,'EmployeePrivate',id,p.private);
   if(p.create){put(book,'EmploymentHistory',id,p.job,true);if(p.initialRates&&!p.initialRates.policyVersion)applyRate(book,id,p.initialRates);}
  }else if(e.kind==='Role'){
   const change=roleHistory(data,id).find(r=>r.value===e)?.value.payload;if(!change)fail('role_history_invalid',503);if(!change.officer)put(book,'Employees',id,{ExpectedRole:change.role});
  }else if(e.kind==='Exit'){
   put(book,'EmployeePrivate',id,{LastWorkingDate:p.lastWorkingDate,ResignationReason:p.reason});
   if(options.evaluateExit!==false&&day(now)>p.lastWorkingDate)put(book,'Employees',id,{Status:'Inactive'});
  }else if(e.kind==='Rate'){
   if(!p.policyVersion)applyRate(book,id,p as any);
  }
 }
 if(options.evaluateExit!==false)for(const p of rows(book,'Employees',['EmployeeId','Status'])){const end=departureDate(book,String(p.EmployeeId));if(p.Status==='Active'&&end&&end<day(now))put(book,'Employees',String(p.EmployeeId),{Status:'Inactive'});}
}
function privacy(c:Context,id:string){const all=optionalRows(c.master,'EmployeePrivate',['EmployeeId'],[...PRIVATE,'LastWorkingDate','ResignationReason']);const found=all.filter(r=>text(r.EmployeeId)===id);if(found.length>1)fail('employee_data_invalid',503);return found[0]||{};}
export function peopleOverview(c:Context){
 peopleAccess(c.identity);const roleInfo=roleTargets(c);const employees=optionalRows(c.master,'Employees',['EmployeeId','EmployeeCode','DisplayName','Status','EntraObjectId'],[...BASIC,'PortalAccess','ExpectedRole']).map(r=>{const id=text(r.EmployeeId),info=privacy(c,id);let job:any={};try{job=baseJobAt(c,id,c.profile.asOf);}catch{}const legacyRateHistory=rateSchedule(c.master,id),newRates=policySchedule(c.data,id),rateHistory=[...legacyRateHistory,...newRates],rateDay=submissionPeriod(c.now||new Date(c.profile.asOf+'T00:00:00+07:00'))+'-01';return {roleChoices:roleInfo.rows.find(e=>e.id===id)?.roles||[],roleHistory:roleDetails(c,id),insuranceHistory:insuranceHistory(c,id),insurance:insuranceAt(c,id,c.profile.asOf.slice(0,7)),rateHistory,currentRate:(rateDay.slice(0,7)>=NEW_POLICY_PERIOD?newRates.find(r=>r.effectiveFrom<=rateDay&&(!r.effectiveTo||r.effectiveTo>=rateDay)):legacyRateHistory.find(r=>r.effectiveFrom<=c.profile.asOf&&(!r.effectiveTo||r.effectiveTo>=c.profile.asOf)))||null,employeeId:id,employeeCode:text(r.EmployeeCode,true),displayName:text(r.DisplayName),status:text(r.Status),portalAccess:r.PortalAccess==='Disabled'?'Disabled':'Enabled',expectedRole:text(r.ExpectedRole,true)||'Junior',department:text(job.Department,true),grade:text(job.Grade,true),...Object.fromEntries(BASIC.map(k=>[k,text(r[k],true)])),...Object.fromEntries([...PRIVATE,'LastWorkingDate','ResignationReason'].map(k=>[k,k.endsWith('Date')&&info[k]?date(info[k],Boolean(c.master.properties.date1904)):text(info[k],true)])),pendingOwned:c.data.rows.Requests.filter(x=>x.EmployeeId===id&&x.Status==='PendingManager').length,pendingAssigned:c.data.rows.Requests.filter(x=>x.AssignedApproverId===id&&x.Status==='PendingManager').length};});
 const candidates=registeredEmployees(c).filter(p=>p.status==='Active'&&p.portal&&['Senior','CEO'].includes(p.expectedRole)&&!privacy(c,p.id).LastWorkingDate).map(p=>({employeeId:p.id,label:p.code+' · '+p.name,role:p.expectedRole}));
 if(roleInfo.officer)employees.push({...roleInfo.officer,roleHistory:roleDetails(c,roleInfo.officer.employeeId),rateHistory:[],currentRate:null,pendingOwned:0,pendingAssigned:0} as any);
 return {ratePolicy:POLICY34,ratePeriod:submissionPeriod(c.now||new Date(c.profile.asOf+'T00:00:00+07:00')),employees,candidates,asOf:c.profile.asOf,sourceVersion:peopleVersion(c),ratesEditable:true,history:workflow(c.data).filter(e=>['Employee','Exit','Rate'].includes(e.value.kind)).map(e=>({kind:e.value.kind,employeeId:e.value.payload.employeeId,changedAt:e.value.createdAt,changedBy:rows(c.master,'Employees',['EntraObjectId','DisplayName']).find(r=>String(r.EntraObjectId).toLowerCase()===e.value.actor.toLowerCase())?.DisplayName||'ผู้ดูแลที่ได้รับสิทธิ์',reference:e.value.payload.reason||'ปรับทะเบียน',rateMode:e.value.payload.rateMode||'append',policyVersion:e.value.payload.policyVersion||e.value.payload.initialRates?.policyVersion||'',rateFrom:e.value.payload.effectiveFrom||e.value.payload.initialRates?.effectiveFrom||'',rateTo:e.value.payload.effectiveTo||'',previousRates:e.value.payload.previousRates||null,rates:e.value.payload.rates||e.value.payload.initialRates?.rates||null,previousEmployeeCode:e.value.payload.previousEmployeeCode??'',employeeCode:e.value.payload.basic?.EmployeeCode??'',employeeCodeChanged:typeof e.value.payload.previousEmployeeCode==='string'&&e.value.payload.previousEmployeeCode!==e.value.payload.basic?.EmployeeCode,previousContract:e.value.payload.previousContract||'',contractNumber:e.value.payload.basic?.ContractNumber||'',operationKey:e.key}))};
}
function safe(value:unknown,required=false,max=200){if(typeof value!=='string')fail();const s=(value as string).trim();if(required&&!s||s.length>max||/^[=+\-@]/.test(s)||/[\u0000-\u001f]/.test(s))fail();return s;}
function validDate(v:unknown,optional=false){const s=safe(v,!optional,10);if(optional&&!s)return '';if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s)fail();return s;}
const exact=(v:Record<string,any>,fields:string[])=>{if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!fields.includes(k)))fail();};
export async function managePeople(c:Context,store:Store,input:Record<string,unknown>,key:string,now:Date,lookup?:AccountLookup){
 if(input.operation==='role')return manageRole(c,store,input,key,now);
 if(input.operation==='insurance')return manageInsurance(c,store,input,key,now);
 peopleAccess(c.identity);exact(input,['action','operation','employeeId','values','sourceVersion','previewVersion','reason']);if(!['preview','commit'].includes(String(input.action))||!['create','edit','exit','rate'].includes(String(input.operation)))fail();const op=String(input.operation),reason=safe(input.reason,true),id=safe(input.employeeId,op!=='create'),values=input.values as Record<string,any>;if(!values||typeof values!=='object'||Array.isArray(values))fail();
 if(typeof input.sourceVersion!=='string'||!/^[a-f0-9]{64}$/.test(input.sourceVersion))fail();const intent={op,id,values,reason,sourceVersion:input.sourceVersion};const prior=input.action==='commit'?replay(c.data,key,c.identity.objectId,intent):undefined;if(prior)return {changed:true,replayed:true,employeeId:prior.payload.employeeId};
 if(input.sourceVersion!==peopleVersion(c))fail('people_source_changed',409);
 const raw=optionalRows(c.master,'Employees',['EmployeeId','EmployeeCode','DisplayName','Status','EntraObjectId'],['PortalAccess','ExpectedRole','ContractNumber']).find(r=>r.EmployeeId===id);if(op!=='create'&&!raw)fail();const info=op==='create'?{}:privacy(c,id);let payload:Record<string,any>,kind:WorkflowEvent['kind'];
 if(op==='create'||op==='edit'){
  exact(values,[...BASIC,...PRIVATE,'EmployeeCode',...(op==='create'?['PortalAccess','Department','ApproverEmployeeId','initialRates']:[])]);const basic=Object.fromEntries(BASIC.map(k=>[k,safe(values[k]??'',k==='DisplayNameEnglish'||k==='DisplayNameThai')])),priv=Object.fromEntries(PRIVATE.map(k=>[k,safe(values[k]??'')]));
  if(!['Known','Unknown'].includes(priv.StartDateStatus)||priv.StartDateStatus==='Known'&&!priv.StartDate||priv.StartDateStatus==='Unknown'&&priv.StartDate)fail();if(priv.StartDate&&(validDate(priv.StartDate)>c.profile.asOf||priv.StartDate<'1900-01-01'))fail();if(priv.BirthDate&&(validDate(priv.BirthDate)>c.profile.asOf||priv.BirthDate<'1900-01-01'))fail();if(priv.NationalId&&!/^\d{13}$/.test(priv.NationalId))fail();if(priv.PreviouslyInsured&&!['Yes','No'].includes(priv.PreviouslyInsured))fail();if(basic.Email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(basic.Email))fail();
  if(priv.NationalId&&optionalRows(c.master,'EmployeePrivate',['EmployeeId'],['NationalId']).some(r=>r.EmployeeId!==id&&r.NationalId===priv.NationalId))fail('people_duplicate',409);
  if(op==='edit'&&Object.hasOwn(values,'EmployeeCode')){
   const code=safe(values.EmployeeCode,true);
   if(optionalRows(c.master,'Employees',['EmployeeId','EmployeeCode'],[]).some(r=>r.EmployeeId!==id&&String(r.EmployeeCode).trim().toLowerCase()===code.toLowerCase()))fail('people_employee_code_duplicate',409);
   basic.EmployeeCode=code;
  }
  kind='Employee';payload={employeeId:id,...(op==='edit'&&Object.hasOwn(values,'EmployeeCode')?{previousEmployeeCode:text(raw!.EmployeeCode,true)}:{}),previousContract:raw?text(raw.ContractNumber,true):'',create:op==='create',basic:{...basic,DisplayName:basic.DisplayNameEnglish},private:priv,reason};
  if(op==='create'){
   const code=safe(values.EmployeeCode,true),portal=safe(values.PortalAccess,true),department=safe(values.Department,true),boss=safe(values.ApproverEmployeeId,true);if(!['Enabled','Disabled'].includes(portal))fail();
   // Resolve again at commit before CAS; the confirmed immutable OID is frozen.
   let account:CompanyAccount|undefined;let oid='';
   if(portal==='Enabled'){
    const email=companyEmail(basic.Email);if(!lookup)fail('people_directory_setup_required',503);
    account=await lookup!(email);oid=account.objectId;basic.Email=email;payload.basic.Email=email;payload.account=account;
   }
   const all=optionalRows(c.master,'Employees',['EmployeeId','EmployeeCode','EntraObjectId'],['Email']);if(all.some(r=>String(r.EmployeeCode).toLowerCase()===code.toLowerCase()||oid&&(String(r.EntraObjectId).toLowerCase()===oid||String(r.Email||'').trim().toLowerCase()===basic.Email)))fail('people_duplicate',409);
   if(!peopleOverview(c).candidates.some(p=>p.employeeId===boss))fail('people_approver_invalid',409);const coverage=priv.StartDate?priv.StartDate:c.profile.asOf;
   payload.employeeId='emp20-'+key.toLowerCase();payload.basic={...payload.basic,EmployeeCode:code,EntraObjectId:oid,Status:'Active',PortalAccess:portal,ExpectedRole:'Junior'};payload.job={Department:department,Grade:'Junior',ApproverEmployeeId:boss,EffectiveFrom:coverage,EffectiveTo:'',ApprovalScope:'Assigned'};
   if(Object.hasOwn(values,'initialRates')){const initial=values.initialRates;exact(initial,['EffectiveFrom','PolicyVersion',...(initial.PolicyVersion===POLICY34?POLICY_RATE_FIELDS:RATE_FIELDS)]);const from=initial.PolicyVersion===POLICY34?policyFrom(initial.EffectiveFrom):validDate(initial.EffectiveFrom);if(!DAY.test(from)||initial.PolicyVersion!==undefined&&initial.PolicyVersion!==POLICY34)fail('people_rate_input_invalid');payload.initialRates={...(initial.PolicyVersion?{policyVersion:POLICY34}:{}),effectiveFrom:from,rates:initial.PolicyVersion?parsePolicyRates(initial):parseRates(initial)};}
  }else if(priv.StartDate&&info.LastWorkingDate&&priv.StartDate>date(info.LastWorkingDate,Boolean(c.master.properties.date1904)))fail();
 }else if(op==='exit'){
  exact(values,['LastWorkingDate']);const last=validDate(values.LastWorkingDate);if(!DAY.test(last)||raw!.Status!=='Active'||info.LastWorkingDate||!['Junior','Senior','HR'].includes(String(raw!.ExpectedRole))||id===c.profile.employeeId)fail();if(info.StartDate&&last<date(info.StartDate,Boolean(c.master.properties.date1904)))fail();
  const pending=c.data.rows.Requests.filter(r=>r.AssignedApproverId===id&&r.EmployeeId!==id&&r.Status==='PendingManager');const dependents=registeredEmployees(c).filter(p=>p.id!==id&&p.status==='Active').filter(p=>{try{return [c.profile.asOf,...headHistory(c,p.id).filter(h=>h.effectiveFrom>c.profile.asOf).map(h=>h.effectiveFrom)].some(on=>assignmentAt(c,p.id,on).approverId===id);}catch{return false;}});if(pending.length||dependents.length)fail('people_exit_has_dependencies',409);kind='Exit';payload={employeeId:id,lastWorkingDate:last,reason};
 }else{
  const policy=values.PolicyVersion===POLICY34;if(values.PolicyVersion!==undefined&&!policy)fail();exact(values,['EffectiveFrom',...(policy?POLICY_RATE_FIELDS:RATE_FIELDS),'PolicyVersion','RateMode','RateVersion']);
  const from=policy?policyFrom(values.EffectiveFrom):validDate(values.EffectiveFrom),mode=values.RateMode??'append';if(!['append','replace'].includes(mode))fail('people_rate_input_invalid');
  const existing=policy?policySchedule(c.data,id):rateSchedule(c.master,id),target=existing.find(r=>r.effectiveFrom===from),rates=policy?parsePolicyRates(values):parseRates(values);
  if(mode==='replace'){
   if(!target||values.RateVersion!==target.rateVersion)fail('people_rate_source_changed',409);
   kind='Rate';payload={...(policy?{policyVersion:POLICY34}:{}),employeeId:id,effectiveFrom:from,effectiveTo:target.effectiveTo,rateMode:'replace',sourceRateVersion:target.rateVersion,previousRates:target.rates,rates,reason};
  }else{
   if(!DAY.test(from)||Object.hasOwn(values,'RateVersion'))fail('people_rate_input_invalid');
   if(existing.some(r=>r.effectiveFrom>=from))fail('people_rate_schedule_conflict',409);
   kind='Rate';payload={...(policy?{policyVersion:POLICY34}:{}),employeeId:id,effectiveFrom:from,rateMode:'append',previousRates:existing.at(-1)?.rates||null,rates,reason};
  }
 }
 const previewVersion=hash([intent,payload]),preview={operation:op,employeeId:payload.employeeId,label:op==='create'?payload.basic.DisplayName:raw!.DisplayName,reason,changes:payload,previewVersion};if(input.action==='preview')return {preview};if(input.previewVersion!==previewVersion)fail('people_source_changed',409);
 const e:WorkflowEvent={schema:20,kind,actor:c.identity.objectId,createdAt:now.toISOString(),intentHash:hash(intent),payload};const next=await patchOT(c.snapshot.bytes,c.data,appendWorkflow(key,payload.employeeId,e));const checked=await readOT(next);workflow(checked);await store.save(c.snapshot,next);return {changed:true,replayed:false,employeeId:payload.employeeId};
}
