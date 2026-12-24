import {ApiError} from './config.js';
import type {Context} from './ot.js';
import type {Store} from './drive.js';
import {optionalRows,text,departureDate} from './employees.js';
import {registeredEmployees,assignmentAt,headHistory,baseJobAt} from './assignments.js';
import {appendWorkflow,hash,replay,type WorkflowEvent} from './workflow-ledger.js';
import {latestRole,roleHistory,type RoleChange} from './app-roles.js';
import {patchOT,readOT} from './ot-workbook.js';
import {HR_OFFICER_ID,HR_OFFICER_OID,hrOfficerContact} from './hr-officer.js';
const fail=(code='role_input_invalid',status=400):never=>{throw new ApiError(status,code);};
const version=(c:Context)=>hash([c.masterSnapshot.etag,c.snapshot.etag]);
export function roleTargets(c:Context){
 const ceo=c.identity.roles.includes('CEO');
 const rows=registeredEmployees(c).map(p=>{const e={...p,expectedRole:p.expectedRole||'Junior'};return {...e,roles:e.status==='Active'&&e.portal&&e.id!==c.profile.employeeId&&e.oid!==c.identity.objectId&&(ceo||['Junior','Senior'].includes(e.expectedRole))&&e.expectedRole!=='CEO'?(ceo?['Junior','Senior','HR']:['Junior','Senior']).filter(r=>r!==e.expectedRole):[]};});
 const officer=hrOfficerContact(c.accessEnvironment);
 return {rows,officer:ceo&&officer&&officer.oid!==c.identity.objectId?{employeeId:HR_OFFICER_ID,employeeCode:'HR ADMIN',displayName:officer.name,expectedRole:latestRole(c.data,HR_OFFICER_ID)?.value.payload.role||'HR',status:'Active',portalAccess:latestRole(c.data,HR_OFFICER_ID)?.value.payload.role==='Disabled'?'Disabled':'Enabled',isOfficer:true,Position:'เจ้าหน้าที่ HR',department:'งานบุคคล',roleChoices:[latestRole(c.data,HR_OFFICER_ID)?.value.payload.role==='Disabled'?'HR':'Disabled']}:null};
}
export function roleDetails(c:Context,id:string){return roleHistory(c.data,id).map(e=>({previousRole:e.value.payload.previousRole,role:e.value.payload.role,at:e.value.createdAt,actor:e.value.actor,reason:e.value.payload.reason}));}
export async function manageRole(c:Context,store:Store,input:Record<string,unknown>,key:string,now:Date){
 if(!c.identity.roles.some(r=>r==='CEO'||r==='HR'))fail('people_not_allowed',403);
 if((c.accessEnvironment||process.env).OT_WRITE_ENABLED!=='true')fail('ot_write_disabled',503);
 if(Object.keys(input).some(k=>!['action','operation','employeeId','values','sourceVersion','previewVersion','reason'].includes(k))||!['preview','commit'].includes(String(input.action))||input.operation!=='role'||typeof input.employeeId!=='string'||typeof input.reason!=='string'||!input.reason.trim()||input.reason.trim().length>500||/^[=+\-@]|[\u0000-\u001f]/.test(input.reason.trim()))fail();
 const id=String(input.employeeId),reason=String(input.reason).trim(),values=input.values as Record<string,unknown>;
 if(!values||typeof values!=='object'||Array.isArray(values)||Object.keys(values).some(k=>!['role','approverId'].includes(k))||typeof values.role!=='string'||!['Junior','Senior','HR','Disabled'].includes(String(values.role))||values.approverId!==undefined&&typeof values.approverId!=='string'||typeof input.sourceVersion!=='string'||!/^[a-f0-9]{64}$/.test(input.sourceVersion))fail();
 const intent={operation:'role',employeeId:id,values,reason:reason,sourceVersion:input.sourceVersion};
 const prior=input.action==='commit'?replay(c.data,key,c.identity.objectId,intent):undefined;if(prior)return {changed:true,replayed:true,employeeId:id};
 if(input.sourceVersion!==version(c))fail('people_source_changed',409);
 const targets=roleTargets(c),target=targets.rows.find(e=>e.id===id),officer=id===HR_OFFICER_ID,account=officer?targets.officer:null;
 if(officer?!account:!target||!target.roles.includes(String(values.role)))fail('role_not_allowed',403);
 if(officer&&!account!.roleChoices.includes(String(values.role)))fail('role_not_allowed',403);
 const current=officer?account!.expectedRole:target!.expectedRole;
 if(current===values.role)fail();
 if(!officer&&departureDate(c.master,id))fail('role_employee_unavailable',409);
 let approverId='',grade:'Junior'|'Senior'='Junior';
 if(!officer){
  if(!target!.oid||target!.oid===c.identity.objectId||targets.rows.filter(e=>e.oid===target!.oid).length!==1)fail('role_not_allowed',403);
  if(current==='Senior'&&values.role!=='Senior'){
   const pending=c.data.rows.Requests.some(r=>r.AssignedApproverId===id&&r.Status==='PendingManager');
   const dependents=registeredEmployees(c).filter(e=>e.id!==id&&e.status==='Active'&&e.portal&&!departureDate(c.master,e.id)).some(e=>[c.profile.asOf,...headHistory(c,e.id).filter(h=>h.effectiveFrom>c.profile.asOf).map(h=>h.effectiveFrom)].some(on=>assignmentAt(c,e.id,on).approverId===id));
   if(pending||dependents)fail('role_has_dependencies',409);
  }
  const old=assignmentAt(c,id,c.profile.asOf);grade=values.role==='Senior'?'Senior':values.role==='Junior'?'Junior':text(old.job.Grade) as 'Junior'|'Senior';
  approverId=String(values.approverId||old.approverId);
  const boss=registeredEmployees(c).find(e=>e.id===approverId&&e.id!==id&&e.status==='Active'&&e.portal&&['Senior','CEO'].includes(e.expectedRole)&&!departureDate(c.master,e.id));
  if(!boss||text(baseJobAt(c,boss.id,c.profile.asOf).Grade)!=='Senior'||grade==='Senior'&&boss.expectedRole!=='CEO')fail('role_approver_required',409);
 }
 const payload:RoleChange={employeeId:id,objectId:officer?HR_OFFICER_OID:target!.oid,previousRole:current as RoleChange['previousRole'],role:values.role as RoleChange['role'],grade,approverId,effectiveFrom:c.profile.asOf,reason,officer,authorizedRole:c.identity.roles.includes('CEO')?'CEO':'HR'};
 const previewVersion=hash([intent,payload]),preview={operation:'role',employeeId:id,label:officer?account!.displayName:target!.name,reason:payload.reason,changes:payload,previewVersion};
 if(input.action==='preview')return {preview};if(input.previewVersion!==previewVersion)fail('people_source_changed',409);
 const event:WorkflowEvent={schema:20,kind:'Role',actor:c.identity.objectId,createdAt:now.toISOString(),intentHash:hash(intent),payload};
 const next=await patchOT(c.snapshot.bytes,c.data,appendWorkflow(key,id,event));roleHistory(await readOT(next));await store.save(c.snapshot,next);
 return {changed:true,replayed:false,employeeId:id};
}
