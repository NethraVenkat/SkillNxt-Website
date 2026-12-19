import test from 'node:test';import assert from 'node:assert/strict';
import {communicationFrame,routeStops} from './communicationRoute.js';
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
test('all six announcement sequences reach each instruction endpoint continuously',()=>{
 for(const order of orders){
  for(let step=0;step<3;step++){
   const middle=communicationFrame(order,(step+.5)/3);assert.equal(middle.instruction,order[step]);assert.equal(middle.from,step?routeStops[order[step-1]]:0);assert.equal(middle.to,routeStops[order[step]]);
   const end=communicationFrame(order,(step+1)/3-1e-8);assert.ok(Math.abs(end.position-routeStops[order[step]])<1e-6);
   if(step<2){const next=communicationFrame(order,(step+1)/3);assert.ok(Math.abs(next.position-end.position)<1e-6);}
  }
  const end=communicationFrame(order,1);assert.equal(end.instruction,order[2]);assert.equal(end.position,routeStops[order[2]]);
 }
});
