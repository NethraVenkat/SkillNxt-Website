import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { validateEnquiry } from './validation.js';

const example={id:randomUUID(),name:' Asha ',role:'Coordinator',school:'Sample School',email:'asha@example.org',city:'Coimbatore',grades:'all'};

test('accepts a valid school enquiry and trims values',()=>{
 const {values,errors}=validateEnquiry(example);
 assert.deepEqual(errors,{});
 assert.equal(values.name,'Asha');
 assert.equal(values.message,'');
});

test('rejects invalid types, grade bands and oversized messages',()=>{
 const {errors}=validateEnquiry({...example,id:'invalid',name:['Asha'],grades:'4-5',email:'invalid',message:'a'.repeat(501)});
 assert.deepEqual(Object.keys(errors).sort(),['email','grades','id','message','name']);
});
