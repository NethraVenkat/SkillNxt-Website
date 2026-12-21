import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {deliverNotifications} from './notifications.js';
import {supabaseRpc} from './supabase.js';
import {safeDiagnostics,validResendKey} from './notification-diagnostics.js';
const providerId='b428cb11-14cd-433a-893d-b785d02461ca';
const configuration={ENQUIRY_EMAIL_ENABLED:'true',RESEND_API_KEY:'re_'+'x'.repeat(32),ENQUIRY_EMAIL_FROM:'notifications@notify.skillnxt.in',ENQUIRY_EMAIL_TO:'info@skillnxt.in'};
async function setup(t){const db=await PGlite.create();t.after(()=>db.close());await db.exec('create role anon;create role authenticated;create role service_role;');for(const file of ['202612200001_enquiries.sql','202612200003_scoped_notification_claim.sql','202612200004_verified_notification_completion.sql'])await db.exec(readFileSync(new URL('../supabase/migrations/'+file,import.meta.url),'utf8'));const query=async(sql,args=[])=>(await db.query(sql,args)).rows;const scalar=async(sql,args=[])=>Object.values((await query(sql,args))[0])[0];const rpc=async(name,a)=>name==='claim_enquiry_notifications'?query('select * from public.claim_enquiry_notifications($1)',[a.p_id]):name==='begin_enquiry_notification_delivery'?scalar('select public.begin_enquiry_notification_delivery($1,$2)',[a.p_id,a.p_lease]):scalar('select public.finish_enquiry_notification($1,$2,$3)',[a.p_id,a.p_lease,a.p_provider_id]);return {db,query,scalar,rpc};}
async function insert(query){const id=randomUUID();await query('select public.store_enquiry($1::jsonb)',[JSON.stringify({id,category:'other',name:'Private Synthetic Person',email:'info@skillnxt.in',message:'PRIVATE-FIXTURE-NOT-FOR-LOGS'})]);return id;}
const reply=(status,result)=>({status,ok:status>=200&&status<300,json:async()=>result});

test('migration 004 preserves completion identity/ACL, enforces completion and quarantines before sends',async t=>{
 const {db,query,scalar}=await setup(t);
 const metadata=await query("select p.oid,proowner,proacl,prosecdef,proconfig,pg_get_function_result(p.oid) result from pg_proc p where p.oid='public.finish_enquiry_notification(uuid,uuid,text)'::regprocedure");
 // Compare current metadata to a separate original database with the same creation sequence.
 const original=await PGlite.create();t.after(()=>original.close());await original.exec('create role anon;create role authenticated;create role service_role;');for(const f of ['202612200001_enquiries.sql','202612200003_scoped_notification_claim.sql'])await original.exec(readFileSync(new URL('../supabase/migrations/'+f,import.meta.url),'utf8'));assert.deepEqual(metadata,(await original.query("select p.oid,proowner,proacl,prosecdef,proconfig,pg_get_function_result(p.oid) result from pg_proc p where p.oid='public.finish_enquiry_notification(uuid,uuid,text)'::regprocedure")).rows);
 for(const role of ['anon','authenticated'])for(const sig of ['public.finish_enquiry_notification(uuid,uuid,text)','public.begin_enquiry_notification_delivery(uuid,uuid)'])assert.equal(await scalar('select has_function_privilege($1,$2,\'execute\')',[role,sig]),false);
 assert.equal(await scalar("select has_function_privilege('service_role','public.begin_enquiry_notification_delivery(uuid,uuid)','execute')"),true);
 const id=await insert(query);const job=(await query('select * from public.claim_enquiry_notifications($1)',[id]))[0];
 const before=await query('select * from skillnxt_private.enquiry_notifications where id=$1',[id]);
 await assert.rejects(query('select public.finish_enquiry_notification($1,$2,$3)',[id,randomUUID(),providerId]),/not verified/);assert.deepEqual(await query('select * from skillnxt_private.enquiry_notifications where id=$1',[id]),before);
 assert.equal(await scalar('select public.begin_enquiry_notification_delivery($1,$2)',[id,job.lease]),true);
 await assert.rejects(query('select public.begin_enquiry_notification_delivery($1,$2)',[id,job.lease]),/not verified/);
 await query("update skillnxt_private.enquiry_notifications set locked_until=now()-interval '1 second' where id=$1",[id]);
 await assert.rejects(query('select public.finish_enquiry_notification($1,$2,$3)',[id,job.lease,providerId]),/not verified/);
 assert.equal((await query('select * from public.claim_enquiry_notifications($1)',[id])).length,0);
});

test('provider failure diagnostics and durable ambiguity hold preserve unrelated notifications',async t=>{
 const {query,rpc}=await setup(t);const originals=[];for(let i=0;i<4;i++)originals.push(await insert(query));const snapshot=()=>query('select * from skillnxt_private.enquiry_notifications where id=any($1::uuid[]) order by id',[originals]);const before=await snapshot();
 const cases=[
 ['401',()=>reply(401,{name:'invalid_api_key',message:'SECRET-AUTH-FIXTURE'}),'provider_http_error',false,401],
 ['403',()=>reply(403,{name:'authorization_error'}),'provider_http_error',false,403],
 ['429',()=>reply(429,{name:'rate_limit_exceeded'}),'provider_http_error',false,429],
 ['500',()=>reply(500,{name:'internal_server_error'}),'provider_http_error',true,500],
 ['408',()=>reply(408,{}),'provider_http_error',true,408],
 ['non JSON rejection',()=>({status:403,ok:false,json:async()=>{throw Error('PRIVATE-FIXTURE-NOT-FOR-LOGS')}}),'provider_http_error',false,403],
 ['network',()=>{throw Error('SECRET-AUTH-FIXTURE')},'provider_network_error',true,0],
 ['timeout',()=>{throw Object.assign(Error('SECRET-AUTH-FIXTURE'),{name:'TimeoutError'})},'provider_timeout',true,0],
 ['invalid JSON success',()=>({status:200,ok:true,json:async()=>{throw Error('SECRET-AUTH-FIXTURE')}}),'provider_invalid_json',true,200],
 ['missing ID',()=>reply(200,{}),'provider_missing_message_id',true,200],
 ['hostile error code',()=>reply(401,{name:'SECRET-AUTH-FIXTURE'}),'provider_http_error',false,401]
 ];
 for(const [label,fetcher,code,uncertain,status] of cases)await t.test(label,async()=>{
  const id=await insert(query);let calls=0;const r=await deliverNotifications({env:configuration,rpc,id,fetchImpl:async()=>{calls++;return fetcher()}});assert.equal(r.sent,0);assert.equal(calls,1);assert.equal(r.diagnostics[0].code,code);assert.equal(r.diagnostics[0].httpStatus,status);assert.equal(r.diagnostics[0].deliveryUncertain,uncertain);safeDiagnostics(r.diagnostics);
  assert.ok(!JSON.stringify(r).includes('SECRET-AUTH-FIXTURE'));assert.ok(!JSON.stringify(r).includes('PRIVATE-FIXTURE-NOT-FOR-LOGS'));
  const row=(await query('select * from skillnxt_private.enquiry_notifications where id=$1',[id]))[0];assert.equal(row.attempts,1);assert.equal(row.state,uncertain?'manual_review':'pending');assert.equal(row.provider_id,null);
  if(uncertain){await query("update skillnxt_private.enquiry_notifications set locked_until=now()-interval '1 minute',next_attempt_at=now()-interval '1 minute' where id=$1",[id]);await deliverNotifications({env:configuration,rpc,id,fetchImpl:async()=>{calls++;throw Error('must not resend')}});assert.equal(calls,1);}
  assert.deepEqual(await snapshot(),before);
 });
});

test('provider acceptance with completion failure never invokes failure requeue or resends',async t=>{
 const {query,rpc}=await setup(t);const id=await insert(query);let sends=0,finish=0;
 const failingRpc=async(name,a)=>{if(name==='finish_enquiry_notification'){finish++;throw Error('completion down')}return rpc(name,a)};
 const r=await deliverNotifications({env:configuration,rpc:failingRpc,id,fetchImpl:async()=>{sends++;return reply(200,{id:providerId})}});
 assert.equal(r.sent,0);assert.equal(finish,1);assert.deepEqual(r.diagnostics,[{code:'completion_failed',httpStatus:200,providerCode:'provider_error',providerId,providerAccepted:true,completionVerified:false,deliveryUncertain:true}]);
 await query("update skillnxt_private.enquiry_notifications set locked_until=now()-interval '1 minute' where id=$1",[id]);
 await deliverNotifications({env:configuration,rpc,id,fetchImpl:async()=>{sends++;return reply(200,{id:providerId})}});assert.equal(sends,1);
});

test('checkpoint required before network; requeue failures remain quarantined',async t=>{
 const {query,rpc}=await setup(t);let sends=0;
 for(const stage of ['begin_enquiry_notification_delivery','finish_enquiry_notification']){
  const id=await insert(query);const controlled=async(name,a)=>{if(name===stage)throw Error('failure');return rpc(name,a)};
  const r=await deliverNotifications({env:configuration,rpc:controlled,id,fetchImpl:async()=>{sends++;return reply(429,{})}});
  assert.equal(r.diagnostics[0].code,stage.startsWith('begin')?'delivery_checkpoint_failed':'requeue_failed');
  if(stage.startsWith('begin'))assert.equal(sends,0);else assert.equal((await query('select state from skillnxt_private.enquiry_notifications where id=$1',[id]))[0].state,'manual_review');
 }
});

test('key format fails before RPC/network and only accepts unquoted, whitespace-free key shape',async()=>{
 for(const key of [undefined,'', 'placeholder',' re_'+'x'.repeat(32),'re_'+'x'.repeat(32)+'\n','"re_'+'x'.repeat(32)+'"']){let calls=0;assert.equal(validResendKey(key),false);const r=await deliverNotifications({env:{...configuration,RESEND_API_KEY:key},rpc:async()=>{calls++},fetchImpl:async()=>{calls++}});assert.equal(calls,0);assert.equal(r.sent,0);}
 assert.equal(validResendKey(configuration.RESEND_API_KEY),true);
});

test('simulation does not checkpoint or access transport; diagnostic is explicit',async()=>{
 let calls=0;const names=[];const id=randomUUID();const r=await deliverNotifications({env:configuration,id,simulateFailure:true,rpc:async(name)=>{names.push(name);return name==='claim_enquiry_notifications'?[{id,lease:randomUUID()}]:null},fetchImpl:async()=>{calls++}});assert.equal(calls,0);assert.deepEqual(names,['claim_enquiry_notifications','finish_enquiry_notification']);assert.equal(r.diagnostics[0].code,'simulated_provider_failure');assert.equal(r.diagnostics[0].completionVerified,true);
});

test('simulation reports verified completion when the Supabase finish RPC returns real HTTP 204',async()=>{
 const id=randomUUID(),lease=randomUUID();let emailCalls=0;const rpcCalls=[];
 const rpc=supabaseRpc({SUPABASE_URL:'https://db.invalid',SUPABASE_SERVICE_ROLE_KEY:'test-only'},async(url,options)=>{
  const name=new URL(url).pathname.split('/').at(-1);rpcCalls.push({name,body:JSON.parse(options.body)});
  if(name==='claim_enquiry_notifications')return Response.json([{id,details:{id},lease}],{status:200});
  if(name==='finish_enquiry_notification')return new Response(null,{status:204});
  throw Error('unexpected RPC');
 });
 const result=await deliverNotifications({env:configuration,rpc,id,simulateFailure:true,fetchImpl:async()=>{emailCalls++;throw Error('email transport must not be called');}});
 assert.deepEqual(rpcCalls,[
  {name:'claim_enquiry_notifications',body:{p_id:id}},
  {name:'finish_enquiry_notification',body:{p_id:id,p_lease:lease,p_provider_id:null}}
 ]);
 assert.equal(emailCalls,0);
 assert.deepEqual(result,{state:'processed',claimed:1,sent:0,diagnostics:[{code:'simulated_provider_failure',httpStatus:0,providerCode:'provider_error',providerId:null,providerAccepted:false,completionVerified:true,deliveryUncertain:false}]});
});
