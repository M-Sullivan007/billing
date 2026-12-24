import {migrateStructured} from '../build/server/structured-migration.js';
// The only entry point for synthetic keys and mock transports. Not imported by
// api/*, server/* or client/main.ts and never emitted into production public/.
import {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT} from 'jose';
import {createHash,randomUUID} from 'node:crypto';
import {handle,profileEndpoint,otEndpoint,paymentEndpoint,salaryEndpoint} from '../build/server/routes.js';
import {API_CLIENT_ID,SPA_CLIENT_ID,TENANT_ID} from '../build/server/config.js';
import {OIDC_ISSUER,OIDC_AUDIENCE,OIDC_SUBJECT,TOKEN_URL} from '../build/server/sharepoint.js';
import {createLab,ACTORS,LAB_NOW,labIdentity} from './fixture.mjs';
export async function createRuntime(origin,options={}){
 const labNow=options.now||LAB_NOW;
 const pair=await generateKeyPair('RS256'),kid=randomUUID(),jwk={...await exportJWK(pair.publicKey),kid,alg:'RS256',use:'sig'},keyset=createLocalJWKSet({keys:[jwk]});
 const state={lab:await createLab()};
 if(options.structured){const migrated=await migrateStructured(state.lab.bytes['MasterData.xlsx'],state.lab.bytes['OT_Data_2026.xlsx'],labNow);state.lab.bytes['OT_Data_2026.xlsx']=migrated.bytes;}
 const env={ADMIN_CEO_TEST_ENABLED:options.adminCEOTest?'true':'false',EMPLOYEE_EMAIL_LOOKUP_ENABLED:'true',HR_OFFICER_ENABLED:'true',OT_WRITE_ENABLED:'true',PAYSLIP_EMAIL_ENABLED:'true',TEAMS_NOTIFICATIONS_ENABLED:'true',TEAMS_WEBHOOK_URL:'https://uat-only.00.environment.api.powerplatform.com/powerautomate/automations/direct/workflows/00000000-0000-4000-8000-000000000000/triggers/manual/paths/invoke',VERCEL_ENV:'production'};
 const jwt=payload=>Buffer.from('{}').toString('base64url')+'.'+Buffer.from(JSON.stringify(payload)).toString('base64url')+'.dWF0';
 const sec=labNow.getTime()/1000,oidc=jwt({iss:OIDC_ISSUER,aud:OIDC_AUDIENCE,sub:OIDC_SUBJECT,iat:sec-10,exp:sec+43200});
 // Strict in-process transport: unknown requests fail. No fetch fallthrough.
 async function transport(url,init){
  const text=String(url);
  if(text===TOKEN_URL){const scope=new URLSearchParams(init.body).get('scope');if(!['https://service.flow.microsoft.com//.default','https://graph.microsoft.com/.default'].includes(scope))throw new Error('Unrecognized synthetic scope');return Response.json({token_type:'Bearer',access_token:scope.includes('service.flow')?jwt({aud:'https://service.flow.microsoft.com/',tid:TENANT_ID,azp:API_CLIENT_ID,oid:ACTORS.hr.oid,exp:sec+43200}):'UAT_OPAQUE_GRAPH_TOKEN'});}
  if(text.startsWith('https://graph.microsoft.com/v1.0/users?')){const url=new URL(text),filter=url.searchParams.get('$filter');if(filter!=="userPrincipalName eq 'uat-new@mandsullivan.com' or mail eq 'uat-new@mandsullivan.com'")throw new Error('Unknown synthetic directory lookup');return Response.json({value:[{id:'88888888-8888-4888-8888-888888888888',displayName:'UAT new account',userPrincipalName:'uat-new@mandsullivan.com',mail:'uat-new@mandsullivan.com',userType:'Member',accountEnabled:true}]});}
  if(text===env.TEAMS_WEBHOOK_URL){const p=JSON.parse(init.body);state.lab.outbox.push({kind:'Teams',recipient:p.recipient,message:p.message,simulated:true});return new Response(null,{status:202});}
  if(text==='https://graph.microsoft.com/v1.0/users/admin%40mandsullivan.com/sendMail'){const p=JSON.parse(init.body);state.lab.outbox.push({kind:'Email',recipient:p.message.toRecipients[0].emailAddress.address,subject:p.message.subject,attachments:(p.message.attachments||[]).map(a=>({name:a.name,bytes:Buffer.from(a.contentBytes,'base64')})),simulated:true});return new Response(null,{status:202});}
  throw new Error('External network is disabled in UAT');
 }
 async function sign(role){const who={...labIdentity(role),...(role==='hr'&&options.adminCEOTest?{roles:['CEO']}:{}),expiresAt:Math.max(Date.now(),labNow.getTime())/1000+43200};return new SignJWT({ver:'2.0',iss:`https://login.microsoftonline.com/${TENANT_ID}/v2.0`,aud:API_CLIENT_ID,tid:TENANT_ID,azp:SPA_CLIENT_ID,oid:who.objectId,sub:who.objectId,iat:sec-10,nbf:sec-10,exp:Math.floor(who.expiresAt),scp:'access_as_user',roles:who.roles,name:who.name}).setProtectedHeader({alg:'RS256',kid}).sign(pair.privateKey);}
 function deps(){return {configuration:()=>({publicOrigin:origin,allowedOrigins:[origin]}),keys:async()=>keyset,now:()=>labNow,store:async()=>state.lab.store,environment:env,directoryIO:{env,now:labNow,fetcher:transport},notificationIO:{env,now:labNow,fetcher:transport},emailIO:{env,now:labNow,fetcher:transport}};}
 const routes={'/api/health':'health','/api/config':'config','/api/me':'me','/api/profile':'profile','/api/ot':'ot','/api/review':'review','/api/ot-summary':'ot-summary','/api/payroll':'payroll','/api/payroll-export':'payroll-export','/api/salary':'salary','/api/payroll-close':'payroll-close','/api/payments':'payments'};
 async function dispatch(request){const path=new URL(request.url).pathname,route=routes[path];if(!route)return new Response(null,{status:404});const headers=new Headers(request.headers);headers.set('x-vercel-oidc-token',oidc);const r=new Request(request,{headers});const d=deps();return route==='profile'?profileEndpoint(r,d):route==='ot'?otEndpoint(r,d):route==='payments'?paymentEndpoint(r,d):route==='salary'?salaryEndpoint(r,d):handle(route,r,d);}
 async function call(role,path,body,key=randomUUID(),extraHeaders={}){
  const request=new Request(origin+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+await sign(role),Origin:origin,...extraHeaders,...(body?{'Content-Type':'application/json','Idempotency-Key':key}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const r=await dispatch(request);const contentType=r.headers.get('content-type')||'';return {status:r.status,body:contentType.includes('application/json')?await r.json():Buffer.from(await r.arrayBuffer())};
 }
 function report(){return {type:'Company OT System local UAT',version:'0.40.0',simulated:true,microsoftLoginTested:false,sharePointTransportTested:false,actualDeliveryTested:false,clock:labNow.toISOString(),createdAt:state.lab.createdAt,exportedAt:new Date().toISOString(),evidence:state.lab.evidence,writes:state.lab.writes,outbox:state.lab.outbox.map(o=>({...o,attachments:o.attachments?.map(a=>({name:a.name,size:a.bytes.length,sha256:createHash('sha256').update(a.bytes).digest('hex')}))}))};}
 async function reset(){state.lab=await createLab();}
 return {state,env,sign,dispatch,call,report,reset};
}
