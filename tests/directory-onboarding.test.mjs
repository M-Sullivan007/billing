import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT} from 'jose';
import {resolveCompanyAccount} from '../build/server/directory.js';
import {context,overview} from '../build/server/ot.js';
import {managePeople,peopleVersion,peopleOverview} from '../build/server/registry.js';
import {readOT} from '../build/server/ot-workbook.js';
import {workflow} from '../build/server/workflow-ledger.js';
import {profileEndpoint,otEndpoint} from '../build/server/routes.js';
import {API_CLIENT_ID,SPA_CLIENT_ID,TENANT_ID,ApiError} from '../build/server/config.js';
import {HR_OFFICER_OID} from '../build/server/hr-officer.js';
import {TOKEN_URL,OIDC_ISSUER,OIDC_AUDIENCE,OIDC_SUBJECT} from '../build/server/sharepoint.js';
import {memory,now,hr,junior,s1,key,createValues,NEW_ACCOUNT_OID} from './workflow-fixture.mjs';
const address='synthetic-onboarding@mandsullivan.com',origin='https://company-api.vercel.app';
const sec=now.getTime()/1000,env={VERCEL_ENV:'production',OT_WRITE_ENABLED:'true',EMPLOYEE_EMAIL_LOOKUP_ENABLED:'true'};
const jwt=claims=>Buffer.from('{}').toString('base64url')+'.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.dGVzdA';
const invocation=new Request(origin+'/api/profile?view=people',{headers:{'x-vercel-oidc-token':jwt({iss:OIDC_ISSUER,aud:OIDC_AUDIENCE,sub:OIDC_SUBJECT,iat:sec-1,exp:sec+600})}});
const member=()=>({id:NEW_ACCOUNT_OID,displayName:'Synthetic Microsoft Account',userPrincipalName:address,mail:address,userType:'Member',accountEnabled:true});
const error=code=>e=>e.code===code;
function network({users=[member()],status=200,raw,tokenStatus=200,token,throws=false,next=false}={}){
 const calls=[];
 const fetcher=async(url,init)=>{
  calls.push({url:String(url),method:init.method});assert.equal(init.redirect,'error');assert.equal(init.cache,'no-store');
  if(String(url)===TOKEN_URL){assert.equal(init.method,'POST');const p=new URLSearchParams(init.body);assert.equal(p.get('client_id'),API_CLIENT_ID);assert.equal(p.get('scope'),'https://graph.microsoft.com/.default');assert.equal(p.has('client_secret'),false);return Response.json(token||{access_token:'DIRECTORY_TEST_TOKEN',token_type:'Bearer'},{status:tokenStatus});}
  assert.equal(init.method,'GET');assert.equal(new Headers(init.headers).get('authorization'),'Bearer DIRECTORY_TEST_TOKEN');
  const u=new URL(url);assert.equal(u.origin,'https://graph.microsoft.com');assert.equal(u.pathname,'/v1.0/users');assert.equal(u.searchParams.get('$filter'),`userPrincipalName eq '${address}' or mail eq '${address}'`);assert.equal(u.searchParams.get('$top'),'2');assert.equal(u.searchParams.get('$select'),'id,displayName,userPrincipalName,mail,userType,accountEnabled');
  if(throws)throw new Error('TOKEN_AND_PRIVATE_BODY_SHOULD_NOT_LEAK');
  return raw!==undefined?new Response(raw,{status}):Response.json({value:users,...(next?{'@odata.nextLink':'https://evil.invalid/continue'}:{})},{status});
 };
 const io={env,now,fetcher};return {io,calls,lookup:email=>resolveCompanyAccount(invocation,email,io)};
}
async function plan(m,n,values=createValues(),k=1){const c=await context(hr,m.store,now),input={action:'preview',operation:'create',employeeId:'',values,reason:'Synthetic verified account onboarding',sourceVersion:peopleVersion(c)},p=await managePeople(c,m.store,input,key(k),now,n.lookup);return {p,input,commit:{...input,action:'commit',previewVersion:p.preview.previewVersion}};}

test('exact corporate account lookup uses production federation and read-only Graph; no claims, OID input or directory writes',async()=>{
 const n=network(),a=await resolveCompanyAccount(invocation,'  SYNTHETIC-ONBOARDING@MANDSULLIVAN.COM  ',n.io);assert.deepEqual(a,{objectId:NEW_ACCOUNT_OID,displayName:'Synthetic Microsoft Account',userPrincipalName:address,email:address});assert.equal(n.calls.length,2);
 const alias=network({users:[{...member(),userPrincipalName:'synthetic-login@mandsullivan.com'}]});assert.equal((await alias.lookup(address)).userPrincipalName,'synthetic-login@mandsullivan.com');
});
test('off, missing assertion, outside company domain and injected queries stop before directory network',async()=>{
 const n=network();for(const email of ['person@gmail.com',"a' or true@mandsullivan.com",'https://evil.invalid','a@mandsullivan.com.evil.invalid','@mandsullivan.com'])await assert.rejects(resolveCompanyAccount(invocation,email,n.io),error('people_company_email_required'));
 await assert.rejects(resolveCompanyAccount(invocation,address,{...n.io,env:{...env,EMPLOYEE_EMAIL_LOOKUP_ENABLED:'false'}}),error('people_directory_setup_required'));
 await assert.rejects(resolveCompanyAccount(new Request(origin),address,n.io),error('workload_identity_missing'));
 await assert.rejects(resolveCompanyAccount(invocation,address,{...n.io,env:{...env,VERCEL_ENV:'preview'}}),error('production_deployment_required'));assert.equal(n.calls.length,0);
});
test('missing, ambiguous, guest, disabled, service-admin and unrelated directory users cannot be bound',async()=>{
 for(const [options,code] of [[{users:[]},'people_account_not_found'],[{users:[member(),{...member(),id:junior.objectId}]},'people_account_ambiguous'],[{next:true},'people_account_ambiguous'],[{users:[{...member(),userType:'Guest'}]},'people_account_unavailable'],[{users:[{...member(),accountEnabled:false}]},'people_account_unavailable'],[{users:[{...member(),id:HR_OFFICER_OID}]},'people_account_unavailable'],[{users:[{...member(),userPrincipalName:'person@example.test'}]},'people_account_unavailable'],[{users:[{...member(),mail:'other@mandsullivan.com',userPrincipalName:'other@mandsullivan.com'}]},'people_directory_invalid_response'],[{users:[{...member(),accountEnabled:null}]},'people_directory_invalid_response'],[{users:[{...member(),id:'not-a-user-oid'}]},'people_directory_invalid_response']]){const n=network(options);await assert.rejects(n.lookup(address),error(code));assert.equal(n.calls.length,2);}
});
test('permission, federation, throttling, redirects, malformed and oversized responses fail safely with no raw token/body',async()=>{
 for(const [options,code] of [[{status:403},'people_directory_permission_required'],[{status:401},'people_directory_permission_required'],[{status:429},'people_directory_unavailable'],[{status:302},'people_directory_unavailable'],[{tokenStatus:403},'people_directory_auth_failed'],[{token:{access_token:'SHORT',token_type:'Bearer'}},'people_directory_auth_failed'],[{raw:'TOKEN_PRIVATE_NOT_JSON'},'people_directory_invalid_response'],[{raw:'x'.repeat(131073)},'people_directory_invalid_response'],[{throws:true},'people_directory_unavailable']]){const n=network(options);await assert.rejects(n.lookup(address),e=>{assert.equal(e.code,code);assert.equal(JSON.stringify(e).includes('TOKEN_PRIVATE'),false);return true;});}
});
test('email-only HR preview/commit resolves immutable OID, audits one CAS and permits mapped roleless Junior',async()=>{
 const m=await memory(),n=network(),before=Buffer.from(m.bytes['MasterData.xlsx']),pay=Buffer.from(m.bytes['Payroll_Data_2026.xlsx']),{p,commit}=await plan(m,n);assert.equal(m.saves,0);assert.equal(p.preview.changes.account.displayName,'Synthetic Microsoft Account');assert.equal(p.preview.changes.basic.EntraObjectId,NEW_ACCOUNT_OID);
 await managePeople(await context(hr,m.store,now),m.store,commit,key(1),now,n.lookup);assert.equal(m.saves,1);assert.equal(n.calls.length,4);assert.deepEqual(m.bytes['MasterData.xlsx'],before);assert.deepEqual(m.bytes['Payroll_Data_2026.xlsx'],pay);
 const own=await context({...junior,objectId:NEW_ACCOUNT_OID,roles:[]},m.store,now);assert.equal(own.profile.employeeCode,'NEW');assert.deepEqual(own.profile.effectiveRoles,['Junior']);assert.equal(own.profile.roleSource,'ActiveEmployee');assert.equal(own.profile.approver.employeeCode,'S1');assert.deepEqual(overview(own).inbox,[]);assert.equal(workflow(own.data).at(-1).value.payload.account.objectId,NEW_ACCOUNT_OID);
 await assert.rejects(context({...junior,objectId:NEW_ACCOUNT_OID,roles:['CEO']},m.store,now),error('employee_role_mismatch'));
 await assert.rejects(context({...junior,objectId:'99999999-9999-4999-8999-999999999999',roles:[]},m.store,now),error('employee_not_registered'));
});
test('replaced or disabled account invalidates confirmation; duplicate stored OID/email and forged OID/role never write',async()=>{
 const m=await memory(),n=network(),{commit}=await plan(m,n);
 const changed=network({users:[{...member(),id:'99999999-9999-4999-8999-999999999999'}]});await assert.rejects(managePeople(await context(hr,m.store,now),m.store,commit,key(1),now,changed.lookup),error('people_source_changed'));
 const disabled=network({users:[{...member(),accountEnabled:false}]});await assert.rejects(managePeople(await context(hr,m.store,now),m.store,commit,key(1),now,disabled.lookup),error('people_account_unavailable'));
 const duplicate=network({users:[{...member(),id:junior.objectId}]});await assert.rejects(plan(m,duplicate),error('people_duplicate'));
 await m.editMaster(b=>{const s=b.getWorksheet('Employees'),headers=s.getRow(1).values;let col=headers.indexOf('Email');if(col<1){col=s.columnCount+1;s.getCell(1,col).value='Email';}s.eachRow((row,n)=>{if(n>1&&row.getCell(headers.indexOf('EmployeeId')).value==='j')row.getCell(col).value=address;});});await assert.rejects(plan(m,n),error('people_duplicate'));
 for(const extra of [{EntraObjectId:NEW_ACCOUNT_OID},{ExpectedRole:'CEO'},{PortalAccess:'Anything'},{Email:'external@example.test'}])await assert.rejects(plan(m,n,{...createValues(),...extra}));assert.equal(m.saves,0);
});
test('lost response retry replays before directory lookup; stale registry preview never overwrites another operation',async()=>{
 const m=await memory(),n=network(),{commit}=await plan(m,n),save=m.store.save;m.store.save=async(...args)=>{await save(...args);throw new ApiError(503,'write_outcome_unknown');};await assert.rejects(managePeople(await context(hr,m.store,now),m.store,commit,key(1),now,n.lookup),error('write_outcome_unknown'));m.store.save=save;
 let calls=0;const result=await managePeople(await context(hr,m.store,now),m.store,commit,key(1),now,async()=>{calls++;throw new Error('Directory down after saved');});assert.equal(result.replayed,true);assert.equal(calls,0);assert.equal(m.saves,1);assert.equal(peopleOverview(await context(hr,m.store,now)).employees.filter(e=>e.employeeCode==='NEW').length,1);
 const other=await memory(),a=await plan(other,n),b=await plan(other,n,{...createValues(),EmployeeCode:'SECOND',PortalAccess:'Disabled',Email:''},2);await managePeople(await context(hr,other.store,now),other.store,b.commit,key(2),now,n.lookup);await assert.rejects(managePeople(await context(hr,other.store,now),other.store,a.commit,key(1),now,n.lookup),error('people_source_changed'));assert.equal(other.saves,1);
});
test('offline employee creation needs no Microsoft lookup; editing a contact email never rebinds login identity',async()=>{
 const m=await memory(),n={lookup:async()=>{throw new Error('No directory needed');}},a=await plan(m,n,{...createValues(),Email:'',PortalAccess:'Disabled'});await managePeople(await context(hr,m.store,now),m.store,a.commit,key(1),now,n.lookup);const p=peopleOverview(await context(hr,m.store,now)).employees.find(e=>e.employeeCode==='NEW');assert.equal(p.portalAccess,'Disabled');
 const c=await context(hr,m.store,now),person=peopleOverview(c).employees.find(e=>e.employeeId==='j'),values=Object.fromEntries(['FirstName','LastName','DisplayNameThai','DisplayNameEnglish','Position','Email','ContractNumber','StartDate','StartDateStatus','NationalId','BirthDate','HospitalName','PreviouslyInsured'].map(k=>[k,person[k]||'']));values.Email=address;values.DisplayNameThai='ชื่อ สมมติ';values.DisplayNameEnglish='Fictional person';const input={action:'preview',operation:'edit',employeeId:'j',values,reason:'Change contact only',sourceVersion:peopleVersion(c)},preview=await managePeople(c,m.store,input,key(2),now,n.lookup);await managePeople(c,m.store,{...input,action:'commit',previewVersion:preview.preview.previewVersion},key(2),now,n.lookup);assert.equal((await context(junior,m.store,now)).profile.employeeId,'j');await assert.rejects(context({...junior,objectId:NEW_ACCOUNT_OID},m.store,now),error('employee_not_registered'));
});
test('signed HR route resolves account, new roleless user opens workspace, ordinary employee denied after app-role load before directory lookup',async()=>{
 const m=await memory(),n=network(),pair=await generateKeyPair('RS256'),kid=randomUUID(),keys=createLocalJWKSet({keys:[{...await exportJWK(pair.publicKey),kid,alg:'RS256',use:'sig'}]});
 const sign=who=>new SignJWT({ver:'2.0',iss:`https://login.microsoftonline.com/${TENANT_ID}/v2.0`,aud:API_CLIENT_ID,tid:TENANT_ID,azp:SPA_CLIENT_ID,oid:who.objectId,sub:who.objectId,iat:sec-1,nbf:sec-1,exp:sec+600,scp:'access_as_user',roles:who.roles,name:'Signed synthetic user'}).setProtectedHeader({alg:'RS256',kid}).sign(pair.privateKey);
 const deps={keys:async()=>keys,now:()=>now,configuration:()=>({publicOrigin:origin,allowedOrigins:[origin]}),store:async()=>m.store,environment:env,directoryIO:n.io};
 const request=async(who,body,path='/api/profile?view=people')=>new Request(origin+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+await sign(who),Origin:origin,'x-vercel-oidc-token':invocation.headers.get('x-vercel-oidc-token'),...(body?{'Content-Type':'application/json','Idempotency-Key':key(1)}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const c=await context(hr,m.store,now),input={action:'preview',operation:'create',employeeId:'',values:createValues(),reason:'Signed HR onboarding',sourceVersion:peopleVersion(c)};
 const count=n.calls.length,reads=m.reads.length;assert.equal((await profileEndpoint(await request(junior,input),deps)).status,403);assert.equal(n.calls.length,count);assert.equal(m.reads.length,reads+2);assert.ok(!m.reads.includes('Payroll_Data_2026.xlsx'));
 let r=await profileEndpoint(await request(hr,input),deps);assert.equal(r.status,200);const p=await r.json();r=await profileEndpoint(await request(hr,{...input,action:'commit',previewVersion:p.preview.previewVersion}),deps);assert.equal(r.status,200);assert.equal(m.saves,1);
 const who={...junior,objectId:NEW_ACCOUNT_OID,roles:[]};r=await profileEndpoint(await request(who,undefined,'/api/profile'),deps);assert.equal(r.status,200);const body=await r.json();assert.equal(body.profile.employeeCode,'NEW');assert.deepEqual(body.profile.effectiveRoles,['Junior']);r=await otEndpoint(await request(who,undefined,'/api/ot'),deps);assert.equal(r.status,200);assert.deepEqual((await r.json()).own,[]);
 r=await profileEndpoint(await request({...who,objectId:'99999999-9999-4999-8999-999999999999'},undefined,'/api/profile'),deps);assert.equal(r.status,403);
});
test('production HR form has one email field, no manual OID input, and previews the Microsoft account safely',async()=>{
 const html=await fs.readFile(new URL('../public/index.html',import.meta.url),'utf8'),client=await fs.readFile(new URL('../client/people.ts',import.meta.url),'utf8');assert.equal(/name="EntraObjectId"/.test(html),false);assert.equal((html.match(/name="Email"/g)||[]).length,1);assert.ok(html.includes('people-email-help'));assert.ok(client.includes('p.changes.account.displayName'));assert.ok(client.includes('p.changes.account.userPrincipalName'));assert.equal(client.includes("'EmployeeCode','EntraObjectId'"),false);assert.equal(client.includes('innerHTML'),false);
});
