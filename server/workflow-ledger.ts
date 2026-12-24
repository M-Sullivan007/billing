import {createHash} from 'node:crypto';
import {ApiError} from './config.js';
import type {OTData,Mutation} from './ot-workbook.js';
export const hash=(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
export type WorkflowEvent={schema:20;kind:'Employee'|'Exit'|'Rate'|'Transfer'|'Proxy'|'RequestChange'|'Insurance'|'Role';actor:string;createdAt:string;intentHash:string;payload:Record<string,any>};
export type WorkflowEntry={key:string;value:WorkflowEvent};
const fail=():never=>{throw new ApiError(503,'workflow_data_invalid');};
const cache=new WeakMap<OTData,WorkflowEntry[]>(),uuid='[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}';
export function workflow(data:OTData){
 const cached=cache.get(data);if(cached)return cached;const rows=data.rows.AuditLog.filter(r=>String(r.EventId).startsWith('wf20-')),used=new Set<string>(),out:WorkflowEntry[]=[];
 for(const row of rows.filter(r=>String(r.Action).startsWith('wf20:commit:'))){
  const match=new RegExp('^wf20-('+uuid+')-([a-f0-9]{16})$').exec(String(row.EventId));if(!match)fail();let meta:any;try{meta=JSON.parse(String(row.Action).slice('wf20:commit:'.length));}catch{fail();}
  if(!Number.isSafeInteger(meta.parts)||meta.parts<1||meta.parts>64||!/^[a-f0-9]{64}$/.test(meta.hash))fail();let encoded='';used.add(String(row.EventId));
  for(let i=0;i<meta.parts;i++){const p=rows.find(r=>r.EventId===row.EventId+'-'+i);if(!p||p.ActorObjectId!==row.ActorObjectId||p.RequestId!==row.RequestId||p.CreatedAt!==row.CreatedAt||p.SourceVersion!==20||!String(p.Action).startsWith('wf20:part:'))fail();const piece=String(p!.Action).slice('wf20:part:'.length);if(!/^[A-Za-z0-9+/=]{1,480}$/.test(piece))fail();encoded+=piece;used.add(String(p!.EventId));}
  if(hash(encoded)!==meta.hash)fail();let value:WorkflowEvent;try{value=JSON.parse(Buffer.from(encoded,'base64').toString('utf8'));}catch{fail();}
  if(value!.schema!==20||!['Employee','Exit','Rate','Transfer','Proxy','RequestChange','Insurance','Role'].includes(value!.kind)||value!.actor!==row.ActorObjectId||value!.createdAt!==row.CreatedAt||!Number.isFinite(Date.parse(value!.createdAt))||!/^[a-f0-9]{64}$/.test(value!.intentHash)||!value!.payload||typeof value!.payload!=='object'||Array.isArray(value!.payload)||hash(value!).slice(0,16)!==match![2]||row.SourceVersion!==20)fail();out.push({key:match![1],value:value!});
 }
 if(used.size!==rows.length||new Set(out.map(e=>e.key)).size!==out.length)fail();cache.set(data,out);return out;
}
export function appendWorkflow(key:string,subject:string,value:WorkflowEvent):Mutation[]{
 if(!new RegExp('^'+uuid+'$','i').test(key))throw new ApiError(400,'idempotency_key_required');const encoded=Buffer.from(JSON.stringify(value)).toString('base64'),parts=encoded.match(/.{1,480}/g)!;if(parts.length>64)throw new ApiError(409,'workflow_too_large');const id='wf20-'+key.toLowerCase()+'-'+hash(value).slice(0,16),base={ActorObjectId:value.actor,RequestId:subject,CreatedAt:value.createdAt,SourceVersion:20};return [...parts.map((piece,i)=>({sheet:'AuditLog' as const,values:{...base,EventId:id+'-'+i,Action:'wf20:part:'+piece}})),{sheet:'AuditLog',values:{...base,EventId:id,Action:'wf20:commit:'+JSON.stringify({parts:parts.length,hash:hash(encoded)})}}];
}
export function replay(data:OTData,key:string,actor:string,intent:unknown){const prior=workflow(data).find(e=>e.key===key.toLowerCase());if(prior&&(prior.value.actor!==actor||prior.value.intentHash!==hash(intent)))throw new ApiError(409,'idempotency_conflict');return prior?.value;}
