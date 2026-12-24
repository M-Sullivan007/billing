import test from 'node:test';import assert from 'node:assert/strict';import ExcelJS from 'exceljs';import JSZip from 'jszip';
import {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT} from 'jose';
import {context,mutate,overview} from '../build/server/ot.js';
import {approverAccess,approverOverview,manageApprover,assignmentVersion} from '../build/server/approvers.js';
import {ledger} from '../build/server/assignment-ledger.js';import {readOT,patchOT} from '../build/server/ot-workbook.js';
import {profileEndpoint,handle} from '../build/server/routes.js';import {TENANT_ID,API_CLIENT_ID,SPA_CLIENT_ID,settings} from '../build/server/config.js';
import {memory,now,hr,ceo,s1,s2,junior,key,error,submission} from './approvers-fixture.mjs';
const ctx=(m,who=hr,time=now)=>context(who,m.store,time);
async function plan(m,{employeeId='j',approverId='s2',effectiveFrom='2026-11-09',reason='เปลี่ยนผู้รับผิดชอบ',who=hr,time=now}={}){const c=await ctx(m,who,time),input={action:'previewApprover',employeeId,approverId,effectiveFrom,reason,sourceVersion:assignmentVersion(c)},p=await manageApprover(c,m.store,input,key(1),time);return {c,input:{...input,action:'changeApprover',previewVersion:p.preview.previewVersion},preview:p.preview};}
async function change(m,options={},n=1){const p=await plan(m,options);return manageApprover(p.c,m.store,p.input,key(n),options.time||now);}
const inbox=async(m,who,time=now)=>overview(await ctx(m,who,time)).inbox.map(r=>r.requestId);

test('HR directory contains only assignment metadata, never private data, credentials, or Payroll reads',async()=>{
 const m=await memory(),v=approverOverview(await ctx(m));assert.equal(v.employees.length,5);assert.equal(v.pendingPolicy,'KeepAssigned');const data=JSON.stringify(v);
 for(const secret of ['SECRET_',hr.objectId,ceo.objectId,'MonthlySalary','BankAccount','NationalId','NEVER_READ_PAYROLL'])assert.ok(!data.includes(secret),secret);assert.ok(!m.reads.includes('Payroll_Data_2026.xlsx'));
 for(const who of [junior,s1,{...hr,roles:[]}])assert.throws(()=>approverAccess(who),error('approver_not_allowed'));approverAccess(hr);approverAccess(ceo);
});
test('preview has no side effect; a committed change is append-only, keeps Master/Payroll and untouched OOXML',async()=>{
 const m=await memory(),master=Buffer.from(m.bytes['MasterData.xlsx']),pay=Buffer.from(m.bytes['Payroll_Data_2026.xlsx']),old=await JSZip.loadAsync(m.bytes['OT_Data_2026.xlsx']);
 const p=await plan(m);assert.equal(m.saves,0);assert.equal(p.preview.previousApprover,'S1 · s1 Person');
 await assert.rejects(()=>manageApprover(p.c,m.store,{...p.input,previewVersion:'forged'},key(1),now),error('approver_source_changed'));assert.equal(m.saves,0);
 await manageApprover(p.c,m.store,p.input,key(1),now);assert.equal(m.saves,1);assert.deepEqual(master,m.bytes['MasterData.xlsx']);assert.deepEqual(pay,m.bytes['Payroll_Data_2026.xlsx']);
 const c=await ctx(m,junior);assert.equal(c.profile.approver.employeeCode,'S2');const v=approverOverview(await ctx(m));assert.equal(v.employees.find(e=>e.employeeId==='j').history.length,1);
 const updated=await JSZip.loadAsync(m.bytes['OT_Data_2026.xlsx']);for(const n of Object.keys(old.files).filter(n=>!n.endsWith('/')&&!/xl\/(worksheets\/sheet4\.xml|tables\/table4\.xml)/.test(n)))assert.deepEqual(await old.file(n).async('nodebuffer'),await updated.file(n).async('nodebuffer'),n);
});
test('old pending remains with old head; new and backfilled requests route to new head and cannot cross-approve',async()=>{
 const m=await memory();await mutate(await ctx(m,junior),m.store,submission('2026-11-07'),key(10),now);const old='ot-'+key(10),next='ot-'+key(11);
 const p=await plan(m);assert.equal(p.preview.pending.length,1);assert.equal(p.preview.pending[0].approver,'S1 · s1 Person');await manageApprover(p.c,m.store,p.input,key(1),now);
 await mutate(await ctx(m,junior),m.store,submission('2026-11-08'),key(11),now);assert.deepEqual(await inbox(m,s1),[old]);assert.deepEqual(await inbox(m,s2),[next]);
 for(const [who,id]of [[s1,next],[s2,old],[junior,old]])await assert.rejects(()=>ctx(m,who).then(c=>mutate(c,m.store,{action:'decide',requestId:id,version:1,decision:'Approved',comment:''},key(12),now)),error('ot_decision_not_allowed'));
 for(const [who,id,n]of [[s1,old,13],[s2,next,14]])await mutate(await ctx(m,who),m.store,{action:'decide',requestId:id,version:1,decision:'Approved',comment:''},key(n),now);
 assert.ok((await readOT(m.bytes['OT_Data_2026.xlsx'])).rows.Requests.every(r=>r.Status==='ManagerApproved'));
});
test('scheduled dates apply on Thai day boundary; old requests keep assigned head after the future date',async()=>{
 const m=await memory();await change(m,{effectiveFrom:'2026-11-10'});assert.equal((await ctx(m,junior,new Date('2026-11-09T16:59:59Z'))).profile.approver.employeeCode,'S1');
 await mutate(await ctx(m,junior),m.store,submission('2026-11-08'),key(10),now);
 const after=new Date('2026-11-09T17:00:00Z');assert.equal((await ctx(m,junior,after)).profile.approver.employeeCode,'S2');assert.deepEqual(await inbox(m,s1,after),['ot-'+key(10)]);
 await mutate(await ctx(m,junior,after),m.store,submission('2026-11-09'),key(11),after);assert.deepEqual(await inbox(m,s2,after),['ot-'+key(11)]);
});
test('submission and head change share one CAS: neither race direction loses requests or strands routing',async()=>{
 const m=await memory(),old=await ctx(m,junior),p=await plan(m);await manageApprover(p.c,m.store,p.input,key(1),now);
 await assert.rejects(()=>mutate(old,m.store,submission(),key(10),now),error('workbook_changed'));await mutate(await ctx(m,junior),m.store,submission(),key(10),now);assert.deepEqual(await inbox(m,s2),['ot-'+key(10)]);
 const n=await memory(),p2=await plan(n);await mutate(await ctx(n,junior),n.store,submission(),key(10),now);
 await assert.rejects(()=>manageApprover(p2.c,n.store,p2.input,key(1),now),error('workbook_changed'));await change(n);assert.deepEqual(await inbox(n,s1),['ot-'+key(10)]);assert.equal((await readOT(n.bytes['OT_Data_2026.xlsx'])).rows.Requests.length,1);
});
test('retry after committed response loss discovers same operation once; changed intent or actor cannot reuse it',async()=>{
 const m=await memory(),p=await plan(m),save=m.store.save;m.store.save=async(...args)=>{await save(...args);const e=new Error();e.code='write_outcome_unknown';throw e;};
 await assert.rejects(()=>manageApprover(p.c,m.store,p.input,key(1),now),error('write_outcome_unknown'));m.store.save=save;
 const result=await manageApprover(await ctx(m),m.store,p.input,key(1),now);assert.equal(result.replayed,true);assert.equal(m.saves,1);
 await assert.rejects(()=>ctx(m).then(c=>manageApprover(c,m.store,{...p.input,reason:'different'},key(1),now)),error('idempotency_conflict'));
 await assert.rejects(()=>ctx(m,ceo).then(c=>manageApprover(c,m.store,p.input,key(1),now)),error('idempotency_conflict'));
});
test('reject self, Junior candidate, non-CEO head for Senior, CEO edits, stale source, malformed input and backdating',async()=>{
 const m=await memory();for(const opts of [{approverId:'j'},{approverId:'hr'},{employeeId:'s1',approverId:'s2'},{employeeId:'ceo',approverId:'s1'},{approverId:'missing'}])await assert.rejects(()=>plan(m,opts));
 for(const effectiveFrom of ['2026-11-08','2026-02-30','2101-01-01','bad'])await assert.rejects(()=>plan(m,{effectiveFrom}),error('approver_input_invalid'));
 for(const reason of ['', '=FORMULA()', 'x'.repeat(501)])await assert.rejects(()=>plan(m,{reason}),error('approver_input_invalid'));
 const p=await plan(m);await assert.rejects(()=>manageApprover(p.c,m.store,{...p.input,ExpectedRole:'CEO'},key(2),now),error('approver_input_invalid'));
 await mutate(await ctx(m,junior),m.store,submission(),key(10),now);await assert.rejects(async()=>manageApprover(await ctx(m),m.store,p.input,key(1),now),error('approver_source_changed'));assert.equal(m.saves,1);
});
test('future plan cannot be silently reordered; later changes append and past values stay in history',async()=>{
 const m=await memory();await change(m,{effectiveFrom:'2026-11-15'});await assert.rejects(()=>plan(m,{effectiveFrom:'2026-11-12',approverId:'ceo'}),error('approver_schedule_conflict'));
 await change(m,{effectiveFrom:'2026-11-20',approverId:'ceo'},2);const e=approverOverview(await ctx(m)).employees.find(e=>e.employeeId==='j');assert.equal(e.history.length,2);assert.equal(e.scheduled.length,2);assert.equal((await ctx(m,junior,new Date('2026-11-16T00:00:00Z'))).profile.approver.employeeCode,'S2');
});
test('legacy requests without submission evidence stay approvable by original Master head after a web change',async()=>{
 const m=await memory();await mutate(await ctx(m,junior),m.store,submission(),key(10),now);
 const b=new ExcelJS.Workbook();await b.xlsx.load(m.bytes['OT_Data_2026.xlsx']);const s=b.getWorksheet('AuditLog');for(let n=s.rowCount;n>=2;n--)if(String(s.getCell(n,1).value).startsWith('ap12-'))s.spliceRows(n,1);m.bytes['OT_Data_2026.xlsx']=Buffer.from(await b.xlsx.writeBuffer());
 await change(m);assert.deepEqual(await inbox(m,s1),['ot-'+key(10)]);assert.deepEqual(await inbox(m,s2),[]);
});
test('current Microsoft role/status still controls old frozen inbox, never granting Senior through a head change',async()=>{
 const m=await memory();await mutate(await ctx(m,junior),m.store,submission(),key(10),now);await change(m);
 await assert.rejects(()=>ctx(m,{...s1,roles:['Junior']}),error('employee_role_mismatch'));
 await m.editMaster(b=>{const s=b.getWorksheet('Employees');s.eachRow((r,n)=>{if(n>1&&r.getCell(1).value==='s1')r.getCell(5).value='Inactive';});});await assert.rejects(()=>ctx(m,s1),error('employee_not_active'));
});
test('corrupt assignment parts fail closed before directory, profile, or OT is returned',async()=>{
 const m=await memory();await change(m);const c=await ctx(m),part=c.data.rows.AuditLog.find(r=>String(r.Action).startsWith('ap12:part:'));
 m.bytes['OT_Data_2026.xlsx']=await patchOT(c.snapshot.bytes,c.data,[{sheet:'AuditLog',row:part._row,values:{Action:'ap12:part:AAAA'}}]);await assert.rejects(()=>ctx(m),error('assignment_data_invalid'));
});
const pair=await generateKeyPair('RS256'),jwk={...await exportJWK(pair.publicKey),kid:'ap12',alg:'RS256',use:'sig'},keys=async()=>createLocalJWKSet({keys:[jwk]});
async function signed(who){const t=now.getTime()/1000;return new SignJWT({ver:'2.0',iss:`https://login.microsoftonline.com/${TENANT_ID}/v2.0`,aud:API_CLIENT_ID,tid:TENANT_ID,azp:SPA_CLIENT_ID,oid:who.objectId,sub:'test',iat:t-10,nbf:t-10,exp:t+600,scp:'access_as_user',roles:who.roles}).setProtectedHeader({alg:'RS256',kid:'ap12'}).sign(pair.privateKey);}
test('shared profile entry point gates HR/CEO after loading current app roles, preserves own profile, and rejects selector/method bypasses',async()=>{
 const m=await memory();let opened=0;const deps={configuration:()=>settings({PUBLIC_BASE_URL:'https://company-api.vercel.app'}),keys,now:()=>now,store:async()=>{opened++;return m.store;}};
 const request=async(who=hr,query='?view=approvers',body)=>new Request('https://company-api.vercel.app/api/profile'+query,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+await signed(who),Origin:'https://company-api.vercel.app','Content-Type':'application/json','Idempotency-Key':key(1)},body:body?JSON.stringify(body):undefined});
 for(const who of [junior,s1,{...hr,roles:[]}])assert.equal((await profileEndpoint(await request(who),deps)).status,403);assert.equal(opened,3);assert.ok(!m.reads.includes('Payroll_Data_2026.xlsx'));
 const forged=new Request('https://company-api.vercel.app/api/profile?view=approvers',{headers:{Authorization:'Bearer forged'}});assert.equal((await profileEndpoint(forged,deps)).status,401);assert.equal(opened,3);
 assert.equal((await profileEndpoint(await request(hr,'?view=approvers&employeeId=j'),deps)).status,400);assert.equal(opened,3);
 const read=await profileEndpoint(await request(),deps);assert.equal(read.status,200);assert.match(read.headers.get('cache-control'),/no-store/);assert.equal((await read.json()).employees.length,5);
 const planData=await plan(m),missingOrigin=await request(hr,'?view=approvers',planData.input);missingOrigin.headers.delete('Origin');assert.equal((await profileEndpoint(missingOrigin,deps)).status,403);
 const wrongType=await request(hr,'?view=approvers',planData.input);wrongType.headers.set('Content-Type','text/plain');assert.equal((await profileEndpoint(wrongType,deps)).status,415);
 const changed=await profileEndpoint(await request(hr,'?view=approvers',planData.input),deps);assert.equal(changed.status,200);
 const own=await profileEndpoint(await request(junior,''),deps);assert.equal(own.status,200);assert.equal((await own.json()).profile.approver.employeeCode,'S2');
 assert.equal((await handle('payroll',new Request('https://company-api.vercel.app/api/payroll',{headers:{Authorization:'Bearer '+await signed(hr)}}),deps)).status,403);assert.ok(!m.reads.includes('Payroll_Data_2026.xlsx'));
});
