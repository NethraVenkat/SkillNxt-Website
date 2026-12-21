import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createEnquiryHandler, authorizedRetry } from './production-enquiries.js';
import { deliverNotifications } from './notifications.js';
import { supabaseRpc } from './supabase.js';

const env = { ENQUIRIES_ENABLED: 'true', SITE_URL: 'https://www.skillnxt.in', SUPABASE_URL: 'https://test.invalid', SUPABASE_SERVICE_ROLE_KEY: 'test-only', ENQUIRY_RATE_SALT: 'test-only', TURNSTILE_SECRET_KEY: 'test-only', TURNSTILE_HOSTNAMES: 'www.skillnxt.in' };
const body = category => ({ id: randomUUID(), category, name: 'QA Example', email: 'qa@example.org', phone: '+91 9876543210', city: 'Example', role: 'Principal', school: 'Example', grades: 'all', childGrade: '6', message: 'Test enquiry', turnstileToken: 'test-only' });
async function request({ configuration = {}, payload = body('school'), method = 'POST', headers = {}, state = 'created', rate = true, verification = {}, rpcError = false, bodyError, rpcFailureAt, fetchError } = {}) {
  const calls = [], response = { headers: {}, setHeader(k,v) { this.headers[k]=v; }, status(code) { this.code=code;return this; }, json(data) { this.data=data;return this; } };
  let providerCalls = 0;
  const rpc = async (name,args) => { calls.push({name,args});if(rpcError || name === rpcFailureAt)throw Error('database failed');return name === 'consume_enquiry_rate' ? rate : state; };
  const req = {method,body:payload,headers:{origin:env.SITE_URL,'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.1',...headers}};
  if (bodyError) Object.defineProperty(req, 'body', { get() { throw bodyError; } });
  await createEnquiryHandler({ env: {...env,...configuration}, rpc, fetchImpl: async () => { providerCalls++;if(fetchError)throw fetchError;return {ok:true,json:async()=>({success:true,action:'enquiry',hostname:'www.skillnxt.in',...verification})}; } })(req,response);
  return {...response,calls,providerCalls};
}
for (const category of ['school','parent','other']) test('production handler persists '+category+' and returns the stored reference',async()=>{
  const payload=body(category),result=await request({payload});assert.equal(result.code,201);assert.equal(result.data.id,payload.id);const saved=result.calls.find(c=>c.name==='store_enquiry').args.p_details;assert.equal(saved.category,category);assert.equal(saved.turnstileToken,undefined);
});
test('production is disabled by default, fails closed without secrets, and rejects other methods',async()=>{
  assert.equal((await request({configuration:{ENQUIRIES_ENABLED:'false'}})).code,503);
  assert.equal((await request({configuration:{SUPABASE_SERVICE_ROLE_KEY:''}})).code,503);
  const get=await request({method:'GET'});assert.equal(get.code,405);assert.equal(get.headers.Allow,'POST');
});
test('rejects wrong origin, missing origin, media type, malformed JSON and oversized requests',async()=>{
  for(const origin of ['https://other.invalid',''])assert.equal((await request({headers:{origin}})).code,403);
  assert.equal((await request({headers:{'content-type':'text/plain'}})).code,415);
  const invalidMedia=await request({headers:{'content-type':'application/json-bogus'}});
  assert.equal(invalidMedia.code,415);
  assert.deepEqual(invalidMedia.calls,[]);
  assert.equal((await request({headers:{'content-type':'application/json; charset=utf-8'}})).code,201);
  assert.equal((await request({payload:'{'})).code,400);
  assert.equal((await request({payload:JSON.stringify({message:'x'.repeat(13000)})})).code,413);
});
test('Vercel lazy malformed JSON getter returns 400 before RPC or provider calls',async()=>{
  const bodyError = Object.assign(new Error('Invalid JSON'), { statusCode: 400 });
  const r = await request({bodyError});
  assert.equal(r.code,400);
  assert.deepEqual(r.data,{message:'The request was invalid.'});
  assert.deepEqual(r.calls,[]);
  assert.equal(r.providerCalls,0);
  assert.equal(r.headers['Cache-Control'],'no-store');
});
test('raw malformed JSON strings and buffers return 400 without external calls',async()=>{
  for(const payload of ['{',Buffer.from('{')]){
    const r = await request({payload});
    assert.equal(r.code,400);
    assert.deepEqual(r.data,{message:'The request was invalid.'});
    assert.deepEqual(r.calls,[]);
    assert.equal(r.providerCalls,0);
  }
});
test('oversized valid JSON strings and parsed objects remain 413 without external calls',async()=>{
  const oversized={message:'x'.repeat(13000)};
  for(const payload of [JSON.stringify(oversized),oversized]){
    const r=await request({payload});
    assert.equal(r.code,413);
    assert.deepEqual(r.data,{message:'The enquiry is too large.'});
    assert.deepEqual(r.calls,[]);
    assert.equal(r.providerCalls,0);
  }
});
test('unexpected body getter errors are not misclassified as malformed JSON',async()=>{
  for(const bodyError of [new Error('infrastructure failed'),new TypeError('Unexpected getter failure'),new SyntaxError('Unrelated syntax failure'),Object.assign(new Error('Invalid JSON'),{statusCode:503}),Object.assign(new Error('Different bad request'),{statusCode:400})]){
    const r=await request({bodyError});
    assert.equal(r.code,503);
    assert.deepEqual(r.data,{message:'We could not record your enquiry. Your details are still here. Please try again.'});
    assert.deepEqual(r.calls,[]);
    assert.equal(r.providerCalls,0);
  }
});
test('storage failure after successful verification remains 503',async()=>{
  const r=await request({rpcFailureAt:'store_enquiry'});
  assert.equal(r.code,503);
  assert.deepEqual(r.data,{message:'We could not record your enquiry. Your details are still here. Please try again.'});
  assert.deepEqual(r.calls.map(c=>c.name),['consume_enquiry_rate','store_enquiry']);
  assert.equal(r.providerCalls,1);
});
test('provider failure including parser-shaped errors remains 503',async()=>{
  for(const fetchError of [new Error('provider unavailable'),Object.assign(new Error('Invalid JSON'),{statusCode:400})]){
    const r=await request({fetchError});
    assert.equal(r.code,503);
    assert.equal(r.providerCalls,1);
    assert.deepEqual(r.calls.map(c=>c.name),['consume_enquiry_rate']);
  }
});
test('security gates reject requests before accessing the lazy body getter',async()=>{
  const bodyError=Object.assign(new Error('Invalid JSON'),{statusCode:400});
  for(const [options,expected] of [[{method:'GET'},405],[{configuration:{ENQUIRIES_ENABLED:'false'}},503],[{headers:{origin:'https://other.invalid'}},403],[{headers:{'content-type':'text/plain'}},415]]){
    const r=await request({...options,bodyError});
    assert.equal(r.code,expected);
    assert.deepEqual(r.calls,[]);
    assert.equal(r.providerCalls,0);
  }
});
test('server validation, honeypot and all Turnstile checks prevent writes',async()=>{
  for(const options of [{payload:{...body('parent'),childGrade:'2'}},{payload:{...body('school'),website:'bot'}},{payload:{...body('other'),turnstileToken:''}},{verification:{success:false}},{verification:{hostname:'other.invalid'}},{verification:{action:'other'}}]){const r=await request(options);assert.equal(r.code,422);assert.ok(!r.calls.some(c=>c.name==='store_enquiry'));}
});
test('shared rate limiter returns retry header and stores only a salted IP digest',async()=>{
  const r=await request({rate:false});assert.equal(r.code,429);assert.equal(r.headers['Retry-After'],'60');assert.match(r.calls[0].args.p_key,/^[a-f0-9]{64}$/);assert.ok(!JSON.stringify(r.calls).includes('192.0.2.1'));
});
test('duplicate is acknowledged, conflicting ID is rejected, storage failures never fake success',async()=>{
  assert.equal((await request({state:'duplicate'})).code,200);
  assert.equal((await request({state:'conflict'})).code,409);
  assert.equal((await request({state:'unexpected'})).code,503);
  assert.equal((await request({rpcError:true})).code,503);
});
test('stored enquiry remains successful if notification claim fails',async()=>{
  const r=await request({configuration:{ENQUIRY_EMAIL_ENABLED:'true',RESEND_API_KEY:'re_'+'x'.repeat(32),ENQUIRY_EMAIL_FROM:'test@example.org',ENQUIRY_EMAIL_TO:'team@example.org'}});assert.equal(r.code,201);
});
test('email is disabled without explicit switch, and failures remain in the outbox',async()=>{
  let calls=0;await deliverNotifications({env:{},rpc:()=>{calls++;},fetchImpl:()=>{calls++;}});assert.equal(calls,0);
  const jobs=[{id:randomUUID(),lease:randomUUID(),details:body('parent')}],updates=[];
  const rpc=async(name,args)=>name==='claim_enquiry_notifications'?jobs:name==='begin_enquiry_notification_delivery'?true:updates.push(args);
  const configuration={ENQUIRY_EMAIL_ENABLED:'true',RESEND_API_KEY:'re_'+'x'.repeat(32),ENQUIRY_EMAIL_FROM:'test@example.org',ENQUIRY_EMAIL_TO:'team@example.org'};
  await deliverNotifications({env:configuration,rpc,fetchImpl:async()=>({ok:false,status:429,json:async()=>({name:'rate_limit_exceeded'})})});assert.equal(updates[0].p_provider_id,null);
  let sentPayload;await deliverNotifications({env:configuration,rpc,fetchImpl:async(_url,args)=>{sentPayload=args;return {ok:true,status:200,json:async()=>({id:'b428cb11-14cd-433a-893d-b785d02461ca'})};}});
  assert.equal(updates[1].p_provider_id,'b428cb11-14cd-433a-893d-b785d02461ca');assert.equal(sentPayload.headers['Idempotency-Key'],'skillnxt-enquiry/'+jobs[0].id);assert.equal(JSON.parse(sentPayload.body).html,undefined);
});
test('Supabase adapter sends private credentials only server-side, bounds timeout and rejects errors',async()=>{
  let sent;const rpc=supabaseRpc(env,async(url,args)=>{sent={url,args};return {ok:true,json:async()=>true}});assert.equal(await rpc('consume_enquiry_rate',{p_key:'test'}),true);assert.equal(sent.url.pathname,'/rest/v1/rpc/consume_enquiry_rate');assert.equal(sent.args.headers.apikey,'test-only');assert.ok(sent.args.signal);
  const noContent=await supabaseRpc(env,async()=>new Response(null,{status:204}))('finish_enquiry_notification',{p_id:'test'});assert.equal(noContent,null);
  await assert.rejects(supabaseRpc(env,async()=>({ok:false}))('store_enquiry'),/storage_unavailable/);
});
test('notification retry endpoint requires exact server authorization',()=>{
  assert.equal(authorizedRetry({headers:{}},{}),false);assert.equal(authorizedRetry({headers:{authorization:'Bearer test'}},{CRON_SECRET:'test'}),true);assert.equal(authorizedRetry({headers:{authorization:'Bearer wrong'}},{CRON_SECRET:'test'}),false);
});
