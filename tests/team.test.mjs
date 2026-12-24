import test from 'node:test';import assert from 'node:assert/strict';
import {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT} from 'jose';
import {context,mutate} from '../build/server/ot.js';import {teamOverview,teamPeriod,teamBasis} from '../build/server/team.js';
import {otEndpoint} from '../build/server/routes.js';import {settings,TENANT_ID,API_CLIENT_ID,SPA_CLIENT_ID} from '../build/server/config.js';
import {manageApprover,assignmentVersion} from '../build/server/approvers.js';
import {memory,now,hr,ceo,s1,s2,junior,key} from './team-fixture.mjs';
const view=async(m,who=s1,period='2026-11',basis='cycle')=>teamOverview(await context(who,m.store,now),period,basis);
const error=code=>e=>e.code===code;
test('Senior aggregates department and explicitly assigned people only; splits statuses, hours/days; no Payroll or private fields',async()=>{
 const m=await memory(),v=await view(m);assert.equal(v.scope,'DepartmentAndAssigned');assert.equal(v.records.length,7);assert.equal(v.totals.submittedMinutes,390);assert.equal(v.totals.approvedMinutes,270);assert.equal(v.totals.pendingMinutes,90);assert.equal(v.totals.rejectedMinutes,30);assert.equal(v.totals.allowanceDays,1);assert.equal(v.totals.pendingAllowanceDays,1);
 assert.equal(v.records.filter(r=>r.scope==='Assigned').length,1);assert.ok(v.records.some(r=>r.employeeId==='cross'));assert.ok(!v.records.some(r=>['foreign','s2'].includes(r.employeeId)));
 assert.equal(v.departments.find(d=>d.department==='Other').totals.submittedMinutes,60);assert.equal(v.trend.length,6);assert.equal(v.trend.find(t=>t.period==='2026-09').submittedMinutes,180);assert.equal(m.saves,0);assert.ok(!m.reads.includes('Payroll_Data_2026.xlsx'));
 const payload=JSON.stringify(v);for(const forbidden of ['SECRET_',junior.objectId,hr.objectId,'Amount','AppliedRate','amount','salary','bank','reason','987.65','123.45'])assert.ok(!payload.includes(forbidden),forbidden);
});
test('cycle and work-month basis separate backfilled workload and trends; all visible department filters reconcile',async()=>{
 const m=await memory(),cycle=await view(m),work=await view(m,s1,'2026-11','work'),oct=await view(m,s1,'2026-10','work');assert.equal(cycle.start,'2026-10-26');assert.equal(cycle.end,'2026-11-25');assert.equal(work.start,'2026-11-01');assert.equal(work.end,'2026-11-30');assert.equal(cycle.totals.submittedMinutes-work.totals.submittedMinutes,90);assert.equal(oct.totals.submittedMinutes,90);assert.equal(cycle.records.filter(r=>r.priorCycleWork).length,1);
 assert.equal(work.trend.find(t=>t.period==='2026-10').submittedMinutes,90);assert.equal(cycle.departments.reduce((n,d)=>n+d.totals.submittedMinutes,0),cycle.totals.submittedMinutes);assert.equal((await view(m,s1,'2026-01')).trend.length,1);
});
test('HR and CEO have company workload scope while Junior and grade-only privilege fail closed',async()=>{
 const m=await memory();for(const who of [hr,ceo]){const v=await view(m,who);assert.equal(v.records.length,9);assert.equal(v.scope,'Company');assert.equal(v.totals.submittedMinutes,510);}await assert.rejects(()=>view(m,junior),error('team_not_allowed'));
 const c=await context(s1,m.store,now);c.profile.grade='Junior';assert.throws(()=>teamOverview(c,'2026-11','cycle'),error('team_not_allowed'));assert.equal(m.saves,0);
});
test('historical department follows work date including former staff; current foreign assignment never exposes whole team',async()=>{
 const m=await memory();await m.editMaster(b=>{const jobs=b.getWorksheet('EmploymentHistory'),table=jobs;jobs.eachRow((r,n)=>{if(n>1&&r.getCell(1).value==='j')r.getCell(6).value='2026-10-31';});table.addRow(['j','Other','Junior','s2','2026-11-01','','Assigned']);const people=b.getWorksheet('Employees');people.eachRow((r,n)=>{if(n>1&&r.getCell(1).value==='hr')r.getCell(5).value='Inactive';});});
 const v=await view(m);assert.ok(v.records.some(r=>r.employeeId==='j'&&r.workDate==='2026-10-08'&&r.department==='Dept'));assert.ok(!v.records.some(r=>r.employeeId==='j'&&r.workDate.startsWith('2026-11')));assert.ok(v.records.some(r=>r.employeeId==='hr'));assert.ok(!v.records.some(r=>r.employeeId==='foreign'));
});
test('web head change affects only future submissions of named foreign employee; prior inbox recipient does not gain Team access',async()=>{
 const m=await memory();let c=await context(hr,m.store,now);const input={action:'previewApprover',employeeId:'foreign',approverId:'s1',effectiveFrom:'2026-11-09',reason:'Transfer named employee',sourceVersion:assignmentVersion(c)},p=await manageApprover(c,m.store,input,key(51),now);await manageApprover(c,m.store,{...input,action:'changeApprover',previewVersion:p.preview.previewVersion},key(51),now);
 assert.ok(!(await view(m)).records.some(r=>r.employeeId==='foreign'));
 // Actual new submission creates a frozen routing proof; other foreign staff stay hidden.
 const foreign={...junior,objectId:'77777777-7777-4777-8777-777777777777'};
 await m.editMaster(b=>{const t=b.getWorksheet('OTRates');t.addRow(['foreign','2026-01-01','',100,150,800,800]);});
 await mutate(await context(foreign,m.store,now),m.store,{action:'submit',workDate:'2026-11-09',claimType:'OT',workdayKind:'Weekday',startTime:'18:00',endTime:'19:00',overnight:false,reason:'Synthetic task',lateReason:''},key(52),now);
 const v=await view(m);assert.equal(v.records.filter(r=>r.employeeId==='foreign').length,1);assert.equal(v.records.find(r=>r.employeeId==='foreign').scope,'Assigned');assert.ok(!v.records.some(r=>r.employeeId==='s2'));
});
test('current Thai cycle rolls at noon on 25th; explicit month and basis reject invalid selectors',()=>{
 assert.equal(teamPeriod(null,new Date('2026-11-25T04:59:59.999Z')),'2026-11');assert.equal(teamPeriod(null,new Date('2026-11-25T05:00:00.000Z')),'2026-12');for(const p of ['2101-01','2026-13','2026-1',''])assert.throws(()=>teamPeriod(p,now),error('team_period_invalid'));assert.equal(teamBasis(null),'cycle');assert.throws(()=>teamBasis('calendar'),error('team_basis_invalid'));
});
const pair=await generateKeyPair('RS256'),jwk={...await exportJWK(pair.publicKey),kid:'team16',alg:'RS256',use:'sig'},keys=async()=>createLocalJWKSet({keys:[jwk]});
async function signed(who){const t=now.getTime()/1000;return new SignJWT({ver:'2.0',iss:`https://login.microsoftonline.com/${TENANT_ID}/v2.0`,aud:API_CLIENT_ID,tid:TENANT_ID,azp:SPA_CLIENT_ID,oid:who.objectId,sub:'test',iat:t-10,nbf:t-10,exp:t+600,scp:'access_as_user',roles:who.roles}).setProtectedHeader({alg:'RS256',kid:'team16'}).sign(pair.privateKey);}
test('shared OT endpoint blocks role/method/query bypasses with current app roles; GET is read-only and own OT unchanged',async()=>{
 const m=await memory();let opened=0;const deps={configuration:()=>settings({PUBLIC_BASE_URL:'https://company-api.vercel.app'}),keys,now:()=>now,store:async()=>{opened++;return m.store;}};
 const request=async(who=s1,q='?view=team',method='GET')=>new Request('https://company-api.vercel.app/api/ot'+q,{method,headers:{Authorization:'Bearer '+await signed(who),Origin:'https://company-api.vercel.app'}});
 for(const who of [junior,{...hr,roles:[]}])assert.equal((await otEndpoint(await request(who),deps)).status,403);
 assert.equal((await otEndpoint(await request(s1,'?view=team','POST'),deps)).status,405);
 for(const q of ['?view=team&view=team','?view=team&employeeId=foreign','?view=team&period=2101-01','?view=team&basis=bad','?view=team&period=2026-11&period=2026-10','?view=unknown'])assert.equal((await otEndpoint(await request(s1,q),deps)).status,400,q);assert.equal(opened,2);
 const response=await otEndpoint(await request(),deps);assert.equal(response.status,200);assert.match(response.headers.get('cache-control'),/no-store/);assert.equal((await response.json()).records.length,7);const own=await otEndpoint(await request(junior,''),deps);assert.equal(own.status,200);assert.ok((await own.json()).own.every(r=>r.employeeCode==='J'));assert.equal(m.saves,0);
});
