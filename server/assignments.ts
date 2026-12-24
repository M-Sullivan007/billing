import {latestRole} from './app-roles.js';
import {ApiError,type Role} from './config.js';
import {rows,optionalRows,text,date} from './employees.js';
import {ledger,type HeadChange} from './assignment-ledger.js';
import type {Context} from './ot.js';

const fail=():never=>{throw new ApiError(409,'employment_history_invalid');};
export function baseJobAt(c:Context,id:string,on:string):ReturnType<typeof optionalRows>[number]{
  const jobs=optionalRows(c.master,'EmploymentHistory',['EmployeeId','Department','Grade','ApproverEmployeeId','EffectiveFrom','EffectiveTo'],['ApprovalScope']);
  const matches=jobs.filter(r=>text(r.EmployeeId)===id).filter(r=>date(r.EffectiveFrom,Boolean(c.master.properties.date1904))<=on&&(!r.EffectiveTo||date(r.EffectiveTo,Boolean(c.master.properties.date1904))>=on));
  if(matches.length!==1)fail();const scope=text(matches[0].ApprovalScope,true);if(scope&&!['Department','Assigned'].includes(scope))fail();const role=latestRole(c.data,id,on);return role?{...matches[0],Grade:role.value.payload.grade}:matches[0];
}
export function headHistory(c:Context,id:string):HeadChange[]{return ledger(c.data).filter(e=>e.value.kind==='Head'&&e.subject===id).map(e=>e.value as HeadChange).sort((a,b)=>a.revision-b.revision);}
export function assignmentAt(c:Context,id:string,on:string){
  const base=baseJobAt(c,id,on),change=headHistory(c,id).filter(e=>e.effectiveFrom<=on).at(-1),role=latestRole(c.data,id,on);
  const roleOrder=role?c.data.rows.AuditLog.findIndex(r=>String(r.EventId).startsWith('wf20-'+role.key+'-')&&String(r.Action).startsWith('wf20:commit:')):-1;
  const headOrder=change?c.data.rows.AuditLog.findIndex(r=>r.RequestId===id&&r.SourceVersion===change.revision&&String(r.Action).startsWith('ap12:commit:')):-1;
  if(role&&(!change||change.createdAt<role.value.createdAt||change.createdAt===role.value.createdAt&&headOrder<roleOrder))return {job:base,approverId:String(role.value.payload.approverId),scope:'Assigned' as const,revision:change?.revision??0};
  return {job:base,approverId:change?.approverId??text(base.ApproverEmployeeId,true),scope:change?'Assigned' as const:base.ApprovalScope==='Assigned'?'Assigned' as const:'Department' as const,revision:change?.revision??0};
}
export function registeredEmployees(c:Context){
  return optionalRows(c.master,'Employees',['EmployeeId','EmployeeCode','EntraObjectId','DisplayName','Status'],['PortalAccess','ExpectedRole','DisplayNameThai','Position']).map(r=>({
    id:text(r.EmployeeId),oid:text(r.EntraObjectId,true).toLowerCase(),code:text(r.EmployeeCode,r.Status!=='Active'),name:text(r.DisplayName),nameThai:text(r.DisplayNameThai,true),status:text(r.Status),portal:r.PortalAccess!=='Disabled'&&Boolean(r.EntraObjectId),expectedRole:text(r.ExpectedRole,true) as Role|'',position:text(r.Position,true)
  }));
}
export function applyAssignmentProfile(c:Context){
  // Only own profile is returned; HR directory access has its own API gate.
  const p=c.profile;if(p.effectiveRoles.includes('CEO'))return;
  const a=assignmentAt(c,p.employeeId,p.asOf),boss=registeredEmployees(c).find(e=>e.id===a.approverId&&e.status==='Active'&&e.portal);
  const valid=boss&&boss.id!==p.employeeId&&text(baseJobAt(c,boss.id,p.asOf).Grade)==='Senior';
  p.approver=valid?{employeeCode:boss.code,displayName:boss.name}:null;
  p.approvalSetup=valid?'CONFIGURED':'NEEDS_CONFIGURATION';
}
