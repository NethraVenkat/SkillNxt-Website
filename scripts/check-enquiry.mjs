import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const directory = await mkdtemp(join(tmpdir(), 'skillnxt-http-'));
const child = spawn(process.execPath, ['server/index.js'], {
  env: { ...process.env, PORT: '0', SKILLNXT_DB: join(directory, 'test.sqlite') },
  stdio: ['ignore', 'pipe', 'inherit']
});
const stopped = once(child, 'exit');
const ready = new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('The server did not start within 30 seconds.')), 30000);
  let output = '';
  child.stdout.on('data', chunk => {
    output += chunk;
    const match = output.match(/SkillNxT server ready on port (\d+)/);
    if (match) {
      clearTimeout(timeout);
      resolve(Number(match[1]));
    }
  });
  stopped.then(([code]) => {
    clearTimeout(timeout);
    reject(new Error('The server exited with code ' + code));
  }, error => {
    clearTimeout(timeout);
    reject(error);
  });
});

try {
  const port = await ready;
  const origin = 'http://127.0.0.1:' + port;
  const home = await fetch(origin + '/');
  assert.equal(home.status, 200);
  assert.match(await home.text(), /<div id="root"><\/div>/);
  const programPage=await fetch(origin + '/programs');
  assert.equal(programPage.status,200);
  const programHtml=await programPage.text();
  assert.match(programHtml,/<title>The SkillNxT Program/);
  assert.ok(programHtml.includes('content="'+origin+'/social-share.png"'));
  assert.match(await (await fetch(origin+'/impact')).text(),/Student Progress &amp; Sample Portfolio/);
  for(const route of ['/schools','/parents','/impact']){
    const response=await fetch(origin+route,{redirect:'manual'});
    assert.equal(response.status,200,route+' must not redirect to an asset directory');
    assert.doesNotMatch(await response.text(),/<title>Page Not Found/);
  }
  for(const route of ['/challenge','/unknown-release-check'])assert.equal((await fetch(origin+route)).status,404);
  assert.equal((await fetch(origin+'/favicon.svg')).status,200);
  const post = body => fetch(origin + '/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const enquiry = {
    id: randomUUID(), name: 'Asha', role: 'Coordinator', school: 'Sample School',
    email: 'asha@example.org', city: 'Coimbatore', grades: '6-7', message: ''
  };
  const invalid = await post({ ...enquiry, email: 'invalid' });
  assert.equal(invalid.status, 422);
  assert.ok((await invalid.json()).errors.email);
  const created = await post(enquiry);
  assert.equal(created.status, 201);
  assert.deepEqual(await created.json(), { id: enquiry.id });
  assert.equal((await post(enquiry)).status, 200);
  assert.equal((await post({ ...enquiry, school: 'Other School' })).status, 409);
  console.log('Built pages, enquiry validation, submission and retry checks passed.');
} finally {
  if (child.exitCode === null) child.kill();
  await stopped.catch(() => {});
  await rm(directory, { recursive: true, force: true });
}
