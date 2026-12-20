import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {requestApproval,executeOperation,ENDPOINT} from '../scripts/notification-operator.mjs';

// Opt in explicitly: uses the isolated local Playwright install, never hosted URLs.
test('real local browser: operator confirmation gates actual loopback worker requests', {skip:process.env.SKILLNXT_OPERATOR_BROWSER_TESTS!=='1'}, async t=>{
 const {chromium}=await import('../skillnxt-final-audit/operator-tools/node_modules/playwright/index.mjs');
 const requests=[];
 const server=http.createServer((req,res)=>{
  if(req.url==='/api/enquiry-notifications'){
   requests.push({method:req.method,url:req.url});
   res.writeHead(405,{'Content-Type':'application/json',Allow:'POST'});
   res.end(JSON.stringify({message:'Use POST.'}));
  }else{res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><html lang="en"><title>Local operator fixture</title><button id="previous">Previous focus</button></html>');}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  for(const scenario of ['approval','cancellation','timeout','escape','untrusted click','default Enter'])await t.test(scenario,async()=>{
   requests.length=0;
   const context=await browser.newContext({serviceWorkers:'block'});
   try{
    const page=await context.newPage();
    // Even page assets are restricted to the loopback fixture.
    await page.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
    await page.goto(base);
    await page.locator('#previous').focus();
    let attempted=0;
    const request={get:async(url,options)=>{assert.equal(url,ENDPOINT);attempted++;return context.request.get(base+'/api/enquiry-notifications',options);},post:async()=>{assert.fail('POST must never be called');}};
    const info={mode:'probe',target:{unexpectedSecret:'do-not-show-this-fixture'}};
    const decision=requestApproval(page,info,{timeoutMs:scenario==='timeout'?400:10000});
    const outcome=decision.then(confirmed=>executeOperation({request,mode:'probe',confirmed})).then(result=>({ok:true,result}),()=>({ok:false}));
    const dialog=page.locator('[data-skillnxt-operator-confirmation]');
    await dialog.waitFor({state:'visible'});
    assert.equal(await dialog.getAttribute('aria-labelledby'),'skillnxt-operator-title');
    assert.equal(await dialog.getByRole('button',{name:'Cancel',exact:true}).evaluate(el=>el===document.activeElement),true);
    assert.equal((await dialog.textContent()).includes('do-not-show-this-fixture'),false);
    assert.equal(attempted,0);assert.equal(requests.length,0);
    if(scenario==='approval')await dialog.getByRole('button',{name:'Approve request',exact:true}).click();
    if(scenario==='cancellation')await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
    if(scenario==='escape')await page.keyboard.press('Escape');
    if(scenario==='default Enter')await page.keyboard.press('Enter');
    if(scenario==='untrusted click'){
     await dialog.getByRole('button',{name:'Approve request',exact:true}).evaluate(el=>el.click());
     assert.equal(await dialog.isVisible(),true);assert.equal(attempted,0);assert.equal(requests.length,0);
     await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
    }
    const result=await outcome;
    assert.equal(result.ok,scenario==='approval');
    assert.equal(attempted,scenario==='approval'?1:0);
    assert.deepEqual(requests,scenario==='approval'?[{method:'GET',url:'/api/enquiry-notifications'}]:[]);
    assert.equal(await dialog.count(),0);
    assert.equal(await page.locator('#previous').evaluate(el=>el===document.activeElement),true);
   }finally{await context.close();}
  });
 }finally{
  try{if(browser)await browser.close();}finally{await new Promise(r=>server.close(r));}
 }
});
