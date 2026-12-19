// Each sentence has a route action. Any permutation traverses the same safe path
// from the previous action's endpoint, so reordering never teleports the visitor.
export const routeStops={2:0,0:.58,1:1};
export function communicationFrame(order=[2,0,1],progress=0){
 const p=Math.max(0,Math.min(1,progress)),step=Math.min(2,Math.floor(p*3)),phase=p===1?1:p*3-step;
 const from=step?routeStops[order[step-1]]:0,to=routeStops[order[step]],eased=phase*phase*(3-2*phase);
 return {step,instruction:order[step],from,to,position:from+(to-from)*eased,phase};
}
export function communicationFeedback(order){
 return order.join(',')==='2,0,1'?'The route moves from the entrance, along the side path, to the sorting station.':'The visitor follows your chosen order. Does each next instruction arrive when it is needed?';
}
