import test from 'node:test';
import assert from 'node:assert/strict';
import {metadataFor} from './pageMetadata.js';

test('Programs trailing-slash metadata matches the rendered canonical route',()=>{
 assert.deepEqual(metadataFor('/programs/'),metadataFor('/programs'));
 assert.match(metadataFor('/programs/')[0],/The SkillNxT Program/);
});
