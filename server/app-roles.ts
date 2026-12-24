import {ApiError,type Role} from './config.js';
import type {Identity} from './auth.js';
import type {OTData} from './ot-workbook.js';
import {workflow} from './workflow-ledger.js';
import {HR_OFFICER_ID,HR_OFFICER_OID} from './hr-officer.js';

export type AppRole='Junior'|'Senior'|'HR'|'Disabled';
export type RoleChange={employeeId:string;objectId:string;previousRole:AppRole;role:AppRole;grade:'Junior'|'Senior';approverId:string;effectiveFrom:string;reason:string;officer:boolean;authorizedRole:'HR'|'CEO'};
const fail=():never=>{throw new ApiError(503,'role_history_invalid');};
const roles=['Junior','Senior','HR','Disabled'];
export function roleHistory(data:OTData,id?:string){
 const out=workflow(data).filter(e=>e.value.kind==='Role');
 const last=new Map<string,typeof out[number]>();
 for(const e of out){const p=e.value.payload as RoleChange;
  if(Object.keys(p).sort().join(',')!==['employeeId','objectId','previousRole','role','grade','approverId','effectiveFrom','reason','officer','authorizedRole'].sort().join(',')||typeof p.employeeId!=='string'||!p.employeeId||!/^[-a-f0-9]{36}$/.test(p.objectId)||!roles.includes(p.role)||!roles.includes(p.previousRole)||p.role===p.previousRole||!['Junior','Senior'].includes(p.grade)||p.role==='Junior'&&p.grade!=='Junior'||p.role==='Senior'&&p.grade!=='Senior'||typeof p.approverId!=='string'||typeof p.officer!=='boolean'||!['HR','CEO'].includes(p.authorizedRole)||!p.reason||p.reason.length>500||p.effectiveFrom!==new Date(Date.parse(e.value.createdAt)+7*3600000).toISOString().slice(0,10))fail();
  if(p.officer?(p.employeeId!==HR_OFFICER_ID||p.objectId!==HR_OFFICER_OID||![p.role,p.previousRole].every(r=>['HR','Disabled'].includes(r))||p.approverId!==''):(p.role==='Disabled'||p.previousRole==='Disabled'||!p.approverId))fail();
  if(p.authorizedRole!=='CEO'&&([p.role,p.previousRole].some(r=>!['Junior','Senior'].includes(r))||p.officer))fail();
  const before=last.get(p.employeeId);if(before&&(before.value.payload.role!==p.previousRole||before.value.payload.objectId!==p.objectId||before.value.createdAt>e.value.createdAt))fail();last.set(p.employeeId,e);
 }
 return id?out.filter(e=>e.value.payload.employeeId===id):out;
}
export const latestRole=(data:OTData,id:string,on?:string)=>roleHistory(data,id).filter(e=>!on||e.value.payload.effectiveFrom<=on).at(-1);
export function applicationIdentity(identity:Identity,data:OTData,id:string,expected:string,oid:string):Identity{
 const e=latestRole(data,id);if(!e)return identity;const p=e.value.payload as RoleChange;
 if(p.objectId!==oid||p.objectId!==identity.objectId||!p.officer&&p.role!==expected||identity.roles.includes('CEO'))throw new ApiError(403,'employee_role_mismatch');
 if(p.role==='Disabled')throw new ApiError(403,'employee_portal_disabled');
 return {...identity,roles:[p.role as Role]};
}
