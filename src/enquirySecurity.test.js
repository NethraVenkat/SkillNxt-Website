import test from 'node:test';
import assert from 'node:assert/strict';
import { enquiryToken } from './enquirySecurity.js';

test('Turnstile obtains fresh tokens, selects compact layout and cleans up on failure',async t=>{
  const widgets=[],removed=[];
  let fail=false;
  globalThis.window={turnstile:{render(container,options){widgets.push(options);return widgets.length;},execute(id){queueMicrotask(()=>fail?widgets[id-1]['error-callback']():widgets[id-1].callback('token-'+id));},remove(id){removed.push(id);}}};
  t.after(()=>delete globalThis.window);
  assert.equal(await enquiryToken(null,''),'');
  const narrow={getBoundingClientRect:()=>({width:270})},wide={getBoundingClientRect:()=>({width:450})};
  assert.equal(await enquiryToken(narrow,'public-test-key'),'token-1');
  assert.equal(await enquiryToken(wide,'public-test-key'),'token-2');
  assert.equal(widgets[0].size,'compact');assert.equal(widgets[1].size,'flexible');assert.equal(widgets[0].action,'enquiry');assert.equal(widgets[0].appearance,'interaction-only');
  fail=true;await assert.rejects(enquiryToken(wide,'public-test-key'),/security check failed/);
  assert.deepEqual(removed,[1,2,3]);
  window.turnstile.render=()=>{throw Error('provider render failed')};
  await assert.rejects(enquiryToken(wide,'public-test-key'),/security check could not start/);
});
