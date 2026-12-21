import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

test('actual PowerShell launcher captures and validates child output without exposing raw streams', {skip:process.platform!=='win32'},()=>{
 const root=fs.mkdtempSync(path.resolve('skillnxt-final-audit/operator-capture-fixture-'));
 const scripts=path.join(root,'scripts');fs.mkdirSync(scripts);
 fs.copyFileSync('scripts/notification-operator.ps1',path.join(scripts,'notification-operator.ps1'));
 const actual=pathToFileURL(path.resolve('scripts/notification-operator.mjs')).href;
 fs.writeFileSync(path.join(scripts,'notification-operator.mjs'),`import fs from 'node:fs';import {validateOperatorResult} from ${JSON.stringify(actual)};let input='';for await(const c of process.stdin)input+=c;if(process.argv[2]==='validate-result'){try{const r=validateOperatorResult(JSON.parse(input));console.log(JSON.stringify(r));process.exitCode=r.result==='PASS'?0:1}catch{console.error('Invalid local fixture result');process.exitCode=1}}else{const f=JSON.parse(fs.readFileSync(new URL('../fixture.json',import.meta.url),'utf8'));console.error('RAW-STDERR-PRIVATE-FIXTURE');process.stdout.write(f.stdout);process.exitCode=f.exitCode;}`);
 const evidence={version:1,mode:'probe',http:405,result:'PASS',databaseVerificationRequired:false,getRequests:1,postRequests:0,workerResponse:null,workerBearerVerified:false};
 const environment={...process.env};for(const k of ['DEBUG','PWDEBUG','NODE_OPTIONS','NODE_DEBUG','PLAYWRIGHT_TRACE'])delete environment[k];
 const evidenceDir=path.join(root,'skillnxt-final-audit');
 for(const scenario of [{stdout:JSON.stringify(evidence),exitCode:0,pass:true},{stdout:JSON.stringify(evidence),exitCode:1,pass:false},{stdout:'RAW-STDOUT-PRIVATE-FIXTURE',exitCode:0,pass:false},{stdout:'',exitCode:0,pass:false},{stdout:JSON.stringify({...evidence,result:'FAIL'}),exitCode:1,pass:false}]){
  fs.writeFileSync(path.join(root,'fixture.json'),JSON.stringify(scenario));const before=fs.existsSync(evidenceDir)?fs.readdirSync(evidenceDir):[];
  const run=spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','RemoteSigned','-File',path.join(scripts,'notification-operator.ps1'),'-Mode','probe'],{input:'PROBE\n',env:environment,encoding:'utf8',timeout:30000,windowsHide:true});
  const output=run.stdout+run.stderr;
  assert.equal(run.status,scenario.pass?0:1);
  assert.ok(!output.includes('RAW-STDERR-PRIVATE-FIXTURE'));assert.ok(!output.includes('RAW-STDOUT-PRIVATE-FIXTURE'));
  const added=fs.existsSync(evidenceDir)?fs.readdirSync(evidenceDir).filter(n=>!before.includes(n)):[];
  if(scenario.pass){assert.equal(added.length,1);assert.deepEqual(JSON.parse(fs.readFileSync(path.join(evidenceDir,added[0]),'utf8').replace(/^\uFEFF/,'')),evidence);}
  else{assert.equal(added.length,scenario.stdout.includes('"FAIL"')?1:0);assert.ok(output.includes('STOP:')||output.includes('Client stopped'));}
 }
});
