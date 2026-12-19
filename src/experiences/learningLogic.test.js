import test from 'node:test';
import assert from 'node:assert/strict';
import {sortingResult,widthResult,supplies,normalQuantity,pitchFields,conversationBranches} from './learningLogic.js';
import {budgetTotal} from './models.js';
import {pitchDocument} from './pitchDocument.js';

test('sorting distinguishes all twelve known rule/material pairs, including unknown inputs',()=>{
 for(const rule of ['Paper','Plastic','Metal'])for(const item of ['Paper','Plastic','Metal','Unknown']){
  assert.equal(sortingResult(rule,item),item==='Unknown'?'manual':item===rule?'matched':'other');
 }
});
test('engineering comparison separates zero clearance from a positive-width pass',()=>{
 for(const opening of [5,6,7,8,11,12,13,16])for(const width of [7,12]){
  const result=widthResult(opening,width);assert.equal(result.clearance,opening-width);
  assert.equal(result.status,opening>width?'clear':opening===width?'zero':'blocked');
 }
});
test('all supported procurement quantities retain the approved sample costs and budget boundaries',()=>{
 assert.deepEqual(supplies.map(([,cost])=>cost),[100,40,20]);
 for(let a=0;a<=10;a++)for(let b=0;b<=10;b++)for(let c=0;c<=10;c++)assert.equal(budgetTotal([a,b,c],[100,40,20]),a*100+b*40+c*20);
 assert.equal(budgetTotal([3,0,0],[100,40,20]),300);assert.equal(budgetTotal([3,0,1],[100,40,20]),320);
 assert.equal(normalQuantity(-2),0);assert.equal(normalQuantity(11),10);assert.equal(normalQuantity('2.9'),2);assert.equal(normalQuantity(''),0);
});
test('idea canvas and conversation keep the existing four inputs and all six follow-up branches',()=>{
 assert.deepEqual(pitchFields.map(([key])=>key),['user','problem','benefit','cost']);
 assert.equal(conversationBranches.length,3);conversationBranches.forEach(b=>{assert.equal(b.next.length,2);assert.equal(b.responses.length,2);b.responses.forEach(r=>assert.ok(r.length>40));});
});
test('downloaded pitch preserves all user input and escapes executable markup',()=>{
 const canvas={user:'Visitors & families',problem:'<script>alert(1)</script>',benefit:'Find "the station"',cost:'Two signs\nA teammate'};
 const html=pitchDocument(canvas);assert.ok(html.includes('Visitors &amp; families'));assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));assert.ok(html.includes('Find &quot;the station&quot;'));assert.ok(html.includes('Two signs\nA teammate'));assert.ok(!html.includes('<script>'));assert.ok(!html.includes('http://'));assert.ok(!html.includes('<form'));
});
