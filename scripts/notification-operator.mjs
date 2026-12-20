import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export const ORIGIN='https://skill-nxt-website-git-sta-56c131-nethravenkat510-6457s-projects.vercel.app';
export const ENDPOINT=ORIGIN+'/api/enquiry-notifications';
export const MODES=['probe','bearer-probe','simulate','retry','duplicate'];
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const protectedId='9300a9d1-7d9d-4422-b6c0-8e08b6aa8b39';
const options=()=>({maxRedirects:0,maxRetries:0,timeout:15000,failOnStatusCode:false});
const stop=()=>{throw Error('STOP: Operator verification failed. Do not retry automatically. Inspect approved status and database evidence.');};
function validate(mode,target,secret){
 if(!MODES.includes(mode))stop();
 if(mode!=='probe'&&!/^[a-f0-9]{64}$/.test(secret||''))stop();
 if(!['probe','bearer-probe'].includes(mode)&&(!uuidPattern.test(target?.approvedUuid||'')||target.approvedUuid.toLowerCase()===protectedId||!target.approvedDeploymentId||!/^[a-zA-Z0-9_-]{8,100}$/.test(target.approvedDeploymentId)))stop();
}
async function inspect(response,status,check){
 try {if(response.status()!==status)stop();const body=await response.json();if(!check(body,response.headers()))stop();}
 finally {await response.dispose();}
}
// Native confirm() is auto-dismissed by Playwright. Use a real, visible DOM
// dialog instead; only a trusted click can approve, never script-generated clicks.
export async function requestApproval(page,{mode,target={}},{timeoutMs=120000}={}){
 return page.evaluate(({mode,uuid,deployment,endpoint,timeoutMs})=>new Promise(resolve=>{
  const previous=document.activeElement;
  const dialog=document.createElement('dialog');
  dialog.setAttribute('aria-labelledby','skillnxt-operator-title');
  dialog.setAttribute('aria-describedby','skillnxt-operator-details');
  dialog.setAttribute('data-skillnxt-operator-confirmation','');
  dialog.style.cssText='box-sizing:border-box;width:min(560px,calc(100vw - 32px));max-height:90vh;overflow:auto;padding:28px;border:2px solid #5627c7;border-radius:16px;background:#fbfaff;color:#171337;font:16px/1.6 system-ui;';
  const title=document.createElement('h2');title.id='skillnxt-operator-title';title.textContent='Approve staging operator request';
  const details=document.createElement('p');details.id='skillnxt-operator-details';details.style.whiteSpace='pre-wrap';
  details.textContent='Project: skill-nxt-website\nBranch: staging/hosted-enquiries\nMode: '+mode+'\nEndpoint: '+endpoint+'\nDeployment: '+(deployment||'Verify manually')+'\nUUID: '+(uuid||'No lifecycle UUID')+'\n\nConfirm the approved deployment, configuration and database baseline. No request is sent until you click Approve request. Redirects and retries are disabled. This approval expires after '+Math.ceil(timeoutMs/1000)+' seconds.';
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.autofocus=true;
  const approve=document.createElement('button');approve.type='button';approve.textContent='Approve request';
  for(const button of [cancel,approve])button.style.cssText='min-height:44px;padding:10px 18px;margin:8px 12px 0 0;border:2px solid #5627c7;border-radius:8px;font:600 16px system-ui;cursor:pointer;';
  approve.style.background='#5627c7';approve.style.color='#fff';
  dialog.append(title,details,cancel,approve);
  let finished=false;
  const finish=approved=>{if(finished)return;finished=true;clearTimeout(timer);dialog.close();dialog.remove();previous?.focus?.({preventScroll:true});resolve(approved);};
  const timer=setTimeout(()=>finish(false),timeoutMs);
  cancel.addEventListener('click',()=>finish(false));
  approve.addEventListener('click',event=>{if(event.isTrusted&&document.visibilityState==='visible')finish(true);});
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);});
  dialog.addEventListener('close',()=>finish(false));
  document.body.append(dialog);dialog.showModal();cancel.focus();
 }),{mode,uuid:target.approvedUuid||'',deployment:target.approvedDeploymentId||'',endpoint:ENDPOINT,timeoutMs});
}
// This core is transport-injected for entirely local regression tests.
export async function executeOperation({request,mode,target={},secret,confirmed=false}){
 validate(mode,target,secret);if(!confirmed)stop();
 try {
  // GET cannot pass the method gate or touch notification state. No bearer attached.
  await inspect(await request.get(ENDPOINT,options()),405,(body,headers)=>body.message==='Use POST.'&&(headers.allow||'').split(',').map(x=>x.trim()).includes('POST'));
  if(mode==='probe')return {mode,http:405,result:'PASS',workerBearerVerified:false};
  const data=mode==='bearer-probe'?{mode:'targeted-test',id:'not-a-uuid',simulateFailure:true}:{mode:'targeted-test',id:target.approvedUuid,simulateFailure:mode==='simulate'};
  const expected=mode==='bearer-probe'?403:200;
  await inspect(await request.post(ENDPOINT,{...options(),headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},data}),expected,body=>{
   if(mode==='bearer-probe')return body.message==='Notification test mode unavailable.';
   return body.state==='processed'&&body.claimed===(mode==='duplicate'?0:1)&&body.sent===(mode==='retry'?1:0);
  });
  return {mode,http:expected,result:'PASS',databaseVerificationRequired:mode!=='bearer-probe'};
 } catch {stop();}
}
export async function operatorMain({mode,target={},secret,chromium,approve=requestApproval}){
 validate(mode,target,secret);let browser,context;
 try {
  browser=await chromium.launch({headless:false});
  context=await browser.newContext({acceptDownloads:false,serviceWorkers:'block'});
  const page=await context.newPage();
  // Ordinary interactive SSO redirects are allowed only for this browser login.
  await page.goto(ORIGIN+'/contact',{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForURL(url=>url.origin===ORIGIN&&url.pathname==='/contact',{timeout:180000});
  await page.locator('.contact-experience').waitFor({timeout:30000});
  const confirmed=await approve(page,{mode,target});
  if(new URL(page.url()).origin!==ORIGIN)stop();
  return await executeOperation({request:context.request,mode,target,secret,confirmed});
 } finally {
  secret=undefined;
  try {if(context)await context.close();}
  finally {if(browser)await browser.close();}
 }
}
async function cli(){
 const mode=process.argv[2];let secret,packet;
 try {
  if(process.env.DEBUG||process.env.PWDEBUG||process.env.NODE_OPTIONS||process.env.NODE_DEBUG||process.env.PLAYWRIGHT_TRACE)stop();
  let input='';for await(const chunk of process.stdin){input+=chunk;if(input.length>2048)stop();}
  packet=JSON.parse(input);input='';secret=packet.secret;delete packet.secret;
  const target=['probe','bearer-probe'].includes(mode)?{}:JSON.parse(await readFile(new URL('../skillnxt-final-audit/operator-target.json',import.meta.url),'utf8'));
  validate(mode,target,secret);
  // Local-only tool dependency, kept out of application package metadata.
  const modulePath=new URL('../skillnxt-final-audit/operator-tools/node_modules/playwright/index.mjs',import.meta.url);
  const {chromium}=await import(modulePath.href);
  console.log('Sign in normally in the opened browser. No form submissions.');
  const result=await operatorMain({mode,target,secret,chromium});
  console.log(JSON.stringify(result));
 } catch {console.error('STOP: Operator setup or verification failed. No automatic retry. Verify database/provider evidence before continuing.');process.exitCode=1;}
 finally {secret=undefined;packet=undefined;}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await cli();
