// Presentation policy only. Every data endpoint still enforces its own access.
export const FEATURES=['profile','ot','slips','notifications','email','team','people','projects','workflow','tax','review','summary','approvers','payroll','salary','close','payment','ytd'] as const;
export type Feature=typeof FEATURES[number];
export type WorkspaceView={technicalTools:boolean;isOfficer:boolean;adminCEOTest?:boolean;employeeCode:string;displayName:string;department:string;roles:string[];expiresAt:number;writesEnabled:boolean;allowed:Feature[]};
const ROLES=['Junior','Senior','HR','CEO'];
export function workspaceView(body:any,now=Date.now()):WorkspaceView|null{
  const p=body?.profile,i=body?.identity;
  if(body?.verified!==true||body?.excelConnected!==true||body?.apiClientId!=='7c75a2fa-42e0-42a6-9791-c6feb4c0f591'||i?.tenantId!=='d048c2b6-81bf-4ac9-90d7-d725bb19581b'||typeof i?.objectId!=='string'||!Number.isFinite(i?.expiresAt)||i.expiresAt*1000<=now||p?.status!=='Active'||typeof p?.employeeId!=='string'||typeof p?.employeeCode!=='string'||typeof p?.displayName!=='string'||!p.displayName||typeof p?.department!=='string')return null;
  if(!Array.isArray(i.roles)||!Array.isArray(p.effectiveRoles)||!p.effectiveRoles.length||[...i.roles,...p.effectiveRoles].some(r=>!ROLES.includes(r))||new Set(p.effectiveRoles).size!==p.effectiveRoles.length)return null;
  const actual=i.roles.length?[...new Set(i.roles)]:['Junior'];
  if(actual.length!==p.effectiveRoles.length||actual.some(r=>!p.effectiveRoles.includes(r)))return null;
  const roles=[...p.effectiveRoles],ceo=roles.includes('CEO'),hr=roles.includes('HR'),adminCEOTest=p.accountKind==='AdminCEOTest',isOfficer=p.accountKind==='HROfficer'||adminCEOTest;
  if(p.accountKind!==undefined&&!['Employee','HROfficer','AdminCEOTest'].includes(p.accountKind))return null;
  if(isOfficer){if(i.objectId!=='7f58c89d-64ad-4b35-b46f-8a28c00759ba'||roles.length!==1||roles[0]!==(adminCEOTest?'CEO':'HR')||p.employeeId!==''||p.employeeCode!==''||p.grade!==''||p.approvalSetup!=='NOT_APPLICABLE'||!['Entra','Application'].includes(p.roleSource))return null;}
  else if(!p.employeeId||!p.employeeCode)return null;
  if(adminCEOTest)return {technicalTools:true,isOfficer:true,adminCEOTest:true,employeeCode:'',displayName:p.displayName,department:p.department,roles,expiresAt:i.expiresAt,writesEnabled:body.writesEnabled===true,allowed:['profile','team','review','summary','approvers','people','projects','workflow','notifications','payroll','salary','close','payment','ytd','tax','email']};
  if(isOfficer)return {technicalTools:true,isOfficer:true,employeeCode:'',displayName:p.displayName,department:p.department,roles,expiresAt:i.expiresAt,writesEnabled:body.writesEnabled===true,allowed:['profile','team','review','summary','approvers','people','projects','workflow','notifications']};
  return {technicalTools:false,isOfficer:false,employeeCode:p.employeeCode,displayName:p.displayName,department:p.department,roles,expiresAt:i.expiresAt,writesEnabled:body.writesEnabled===true,allowed:['profile','ot','slips',...(hr||ceo||roles.includes('Senior')&&p.grade==='Senior'?['team'] as Feature[]:[]),...(hr||ceo?['review','summary','approvers','people','projects','workflow','notifications'] as Feature[]:[]),...(ceo?['payroll','salary','close','payment','ytd','tax','email'] as Feature[]:[])]};
}
