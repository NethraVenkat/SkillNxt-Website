import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {executeOperation,operatorMain,ENDPOINT,ORIGIN} from '../scripts/notification-operator.mjs';
const credential='a'.repeat(64); // Disposable local fixture, not a credential.
const target={approvedUuid:'ddc203da-a34b-4298-852d-59fbf1441bc8',approvedDeploymentId:'local-test-deployment'};
function response(status,body,headers={}){return {disposed:false,status:()=>status,json:async()=>body,headers:()=>headers,async dispose(){this.disposed=true}};}
const probe=()=>response(405,{message:'Use POST.'},{allow:'POST'});
function transport(responses){const calls=[];const send=async(method,url,options)=>{calls.push({method,url,options});if(!responses.length)throw Error('Unexpected additional request');const r=responses.shift();if(r instanceof Error)throw r;return r};return {calls,get:(u,o)=>send('GET',u,o),post:(u,o)=>send('POST',u,o)};}

test('operator probe requires no secret or UUID, pins URL and disables redirects/retries',async()=>{
 const r=probe(),request=transport([r]);const result=await executeOperation({request,mode:'probe',confirmed:true});assert.equal(result.workerBearerVerified,false);assert.equal(request.calls.length,1);assert.deepEqual(request.calls[0],{method:'GET',url:ENDPOINT,options:{maxRedirects:0,maxRetries:0,timeout:15000,failOnStatusCode:false}});assert.equal(r.disposed,true);
});
test('operator requires explicit confirmation before any HTTP request',async()=>{
 const request=transport([]);await assert.rejects(executeOperation({request,mode:'probe'}));assert.equal(request.calls.length,0);
});
test('operator blocks lifecycle until approved UUID and deployment are configured',async()=>{
 for(const invalid of [{},{...target,approvedUuid:''},{...target,approvedUuid:'bad'},{...target,approvedDeploymentId:''},{...target,approvedUuid:'9300a9d1-7d9d-4422-b6c0-8e08b6aa8b39'}]){const request=transport([]);await assert.rejects(executeOperation({request,mode:'retry',target:invalid,secret:credential,confirmed:true}));assert.equal(request.calls.length,0);}
});
test('operator rejects unknown mode and absent/invalid rotated credential before requests',async()=>{
 for(const mode of ['retry','simulate','duplicate','bearer-probe','unknown'])for(const secret of [undefined,'invalid']){const request=transport([]);await assert.rejects(executeOperation({request,mode,target,secret,confirmed:true}));assert.equal(request.calls.length,0);}
});
for(const [mode,expectedBody] of [['simulate',{state:'processed',claimed:1,sent:0}],['retry',{state:'processed',claimed:1,sent:1}],['duplicate',{state:'processed',claimed:0,sent:0}]])test('operator '+mode+' makes exactly one targeted POST after authenticated probe',async()=>{
 const reply=response(200,expectedBody),request=transport([probe(),reply]);const result=await executeOperation({request,mode,target,secret:credential,confirmed:true});assert.equal(result.result,'PASS');assert.equal(request.calls.length,2);assert.equal(request.calls[0].options.headers,undefined);const call=request.calls[1];assert.equal(call.url,ENDPOINT);assert.equal(call.options.headers.Authorization,'Bearer '+credential);assert.deepEqual(call.options.data,{mode:'targeted-test',id:target.approvedUuid,simulateFailure:mode==='simulate'});assert.equal(call.options.maxRedirects,0);assert.equal(call.options.maxRetries,0);assert.equal(reply.disposed,true);assert.ok(!JSON.stringify(result).includes(credential));
});
test('operator bearer probe requires disabled test mode response',async()=>{
 const request=transport([probe(),response(403,{message:'Notification test mode unavailable.'})]);assert.equal((await executeOperation({request,mode:'bearer-probe',secret:credential,confirmed:true})).http,403);assert.equal(request.calls[1].options.data.id,'not-a-uuid');
});
test('operator stops without POST on authentication redirects or invalid GET probe',async()=>{
 for(const code of [302,401,403,200,500]){const r=response(code,{message:'unexpected'}),request=transport([r]);await assert.rejects(executeOperation({request,mode:'retry',target,secret:credential,confirmed:true}));assert.equal(request.calls.length,1);assert.equal(r.disposed,true);}
});
test('operator never retries failed POSTs or accepts unexpected counts',async()=>{
 for(const r of [new Error('network failure '+credential),response(302,{}),response(401,{}),response(503,{}),response(200,{state:'processed',claimed:0,sent:0}),response(200,{state:'processed',claimed:2,sent:1})]){const request=transport([probe(),r]);await assert.rejects(executeOperation({request,mode:'retry',target,secret:credential,confirmed:true}),error=>!error.message.includes(credential));assert.equal(request.calls.length,2);}
});
test('operator closes isolated context and browser, no credential enters browser approval',async()=>{
 const request=transport([probe()]);let contextClosed=false,browserClosed=false;const page={goto:async url=>assert.equal(url,ORIGIN+'/contact'),waitForURL:async predicate=>assert.equal(predicate(new URL(ORIGIN+'/contact')),true),locator:()=>({waitFor:async()=>{}}),url:()=>ORIGIN+'/contact'};
 const chromium={launch:async options=>{assert.deepEqual(options,{headless:false});return {newContext:async options=>{assert.deepEqual(options,{acceptDownloads:false,serviceWorkers:'block'});return {newPage:async()=>page,request,close:async()=>{contextClosed=true}}},close:async()=>{browserClosed=true}}}};
 await operatorMain({chromium,mode:'probe',approve:async(p,info)=>{assert.equal(p,page);assert.deepEqual(info,{mode:'probe',target:{}});return true}});assert.equal(contextClosed,true);assert.equal(browserClosed,true);
});
test('operator closes resources after failed login without making API requests',async()=>{
 let contextClosed=false,browserClosed=false,calls=0;const chromium={launch:async()=>({newContext:async()=>({newPage:async()=>({goto:async()=>{throw Error('login failed')}}),request:{get:async()=>{calls++}},close:async()=>{contextClosed=true}}),close:async()=>{browserClosed=true}})};await assert.rejects(operatorMain({chromium,mode:'probe',approve:async()=>true}));assert.equal(calls,0);assert.equal(contextClosed,true);assert.equal(browserClosed,true);
});
test('CLI rejects debugging before browser setup without printing supplied secret',()=>{
 let output='';
 try {execFileSync(process.execPath,['scripts/notification-operator.mjs','probe'],{input:JSON.stringify({secret:credential}),encoding:'utf8',env:{...process.env,DEBUG:'local-simulation'},stdio:['pipe','pipe','pipe']});assert.fail('CLI should stop');}
 catch(error){assert.equal(error.status,1);output=(error.stdout||'')+(error.stderr||'');}
 assert.ok(output.includes('STOP:'));assert.ok(!output.includes(credential));
});
