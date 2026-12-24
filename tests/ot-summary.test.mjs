import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT} from 'jose';
import {now,seconds,hr,ceo,other,key,key2,error,memory,input} from './review-fixture.mjs';
import {context} from '../build/server/ot.js';
import {verifyReview} from '../build/server/review.js';
import {summaryAccess,summaryOverview,mutateSummary} from '../build/server/ot-summary.js';
import {readOT,patchOT,FIELDS} from '../build/server/ot-workbook.js';
import {handle} from '../build/server/routes.js';
import {settings,TENANT_ID,API_CLIENT_ID,SPA_CLIENT_ID} from '../build/server/config.js';
import {memory as payrollMemory} from './payroll-fixture.mjs';
import {payrollContext,payrollOverview} from '../build/server/payroll.js';
const key3='cccccccc-cccc-4ccc-8ccc-cccccccccccc',key4='dddddddd-dddd-4ddd-8ddd-dddddddddddd',key5='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
async function ready(){const m=await memory();await verifyReview(await context(hr,m.store,now),m.store,input(),key,now);return m;}
const view=async(m,actor=hr)=>summaryOverview(await context(actor,m.store,now),'2026-11');
const submit=(v,extra={})=>({action:'submit',period:'2026-11',sourceVersion:v.sourceVersion,comment:'Checked company OT',...extra});
const decide=(v,action='confirm',extra={})=>({action,period:'2026-11',sourceVersion:v.sourceVersion,batchId:v.latest.batchId,revision:v.latest.revision,contentHash:v.latest.contentHash,comment:'',...extra});
async function send(m,k=key2){return mutateSummary(await context(hr,m.store,now),m.store,submit(await view(m)),k,now);}
async function update(m,changes){const c=await context(hr,m.store,now);await m.store.save(c.snapshot,await patchOT(c.snapshot.bytes,c.data,changes));}

test('HR submits a whole-period frozen OT snapshot and work-date departments without changing any request or HR decision',async()=>{
 const m=await ready(),before=await readOT(m.bytes),calls=[],store={...m.store,read:async name=>{calls.push(name);return m.store.read(name);}},c=await context(hr,store,now),v=summaryOverview(c,'2026-11');
 assert.equal(v.canSubmit,true);assert.equal(v.currentTotals.amountCents,30000);assert.equal(v.currentTotals.count,2);
 await mutateSummary(c,store,submit(v),key2,now);const after=await readOT(m.bytes),f=await view(m);
 assert.equal(f.latest.status,'SubmittedToCEO');assert.equal(f.latest.current,true);assert.equal(f.canSubmit,false);assert.equal(f.latest.records[1].department,'Old department');assert.equal(f.latest.totals.amountCents,30000);
 assert.deepEqual(after.rows.Requests,before.rows.Requests);assert.deepEqual(after.rows.Approvals,before.rows.Approvals);assert.equal(after.rows.ReviewBatches[0].Status,'HRVerified');assert.equal(after.rows.ReviewBatches[1].ConfirmedBy,'');
 assert.ok(calls.every(n=>n==='MasterData.xlsx'||n==='OT_Data_2026.xlsx'));
 for(const value of ['SECRET_BANK','SECRET_SALARY','SECRET_NATIONAL_ID',other.objectId,hr.objectId])assert.equal(JSON.stringify(f).includes(value),false);
});
test('CEO confirms exactly the submitted revision once, retaining snapshot and all per-request versions',async()=>{
 const m=await ready();await send(m);const before=await readOT(m.bytes),v=await view(m,ceo),payload=before.rows.ReviewBatches[1].RequestVersions;
 assert.equal(v.canConfirm,true);await mutateSummary(await context(ceo,m.store,now),m.store,decide(v),key3,now);
 const after=await readOT(m.bytes),f=await view(m,ceo);assert.equal(f.latest.status,'CEOConfirmed');assert.equal(f.canConfirm,false);assert.equal(f.latest.totals.amountCents,30000);
 assert.equal(after.rows.ReviewBatches[1].ConfirmedBy,ceo.objectId);assert.equal(after.rows.ReviewBatches[1].ConfirmedAt,now.toISOString());assert.equal(after.rows.ReviewBatches[1].RequestVersions,payload);
 assert.deepEqual(after.rows.Requests,before.rows.Requests);assert.deepEqual(after.rows.Approvals,before.rows.Approvals);assert.equal(after.rows.AuditLog.at(-1).Action,'SummaryConfirmed');
 assert.equal((await mutateSummary(await context(ceo,m.store,now),m.store,decide(v),key3,now)).replayed,true);
});
test('roles, Active binding and invalid actions cannot cross HR submit and CEO confirm boundaries',async()=>{
 const m=await ready(),v=await view(m),c=await context(hr,m.store,now);
 for(const roles of [[],['Junior'],['Senior']])assert.throws(()=>summaryAccess({...hr,roles}),error('summary_not_allowed'));
 await assert.rejects(()=>mutateSummary({...c,identity:ceo},m.store,submit(v),key2,now),error('summary_not_allowed'));
 for(const action of [undefined,'read','pay','close',['submit']])await assert.rejects(()=>mutateSummary(c,m.store,submit(v,{action}),key2,now),error('summary_input_invalid'));
 await send(m);const f=await view(m);await assert.rejects(async()=>mutateSummary(await context(hr,m.store,now),m.store,decide(f),key3,now),error('summary_not_allowed'));
 const inactive=await memory({inactiveHR:true});await assert.rejects(()=>context(hr,inactive.store,now),error('employee_not_active'));
});
test('pending manager and pending HR work blocks whole-period submission; rejected rows remain visible and excluded from amount',async()=>{
 const m=await memory(),v=await view(m);assert.equal(v.blocked,2);assert.equal(v.canSubmit,false);
 await assert.rejects(async()=>mutateSummary(await context(hr,m.store,now),m.store,submit(v),key2,now),error('summary_not_ready'));assert.equal(m.saves,0);
 const c=await context(hr,m.store,now);c.data.rows.Requests[0].Status='PendingManager';assert.equal(summaryOverview(c,'2026-11').blocked,2);
 const rejected=await memory({status:'Rejected'}),rv=await view(rejected);assert.equal(rv.currentTotals.amountCents,0);assert.equal(rv.currentTotals.rejected,2);assert.equal(rv.currentTotals.count,0);
});
test('HR status alone, duplicate approvals, wrong actor/version and changed batch totals cannot support a summary',async()=>{
 const m=await ready();for(const kind of ['missing','duplicate','actor','version','totals','fractionalMoney']){
  const c=await context(hr,m.store,now);if(kind==='missing')c.data.rows.Approvals=c.data.rows.Approvals.filter(a=>a.Stage!=='HR');if(kind==='duplicate')c.data.rows.Approvals.push({...c.data.rows.Approvals.find(a=>a.Stage==='HR')});if(kind==='actor')c.data.rows.ReviewBatches[0].SubmittedBy=ceo.objectId;if(kind==='version')c.data.rows.Requests[0].Version++;if(kind==='totals')c.data.rows.ReviewBatches[0].TotalsSnapshot=JSON.stringify({count:2,amountCents:1,otMinutes:180});
  if(kind==='fractionalMoney')c.data.rows.Requests[0].Amount=150.001;
  assert.throws(()=>summaryOverview(c,'2026-11'),error(kind==='fractionalMoney'?'ot_data_invalid':'summary_evidence_invalid'));
 }
});
test('new OT does not enter an old summary; CEO must wait for a fresh complete revision',async()=>{
 const m=await ready();await send(m);const old=await view(m,ceo),c=await context(hr,m.store,now),original=c.data.rows.Requests[0];
 await update(m,[{sheet:'Requests',values:{...Object.fromEntries(Object.entries(original).filter(([k])=>k!=='_row')),RequestId:'ot-added',Status:'PendingManager',Version:1}}]);
 const stale=await view(m,ceo);assert.equal(stale.latest.current,false);assert.equal(stale.latest.records.length,2);assert.equal(stale.latest.totals.amountCents,30000);assert.equal(stale.blocked,1);assert.equal(stale.canConfirm,false);
 await assert.rejects(async()=>mutateSummary(await context(ceo,m.store,now),m.store,decide(old),key3,now),error('summary_source_changed'));
 await assert.rejects(async()=>mutateSummary(await context(ceo,m.store,now),m.store,decide(stale),key3,now),error('summary_changed'));
 const fresh=await context(hr,m.store,now),added=fresh.data.rows.Requests.find(r=>r.RequestId==='ot-added');
 await update(m,[{sheet:'Requests',row:added._row,values:{Status:'HRVerified',Version:2}},{sheet:'Approvals',values:{ApprovalId:'added-hr',RequestId:'ot-added',RequestVersion:2,Stage:'HR',Decision:'Verified',ActorObjectId:hr.objectId}},{sheet:'ReviewBatches',values:{BatchId:'hr-added',PayrollPeriod:'2026-11',Revision:3,RequestVersions:JSON.stringify([{requestId:'ot-added',sourceVersion:1,verifiedVersion:2}]),TotalsSnapshot:JSON.stringify({count:1,amountCents:15000,otMinutes:90}),Status:'HRVerified',SubmittedBy:hr.objectId}}]);
 await send(m,key4);const final=await view(m,ceo);assert.equal(final.latest.records.length,3);assert.equal(final.latest.totals.amountCents,45000);assert.equal(final.history[0].status,'Superseded');assert.equal(final.canConfirm,true);
 const data=await readOT(m.bytes);assert.equal(data.rows.ReviewBatches.find(b=>b.BatchId===old.latest.batchId).RequestVersions,(await readOT(c.snapshot.bytes)).rows.ReviewBatches.find(b=>b.BatchId===old.latest.batchId).RequestVersions);
});
test('CEO return requires a reason and HR resubmits as a new revision while preserving the original snapshot',async()=>{
 const m=await ready();await send(m);const v=await view(m,ceo),before=await readOT(m.bytes);
 await assert.rejects(async()=>mutateSummary(await context(ceo,m.store,now),m.store,decide(v,'return'),key3,now),error('summary_input_invalid'));
 await mutateSummary(await context(ceo,m.store,now),m.store,decide(v,'return',{comment:'Please check dates'}),key3,now);
 let returned=await view(m);assert.equal(returned.latest.status,'Returned');assert.equal(returned.latest.returnReason,'Please check dates');assert.equal(returned.canSubmit,true);assert.equal(returned.latest.confirmedAt,'');
 await send(m,key4);const f=await view(m,ceo);assert.equal(f.latest.status,'SubmittedToCEO');assert.ok(f.latest.revision>v.latest.revision);assert.equal(f.history[0].status,'Superseded');
 assert.equal((await readOT(m.bytes)).rows.ReviewBatches[1].RequestVersions,before.rows.ReviewBatches[1].RequestVersions);
});
test('same-key retries bind action, actor and canonical fields and do not add duplicate summaries',async()=>{
 const m=await ready(),v=await view(m),body=submit(v);await mutateSummary(await context(hr,m.store,now),m.store,body,key2,now);const n=m.saves;
 assert.equal((await mutateSummary(await context(hr,m.store,now),m.store,{comment:body.comment,sourceVersion:body.sourceVersion,period:body.period,action:body.action},key2,now)).replayed,true);assert.equal(m.saves,n);
 await assert.rejects(async()=>mutateSummary(await context(hr,m.store,now),m.store,{...body,comment:'changed'},key2,now),error('idempotency_conflict'));
 const c=await context(hr,m.store,now);await assert.rejects(()=>mutateSummary({...c,identity:{...ceo,roles:['HR']}},m.store,body,key2,now),error('idempotency_conflict'));
 await assert.rejects(()=>send(m,key3),error('summary_already_submitted'));
});
test('simultaneous submissions cannot overwrite a prior save; unknown parts and every untouched XML part survive',async()=>{
 const m=await ready(),a=await context(hr,m.store,now),b=await context(hr,m.store,now),v=summaryOverview(a,'2026-11'),before=await JSZip.loadAsync(m.bytes);
 await mutateSummary(a,m.store,submit(v),key2,now);await assert.rejects(()=>mutateSummary(b,m.store,submit(v),key3,now),error('workbook_changed'));
 const after=await JSZip.loadAsync(m.bytes);for(const name of Object.keys(before.files).filter(n=>!n.endsWith('/')&&!/xl\/(worksheets\/sheet[45]\.xml|tables\/table[45]\.xml)/.test(n)))assert.deepEqual(await after.file(name).async('nodebuffer'),await before.file(name).async('nodebuffer'),name);
 assert.equal((await view(m)).history.length,1);
});
test('closed cycles, paid requests, forged fields, corrupt frozen data and invalid money are rejected',async()=>{
 const m=await ready(),c=await context(hr,m.store,now),v=summaryOverview(c,'2026-11');
 for(const patch of [{amountCents:0},{status:'CEOConfirmed'},{actor:ceo.objectId},{items:[]},{comment:'=formula'},{comment:'x'.repeat(201)}])await assert.rejects(()=>mutateSummary(c,m.store,submit(v,patch),key2,now),error('summary_input_invalid'));
 c.data.rows.Cycles.push({PayrollPeriod:'2026-11',Status:'Closed'});await assert.rejects(()=>mutateSummary(c,m.store,submit(v),key2,now),error('summary_period_closed'));c.data.rows.Cycles=[];
 c.data.rows.Requests[0].Status='Paid';await assert.rejects(()=>mutateSummary(c,m.store,submit(v),key2,now),error('summary_period_closed'));
 await send(m);const f=await context(hr,m.store,now);f.data.rows.ReviewBatches.at(-1).RequestVersions='s07:invalid';assert.throws(()=>summaryOverview(f,'2026-11'),error('summary_data_invalid'));
});
test('confirmed company summary is not counted as a second HR evidence batch in Payroll and never touches Payroll bytes',async()=>{
 const m=await payrollMemory({partial:false});let version=1;const original=m.bytes['Payroll_Data_2026.xlsx'],master=m.bytes['MasterData.xlsx'];
 const store={read:async name=>({name,id:name,etag:String(version),bytes:m.bytes[name]}),save:async(before,next)=>{assert.equal(before.etag,String(version));assert.equal(before.name,'OT_Data_2026.xlsx');m.bytes[before.name]=next;version++;}};
 let c=await context(hr,store,now),pending=c.data.rows.Requests.find(r=>r.Status==='ManagerApproved');
 await store.save(c.snapshot,await patchOT(c.snapshot.bytes,c.data,[{sheet:'Approvals',values:{ApprovalId:'manager-existing',RequestId:pending.RequestId,RequestVersion:pending.Version,Stage:'Manager',Decision:'Approved',ActorObjectId:(await import('./payroll-fixture.mjs')).ceo.objectId}}]));
 const actors=await import('./payroll-fixture.mjs');await verifyReview(await context(actors.hr,store,now),store,{action:'verify',period:'2026-11',items:[{requestId:pending.RequestId,version:pending.Version}],comment:''},key,now);
 c=await context(actors.hr,store,now);let v=summaryOverview(c,'2026-11');await mutateSummary(c,store,submit(v),key2,now);c=await context(actors.ceo,store,now);v=summaryOverview(c,'2026-11');await mutateSummary(c,store,decide(v),key3,now);
 const p=await payrollContext(await context(actors.ceo,store,now),store),f=payrollOverview(p,'2026-11');assert.equal(f.summary.otCents,30000);assert.equal(f.summary.pendingOT,0);assert.deepEqual(m.bytes['Payroll_Data_2026.xlsx'],original);assert.deepEqual(m.bytes['MasterData.xlsx'],master);
});
const pair=await generateKeyPair('RS256'),jwk={...await exportJWK(pair.publicKey),kid:'summary-test',alg:'RS256',use:'sig'},keys=async()=>createLocalJWKSet({keys:[jwk]});
async function signed(actor=hr){return new SignJWT({ver:'2.0',iss:`https://login.microsoftonline.com/${TENANT_ID}/v2.0`,aud:API_CLIENT_ID,tid:TENANT_ID,azp:SPA_CLIENT_ID,oid:actor.objectId,sub:'test',iat:seconds-10,nbf:seconds-10,exp:seconds+600,scp:'access_as_user',roles:actor.roles}).setProtectedHeader({alg:'RS256',kid:'summary-test'}).sign(pair.privateKey);}
test('summary HTTP route enforces signed roles and action permissions from current app roles and retains POST safeguards',async()=>{
 const m=await ready();let opened=0;const deps={configuration:()=>settings({PUBLIC_BASE_URL:'https://company-api.vercel.app'}),keys,now:()=>now,store:async()=>{opened++;return m.store;}},v=await view(m);
 const headers={Authorization:'Bearer '+await signed(),Origin:'https://company-api.vercel.app','Content-Type':'application/json','Idempotency-Key':key2};
 const req=(method='GET',query='',patch={},body=submit(v))=>new Request('https://company-api.vercel.app/api/ot-summary'+query,{method,headers:{...headers,...patch},...(method==='POST'?{body:JSON.stringify(body)}:{})});
 for(const roles of [[],['Junior'],['Senior']])assert.equal((await handle('ot-summary',req('GET','',{Authorization:'Bearer '+await signed({...hr,roles})}),deps)).status,403);
 assert.equal((await handle('ot-summary',req('GET','',{Authorization:'Bearer forged'}),deps)).status,401);
 assert.equal((await handle('ot-summary',req('POST','',{Authorization:'Bearer '+await signed(ceo)}),deps)).status,403);
 assert.equal((await handle('ot-summary',req('POST','',{},submit(v,{action:'confirm'})),deps)).status,403);
 for(const action of [undefined,'read'])assert.equal((await handle('ot-summary',req('POST','',{},submit(v,{action})),deps)).status,400);
 for(const query of ['?employeeId=emp-hr','?period=2026-11&period=2026-10','?period=2101-01'])assert.equal((await handle('ot-summary',req('GET',query),deps)).status,400);
 const noOrigin=req('POST');noOrigin.headers.delete('Origin');assert.equal((await handle('ot-summary',noOrigin,deps)).status,403);assert.equal((await handle('ot-summary',req('POST','',{'Content-Type':'text/plain'}),deps)).status,415);assert.equal(opened,7);
 const result=await handle('ot-summary',req('GET','?period=2026-11'),deps);assert.equal(result.status,200);assert.equal((await result.json()).currentTotals.amountCents,30000);assert.equal(result.headers.get('cache-control'),'private, no-store');
 assert.equal((await handle('ot-summary',req('POST'),deps)).status,200);
});
