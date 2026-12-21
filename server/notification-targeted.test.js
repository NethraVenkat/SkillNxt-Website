import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { createNotificationHandler } from '../api/enquiry-notifications.js';
import { createEnquiryHandler } from './production-enquiries.js';

const id=randomUUID();
const env={ENQUIRIES_ENABLED:'true',ENQUIRY_EMAIL_ENABLED:'false',ENQUIRY_NOTIFICATION_TEST_ENABLED:'true',ENQUIRY_NOTIFICATION_TEST_ID:id,VERCEL_ENV:'preview',VERCEL_TARGET_ENV:'preview',VERCEL_GIT_COMMIT_REF:'staging/hosted-enquiries',SUPABASE_URL:'https://ukekgqcfbmjfdsadueth.supabase.co',RESEND_API_KEY:'re_'+'x'.repeat(32),ENQUIRY_EMAIL_FROM:'notifications@notify.skillnxt.in',ENQUIRY_EMAIL_TO:'info@skillnxt.in',CRON_SECRET:'isolated-only',SUPABASE_SERVICE_ROLE_KEY:'isolated-only',SITE_URL:'https://qa.invalid',TURNSTILE_SECRET_KEY:'isolated-only',TURNSTILE_HOSTNAMES:'qa.invalid',ENQUIRY_RATE_SALT:'isolated-only'};
const details=id=>({id,category:'other',name:'Synthetic QA',email:'info@skillnxt.in',message:'Isolated test only'});
const request=()=>({method:'POST',headers:{authorization:'Bearer isolated-only'},body:{mode:'targeted-test',id}});
async function invoke(handler,req){const res={setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}};await handler(req,res);return res;}
async function fixture(t){const db=await PGlite.create();t.after(()=>db.close());await db.exec('create role anon; create role authenticated; create role service_role;');await db.exec(readFileSync(new URL('../supabase/migrations/202612200001_enquiries.sql',import.meta.url),'utf8'));const query=async(sql,args=[])=>(await db.query(sql,args)).rows;const scalar=async(sql,args=[])=>Object.values((await query(sql,args))[0])[0];return {db,query,scalar};}
const correction=readFileSync(new URL('../supabase/migrations/202612200003_scoped_notification_claim.sql',import.meta.url),'utf8');

test('migration 003 scopes ageing and claims without changing privileges, identity or unrestricted behaviour',async t=>{
 const {db,query,scalar}=await fixture(t);
 const metadata=()=>query("select oid,proowner,proacl,prosecdef,proconfig,pg_get_function_identity_arguments(oid) args from pg_proc where oid='public.claim_enquiry_notifications(uuid)'::regprocedure");
 const previous=await metadata();await db.exec(correction);assert.deepEqual(await metadata(),previous);assert.equal(previous[0].prosecdef,true);assert.deepEqual(previous[0].proconfig,['search_path=""']);
 for(const role of ['anon','authenticated'])assert.equal(await scalar("select has_function_privilege($1,'public.claim_enquiry_notifications(uuid)','execute')",[role]),false);
 assert.equal(await scalar("select has_function_privilege('service_role','public.claim_enquiry_notifications(uuid)','execute')"),true);
 const ids=[id,randomUUID(),randomUUID(),randomUUID(),randomUUID()];
 for(const key of ids)await query('select public.store_enquiry($1::jsonb)',[JSON.stringify(details(key))]);
 await query("update skillnxt_private.enquiry_notifications set attempts=6 where id=$1",[ids[1]]);
 await query("update skillnxt_private.enquiry_notifications set first_attempt_at=now()-interval '23 hours' where id=$1",[ids[2]]);
 await query("update skillnxt_private.enquiry_notifications set state='sent',provider_id='isolated-sent',sent_at=now() where id=$1",[ids[3]]);
 const unrelated=()=>query('select * from skillnxt_private.enquiry_notifications where id<>$1 order by id',[id]);
 const before=await unrelated();const jobs=await query('select * from public.claim_enquiry_notifications($1)',[id]);assert.equal(jobs.length,1);assert.equal(jobs[0].id,id);assert.deepEqual(await unrelated(),before);
 assert.equal((await query('select * from public.claim_enquiry_notifications($1)',[id])).length,0);
 assert.deepEqual(await unrelated(),before);
 const broad=await query('select * from public.claim_enquiry_notifications(null)');assert.equal(broad.length,1);assert.equal(broad[0].id,ids[4]);
 for(const key of [ids[1],ids[2]])assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[key]),'manual_review');
 assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[ids[3]]),'sent');
 // Targeted ageing still applies to the selected ID itself.
 await query("update skillnxt_private.enquiry_notifications set locked_until=null,attempts=6 where id=$1",[id]);
 assert.equal((await query('select * from public.claim_enquiry_notifications($1)',[id])).length,0);
 assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[id]),'manual_review');
});

test('targeted worker rejects unsafe requests before any RPC or email request',async t=>{
 const cases=[
 ['unauthorized',{}, {...request(),headers:{}},401],
 ['disabled mode',{ENQUIRY_NOTIFICATION_TEST_ENABLED:'false'},request(),403],
 ['production',{VERCEL_ENV:'production'},request(),403],
 ['production target',{VERCEL_TARGET_ENV:'production'},request(),403],
 ['missing platform',{VERCEL_ENV:undefined},request(),403],
 ['development',{VERCEL_ENV:'development'},request(),403],
 ['custom target',{VERCEL_TARGET_ENV:'custom-staging'},request(),403],
 ['wrong branch',{VERCEL_GIT_COMMIT_REF:'main'},request(),403],
 ['wrong database',{SUPABASE_URL:'https://production.invalid'},request(),403],
 ['missing ID',{}, {...request(),body:{mode:'targeted-test'}},400],
 ['invalid ID',{}, {...request(),body:{mode:'targeted-test',id:'bad'}},400],
 ['mismatched ID',{}, {...request(),body:{mode:'targeted-test',id:randomUUID()}},400],
 ['unrestricted request',{}, {...request(),body:{}},400],
 ['null ID',{}, {...request(),body:{mode:'targeted-test',id:null}},400],
 ['invalid configured ID',{ENQUIRY_NOTIFICATION_TEST_ID:'bad'},request(),400],
 ['missing configured ID',{ENQUIRY_NOTIFICATION_TEST_ID:undefined},request(),400],
 ['invalid simulation',{}, {...request(),body:{mode:'targeted-test',id,simulateFailure:'true'}},400],
 ['unexpected field',{}, {...request(),body:{mode:'targeted-test',id,recipient:'other@example.invalid'}},400],
 ['wrong sender',{ENQUIRY_EMAIL_FROM:'other@notify.skillnxt.in'},request(),503],
 ['wrong recipient',{ENQUIRY_EMAIL_TO:'other@example.invalid'},request(),503],
 ['multiple recipients',{ENQUIRY_EMAIL_TO:'info@skillnxt.in,other@example.invalid'},request(),503],
 ['global email activated',{ENQUIRY_EMAIL_ENABLED:'true'},request(),503],
 ['missing email key',{RESEND_API_KEY:''},request(),503],
 ['intake disabled',{ENQUIRIES_ENABLED:'false'},request(),503]
 ];
 for(const [label,changes,req,status] of cases)await t.test(label,async()=>{let calls=0;const handler=createNotificationHandler({env:{...env,...changes},rpc:async()=>{calls++;throw Error('unexpected')},fetchImpl:async()=>{calls++;throw Error('unexpected')}});const result=await invoke(handler,req);assert.equal(result.code,status);assert.equal(calls,0);assert.ok(!JSON.stringify(result.body).includes('isolated-only'));});
});

test('targeted lifecycle: simulated rejection, retry, lease and idempotency with unchanged unrelated records',async t=>{
 const {db,query,scalar}=await fixture(t);await db.exec(correction);await db.exec(readFileSync(new URL('../supabase/migrations/202612200004_verified_notification_completion.sql',import.meta.url),'utf8'));
 const others=[randomUUID(),randomUUID(),randomUUID(),randomUUID()];for(const key of [id,...others])await query('select public.store_enquiry($1::jsonb)',[JSON.stringify(details(key))]);
 await query('update skillnxt_private.enquiry_notifications set attempts=6 where id=$1',[others[0]]);
 await query("update skillnxt_private.enquiry_notifications set first_attempt_at=now()-interval '23 hours' where id=$1",[others[1]]);
 const snapshot=()=>query('select * from skillnxt_private.enquiry_notifications where id<>$1 order by id',[id]);const before=await snapshot();let emailCalls=0;const rpcCalls=[];
 const rpc=async(name,args)=>{rpcCalls.push({name,args});if(name==='claim_enquiry_notifications')return query('select * from public.claim_enquiry_notifications($1)',[args.p_id]);if(name==='begin_enquiry_notification_delivery')return scalar('select public.begin_enquiry_notification_delivery($1,$2)',[args.p_id,args.p_lease]);if(name==='finish_enquiry_notification')return scalar('select public.finish_enquiry_notification($1,$2,$3)',[args.p_id,args.p_lease,args.p_provider_id]);throw Error('Unexpected RPC');};
 const fetchImpl=async(url,options)=>{emailCalls++;assert.equal(url,'https://api.resend.com/emails');assert.equal(options.headers['Idempotency-Key'],'skillnxt-enquiry/'+id);const message=JSON.parse(options.body);assert.equal(message.from,'notifications@notify.skillnxt.in');assert.deepEqual(message.to,['info@skillnxt.in']);assert.equal(message.reply_to,'info@skillnxt.in');assert.equal(message.subject,'SkillNxT other enquiry \u00b7 '+id);assert.ok(message.text.includes(id));return {status:200,ok:true,json:async()=>({id:'b428cb11-14cd-433a-893d-b785d02461ca'})};};
 const handler=createNotificationHandler({env,rpc,fetchImpl});const failed=await invoke(handler,{...request(),body:{mode:'targeted-test',id,simulateFailure:true}});assert.equal(failed.code,200);assert.deepEqual(failed.body,{state:'processed',claimed:1,sent:0,diagnostics:[{code:'simulated_provider_failure',httpStatus:0,providerCode:'provider_error',providerId:null,providerAccepted:false,completionVerified:true,deliveryUncertain:false}]});assert.equal(emailCalls,0);
 let row=(await query('select * from skillnxt_private.enquiry_notifications where id=$1',[id]))[0];assert.equal(row.state,'pending');assert.equal(row.attempts,1);assert.ok(row.first_attempt_at);assert.equal(row.provider_id,null);assert.equal(row.sent_at,null);assert.equal(row.lease,null);assert.equal(row.locked_until,null);assert.ok(new Date(row.next_attempt_at).getTime()>Date.now()+14*60000);assert.deepEqual(await snapshot(),before);
 const early=await invoke(handler,request());assert.deepEqual(early.body,{state:'processed',claimed:0,sent:0});assert.equal(emailCalls,0);
 // Time advancement is confined to this disposable embedded test database.
 await query("update skillnxt_private.enquiry_notifications set next_attempt_at=now()-interval '1 second' where id=$1",[id]);
 const sent=await invoke(handler,request());assert.deepEqual(sent.body,{state:'processed',claimed:1,sent:1});assert.equal(emailCalls,1);
 row=(await query('select * from skillnxt_private.enquiry_notifications where id=$1',[id]))[0];assert.equal(row.state,'sent');assert.equal(row.attempts,2);assert.equal(row.provider_id,'b428cb11-14cd-433a-893d-b785d02461ca');assert.ok(row.sent_at);assert.equal(row.lease,null);assert.equal(row.locked_until,null);
 const duplicate=await invoke(handler,request());assert.deepEqual(duplicate.body,{state:'processed',claimed:0,sent:0});assert.equal(emailCalls,1);assert.deepEqual(await snapshot(),before);assert.ok(rpcCalls.every(c=>c.args.p_id===id));assert.equal(env.ENQUIRY_EMAIL_ENABLED,'false');
});

test('unexpected claim cannot escape target scope or send enquiry payloads in responses',async()=>{
 for(const claimed of [[{id:randomUUID(),details:details(id)}],[{id,details:{...details(id),email:'wrong@example.invalid'}}],[{id,details:details(id)},{id,details:details(id)}],null]){let emails=0;const handler=createNotificationHandler({env,rpc:async()=>claimed,fetchImpl:async()=>{emails++}});const r=await invoke(handler,request());assert.equal(r.code,503);assert.equal(emails,0);assert.deepEqual(r.body,{message:'Notification processing unavailable.'});}
});

test('migration 003 fails closed if the original claim function does not exist',async t=>{
 const db=await PGlite.create();t.after(()=>db.close());
 await assert.rejects(db.exec(correction),/Migration 001 claim function must already exist/);
 await db.exec('rollback;');
 const result=await db.query("select to_regprocedure('public.claim_enquiry_notifications(uuid)') as claim");
 assert.equal(result.rows[0].claim,null);
});

test('ordinary submissions and idempotent retries cannot enter targeted test sending',async()=>{
 let stored=false,claims=0,emails=0;const rpc=async(name)=>{if(name==='consume_enquiry_rate')return true;if(name==='store_enquiry'){const duplicate=stored;stored=true;return duplicate?'duplicate':'created'}claims++;throw Error('Unexpected notification RPC');};
 const handler=createEnquiryHandler({env,rpc,fetchImpl:async url=>{if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify')return {ok:true,json:async()=>({success:true,action:'enquiry',hostname:'qa.invalid'})};emails++;throw Error('Unexpected email');}});
 const req={method:'POST',headers:{origin:'https://qa.invalid','content-type':'application/json'},body:{...details(id),turnstileToken:'isolated-only'}};
 assert.equal((await invoke(handler,req)).code,201);assert.equal((await invoke(handler,req)).code,200);assert.equal(claims,0);assert.equal(emails,0);
});
