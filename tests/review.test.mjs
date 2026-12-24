import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT} from 'jose';
import {context} from '../build/server/ot.js';
import {reviewAccess,reviewPeriod,reviewOverview,verifyReview} from '../build/server/review.js';
import {FIELDS,readOT} from '../build/server/ot-workbook.js';
import {handle} from '../build/server/routes.js';
import {TENANT_ID,API_CLIENT_ID,SPA_CLIENT_ID,settings} from '../build/server/config.js';

const now=new Date('2026-11-08T08:00:00Z'),seconds=now.getTime()/1000;
const hr={tenantId:TENANT_ID,objectId:'11111111-1111-4111-8111-111111111111',roles:['HR'],name:'HR Test',tokenVersion:'2.0',expiresAt:seconds+600};
const ceo={...hr,objectId:'22222222-2222-4222-8222-222222222222',roles:['CEO']};
const other={...hr,objectId:'33333333-3333-4333-8333-333333333333',roles:['Junior']};
const key='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',key2='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const error=code=>e=>e.code===code;
function table(book,name,headers,records=[],prefix='OT_'){
 const sheet=book.addWorksheet(name);sheet.addTable({name:prefix+name,ref:'A1',headerRow:true,columns:headers.map(name=>({name})),rows:[headers.map(()=>null),...records.map(r=>headers.map(h=>r[h]??''))]});return sheet;
}
async function memory({count=2,status='ManagerApproved',evidence=true,inactiveOwner=false,inactiveHR=false}={}){
 const master=new ExcelJS.Workbook();
 table(master,'Employees',['EmployeeId','EmployeeCode','EntraObjectId','DisplayName','Status'],[
  {EmployeeId:'emp-hr',EmployeeCode:'TEST-HR',EntraObjectId:hr.objectId,DisplayName:'HR Test',Status:inactiveHR?'Inactive':'Active'},
  {EmployeeId:'emp-ceo',EmployeeCode:'TEST-CEO',EntraObjectId:ceo.objectId,DisplayName:'CEO Test',Status:'Active'},
  {EmployeeId:'emp-other',EmployeeCode:'TEST-OTHER',EntraObjectId:other.objectId,DisplayName:'<img onerror=alert(1)>',Status:inactiveOwner?'Inactive':'Active'}
 ],'Master_');
 table(master,'EmploymentHistory',['EmployeeId','Department','Grade','ApproverEmployeeId','EffectiveFrom','EffectiveTo'],[
  {EmployeeId:'emp-hr',Department:'HR',Grade:'Junior',ApproverEmployeeId:'emp-ceo',EffectiveFrom:'2026-01-01'},
  {EmployeeId:'emp-ceo',Department:'Management',Grade:'Senior',EffectiveFrom:'2026-01-01'},
  {EmployeeId:'emp-other',Department:'Old department',Grade:'Junior',ApproverEmployeeId:'emp-ceo',EffectiveFrom:'2026-01-01',EffectiveTo:'2026-11-07'},
  {EmployeeId:'emp-other',Department:'New department',Grade:'Junior',ApproverEmployeeId:'emp-ceo',EffectiveFrom:'2026-11-08'}
 ],'Master_');
 master.addWorksheet('EmployeePrivate').addRow(['SECRET_SALARY','SECRET_BANK','SECRET_NATIONAL_ID']);
 const requests=Array.from({length:count},(_,i)=>({RequestId:'ot-test-'+i,BatchId:'original-batch',EmployeeId:i===0?'emp-hr':'emp-other',WorkDate:'2026-11-07',WorkdayKind:'Weekday',StartTime:'18:00',EndTime:'19:30',ClaimType:'OT',RequestedMinutes:90,Units:1.5,Reason:'Test <script> & reason',LateReason:'',CycleId:'cycle-2026-11',PayrollPeriod:'2026-11',SourceWorkYear:2026,SubmittedAt:'2026-11-07T14:00:00Z',AssignedApproverId:'emp-ceo',AppliedRate:100,Amount:150,Status:status,Version:2,IdempotencyKey:'original-key-'+i}));
 const approvals=evidence?requests.map((r,i)=>({ApprovalId:'manager-'+i,RequestId:r.RequestId,RequestVersion:2,Stage:'Manager',ActorObjectId:ceo.objectId,Decision:'Approved',Comment:'',CreatedAt:'2026-11-07T14:00:00Z'})):[];
 const ot=new ExcelJS.Workbook();
 for(const [name,fields]of Object.entries(FIELDS))table(ot,name,fields,name==='Requests'?requests:name==='Approvals'?approvals:[]);
 ot.addWorksheet('Notifications').addRow(['KEEP_NOTIFICATIONS']);
 const zip=await JSZip.loadAsync(await ot.xlsx.writeBuffer());zip.file('customXml/unknown.xml','<keep>UNCHANGED</keep>');
 let masterBytes=Buffer.from(await master.xlsx.writeBuffer()),bytes=await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}),version=1,saves=0;
 return {get bytes(){return bytes;},get saves(){return saves;},store:{read:async name=>({name,id:name,etag:String(version),bytes:name==='MasterData.xlsx'?masterBytes:bytes}),save:async(before,next)=>{if(before.etag!==String(version)){const e=new Error();e.code='workbook_changed';throw e;}bytes=next;version++;saves++;}}};
}
const input=(count=2)=>({action:'verify',period:'2026-11',items:Array.from({length:count},(_,i)=>({requestId:'ot-test-'+i,version:2})),comment:'Checked time and rate'});

test('HR verifies selected approved rows in one save, with frozen totals, versions and audit; no payment confirmation',async()=>{
 const m=await memory(),before=await readOT(m.bytes),result=await verifyReview(await context(hr,m.store,now),m.store,input(),key,now);
 assert.equal(m.saves,1);assert.equal(result.count,2);const data=await readOT(m.bytes);
 for(let i=0;i<2;i++){assert.equal(data.rows.Requests[i].Status,'HRVerified');assert.equal(data.rows.Requests[i].Version,3);for(const field of FIELDS.Requests.filter(f=>!['Status','Version'].includes(f)))assert.equal(data.rows.Requests[i][field],before.rows.Requests[i][field]);}
 const a=data.rows.Approvals.filter(a=>a.Stage==='HR');assert.equal(a.length,2);assert.ok(a.every(a=>a.ActorObjectId===hr.objectId&&a.RequestVersion===3&&a.Decision==='Verified'));
 assert.equal(data.rows.AuditLog.length,2);assert.ok(data.rows.AuditLog.every(a=>a.Action==='HRVerified'&&a.SourceVersion===3));
 const batch=data.rows.ReviewBatches[0];assert.equal(batch.BatchId,result.batchId);assert.equal(batch.Revision,1);assert.equal(batch.SubmittedBy,hr.objectId);assert.equal(batch.ConfirmedBy,'');assert.equal(batch.ConfirmedAt,'');
 assert.deepEqual(JSON.parse(batch.TotalsSnapshot),{count:2,amountCents:30000,otMinutes:180});assert.equal(JSON.parse(batch.RequestVersions)[1].verifiedVersion,3);
});
test('company view is HR/CEO only, safe fields only, uses work-date department and supports former employees',async()=>{
 const m=await memory({inactiveOwner:true}),c=await context(hr,m.store,now),view=reviewOverview(c,'2026-11');
 assert.equal(view.canVerify,true);assert.equal(view.records[1].department,'Old department');assert.equal(view.summary.ready,2);
 const encoded=JSON.stringify(view);for(const forbidden of ['SECRET_SALARY','SECRET_BANK','SECRET_NATIONAL_ID',ceo.objectId,other.objectId,'IdempotencyKey','ActorObjectId','EntraObjectId'])assert.equal(encoded.includes(forbidden),false);
 assert.equal(reviewOverview(await context(ceo,m.store,now),'2026-11').canVerify,false);
 for(const roles of [[],['Junior'],['Senior']])assert.throws(()=>reviewAccess({...hr,roles}),error('review_not_allowed'));
 await verifyReview(c,m.store,input(),key,now);assert.equal((await readOT(m.bytes)).rows.Requests[1].Status,'HRVerified');
});
test('CEO alone cannot verify; HR must still be an Active registered employee',async()=>{
 const m=await memory();await assert.rejects(()=>verifyReview(contextFake(ceo),m.store,input(),key,now),error('review_not_allowed'));assert.equal(m.saves,0);
 const inactive=await memory({inactiveHR:true});await assert.rejects(()=>context(hr,inactive.store,now),error('employee_not_active'));
 await assert.rejects(()=>context({...hr,objectId:'44444444-4444-4444-8444-444444444444'},m.store,now),error('employee_not_registered'));
});
function contextFake(identity){return {identity};}
test('batch retry with reordered items is idempotent; changed input or actor cannot reuse the key',async()=>{
 const m=await memory();await verifyReview(await context(hr,m.store,now),m.store,input(),key,now);
 const fresh=await context(hr,m.store,now);assert.equal((await verifyReview(fresh,m.store,{...input(),items:input().items.reverse()},key,now)).replayed,true);assert.equal(m.saves,1);
 for(const changed of [{...input(),comment:'Changed'},{...input(),items:[input().items[0]]}])await assert.rejects(()=>verifyReview(fresh,m.store,changed,key,now),error('idempotency_conflict'));
 await assert.rejects(()=>verifyReview({...fresh,identity:{...ceo,roles:['HR']}},m.store,input(),key,now),error('idempotency_conflict'));
 assert.equal((await readOT(m.bytes)).rows.ReviewBatches.length,1);
});
test('whole batch is rejected without any write when one item is stale, missing, duplicate, or in another period',async()=>{
 const m=await memory(),c=await context(hr,m.store,now),original=m.bytes;
 for(const change of [{...input(),items:[input().items[0],{requestId:'ot-test-1',version:1}]},{...input(),items:[input().items[0],{requestId:'ot-missing',version:2}]},{...input(),period:'2026-10'}])await assert.rejects(()=>verifyReview(c,m.store,change,key,now),error('review_selection_changed'));
 await assert.rejects(()=>verifyReview(c,m.store,{...input(),items:[input().items[0],input().items[0]]},key,now),error('review_input_invalid'));
 assert.equal(m.saves,0);assert.deepEqual(m.bytes,original);
});
test('pending/rejected/paid/already verified records and absent or mismatched manager evidence cannot be verified',async()=>{
 for(const status of ['PendingManager','Rejected','HRVerified','Paid']){const m=await memory({status});await assert.rejects(()=>context(hr,m.store,now).then(c=>verifyReview(c,m.store,input(),key,now)),error('review_selection_changed'));assert.equal(m.saves,0);}
 for(const mode of ['missing','wrongActor','wrongVersion','duplicate']){
  const m=await memory({evidence:mode!=='missing'}),c=await context(hr,m.store,now);
  if(mode==='wrongActor')c.data.rows.Approvals[0].ActorObjectId=other.objectId;
  if(mode==='wrongVersion')c.data.rows.Approvals[0].RequestVersion=1;
  if(mode==='duplicate')c.data.rows.Approvals.push({...c.data.rows.Approvals[0]});
  assert.equal(reviewOverview(c,'2026-11').records[0].eligible,false);await assert.rejects(()=>verifyReview(c,m.store,input(),key,now),error('review_evidence_missing'));assert.equal(m.saves,0);
 }
});
test('maximum 50 records has a readable full version snapshot and next batch receives next revision',async()=>{
 const m=await memory({count:51}),c=await context(hr,m.store,now);
 await assert.rejects(()=>verifyReview(c,m.store,input(51),key,now),error('review_input_invalid'));
 await verifyReview(c,m.store,input(50),key,now);let data=await readOT(m.bytes);assert.ok(data.rows.ReviewBatches[0].RequestVersions.length>600);assert.equal(JSON.parse(data.rows.ReviewBatches[0].RequestVersions).length,50);
 await verifyReview(await context(hr,m.store,now),m.store,{...input(),items:[{requestId:'ot-test-50',version:2}]},key2,now);data=await readOT(m.bytes);assert.equal(data.rows.ReviewBatches[1].Revision,2);assert.equal(data.rows.Requests.filter(r=>r.Status==='HRVerified').length,51);
});
test('forged totals/status/identity, malformed input, formula comments and invalid periods are rejected',async()=>{
 const m=await memory(),c=await context(hr,m.store,now);
 for(const extra of [{amount:0},{status:'Paid'},{actor:ceo.objectId},{items:[]},{items:[{...input().items[0],amount:0}]},{comment:'=HYPERLINK()'},{comment:33},{action:'pay'}])await assert.rejects(()=>verifyReview(c,m.store,{...input(),...extra},key,now),error('review_input_invalid'));
 for(const p of ['2101-01','2026-00','2026-13','2026-1',null])assert.throws(()=>reviewPeriod(p,now),error('review_period_invalid'));
 assert.equal(reviewPeriod(undefined,new Date('2026-11-25T04:59:59.999Z')),'2026-11');assert.equal(reviewPeriod(undefined,new Date('2026-11-25T05:00:00.000Z')),'2026-12');assert.equal(m.saves,0);
});
test('concurrent snapshots cannot overwrite a previously committed batch',async()=>{
 const m=await memory(),a=await context(hr,m.store,now),b=await context(hr,m.store,now);
 await verifyReview(a,m.store,{...input(),items:[input().items[0]]},key,now);
 await assert.rejects(()=>verifyReview(b,m.store,{...input(),items:[input().items[1]]},key2,now),error('workbook_changed'));
 const data=await readOT(m.bytes);assert.equal(data.rows.Requests[1].Status,'ManagerApproved');assert.equal(data.rows.ReviewBatches.length,1);
});
test('HR patch preserves notifications, cycles, unknown parts and all other untouched OOXML',async()=>{
 const m=await memory(),before=await JSZip.loadAsync(m.bytes);await verifyReview(await context(hr,m.store,now),m.store,input(),key,now);const after=await JSZip.loadAsync(m.bytes);
 for(const name of Object.keys(before.files).filter(n=>!n.endsWith('/')&&!/xl\/(worksheets\/sheet[1245]\.xml|tables\/table[1245]\.xml)/.test(n)))assert.deepEqual(await before.file(name).async('nodebuffer'),await after.file(name).async('nodebuffer'),name);
});
const pair=await generateKeyPair('RS256'),jwk={...await exportJWK(pair.publicKey),kid:'review-test',alg:'RS256',use:'sig'},keys=async()=>createLocalJWKSet({keys:[jwk]});
async function signed(identity=hr){return new SignJWT({ver:'2.0',iss:`https://login.microsoftonline.com/${TENANT_ID}/v2.0`,aud:API_CLIENT_ID,tid:TENANT_ID,azp:SPA_CLIENT_ID,oid:identity.objectId,sub:'test',iat:seconds-10,nbf:seconds-10,exp:seconds+600,scp:'access_as_user',roles:identity.roles}).setProtectedHeader({alg:'RS256',kid:'review-test'}).sign(pair.privateKey);}
test('review routes deny invalid JWT and non-HR/CEO after loading current app roles; selectors and POST protections remain enforced',async()=>{
 const m=await memory();let opened=0;const deps={configuration:()=>settings({PUBLIC_BASE_URL:'https://company-api.vercel.app'}),keys,now:()=>now,store:async()=>{opened++;return m.store;}};
 const headers={Authorization:'Bearer '+await signed(),Origin:'https://company-api.vercel.app','Content-Type':'application/json','Idempotency-Key':key};
 const request=(method='GET',query='',patch={},body=input())=>new Request('https://company-api.vercel.app/api/review'+query,{method,headers:{...headers,...patch},...(method==='POST'?{body:JSON.stringify(body)}:{})});
 assert.equal((await handle('review',request('GET','',{Authorization:'Bearer forged'}),deps)).status,401);
 for(const roles of [[],['Junior'],['Senior']])assert.equal((await handle('review',request('GET','',{Authorization:'Bearer '+await signed({...hr,roles})}),deps)).status,403);
 assert.equal((await handle('review',request('POST','',{Authorization:'Bearer '+await signed(ceo)}),deps)).status,403);assert.equal(opened,4);
 for(const q of ['?period=2026-11&period=2026-10','?employeeId=emp-hr','?period=2101-01'])assert.equal((await handle('review',request('GET',q),deps)).status,400);
 const noOrigin=request('POST');noOrigin.headers.delete('Origin');assert.equal((await handle('review',noOrigin,deps)).status,403);
 assert.equal((await handle('review',request('POST','',{'Content-Type':'text/plain'}),deps)).status,415);
 assert.equal((await handle('review',request('POST','',{}, {...input(),comment:'a'.repeat(9000)}),deps)).status,413);assert.equal(opened,4);
 const get=await handle('review',request('GET','?period=2026-11'),deps);assert.equal(get.status,200);const view=await get.json();assert.equal(view.records.length,2);assert.equal(view.canVerify,true);
 const post=await handle('review',request('POST'),deps);assert.equal(post.status,200);assert.equal((await post.json()).count,2);assert.equal(m.saves,1);
});
