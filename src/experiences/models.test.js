import test from 'node:test';
import assert from 'node:assert/strict';
import {sessionAgenda,budgetTotal,fitObjects,pathContext,selectedPriorities,validateContact} from './models.js';

test('session timings fit each advertised classroom duration',()=>{
 for(const minutes of [25,40,60]){
  const agenda=sessionAgenda(minutes);
  assert.equal(agenda.length,4);
  assert.equal(agenda.reduce((sum,s)=>sum+s.minutes,0),minutes);
  assert.ok(agenda.every(s=>s.minutes>0));
 }
 assert.equal(sessionAgenda('invalid').reduce((sum,s)=>sum+s.minutes,0),40);
});
test('budget counts whole units, clamps quantities and exposes overspending',()=>{
 assert.equal(budgetTotal([1,1,0],[100,40,20]),140);
 assert.equal(budgetTotal([3,0,0],[100,40,20]),300);
 assert.equal(budgetTotal([3,1,0],[100,40,20]),340);
 assert.equal(budgetTotal([-1,50,2.9],[100,40,20]),440);
 assert.equal(budgetTotal(['',undefined,'invalid'],[100,40,20]),0);
});
test('fit model handles boundaries without claiming clearance',()=>{
 assert.deepEqual(fitObjects(6).map(o=>o.fits),[false,false]);
 assert.deepEqual(fitObjects(7).map(o=>o.fits),[true,false]);
 assert.deepEqual(fitObjects(11).map(o=>o.fits),[true,false]);
 assert.deepEqual(fitObjects(12).map(o=>o.fits),[true,true]);
});
test('only recognised path choices become enquiry context',()=>{
 assert.deepEqual(pathContext(new URLSearchParams('path-grade=2&focus=plan')),{grade:'8-9',band:'8–9',focus:'Plan & lead'});
 for(const query of ['', 'path-grade=&focus=plan','path-grade=9&focus=plan','path-grade=1.5&focus=build','path-grade=1&focus=unknown'])assert.equal(pathContext(new URLSearchParams(query)),null);
 assert.deepEqual(selectedPriorities('1,1,4,-1,99,bad,0'),[1,4,0]);
});
test('enquiry review blocks missing identity and invalid grades or email',()=>{
 const valid={name:'Sam',role:'Teacher',school:'Sample School',city:'Chennai',email:'sam@example.org',grades:'6-7'};
 assert.deepEqual(validateContact(valid),{});
 assert.deepEqual(Object.keys(validateContact({...valid,name:' ',email:'sam@',grades:'2'})),['name','email','grades']);
 assert.equal(Object.keys(validateContact({})).length,6);
});
