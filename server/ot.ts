import {applicationIdentity,latestRole,roleHistory} from './app-roles.js';
import {HR_OFFICER_ID,HR_OFFICER_OID} from './hr-officer.js';
import {meta as structuredMeta,sourceMasterDataHash} from './structured-store.js';
import {POLICY_CLAIMS,LEGACY_CLAIMS,NEW_POLICY_PERIOD,isTimed,weekdayPayableMinutes} from '../shared/ot-policy.js';
import {policyRateAt} from './policy-rates.js';
import {rejectionHistory} from './request-rejection.js';
import {projectLedger,projectInfo,projectCatalog,selectProject,projectLinkChanges} from './project-ledger.js';
import {changeRequest,requestCapabilities,requestHistory} from './request-changes.js';
import {YEAR,DAY,submissionPeriod,SUBMISSION_POLICY} from '../shared/calendar.js';
import {officerProfile,adminCEOProfile,hrOfficerContact,requireEmployee} from './hr-officer.js';
import {requestRouting} from './workflow-ot.js';
import {applyRegistry} from './registry.js';
import {workflow} from './workflow-ledger.js';
import {createHash} from 'node:crypto';
import type {Identity} from './auth.js';
import {ApiError,TENANT_ID} from './config.js';
import {employeeProfileBook,rows,optionalRows,text,date,type Profile} from './employees.js';
import {readBook,readOT,patchOT,iso,scalar,type OTData,type Mutation,type RecordRow} from './ot-workbook.js';
import type {Snapshot,Store} from './drive.js';
import {assignmentAt,baseJobAt,applyAssignmentProfile,registeredEmployees} from './assignments.js';
import {appendAssignment,ledger,type Routing} from './assignment-ledger.js';

function deny(code:string,status=400):never{throw new ApiError(status,code);}
const today=(now:Date)=>new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
function inputText(value:unknown,optional=false,max=500){if(typeof value!=='string')return deny('ot_input_invalid');const out=value.trim();if((!out&&!optional)||out.length>max||/^[\s\u0000-\u001f]*[=+\-@]/.test(out)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(out))deny('ot_input_invalid');return out;}
function exactKeys(value:Record<string,unknown>,allowed:string[]){if(Object.keys(value).some(k=>!allowed.includes(k)))deny('ot_input_invalid');}
export type Context={accessEnvironment?:NodeJS.ProcessEnv;now?:Date;identity:Identity;profile:Profile;master:Awaited<ReturnType<typeof readBook>>;masterSnapshot:Snapshot;data:OTData;snapshot:Snapshot;hrOfficer?:ReturnType<typeof hrOfficerContact>};
export async function context(identity:Identity,store:Store,now:Date,options:{allowOfficer?:boolean;allowAdminCEO?:boolean;env?:NodeJS.ProcessEnv}={}):Promise<Context>{
  if(identity.tenantId!==TENANT_ID)deny('employee_not_registered',403);
  const [masterSnapshot,snapshot]=await Promise.all([store.read('MasterData.xlsx'),store.read('OT_Data_2026.xlsx')]);
  const [master,data]=await Promise.all([readBook(masterSnapshot.bytes),readOT(snapshot.bytes)]);
  if(data.structured&&structuredMeta(data.structured,'SourceMasterDataHash')!==sourceMasterDataHash(master))deny('structured_master_changed',409);
  workflow(data);roleHistory(data);projectLedger(data);applyRegistry(master,data,now);
  const account=optionalRows(master,'Employees',['EmployeeId','EntraObjectId'],['ExpectedRole']).filter(e=>String(e.EntraObjectId).toLowerCase()===identity.objectId);
  if(account.length===1)identity=applicationIdentity(identity,data,String(account[0].EmployeeId),String(account[0].ExpectedRole||''),identity.objectId);
  else if(!account.length&&identity.objectId===HR_OFFICER_OID&&!identity.roles.includes('CEO'))identity=applicationIdentity(identity,data,HR_OFFICER_ID,'HR',HR_OFFICER_OID);
  let profile:Profile;
  try{profile=employeeProfileBook(master,identity,now);}catch(error){
    // Only a missing employee mapping can use the explicit HR-officer path.
    // Inactive/disabled/ambiguous/mismatched employee identities never fall back.
    const missing=error instanceof ApiError&&error.code==='employee_not_registered';
    const officer=missing?((options.allowAdminCEO?adminCEOProfile(identity,now,options.env):null)||(options.allowOfficer?officerProfile(identity,now,options.env):null)):null;
    if(!officer)throw error;profile=officer;
  }
  const c={accessEnvironment:options.env||process.env,now,identity,profile,master,masterSnapshot,data,snapshot,hrOfficer:hrOfficerContact(options.env)};ledger(data);if(profile.employeeId)profile.grade=text(baseJobAt(c,profile.employeeId,profile.asOf).Grade);if(profile.accountKind!=='AdminCEOTest'&&latestRole(data,profile.employeeId||HR_OFFICER_ID))profile.roleSource='Application';if(latestRole(data,HR_OFFICER_ID)?.value.payload.role==='Disabled')c.hrOfficer=null;
  if(profile.accountKind!=='HROfficer'&&profile.accountKind!=='AdminCEOTest')applyAssignmentProfile(c);return c;
}
function resolveEmployee(c:Context,id:string){
  const all=rows(c.master,'Employees',['EmployeeId','EmployeeCode','EntraObjectId','DisplayName','Status']);
  const found=all.filter(r=>text(r.EmployeeId)===id&&text(r.Status)==='Active');
  return found.length===1?{id,code:text(found[0].EmployeeCode),name:text(found[0].DisplayName),oid:text(found[0].EntraObjectId,true)}:null;
}
export function jobAt(c:Context,id:string,on:string){
  return baseJobAt(c,id,on);
}
function canDecide(c:Context,r:RecordRow){
  if(r.Status!=='PendingManager'||r.AssignedApproverId!==c.profile.employeeId||r.EmployeeId===c.profile.employeeId||!c.identity.roles.some(x=>x==='Senior'||x==='CEO'))return false;
  let owner=resolveEmployee(c,String(r.EmployeeId));if(!owner){const p=registeredEmployees(c).find(p=>p.id===r.EmployeeId);const last=optionalRows(c.master,'EmployeePrivate',['EmployeeId'],['LastWorkingDate']).find(p=>p.EmployeeId===r.EmployeeId)?.LastWorkingDate;if(!p||!last||String(r.WorkDate)>date(last,Boolean(c.master.properties.date1904)))return false;owner={id:p.id,code:p.code,name:p.name,oid:''};}
  const proof=requestRouting(c,r);
  if(proof){
    if(proof.employeeId!==r.EmployeeId||proof.approverId!==r.AssignedApproverId||proof.createdAt!==r.SubmittedAt)deny('assignment_data_invalid',503);
    if(c.identity.roles.includes('CEO'))return true;
    return c.profile.grade==='Senior'&&proof.grade==='Junior'&&(proof.scope==='Assigned'||proof.department===c.profile.department);
  }
  // Legacy requests retain the assignment in the original MasterData history.
  // Web changes are append-only overlays and never rewrite that history.
  const job=baseJobAt(c,owner.id,c.profile.asOf);
  if(text(job.ApproverEmployeeId,true)!==c.profile.employeeId)return false;
  if(c.identity.roles.includes('CEO'))return true;
  return c.profile.grade==='Senior'&&text(job.Grade)==='Junior'&&(text(job.Department)===c.profile.department||job.ApprovalScope==='Assigned');
}
function publicRow(c:Context,r:RecordRow){
  const owner=registeredEmployees(c).find(p=>p.id===r.EmployeeId);
  return {requestId:r.RequestId,batchId:r.BatchId,employeeCode:owner?.code||'',displayName:owner?.name||'',workDate:r.WorkDate,startTime:r.StartTime,endTime:r.EndTime,claimType:r.ClaimType,workdayKind:r.WorkdayKind,minutes:r.RequestedMinutes,units:r.Units,reason:r.Reason,lateReason:r.LateReason,payrollPeriod:r.PayrollPeriod,appliedRate:r.AppliedRate,amount:r.Amount,status:r.Status,version:r.Version,submittedAt:r.SubmittedAt,...projectInfo(c.data,String(r.RequestId)),canApprove:canDecide(c,r)&&!c.data.rows.Cycles.some(cycle=>cycle.PayrollPeriod===r.PayrollPeriod&&cycle.Status!=='Open'),...requestCapabilities(c,r),history:requestHistory(c,r),rejections:rejectionHistory(c.data,r)};
}
export function overview(c:Context){
  requireEmployee(c.profile);
  const own=c.data.rows.Requests.filter(r=>r.EmployeeId===c.profile.employeeId);
  const inbox=c.data.rows.Requests.filter(r=>canDecide(c,r));
  return {submissionPeriod:submissionPeriod(c.now||new Date()),profile:c.profile,own:own.map(r=>publicRow(c,r)),inbox:inbox.map(r=>publicRow(c,r)),projectCatalog:projectCatalog(c.data),projectCatalogConfigured:projectLedger(c.data).projects.size>0,year:Number(c.profile.asOf.slice(0,4))};
}
function cyclePeriod(period:string){const [y,m]=period.split('-').map(Number);return {period,start:new Date(Date.UTC(y,m-2,26)).toISOString().slice(0,10),end:period+'-25'};}
function cycle(now:Date){
  const period=submissionPeriod(now);
  if(!YEAR.test(period.slice(0,4)))deny('ot_year_not_configured',409);
  return cyclePeriod(period);
}
function money(value:unknown){const s=String(value??'');if(!/^\d+(\.\d{1,2})?$/.test(s))deny('ot_rate_invalid',409);const [whole,decimal='']=s.split('.'),out=Number(whole)*100+Number(decimal.padEnd(2,'0'));if(!Number.isSafeInteger(out)||out<0||out>100000000)deny('ot_rate_invalid',409);return out;}
function rateAt(c:Context,workDate:string,kind:string){
  const rates=optionalRows(c.master,'OTRates',['EmployeeId','EffectiveFrom','EffectiveTo','HourlyRate','ProvincialWeekdayRate','ProvincialHolidayRate'],['InternationalDailyRate']);
  const found=rates.filter(r=>text(r.EmployeeId)===c.profile.employeeId).filter(r=>date(r.EffectiveFrom,Boolean(c.master.properties.date1904))<=workDate&&(!r.EffectiveTo||date(r.EffectiveTo,Boolean(c.master.properties.date1904))>=workDate));
  if(found.length!==1)deny('ot_rate_missing',409);
  const key=kind==='PROV_WEEKDAY'?'ProvincialWeekdayRate':kind==='PROV_HOLIDAY'?'ProvincialHolidayRate':'HourlyRate';
  if(kind==='INTERNATIONAL'&&Object.hasOwn(found[0],'InternationalDailyRate'))return money(scalar(found[0].InternationalDailyRate));
  return money(scalar(found[0][key]))*(kind==='INTERNATIONAL'?8:1);
}
const parseTime=(value:string)=>{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))deny('ot_time_invalid');return Number(value.slice(0,2))*60+Number(value.slice(3));};
export function preview(c:Context,input:Record<string,unknown>,now:Date,editing?:RecordRow){
  requireEmployee(c.profile);
  exactKeys(input,['action','workDate','claimType','workdayKind','startTime','endTime','overnight','reason','lateReason','projectId']);
  const project=selectProject(c.data,input.projectId,editing?String(editing.RequestId):undefined);
  const workDate=inputText(input.workDate,false,10);iso(workDate);
  if(workDate>today(now)||!DAY.test(workDate))deny('ot_work_date_invalid');
  const workJob=jobAt(c,c.profile.employeeId,workDate);
  const currentCycle=editing?cyclePeriod(String(editing.PayrollPeriod)):cycle(now),newPolicy=currentCycle.period>=NEW_POLICY_PERIOD;
  const kind=String(input.claimType);if(!(newPolicy?POLICY_CLAIMS:LEGACY_CLAIMS).includes(kind)||!['Weekday','Holiday'].includes(String(input.workdayKind)))deny('ot_input_invalid');
  if(input.overnight!==undefined&&typeof input.overnight!=='boolean')deny('ot_input_invalid');
  let minutes=0,startTime='',endTime='';
  if(isTimed(kind)){
    startTime=inputText(input.startTime,false,5);endTime=inputText(input.endTime,false,5);
    minutes=parseTime(endTime)-parseTime(startTime)+(input.overnight===true?1440:0);
    if(minutes<=0||minutes>1440||!newPolicy&&minutes%30!==0)deny('ot_time_invalid');
    if(Date.parse(workDate+'T'+startTime+':00+07:00')+minutes*60000>now.getTime())deny('ot_work_date_invalid');
  }
  const reason=inputText(input.reason),lateReason=inputText(input.lateReason??'',workDate>=currentCycle.start);
  const existing=c.data.rows.Cycles.filter(r=>r.PayrollPeriod===currentCycle.period);
  if(existing.length>1||existing.some(r=>r.StartDate!==currentCycle.start||r.EndDate!==currentCycle.end||r.TimeZone!=='Asia/Bangkok'||r.Status!=='Open'))deny('ot_cycle_closed',409);
  let payable=minutes;
  if(newPolicy){
    if(kind==='OT_WEEKDAY'){if(input.workdayKind!=='Weekday')deny('ot_policy_day_invalid');payable=weekdayPayableMinutes(parseTime(startTime),minutes);}
    if(kind==='OT_HOLIDAY_HOUR'||kind==='OT_HOLIDAY_DAY'){if(input.workdayKind!=='Holiday')deny('ot_policy_day_invalid');if(kind==='OT_HOLIDAY_HOUR'&&minutes>360||kind==='OT_HOLIDAY_DAY'&&minutes<=360)deny('ot_holiday_threshold');}
    if((kind==='OT_WEEKDAY'||kind==='OT_HOLIDAY_HOUR')&&(payable<=0||payable%30!==0))deny('ot_payable_time_invalid');
  }
  const hourly=kind==='OT'||kind==='OT_WEEKDAY'||kind==='OT_HOLIDAY_HOUR',units=hourly?payable/60:1;
  const cents=newPolicy?policyRateAt(c.data,c.profile.employeeId,currentCycle.period,kind):rateAt(c,workDate,kind),amount=cents*units;
  if(!Number.isSafeInteger(amount))deny('ot_rate_invalid',409);
  // Routing is derived server-side from current configured manager, never input.
  // Managers' actual Entra Senior/CEO role is checked again when deciding.
  const self=c.profile.effectiveRoles.includes('CEO');
  const assignment=assignmentAt(c,c.profile.employeeId,c.profile.asOf);
  const managerId=self?c.profile.employeeId:assignment.approverId;
  const boss=managerId?resolveEmployee(c,managerId):null;
  if(!self&&(!boss||boss.id===c.profile.employeeId||text(jobAt(c,boss.id,c.profile.asOf).Grade)!=='Senior'))deny('ot_approver_missing',409);
  const start=minutes?Date.parse(workDate+'T'+startTime+':00+07:00'):0;
  for(const r of c.data.rows.Requests.filter(r=>r.EmployeeId===c.profile.employeeId&&!['Rejected','Cancelled'].includes(String(r.Status))&&r.RequestId!==editing?.RequestId)){
    if(isTimed(kind)&&isTimed(r.ClaimType)){
      const oldStart=Date.parse(String(r.WorkDate)+'T'+String(r.StartTime)+':00+07:00'),oldEnd=oldStart+Number(r.RequestedMinutes)*60000;
      if(!Number.isFinite(oldStart)||!Number.isFinite(oldEnd))deny('ot_data_invalid',503);
      if(start<oldEnd&&start+minutes*60000>oldStart)deny('ot_overlap',409);
    }else if(r.ClaimType===kind&&r.WorkDate===workDate)deny('ot_duplicate',409);
  }
  return {project,workDate,claimType:kind,workdayKind:kind==='PROV_WEEKDAY'?'Weekday':kind==='PROV_HOLIDAY'?'Holiday':String(input.workdayKind),startTime,endTime,minutes,units,reason,lateReason,rate:cents/100,amount:amount/100,cycle:currentCycle,cycleId:existing[0]?.CycleId||'cycle-'+currentCycle.period,managerId,self,grade:text(workJob.Grade),assignment};
}

function submissionChanges(c:Context,p:ReturnType<typeof preview>,key:string,requestId:string,stamp:string,batchId:string,eventId:string):Mutation[]{
  const changes:Mutation[]=[...projectLinkChanges(c.data,requestId,p.project,key,c.identity.objectId,stamp,'Submission',1,createHash('sha256').update(eventId).digest('hex'))];
    if(!c.data.rows.Cycles.some(r=>r.CycleId===p.cycleId))changes.push({sheet:'Cycles',values:{CycleId:p.cycleId,PayrollPeriod:p.cycle.period,StartDate:p.cycle.start,EndDate:p.cycle.end,TimeZone:'Asia/Bangkok',PolicyVersion:SUBMISSION_POLICY,Status:'Open'}});
    changes.push({sheet:'Requests',values:{RequestId:requestId,BatchId:batchId,EmployeeId:c.profile.employeeId,WorkDate:p.workDate,WorkdayKind:p.workdayKind,StartTime:p.startTime,EndTime:p.endTime,ClaimType:p.claimType,RequestedMinutes:p.minutes,Units:p.units,Reason:p.reason,LateReason:p.lateReason,CycleId:p.cycleId,PayrollPeriod:p.cycle.period,SourceWorkYear:Number(p.workDate.slice(0,4)),SubmittedAt:stamp,AssignedApproverId:p.managerId,AppliedRate:p.rate,Amount:p.amount,Status:p.self?'ManagerApproved':'PendingManager',Version:1,IdempotencyKey:key}});
    changes.push(...appendAssignment(key,requestId,{schema:12,kind:'Route',revision:1,actor:c.identity.objectId,createdAt:stamp,employeeId:c.profile.employeeId,approverId:p.managerId,grade:c.profile.grade as 'Junior'|'Senior',department:c.profile.department,scope:p.assignment.scope,assignmentRevision:p.assignment.revision}));
    if(p.self)changes.push({sheet:'Approvals',values:{ApprovalId:'approval-'+key,RequestId:requestId,RequestVersion:1,Stage:'Manager',ActorObjectId:c.identity.objectId,Decision:'Approved',Comment:'CEO self-approval per policy',CreatedAt:stamp}});
    changes.push({sheet:'AuditLog',values:{EventId:eventId,ActorObjectId:c.identity.objectId,RequestId:requestId,Action:p.self?'SubmittedAndCEOSelfApproved':'Submitted',CreatedAt:stamp,SourceVersion:1}});
  return changes;
}
export async function mutate(c:Context,store:Store,input:Record<string,unknown>,key:string,now:Date){
  requireEmployee(c.profile);
  if(!uuid.test(key))deny('idempotency_key_required');
  if(['previewEdit','edit','previewCancel','cancel'].includes(String(input.action)))return changeRequest(c,store,input,key,now);
  if(input.action==='submitBatch')return submitBatch(c,store,input,key,now);
  if(input.action==='approveBatch')return approveBatch(c,store,input,key,now);
  const canonical=JSON.stringify(Object.fromEntries(Object.entries(input).sort(([a],[b])=>a.localeCompare(b))));
  const operation=createHash('sha256').update(c.identity.objectId+'\n'+canonical).digest('hex');
  const eventId='v03-'+key.toLowerCase()+'-'+operation;
  const keyPrefix='v03-'+key.toLowerCase()+'-';
  const prior=c.data.rows.AuditLog.find(r=>String(r.EventId).startsWith(keyPrefix));
  if(prior){if(prior.EventId!==eventId||prior.ActorObjectId!==c.identity.objectId)deny('idempotency_conflict',409);return {requestId:prior.RequestId,replayed:true};}
  const stamp=now.toISOString(),changes:Mutation[]=[];let requestId:string;
  if(input.action==='submit'){
    const p=preview(c,input,now);requestId='ot-'+key.toLowerCase();
    if(c.data.rows.Requests.some(r=>r.RequestId===requestId))deny('idempotency_conflict',409);
    changes.push(...submissionChanges(c,p,key,requestId,stamp,'batch-'+key,eventId));
  }else if(input.action==='decide'){
    exactKeys(input,['action','requestId','version','decision','comment']);requestId=inputText(input.requestId,false,80);
    const r=c.data.rows.Requests.find(r=>r.RequestId===requestId);
    // Return the same denial for nonexistent and inaccessible records.
    if(!r||!canDecide(c,r))deny('ot_decision_not_allowed',403);
    if(c.data.rows.Cycles.some(cycle=>cycle.PayrollPeriod===r.PayrollPeriod&&cycle.Status!=='Open'))deny('ot_cycle_closed',409);
    if(!Number.isSafeInteger(input.version)||input.version!==r.Version)deny('ot_version_changed',409);
    if(!['Approved','Rejected'].includes(String(input.decision)))deny('ot_input_invalid');
    const comment=inputText(input.comment??'',input.decision!=='Rejected');
    const version=Number(r.Version)+1;
    changes.push({sheet:'Requests',row:r._row,values:{Status:input.decision==='Approved'?'ManagerApproved':'Rejected',Version:version}});
    changes.push({sheet:'Approvals',values:{ApprovalId:'approval-'+key,RequestId:requestId,RequestVersion:version,Stage:'Manager',ActorObjectId:c.identity.objectId,Decision:String(input.decision),Comment:comment,CreatedAt:stamp}});
    changes.push({sheet:'AuditLog',values:{EventId:eventId,ActorObjectId:c.identity.objectId,RequestId:requestId,Action:String(input.decision),CreatedAt:stamp,SourceVersion:version}});
  }else return deny('ot_input_invalid');
  const next=await patchOT(c.snapshot.bytes,c.data,changes);
  // Reparse the complete result before sending ANY bytes to the provider.
  projectLedger(await readOT(next));
  await store.save(c.snapshot,next);
  return {requestId,replayed:false};
}

// Validate the complete selection before one conditional save. Approval proof
// remains per request/version so HR and existing notifications need no bypass.
async function approveBatch(c:Context,store:Store,input:Record<string,unknown>,key:string,now:Date){
  exactKeys(input,['action','items','comment']);
  if(!Array.isArray(input.items)||input.items.length<1||input.items.length>50)deny('ot_approval_batch_invalid');
  const items=input.items.map(value=>{
    if(!value||typeof value!=='object'||Array.isArray(value))deny('ot_approval_batch_invalid');
    const item=value as Record<string,unknown>;exactKeys(item,['requestId','version']);
    if(typeof item.requestId!=='string'||!item.requestId||item.requestId.length>80||!Number.isSafeInteger(item.version)||Number(item.version)<1||Number(item.version)>=Number.MAX_SAFE_INTEGER)deny('ot_approval_batch_invalid');
    return {requestId:item.requestId,version:Number(item.version)};
  }).sort((a,b)=>a.requestId.localeCompare(b.requestId));
  if(new Set(items.map(i=>i.requestId)).size!==items.length)deny('ot_approval_batch_invalid');
  const comment=inputText(input.comment??'',true),batchId='approval-batch30-'+key.toLowerCase(),prefix='v30-approve-'+key.toLowerCase()+'-';
  const digest=createHash('sha256').update(JSON.stringify({actor:c.identity.objectId,items,comment})).digest('hex'),eventId=prefix+digest;
  const proofId=(id:string)=>'approval30-'+key.toLowerCase()+'-'+createHash('sha256').update(id).digest('hex').slice(0,20);
  const prior=c.data.rows.AuditLog.filter(a=>String(a.EventId).startsWith(prefix));
  if(prior.length){
    if(prior.length!==1||prior[0].EventId!==eventId||prior[0].ActorObjectId!==c.identity.objectId)deny('idempotency_conflict',409);
    if(prior[0].RequestId!==batchId||prior[0].Action!=='BatchApproved:'+items.length||prior[0].SourceVersion!==items.length)deny('ot_approval_batch_evidence_invalid',503);
    for(const i of items){
      const proof=c.data.rows.Approvals.filter(a=>a.ApprovalId===proofId(i.requestId));
      if(proof.length!==1||proof[0].RequestId!==i.requestId||proof[0].RequestVersion!==i.version+1||proof[0].Stage!=='Manager'||proof[0].ActorObjectId!==c.identity.objectId||proof[0].Decision!=='Approved'||proof[0].Comment!==comment)deny('ot_approval_batch_evidence_invalid',503);
    }
    return {batchId,operation:key.toLowerCase(),count:items.length,requestIds:items.map(i=>i.requestId),replayed:true};
  }
  const stamp=now.toISOString(),changes:Mutation[]=[];
  for(const i of items){
    const r=c.data.rows.Requests.find(r=>r.RequestId===i.requestId);
    if(!r||!canDecide(c,r))deny('ot_decision_not_allowed',403);
    if(c.data.rows.Cycles.some(cycle=>cycle.PayrollPeriod===r.PayrollPeriod&&cycle.Status!=='Open'))deny('ot_cycle_closed',409);
    if(r.Version!==i.version)deny('ot_version_changed',409);
    changes.push({sheet:'Requests',row:r._row,values:{Status:'ManagerApproved',Version:i.version+1}});
    changes.push({sheet:'Approvals',values:{ApprovalId:proofId(i.requestId),RequestId:i.requestId,RequestVersion:i.version+1,Stage:'Manager',ActorObjectId:c.identity.objectId,Decision:'Approved',Comment:comment,CreatedAt:stamp}});
    changes.push({sheet:'AuditLog',values:{EventId:'v30-row-'+proofId(i.requestId),ActorObjectId:c.identity.objectId,RequestId:i.requestId,Action:'Approved',CreatedAt:stamp,SourceVersion:i.version+1}});
  }
  changes.push({sheet:'AuditLog',values:{EventId:eventId,ActorObjectId:c.identity.objectId,RequestId:batchId,Action:'BatchApproved:'+items.length,CreatedAt:stamp,SourceVersion:items.length}});
  const next=await patchOT(c.snapshot.bytes,c.data,changes);await readOT(next);await store.save(c.snapshot,next);
  return {batchId,operation:key.toLowerCase(),count:items.length,requestIds:items.map(i=>i.requestId),replayed:false};
}

// One conditional workbook save for the entire batch. Every row is validated
// against both committed requests and earlier rows in this same draft.
async function submitBatch(c:Context,store:Store,input:Record<string,unknown>,key:string,now:Date){
  exactKeys(input,['action','items']);
  if(!Array.isArray(input.items)||input.items.length<1||input.items.length>20)deny('ot_batch_size');
  const items=input.items as unknown[];
  for(const item of items)if(!item||typeof item!=='object'||Array.isArray(item))deny('ot_input_invalid');
  const canonical=JSON.stringify(items.map(item=>Object.fromEntries(Object.entries(item as Record<string,unknown>).sort(([a],[b])=>a.localeCompare(b)))));
  const operation=createHash('sha256').update(c.identity.objectId+'\n'+canonical).digest('hex');
  const batchId='batch15-'+key.toLowerCase(),prefix='v15-batch-'+key.toLowerCase()+'-',eventId=prefix+operation;
  const prior=c.data.rows.AuditLog.find(r=>String(r.EventId).startsWith(prefix));
  const requestIds=items.map((_,i)=>'ot15-'+key.toLowerCase()+'-'+(i+1));
  if(prior){
    if(prior.EventId!==eventId||prior.ActorObjectId!==c.identity.objectId)deny('idempotency_conflict',409);
    const committed=c.data.rows.Requests.filter(r=>r.BatchId===batchId);
    if(prior.RequestId!==batchId||prior.SourceVersion!==items.length||committed.length!==items.length||requestIds.some(id=>!committed.some(r=>r.RequestId===id&&r.EmployeeId===c.profile.employeeId)))deny('ot_batch_evidence_invalid',503);
    return {batchId,requestIds,count:items.length,replayed:true};
  }
  if(c.data.rows.Requests.some(r=>r.BatchId===batchId||requestIds.includes(String(r.RequestId))))deny('idempotency_conflict',409);
  const shadow:Context={...c,data:{...c.data,rows:{...c.data.rows,Requests:[...c.data.rows.Requests],Cycles:[...c.data.rows.Cycles]}}};
  const stamp=now.toISOString(),changes:Mutation[]=[];
  for(let i=0;i<items.length;i++){
    try{
      const row=items[i] as Record<string,unknown>;
      exactKeys(row,['workDate','claimType','workdayKind','startTime','endTime','overnight','reason','lateReason','projectId']);
      const p=preview(shadow,{...row,action:'submit'},now),hex=createHash('sha256').update('ot15:'+key.toLowerCase()+':'+i).digest('hex');
      const rowKey=hex.slice(0,8)+'-'+hex.slice(8,12)+'-4'+hex.slice(13,16)+'-a'+hex.slice(17,20)+'-'+hex.slice(20,32);
      const updates=submissionChanges(shadow,p,rowKey,requestIds[i],stamp,batchId,'v15-row-'+rowKey+'-'+operation.slice(0,16));
      changes.push(...updates);
      for(const update of updates)if(update.sheet==='Requests'||update.sheet==='Cycles')shadow.data.rows[update.sheet].push({...update.values,_row:-i-1});
    }catch(error){if(error instanceof ApiError)Object.assign(error,{batchRow:i+1});throw error;}
  }
  changes.push({sheet:'AuditLog',values:{EventId:eventId,ActorObjectId:c.identity.objectId,RequestId:batchId,Action:'BatchSubmitted:'+items.length,CreatedAt:stamp,SourceVersion:items.length}});
  const next=await patchOT(c.snapshot.bytes,c.data,changes);const checked=await readOT(next);ledger(checked);projectLedger(checked);
  await store.save(c.snapshot,next);
  return {batchId,requestIds,count:items.length,replayed:false};
}
