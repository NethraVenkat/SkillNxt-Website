import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageHtml } from './page-html.js';

const template=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('shared inner-page HTML contains route-specific metadata and absolute image URLs',()=>{
 const html=pageHtml(template,'/programs','https://example.org');
 assert.match(html,/<title>The SkillNxT Program/);
 assert.match(html,/property="og:image" content="https:\/\/example.org\/social-share.png"/);
 assert.match(html,/rel="canonical" href="https:\/\/example.org\/programs"/);
 assert.equal((html.match(/property="og:title"/g)||[]).length,1);
});
test('the impact route describes its illustrative portfolio',()=>{
 const html=pageHtml(template,'/impact','https://example.org');
 assert.match(html,/Student Progress &amp; Sample Portfolio/);
 assert.doesNotMatch(html,/Student Achievements/);
});
test('URL values cannot inject attributes into sharing tags',()=>{
 const html=pageHtml(template,'/bad"path','https://example.org');
 assert.doesNotMatch(html,/href="[^"]*"path/);
 assert.match(html,/%22path/);
});
