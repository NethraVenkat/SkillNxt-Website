import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { openEnquiries } from './enquiries.js';

test('enquiries survive a restart and retries do not create duplicate rows', t => {
  const directory = mkdtempSync(join(tmpdir(), 'skillnxt-enquiries-'));
  const path = join(directory, 'test.sqlite');
  const values = {
    id: randomUUID(), name: 'Asha', role: 'Coordinator', school: 'Sample School',
    email: 'asha@example.org', city: 'Coimbatore', grades: '6-7', message: ''
  };
  let store = openEnquiries(path);
  t.after(() => {
    store?.close();
    rmSync(directory, { recursive: true, force: true });
  });

  assert.equal(store.save(values), 'created');
  store.close();
  store = undefined;
  store = openEnquiries(path);
  assert.equal(store.save(values), 'duplicate');
  assert.equal(store.save({ ...values, school: 'Other School' }), 'conflict');
  assert.equal(store.save(values), 'duplicate');
});
