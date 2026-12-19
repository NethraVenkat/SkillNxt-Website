import {THREE,kit,group,box,cylinder,ring,rod,label} from './objects';
export function buildFinancialHero(scene){
 const root=group(scene),m=kit(),gold=new THREE.MeshStandardMaterial({color:'#d7ae57',metalness:.72,roughness:.28});
 box(root,[9,.24,6.7],m.white,[0,0,0],.2);box(root,[8.65,.06,6.35],m.paper,[0,.16,0],.12);
 function coin(parent,x,y,z,r=.45){const c=cylinder(parent,r,r,.12,gold,[x,y,z],48);ring(parent,r*.85,.015,gold,[x,y+.066,z],[-Math.PI/2,0,0]);const mark=label(parent,'\u20b9',[x,y+.071,z],r*.9,r*.9,{color:'#70501b',background:'#d7ae57',size:88});mark.rotation.x=-Math.PI/2;return c;}
 // A grounded savings jar with a real glass shell and stacked rupee coins.
 const jar=group(root,[-2.3,.25,-.55]);cylinder(jar,1.02,1.02,.16,m.violet,[0,.08,0],48);
 cylinder(jar,.95,.97,2.05,m.glass,[0,1.14,0],48,true);ring(jar,.95,.035,m.metal,[0,2.17,0],[-Math.PI/2,0,0]);
 for(let j=0;j<3;j++)for(let i=0;i<4+j;i++)coin(jar,(j-1)*.47,.25+i*.135,(j%2)*.35-.15,.32);
 cylinder(jar,1.02,1.02,.18,m.violet,[0,2.26,0],48);box(jar,[.92,.015,.12],m.ink,[0,2.36,0],.02);
 label(jar,'SAVINGS',[0,1.35,.98],1.35,.36,{color:'#f8f1df',background:'#7850bd',size:54});
 // Notebook and pencil sit beside the jar, on the same planning surface.
 const book=group(root,[.25,.34,-.65]);book.rotation.y=-.12;box(book,[2.6,.22,3.25],m.violet,[0,0,0],.12);box(book,[2.43,.16,3.08],m.paper,[.04,.12,0],.08);box(book,[2.6,.08,3.25],m.violet,[0,.23,0],.1);
 const title=label(book,'MY SAVING PLAN',[.1,.28,-.65],1.9,.38,{color:'#f8f1df',background:'#7850bd',size:48});title.rotation.x=-Math.PI/2;
 for(let i=0;i<5;i++)box(book,[1.55,.012,.018],m.metal,[.2,.28,.05+i*.24]);
 for(let i=0;i<7;i++)ring(book,.11,.025,m.metal,[-1.22,.18,-1.2+i*.4],[0,0,Math.PI/2]);
 rod(root,[1.65,.42,-1.8],[1.65,.42,.6],.065,m.teal);
 const calculator=group(root,[2.85,.43,.25]);calculator.rotation.y=.08;box(calculator,[1.9,.32,2.8],m.ink,[0,0,0],.15);box(calculator,[1.55,.045,.64],m.teal,[0,.19,-.83],.06);
 const display=label(calculator,'\u20b9 300',[0,.22,-.83],1.35,.4,{color:'#214d4a',background:'#c8ded5',size:64});display.rotation.x=-Math.PI/2;
 for(let i=0;i<12;i++){const x=(i%3-1)*.52,z=-.15+Math.floor(i/3)*.42;box(calculator,[.4,.12,.31],i===11?m.violet:m.white,[x,.22,z],.055);const digit=label(calculator,String(i===11?'=':i===9?'0':i===10?'+':i+1),[x,.286,z],.25,.21,{color:'#263548',background:i===11?'#bba4d9':'#f1f3f5',size:64});digit.rotation.x=-Math.PI/2;}
 const wallet=group(root,[-2.25,.39,2.02]);wallet.rotation.y=.13;box(wallet,[2.15,.35,1.3],m.ink,[0,0,0],.16);box(wallet,[2.02,.12,1.2],m.violet,[0,.2,0],.12);box(wallet,[.52,.16,.7],m.ink,[.76,.28,0],.09);cylinder(wallet,.065,.065,.025,gold,[.77,.375,0],20);
 for(let j=0;j<2;j++)for(let i=0;i<4+j*2;i++)coin(root,-.7+j*1.04,.3+i*.13,2.12,.43);
 // A small physical savings-goal chart, integrated with the notebook.
 const chart=group(root,[.2,.3,-2.8]);for(let i=0;i<3;i++)box(chart,[.3,.35+i*.3,.32],i===2?m.teal:m.violet,[i*.48,.175+i*.15,0],.05);
 return {root,labels:[],pickables:[],camera:[7,7.5,12],target:[0,1,0],update(){},tick({time,reduced}){if(!reduced)jar.rotation.y=Math.sin(time*.35)*.025;},duration:0};
}
