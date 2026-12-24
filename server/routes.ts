import {mailEntries} from './mail-ledger.js';
import {payAndSend} from './pay-and-send.js';
import {paymentBatch} from './bulk-payments.js';
import {bulkEmailAction,bulkEmailCandidates} from './bulk-email.js';
import {PROJECT_ID} from './project-ledger.js';
import {projectAccess,projectOverview,manageProject} from './projects.js';
import {resolveCompanyAccount} from './directory.js';
import {PERIOD} from '../shared/calendar.js';
import {mailStore,emailOverview,emailAction,emailSelfTest,finishEmail} from './payslip-email.js';
import {notificationAccess,notificationOverview,notificationAction,notificationSelfTest,notificationConfiguration,notificationStore,finishNotifications,dispatchApprovalBatch} from './notifications.js';
import type {IO} from './sharepoint.js';
import {slipYear,slipContext,slipHistory,exportHistorySlip} from './slip-history.js';
import {taxOverview,taxAction} from './tax-plan.js';
import {peopleAccess,peopleOverview,managePeople} from './registry.js';
import {workflowAccess,workflowOverview,transferRequests,proxyRequests} from './workflow-ot.js';
import {teamAccess,teamPeriod,teamBasis,teamOverview} from './team.js';
import {authenticate,verifyPrincipal, type KeyProvider} from './auth.js';
import {ApiError,API_CLIENT_ID,API_SCOPE,SPA_CLIENT_ID,TENANT_ID,settings,type Settings} from './config.js';
import {employeeProfile} from './employees.js';
import {openStore,type Store} from './drive.js';
import {context,overview,mutate} from './ot.js';
import {reviewAccess,reviewPeriod,reviewOverview,verifyReview,rejectReview} from './review.js';
import {payrollAccess,payrollPeriod,payrollContext,payrollOverview,savePayroll,savePayrollBank} from './payroll.js';
import {exportPayroll} from './payroll-export.js';
import {salaryOverview,setSalary} from './salary.js';
import {summaryAccess,summaryWriteAccess,summaryOverview,mutateSummary} from './ot-summary.js';
import {closeOverview,closePayroll} from './payroll-close.js';
import {paymentOverview,confirmPayment} from './payments.js';
import {exportPayslip} from './payslip.js';
import {ytdOverview,mutateYTD} from './payslip-ytd.js';
import {approverAccess,approverOverview,manageApprover} from './approvers.js';

type Dependencies = {directoryIO?:IO;environment?:NodeJS.ProcessEnv;emailIO?:IO;notificationIO?:IO;configuration?:()=>Settings; keys?:KeyProvider; now?:()=>Date;loadWorkbook?:(request:Request)=>Promise<Buffer>;store?:(request:Request)=>Promise<Store>};
export function salaryEndpoint(request:Request,deps:Dependencies={}){return handle(new URL(request.url).searchParams.get('view')==='tax'?'tax':'salary',request,deps);}
export function otEndpoint(request:Request,deps:Dependencies={}){return handle(new URL(request.url).searchParams.get('view')==='team'?'team':'ot',request,deps);}
export function profileEndpoint(request:Request,deps:Dependencies={}){const view=new URL(request.url).searchParams.get('view');return handle(view==='projects'?'projects':view==='approvers'?'approvers':view==='people'?'people':view==='workflow'?'workflow':view==='notifications'?'notifications':view==='notification-test'?'notification-test':view==='email-test'?'email-test':'profile',request,deps);}
// Payment list/mutation and its paid-only PDF share one Vercel entry point.
// The selected route retains its own method, query and CEO checks below.
export function paymentEndpoint(request:Request,deps:Dependencies={}){
  const query=new URL(request.url).searchParams;
  return handle(query.get('view')==='email'?'email':query.get('view')==='slips'?'slips':query.has('lineId')?'payslip':'payments',request,deps);
}
function json(value:unknown,status=200,extra:HeadersInit={}):Response {
  const headers=new Headers(extra);
  headers.set('Content-Type','application/json; charset=utf-8');headers.set('Cache-Control','private, no-store');headers.set('X-Content-Type-Options','nosniff');headers.set('Vary','Origin');
  return new Response(JSON.stringify(value),{status,headers});
}
export async function handle(route:'health'|'config'|'me'|'profile'|'approvers'|'ot'|'team'|'people'|'workflow'|'review'|'payroll'|'payroll-export'|'salary'|'tax'|'ot-summary'|'payroll-close'|'payments'|'payslip'|'slips'|'notifications'|'notification-test'|'email-test'|'email'|'projects',request:Request,deps:Dependencies={}):Promise<Response> {
  const responseHeaders=new Headers();
  const isPayroll=route==='email'||route==='tax'||route==='payroll'||route==='payroll-export'||route==='salary'||route==='payroll-close'||route==='payments'||route==='payslip',writable=route==='projects'||route==='email'||route==='email-test'||route==='notification-test'||route==='notifications'||route==='tax'||route==='people'||route==='workflow'||route==='approvers'||route==='ot'||route==='review'||route==='payroll'||route==='salary'||route==='ot-summary'||route==='payroll-close'||route==='payments';
  try {
    // The public liveness route contains no account or deployment configuration.
    if(route==='health'){
      if(request.method!=='GET')return json({error:'method_not_allowed'},405,{Allow:'GET'});
      return json({service:'MS OT API',version:'0.40.0',status:'running',stage:'pay-send-auto-deductions',excelConnected:false});
    }
    const config=(deps.configuration || settings)();
    const origin=request.headers.get('origin');
    if(origin){
      if(!config.allowedOrigins.includes(origin))throw new ApiError(403,'origin_not_allowed');
      responseHeaders.set('Access-Control-Allow-Origin',origin);
    }
    if(request.method==='OPTIONS'){
      if(!origin || !['GET',...(writable?['POST']:[])].includes(request.headers.get('access-control-request-method')||''))throw new ApiError(403,'preflight_not_allowed');
      const asked=(request.headers.get('access-control-request-headers')||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
      if(asked.some(x=>!['authorization','accept',...(writable?['content-type','idempotency-key']:[]),...(route==='payroll-export'?['x-payroll-version']:[])].includes(x)))throw new ApiError(403,'preflight_not_allowed');
      responseHeaders.set('Access-Control-Allow-Methods',writable?'GET, POST':'GET');responseHeaders.set('Access-Control-Allow-Headers',writable?'Authorization, Accept, Content-Type, Idempotency-Key':'Authorization, Accept');
      if(route==='payroll-export')responseHeaders.set('Access-Control-Allow-Headers','Authorization, Accept, X-Payroll-Version');
      responseHeaders.set('Cache-Control','no-store');responseHeaders.set('Vary','Origin, Access-Control-Request-Method, Access-Control-Request-Headers');
      return new Response(null,{status:204,headers:responseHeaders});
    }
    if(request.method!=='GET'&&!(writable&&request.method==='POST')){responseHeaders.set('Allow',writable?'GET, POST, OPTIONS':'GET, OPTIONS');return json({error:'method_not_allowed'},405,responseHeaders);}
    const url=new URL(request.url);
    if(route==='email'){if([...url.searchParams.keys()].some(k=>k!=='view')||url.searchParams.getAll('view').length!==1||url.searchParams.get('view')!=='email')throw new ApiError(400,'query_not_allowed');
    }else if(route==='slips'){
      const q=url.searchParams,pdf=q.has('lineId')||q.has('period');
      if([...q.keys()].some(k=>!['view','year','period','lineId'].includes(k))||q.getAll('view').length!==1||q.get('view')!=='slips'||q.getAll('year').length>1||pdf&&(q.getAll('period').length!==1||q.getAll('lineId').length!==1||!PERIOD.test(q.get('period')||'')||!/^line08-[a-f0-9-]{36}-[a-f0-9]{12}$/i.test(q.get('lineId')||'')))throw new ApiError(400,'query_not_allowed');
      slipYear(q.get('year'));
    }else if(route==='tax'){if([...url.searchParams.keys()].some(k=>!['view','period'].includes(k))||url.searchParams.getAll('view').length!==1||url.searchParams.get('view')!=='tax'||url.searchParams.getAll('period').length>1||request.method==='POST'&&url.searchParams.has('period'))throw new ApiError(400,'query_not_allowed');
    }else if(route==='team'){
      if([...url.searchParams.keys()].some(k=>!['view','period','basis','all','project','projects'].includes(k))||url.searchParams.getAll('view').length!==1||url.searchParams.get('view')!=='team'||url.searchParams.getAll('period').length>1||url.searchParams.getAll('basis').length>1||['all','project','projects'].some(k=>url.searchParams.getAll(k).length>1)||url.searchParams.has('all')&&(url.searchParams.get('all')!=='1'||url.searchParams.has('period'))||url.searchParams.has('projects')&&url.searchParams.get('projects')!=='1'||url.searchParams.has('project')&&(!url.searchParams.has('projects')||!['','unassigned'].includes(url.searchParams.get('project')!)&&!PROJECT_ID.test(url.searchParams.get('project')!)))throw new ApiError(400,'query_not_allowed');
    }else if(route==='projects'||route==='approvers'||route==='people'||route==='workflow'||route==='notifications'||route==='notification-test'||route==='email-test'){
      if([...url.searchParams.keys()].some(k=>k!=='view')||url.searchParams.getAll('view').length!==1||url.searchParams.get('view')!==route)throw new ApiError(400,'query_not_allowed');
    }else if(url.search&&(!(route==='review'||route==='ot-summary'||isPayroll&&route!=='salary')||request.method!=='GET'||[...url.searchParams.keys()].some(k=>k!=='period'&&!(route==='payslip'&&k==='lineId'))||url.searchParams.getAll('period').length!==1))throw new ApiError(400,'query_not_allowed');
    if(route==='payslip'&&(url.searchParams.getAll('lineId').length!==1||!url.searchParams.get('lineId')||url.searchParams.get('lineId')!.length>100))throw new ApiError(400,'query_not_allowed');
    if(route==='config')return json({tenantId:TENANT_ID,spaClientId:SPA_CLIENT_ID,apiClientId:API_CLIENT_ID,scope:API_SCOPE,publicOrigin:config.publicOrigin,redirectUri:config.publicOrigin+'/auth-redirect.html'},200,responseHeaders);
    if(writable||isPayroll||route==='team'||route==='slips'){
      let identity=await verifyPrincipal(request,deps.keys,deps.now?.());
      if(isPayroll)payrollAccess(identity);
      const now=deps.now?.()||new Date();
      const period=request.method==='GET'?(route==='team'?teamPeriod(url.searchParams.get('period'),now):route==='review'||route==='ot-summary'?reviewPeriod(url.searchParams.get('period')??undefined,now):isPayroll&&route!=='salary'?payrollPeriod(url.searchParams.get('period')??undefined,now):undefined):undefined;
      const basis=route==='team'?teamBasis(url.searchParams.get('basis')):undefined;
      let input:Record<string,unknown>|undefined,key='';
      if(request.method==='POST'){
        if(!origin)throw new ApiError(403,'origin_required');
        if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')throw new ApiError(415,'json_required');
        key=request.headers.get('idempotency-key')||'';
        const bodyLimit=route==='ot'||route==='workflow'?98304:route==='projects'||route==='people'||route==='tax'?16384:8192;
        if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(key))throw new ApiError(400,'idempotency_key_required');
        if(Number(request.headers.get('content-length')||0)>bodyLimit)throw new ApiError(413,'body_too_large');
        const reader=request.body?.getReader();if(!reader)throw new ApiError(400,'ot_input_invalid');
        const chunks:Uint8Array[]=[];let size=0;
        try{while(true){const next=await reader.read();if(next.done)break;size+=next.value.length;if(size>bodyLimit){await reader.cancel();throw new ApiError(413,'body_too_large');}chunks.push(next.value);}}finally{reader.releaseLock();}
        try{const value=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!value||typeof value!=='object'||Array.isArray(value))throw new Error();input=value;}catch{throw new ApiError(400,'ot_input_invalid');}
      }
      const store=await (deps.store||openStore)(request);
      const c=await context(identity,store,now,{allowOfficer:['projects','people','workflow','approvers','team','review','ot-summary','notifications'].includes(route),allowAdminCEO:!['notification-test','email-test'].includes(route),env:deps.environment});
      identity=c.identity;
      if(route==='notifications')notificationAccess({identity});
      if(route==='approvers')approverAccess(identity);
      if(route==='people')peopleAccess(identity);
      if(route==='projects')projectAccess(identity);
      if(route==='workflow')workflowAccess(identity);
      if(route==='team')teamAccess(identity);
      if(route==='review')reviewAccess(identity,request.method==='POST');
      if(route==='ot-summary')summaryAccess(identity);
      if(isPayroll)payrollAccess(identity);
      if(route==='ot-summary'&&input)summaryWriteAccess(identity,input.action);
      if(route==='workflow'&&input&&['previewProxy','commitProxy'].includes(String(input.action))&&!identity.roles.includes('CEO'))throw new ApiError(403,'proxy_not_allowed');
      if(route==='payroll'&&input?.action==='saveBankDetails'&&(deps.environment||process.env).OT_WRITE_ENABLED!=='true')throw new ApiError(503,'ot_write_disabled');
      if(route==='ot'&&input&&['approveBatch','dispatchApprovalBatch'].includes(String(input.action))){
        if(!identity.roles.some(r=>r==='Senior'||r==='CEO'))throw new ApiError(403,'ot_decision_not_allowed');
        if((deps.environment||process.env).OT_WRITE_ENABLED!=='true')throw new ApiError(503,'ot_write_disabled');
      }
      const notificationIO={...deps.notificationIO,now},emailIO={...deps.emailIO,now};
      const eventStore=input?notificationStore(c,store,key,now):store;
      const finish=<T>(result:T)=>String(input?.action).startsWith('preview')?Promise.resolve(result):finishNotifications(result,request,store,c,key,notificationIO);
      if(route==='email-test'){if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await emailSelfTest(c,request,input,emailIO)},200,responseHeaders);return json({verified:true,apiClientId:API_CLIENT_ID,identity,testEnabled:(emailIO.env||process.env).EMAIL_SELF_TEST_ENABLED==='true'},200,responseHeaders);}
      if(route==='notification-test'){if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await notificationSelfTest(c,request,input,notificationIO)},200,responseHeaders);const env=notificationIO.env||process.env;return json({verified:true,apiClientId:API_CLIENT_ID,identity,configuration:notificationConfiguration(env),testEnabled:env.TEAMS_SELF_TEST_ENABLED==='true'},200,responseHeaders);}
      if(route==='notifications'){if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await notificationAction(c,store,request,input,notificationIO)},200,responseHeaders);return json({verified:true,apiClientId:API_CLIENT_ID,identity,...notificationOverview(c,notificationIO.env)},200,responseHeaders);}
      if(route==='slips'){
        const p=await slipContext(c,store),year=slipYear(url.searchParams.get('year')),lineId=url.searchParams.get('lineId');
        if(!lineId)return json({verified:true,apiClientId:API_CLIENT_ID,identity,...slipHistory(p,year)},200,responseHeaders);
        const bytes=await exportHistorySlip(p,year,url.searchParams.get('period')!,lineId),headers=new Headers(responseHeaders);
        headers.set('Content-Type','application/pdf');headers.set('Content-Disposition',`attachment; filename="Payslip_${url.searchParams.get('period')}_${lineId}.pdf"`);headers.set('Cache-Control','private, no-store');headers.set('X-Content-Type-Options','nosniff');headers.set('Vary','Origin');return new Response(new Uint8Array(bytes),{headers});
      }
      if(route==='projects'){if(input){if((deps.environment||process.env).OT_WRITE_ENABLED!=='true')throw new ApiError(503,'ot_write_disabled');return json({verified:true,apiClientId:API_CLIENT_ID,...await manageProject(c,store,input,key,now)},200,responseHeaders);}return json({verified:true,apiClientId:API_CLIENT_ID,identity,...projectOverview(c),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);}
      if(route==='people'){if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await managePeople(c,store,input,key,now,email=>resolveCompanyAccount(request,email,{...deps.directoryIO,env:deps.directoryIO?.env||deps.environment,now}))},200,responseHeaders);return json({verified:true,apiClientId:API_CLIENT_ID,identity,...peopleOverview(c),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);}
      if(route==='workflow'){if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await finish(await (['previewProxy','commitProxy'].includes(String(input.action))?proxyRequests(c,eventStore,input,key,now):transferRequests(c,eventStore,input,key,now)))},200,responseHeaders);return json({verified:true,apiClientId:API_CLIENT_ID,identity,...workflowOverview(c),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);}
      if(route==='team')return json({verified:true,apiClientId:API_CLIENT_ID,identity,...teamOverview(c,period!,basis!,{all:url.searchParams.get('all')==='1',projectId:url.searchParams.get('project')||'',projects:url.searchParams.get('projects')==='1'})},200,responseHeaders);
      if(route==='approvers'){
        if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await manageApprover(c,store,input,key,now)},200,responseHeaders);
        return json({verified:true,apiClientId:API_CLIENT_ID,identity,...approverOverview(c),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);
      }
      if(route==='ot-summary'){
        if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await finish(await mutateSummary(c,eventStore,input,key,now))},200,responseHeaders);
        return json({verified:true,apiClientId:API_CLIENT_ID,identity,...summaryOverview(c,period!),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);
      }
      if(isPayroll){
        const p=await payrollContext(c,store);
        if(route==='email'){if(input){const result=await (['previewBatch','sendReviewed'].includes(String(input.action))?bulkEmailAction:emailAction)(p,request,store,input,key,emailIO);return json({verified:true,apiClientId:API_CLIENT_ID,...(input.action==='prepare'?await finishEmail(result,p,request,store,key,emailIO):result)},200,responseHeaders);}return json({verified:true,apiClientId:API_CLIENT_ID,identity,...emailOverview(p,emailIO.env),bulkCandidates:bulkEmailCandidates(p)},200,responseHeaders);}
        if(route==='tax'){if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await taxAction(p,store,input,key,now)},200,responseHeaders);return json({verified:true,apiClientId:API_CLIENT_ID,identity,...taxOverview(p,period!),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);}
        if(route==='payments'){
          if(input&&['previewPaySend','runPaySend'].includes(String(input.action)))return json({verified:true,apiClientId:API_CLIENT_ID,...await payAndSend(p,store,request,input,key,now,emailIO)},200,responseHeaders);
          if(input&&['opening','issue'].includes(String(input.action))){const result=await mutateYTD(p,input.action==='issue'?mailStore(p,store,key,now):store,input,key,now);return json({verified:true,apiClientId:API_CLIENT_ID,...(input.action==='issue'?await finishEmail(result,p,request,store,key,emailIO):result)},200,responseHeaders);}
          if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await (['previewBatch','confirmBatch'].includes(String(input.action))?paymentBatch:confirmPayment)(p,store,input,key,now)},200,responseHeaders);
          return json({verified:true,apiClientId:API_CLIENT_ID,identity,...ytdOverview(p,period!),paySendStates:Object.fromEntries(mailEntries(p.pay).filter(e=>e.intent.period===period).map(e=>[e.intent.lineId,e.state])),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);
        }
        if(route==='payslip'){
          const bytes=await exportPayslip(p,period!,url.searchParams.get('lineId')!),headers=new Headers(responseHeaders);
          headers.set('Content-Type','application/pdf');headers.set('Content-Disposition',`attachment; filename="Payslip_${period}_${url.searchParams.get('lineId')!.replace(/[^a-zA-Z0-9-]/g,'')}.pdf"`);headers.set('Cache-Control','private, no-store');headers.set('X-Content-Type-Options','nosniff');headers.set('Vary','Origin');
          return new Response(new Uint8Array(bytes),{headers});
        }
        if(route==='payroll-close'){
          if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await closePayroll(p,store,input,key,now)},200,responseHeaders);
          return json({verified:true,apiClientId:API_CLIENT_ID,identity,...closeOverview(p,period!),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);
        }
        if(route==='salary'){
          if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await setSalary(p,store,input,key,now)},200,responseHeaders);
          return json({verified:true,apiClientId:API_CLIENT_ID,identity,...salaryOverview(p,now),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);
        }
        if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await (input.action==='saveBankDetails'?savePayrollBank:savePayroll)(p,store,input,key,now)},200,responseHeaders);
        const view=payrollOverview(p,period!);
        if(route==='payroll-export'){
          if(request.headers.get('x-payroll-version')!==view.sourceVersion)throw new ApiError(409,'payroll_source_changed');
          const bytes=await exportPayroll(view,now),headers=new Headers(responseHeaders);
          headers.set('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');headers.set('Content-Disposition',`attachment; filename="Monthly_Payroll_${period}_${view.stage==='Closed'?'CLOSED':'DRAFT'}.xlsx"`);headers.set('Cache-Control','private, no-store');headers.set('X-Content-Type-Options','nosniff');headers.set('Vary','Origin');
          return new Response(new Uint8Array(bytes),{headers});
        }
        return json({verified:true,apiClientId:API_CLIENT_ID,identity,...view,writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'&&view.stage==='Draft'&&!c.data.rows.Cycles.some(r=>r.PayrollPeriod===period&&r.Status!=='Open')},200,responseHeaders);
      }
      if(route==='review'){
        if(input)return json({verified:true,apiClientId:API_CLIENT_ID,...await (input.action==='reject'?finish(await rejectReview(c,eventStore,input,key,now)):verifyReview(c,store,input,key,now))},200,responseHeaders);
        return json({verified:true,apiClientId:API_CLIENT_ID,identity,...reviewOverview(c,period!),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);
      }
      if(input?.action==='dispatchApprovalBatch')return json({verified:true,apiClientId:API_CLIENT_ID,...await dispatchApprovalBatch(request,store,c,input,notificationIO)},200,responseHeaders);
      if(input?.action==='approveBatch'){
        const result=await mutate(c,eventStore,input,key,now);
        let notification:Record<string,unknown>;
        try{notification=await dispatchApprovalBatch(request,store,c,{action:'dispatchApprovalBatch',operation:key.toLowerCase()},notificationIO);}catch{notification={state:'PendingCheck'};}
        return json({verified:true,apiClientId:API_CLIENT_ID,...result,notification},200,responseHeaders);
      }
      if(input){const result=await finish(await mutate(c,eventStore,input,key,now));return json({verified:true,apiClientId:API_CLIENT_ID,...result},200,responseHeaders);}
      return json({verified:true,apiClientId:API_CLIENT_ID,identity,...overview(c),writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);
    }
    if(route==='profile'){
      let identity=await verifyPrincipal(request,deps.keys,deps.now?.());
      // Production profiles use the same assignment overlay as OT routing.
      // The explicit single-workbook injection remains available to legacy parser tests.
      let profile;
      if(deps.loadWorkbook)profile=await employeeProfile(await deps.loadWorkbook(request),identity,deps.now?.());
      else {const c=await context(identity,await (deps.store||openStore)(request),deps.now?.()||new Date(),{allowOfficer:true,allowAdminCEO:true,env:deps.environment});profile=c.profile;identity=c.identity;}
      return json({verified:true,apiClientId:API_CLIENT_ID,identity,profile,stage:'employee-read-test',excelConnected:true,writesEnabled:(deps.environment||process.env).OT_WRITE_ENABLED==='true'},200,responseHeaders);
    }
    const identity=await authenticate(request,deps.keys,deps.now?.());
    return json({verified:true,apiClientId:API_CLIENT_ID,identity,stage:'identity-test',excelConnected:false},200,responseHeaders);
  } catch(error){
    const safe=error instanceof ApiError?error:new ApiError(503,'service_unavailable');
    if(safe.status===401)responseHeaders.set('WWW-Authenticate','Bearer');
    const row=(safe as ApiError&{batchRow?:number}).batchRow;
    return json({error:safe.code,...(Number.isSafeInteger(row)&&row!>0&&row!<=20?{batchRow:row}:{})},safe.status,responseHeaders);
  }
}
