import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { createEnquiryHandler } from './production-enquiries.js';
import { createNotificationHandler } from '../api/enquiry-notifications.js';

test('integrated enquiry storage and authenticated retry execution (isolated PostgreSQL, simulated providers)', async t => {
 const db=await PGlite.create();t.after(()=>db.close());
 await db.exec('create role anon; create role authenticated; create role service_role;');
 await db.exec(readFileSync(new URL('../supabase/migrations/202612200001_enquiries.sql',import.meta.url),'utf8'));
 await db.exec(readFileSync(new URL('../supabase/migrations/202612200004_verified_notification_completion.sql',import.meta.url),'utf8'));
 const rows=async(sql,args=[])=> (await db.query(sql,args)).rows;
 const scalar=async(sql,args=[])=>Object.values((await rows(sql,args))[0])[0];
 let storageOutage=false,deliveryFails=true;const deliveries=[];
 const rpc=async(name,args)=>{
  if(storageOutage&&name==='store_enquiry')throw Error('isolated outage');
  switch(name){
   case 'consume_enquiry_rate':return scalar('select public.consume_enquiry_rate($1)',[args.p_key]);
   case 'store_enquiry':return scalar('select public.store_enquiry($1::jsonb)',[JSON.stringify(args.p_details)]);
   case 'claim_enquiry_notifications':return rows('select * from public.claim_enquiry_notifications($1)',[args.p_id]);
   case 'begin_enquiry_notification_delivery':return scalar('select public.begin_enquiry_notification_delivery($1,$2)',[args.p_id,args.p_lease]);
   case 'finish_enquiry_notification':return scalar('select public.finish_enquiry_notification($1,$2,$3)',[args.p_id,args.p_lease,args.p_provider_id]);
   default:throw Error('unexpected RPC');
  }
 };
 const env={ENQUIRIES_ENABLED:'true',ENQUIRY_EMAIL_ENABLED:'true',SITE_URL:'https://qa.invalid',SUPABASE_URL:'https://isolated.invalid',SUPABASE_SERVICE_ROLE_KEY:'isolated-only',TURNSTILE_SECRET_KEY:'isolated-only',TURNSTILE_HOSTNAMES:'qa.invalid',ENQUIRY_RATE_SALT:'isolated-only',RESEND_API_KEY:'re_'+'x'.repeat(32),ENQUIRY_EMAIL_FROM:'qa@example.org',ENQUIRY_EMAIL_TO:'team@example.org',CRON_SECRET:'isolated-only'};
 const fetchImpl=async(url,options)=>{
  if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify')return {ok:true,json:async()=>({success:true,action:'enquiry',hostname:'qa.invalid'})};
  assert.equal(url,'https://api.resend.com/emails');deliveries.push(options);
  return {status:deliveryFails?429:200,ok:!deliveryFails,json:async()=>deliveryFails?{message:'simulated provider rejection'}:{id:'b428cb11-14cd-433a-893d-b785d02461ca'}};
 };
 const submit=createEnquiryHandler({env,rpc,fetchImpl}),worker=createNotificationHandler({env,rpc,fetchImpl});
 const invoke=async(handler,request)=>{
  const res={headers:{},setHeader(k,v){this.headers[k]=v;},status(code){this.code=code;return this;},json(body){this.body=body;return this;}};
  await handler(request,res);return res;
 };
 for(const [index,category] of ['school','parent','other'].entries())await t.test(category+': committed enquiry survives rejection, retry worker succeeds once, duplicate does not resend',async()=>{
  deliveryFails=true;
  const body={id:randomUUID(),category,name:'QA Example',email:'qa@example.org',phone:'+91 9876543210',city:'Example',school:'Example School',role:'Principal',grades:'all',childGrade:'6',message:'Synthetic integration check',turnstileToken:'isolated-token'};
  const request={method:'POST',headers:{origin:env.SITE_URL,'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.'+(index+1)},body};
  const result=await invoke(submit,request);assert.equal(result.code,201);assert.equal(result.body.id,body.id);
  assert.equal(await scalar('select category from skillnxt_private.enquiries where id=$1',[body.id]),category);
  const saved=await scalar('select details from skillnxt_private.enquiries where id=$1',[body.id]);assert.equal(saved.turnstileToken,undefined);
  assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[body.id]),'pending');
  const count=deliveries.length;
  assert.equal((await invoke(worker,{method:'POST',headers:{}})).code,401);assert.equal(deliveries.length,count);
  // Advance only the isolated database retry deadline; do not sleep or call a service.
  await rows("update skillnxt_private.enquiry_notifications set next_attempt_at=now()-interval '1 second' where id=$1",[body.id]);
  deliveryFails=false;
  const retry=await invoke(worker,{method:'POST',headers:{authorization:'Bearer isolated-only'}});
  assert.equal(retry.code,200);assert.deepEqual(retry.body,{state:'processed',claimed:1,sent:1});
  assert.equal(deliveries.at(-1).headers['Idempotency-Key'],deliveries[count-1].headers['Idempotency-Key']);
  assert.deepEqual(JSON.parse(deliveries.at(-1).body).to,['team@example.org']);
  assert.equal(await scalar('select state from skillnxt_private.enquiry_notifications where id=$1',[body.id]),'sent');
  assert.equal((await invoke(submit,request)).code,200);assert.equal(deliveries.length,count+1);
  assert.equal((await invoke(submit,{...request,body:{...body,message:'Changed request'}})).code,409);
  assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiries'),index+1);
  assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiry_notifications'),index+1);
 });
 await t.test('database outage returns an error with no orphan notification or fake success',async()=>{
  storageOutage=true;
  const result=await invoke(submit,{method:'POST',headers:{origin:env.SITE_URL,'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.9'},body:{id:randomUUID(),category:'other',name:'QA Example',email:'qa@example.org',message:'Synthetic outage',turnstileToken:'isolated-token'}});
  assert.equal(result.code,503);assert.equal(result.body.id,undefined);
  assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiries'),3);
  assert.equal(await scalar('select count(*)::integer from skillnxt_private.enquiry_notifications'),3);
 });
 await t.test('worker fails closed when intake is disabled and rejects GET',async()=>{
  const disabled=createNotificationHandler({env:{...env,ENQUIRIES_ENABLED:'false'},rpc,fetchImpl});
  assert.equal((await invoke(disabled,{method:'POST',headers:{authorization:'Bearer isolated-only'}})).code,503);
  const result=await invoke(worker,{method:'GET',headers:{}});assert.equal(result.code,405);assert.equal(result.headers.Allow,'POST');
 });
});
