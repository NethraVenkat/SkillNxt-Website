import test from 'node:test';
import assert from 'node:assert/strict';
import {metadataFor} from './pageMetadata.js';

test('Programs trailing-slash metadata matches the rendered canonical route',()=>{
 assert.deepEqual(metadataFor('/programs/'),metadataFor('/programs'));
 assert.match(metadataFor('/programs/')[0],/The SkillNxT Program/);
});

test('asset-directory page aliases retain their real metadata',()=>{
 for(const route of ['/schools','/parents','/impact','/learning-areas/financial-literacy']){
  assert.deepEqual(metadataFor(route+'/'),metadataFor(route));
  assert.doesNotMatch(metadataFor(route+'/')[0],/Page Not Found/);
 }
 assert.match(metadataFor('/not-a-real-route/')[0],/Page Not Found/);
});
