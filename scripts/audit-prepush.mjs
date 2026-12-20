// Read-only local audit. Findings contain locations/rule names, never values.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const output=path.resolve('skillnxt-final-audit/prepush');fs.mkdirSync(output,{recursive:true});
function git(args,input){const r=spawnSync('git',args,{input,encoding:null,maxBuffer:256*1024*1024,windowsHide:true});if(r.status!==0)throw Error('Git read failed: '+args[0]);return r.stdout;}
const str=args=>git(args).toString('utf8').trim();
const rules=[
 ['private-key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/g],
 ['provider-key',/\b(?:AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|sk_live_[A-Za-z0-9]{20,}|re_[A-Za-z0-9]{24,}|sb_secret_[A-Za-z0-9_-]{20,})\b/g],
 ['credential-url',/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:'"]+:[^\s@'"]+@/g],
 ['literal-secret',/\b(?:SUPABASE_SERVICE_ROLE_KEY|RESEND_API_KEY|TURNSTILE_SECRET_KEY|CRON_SECRET|ENQUIRY_RATE_SALT|DATABASE_PASSWORD|DB_PASSWORD|VERCEL_TOKEN|GITHUB_TOKEN)\s*[:=]\s*['"]([^'"\r\n]{16,})['"]/g],
 ['jwt',/\beyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/g]
];
rules.push(['generic-secret-literal',/\b(?:api[_-]?key|api[_-]?secret|client[_-]?secret|access[_-]?token|auth[_-]?token|password|service[_-]?role[_-]?key)\s*[:=]\s*['"]([^'"\r\n]{20,})['"]/gi]);
const findings=[];let textScanned=0;
function scan(buffer,location){if(buffer.includes(0))return;const text=buffer.toString('utf8');textScanned++;for(const [rule,re] of rules){re.lastIndex=0;for(const match of text.matchAll(re)){const value=match[1]||match[0];if(rule==='literal-secret'&&(/PLACEHOLDER|REPLACE_|YOUR_|EXAMPLE|isolated-only|test-only/i.test(value)||value.includes('process.env')))continue;findings.push({location,rule,line:text.slice(0,match.index).split('\n').length});}}}
const candidates=[...new Set(git(['ls-files','-z','--cached','--others','--exclude-standard']).toString().split('\0').filter(Boolean))];
for(const name of candidates){if(fs.existsSync(name)&&fs.statSync(name).isFile())scan(fs.readFileSync(name),'working-tree:'+name);}
let builtTextFiles=0;
function scanBuild(folder){if(!fs.existsSync(folder))return;for(const item of fs.readdirSync(folder,{withFileTypes:true})){const p=path.join(folder,item.name);if(item.isDirectory())scanBuild(p);else if(/\.(?:html|js|css|json|xml|txt|svg)$/.test(p)){scan(fs.readFileSync(p),'build:'+p);builtTextFiles++;}}}
scanBuild('dist');
const objectLines=str(['rev-list','--objects','--all']).split('\n').filter(Boolean),objects=objectLines.map(line=>line.split(' ')[0]);
const packed=git(['cat-file','--batch'],objects.join('\n')+'\n');let at=0,historyObjects=0;
for(const id of objects){const end=packed.indexOf(10,at),header=packed.subarray(at,end).toString('utf8').split(' '),size=Number(header[2]);if(!Number.isFinite(size))throw Error('Invalid Git object framing');const data=packed.subarray(end+1,end+1+size);at=end+size+2;scan(data,'history-object:'+id);historyObjects++;}
const envNames=['.env','.env.local','.env.production','.env.production.local','.env.preview','.env.staging','nested/.env.local','.vercel/project.json','data/enquiries.sqlite','backups/enquiries.sql','skillnxt-final-audit/private.txt'];
const ignoreChecks=envNames.map(name=>({path:name,ignored:spawnSync('git',['check-ignore','--no-index','-q',name],{windowsHide:true}).status===0}));
const tracked=str(['ls-files']).split('\n');
const sensitiveName=n=>/(^|\/)\.env(?:\.|$)/.test(n)&&!n.endsWith('.env.example')||/(^|\/)(?:data|\.vercel)\//.test(n)||/\.(?:sqlite(?:-.*)?|pem|p12|pfx|key)$/.test(n)||/^backups\/.*\.(?:sql|dump|bak|zip|gz)$/.test(n);
const trackedSensitive=tracked.filter(sensitiveName),historicalSensitivePaths=objectLines.map(l=>l.slice(l.indexOf(' ')+1)).filter(sensitiveName);
const remotes=str(['remote']).split('\n').filter(Boolean).map(name=>{
 const raw=str(['remote','get-url',name]);let safe,embeddedCredentials=false;
 try{const u=new URL(raw);embeddedCredentials=!!u.username||!!u.password||!!u.search||!!u.hash;safe=u.protocol+'//'+u.hostname+u.pathname;}catch{safe=raw.replace(/^[^@]+@/,'git@').replace(/[?#].*$/,'');}
 return {name,url:safe,embeddedCredentials};
});
let upstream=null;try{upstream=str(['rev-parse','--abbrev-ref','@{upstream}']);}catch{}
let aheadBehind=null;if(upstream)aheadBehind=str(['rev-list','--left-right','--count','HEAD...'+upstream]);
let vercelLocal=null;const linkFile='.vercel/project.json';if(fs.existsSync(linkFile)){const j=JSON.parse(fs.readFileSync(linkFile));vercelLocal={projectName:j.projectName||null,linked:true};}
const envReferences=new Set();
for(const name of candidates.filter(n=>/\.(?:js|jsx|mjs)$/.test(n)&&/^(?:src|server|api|scripts)\//.test(n))){const text=fs.readFileSync(name,'utf8');for(const m of text.matchAll(/(?:process\.env|import\.meta\.env)\??\.([A-Z][A-Z0-9_]*)|\benv\.([A-Z][A-Z0-9_]*)/g))envReferences.add(m[1]||m[2]);}
const result={date:new Date().toISOString(),branch:str(['branch','--show-current']),head:str(['rev-parse','HEAD']),upstream,aheadBehind,remotes,localRefs:str(['for-each-ref','--format=%(refname:short)']).split('\n'),shallow:str(['rev-parse','--is-shallow-repository'])==='true',reachableCommits:Number(str(['rev-list','--all','--count'])),candidateFiles:candidates.length,status:git(['status','--porcelain=v1','-uall']).toString(),historyObjects,textScanned,findings,trackedSensitive,trackedSourceBackups:tracked.filter(n=>n.startsWith('backups/')),historicalSensitivePaths:[...new Set(historicalSensitivePaths)],ignoreChecks,envExampleTracked:tracked.includes('.env.example'),vercelLocal,githubWorkflows:fs.existsSync('.github/workflows')?fs.readdirSync('.github/workflows'):[],envReferences:[...envReferences].sort(),limitations:['Pattern-based local scan; not proof of absence of all secret formats.','Only local reachable refs; no fetch, remote audit, GitHub settings or Vercel account access.','Reflogs, unreachable objects, remote-only history, provider validity and external caches not audited.','No secret values are printed or written into findings.']};
result.builtTextFiles=builtTextFiles;
fs.writeFileSync(path.join(output,'git-security-audit.json'),JSON.stringify(result,null,2));
fs.writeFileSync(path.join(output,'candidate-files.txt'),candidates.join('\n')+'\n');
console.log(JSON.stringify({...result,status:undefined,envReferences:undefined},null,2));
if(findings.length||trackedSensitive.length||ignoreChecks.some(c=>!c.ignored)||remotes.some(r=>r.embeddedCredentials))process.exitCode=1;
