import {THREE,V,material,mesh,box,cylinder,sphere,group,ring,rod,kit,paper,arrowSign,student,planter} from './objects';
import {communicationFrame} from '../communicationRoute';

function shadow(root){const floor=mesh(root,new THREE.PlaneGeometry(15,12),new THREE.ShadowMaterial({opacity:.16}),[0,-.12,0],[-Math.PI/2,0,0]);floor.castShadow=false;floor.userData.cameraIgnore=true;}
function bubble(parent,pos,size,mat){const g=group(parent,pos);box(g,[size,.62,.17],mat,[0,0,0],.13);const shape=new THREE.Shape();shape.moveTo(-.26,-.2);shape.lineTo(-.26,-.5);shape.lineTo(.05,-.2);shape.closePath();mesh(g,new THREE.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:true,bevelSize:.035,bevelThickness:.02,bevelSegments:2,steps:1}),mat,[0,0,-.06]);return g;}
export function buildCommunicationModel(scene,kind,initial){
 const root=group(scene),m=kit(),labels=[],pickables=[];shadow(root);
 const pearl=material('#f4f0ff',{metalness:.15,roughness:.32}),navy=material('#252444',{metalness:.3,roughness:.3}),lavender=material('#c9b4eb',{roughness:.36});
 if(kind==='communication-hero'){
  box(root,[8.6,.23,5.5],navy,[0,.02,0],.18);box(root,[8.45,.1,5.35],pearl,[0,.18,0],.14);
  // The large microphone is grounded by a weighted base and a detailed yoke.
  const mic=group(root,[-2.45,.26,1.05]);cylinder(mic,.64,.7,.14,navy,[0,.1,0],56);cylinder(mic,.47,.5,.05,m.violet,[0,.2,0],48);rod(mic,[0,.2,0],[0,1.64,0],.072,m.metal);ring(mic,.115,.025,m.amber,[0,1.1,0],[Math.PI/2,0,0]);
  const head=group(mic,[0,2.2,0]);box(head,[.77,1.2,.63],navy,[0,0,0],.25);sphere(head,.37,m.metal,[0,.4,0],[1,1.08,.83]);
  for(let row=0;row<11;row++){const y=-.39+row*.083;rod(head,[-.3,y,.305],[.3,y,.305],.015,m.metal);}
  for(let i=0;i<8;i++)rod(head,[-.27+i*.077,-.4,.31],[-.27+i*.077,.42,.31],.009,m.ink);
  for(const sign of[-1,1]){rod(mic,[sign*.5,1.6,0],[sign*.5,2.25,0],.055,m.metal);cylinder(mic,.105,.105,.14,m.amber,[sign*.44,2.2,0]).rotation.z=Math.PI/2;}rod(mic,[-.5,1.6,0],[.5,1.6,0],.055,m.metal);
  const signal=material('#71c5c9',{emissive:'#348c92',emissiveIntensity:.35,roughness:.3});sphere(head,.07,signal,[0,-.25,.33]);
  // A compact presentation lectern sits beside the microphone.
  const podium=group(root,[-.65,.26,.8]);box(podium,[1.35,.13,1.12],navy,[0,.08,0],.1);box(podium,[.9,1.4,.67],m.violet,[0,.84,0],.1);box(podium,[.76,1.1,.025],lavender,[0,.83,.35],.05);const top=box(podium,[1.6,.16,1.15],pearl,[0,1.58,0],.07);top.rotation.x=-.16;
  const cards=paper(podium,[0,1.69,.07],m);cards.rotation.x=-.16;cards.scale.setScalar(.8);
  // Presentation display: geometric waveform and conversation elements.
  const screen=group(root,[-.9,.26,-1.75]);box(screen,[3.2,2.12,.15],navy,[0,1.7,0],.13);box(screen,[2.88,1.8,.025],material('#171a34'),[0,1.7,.09],.07);rod(screen,[0,0,0],[0,.7,0],.08,m.metal);box(screen,[1.3,.12,.72],navy,[0,.06,.15],.06);
  const bars=[];for(let i=0;i<15;i++)bars.push(box(screen,[.08,.25+Math.sin(i*.7)**2*.6,.03],i%3?lavender:m.teal,[-1.15+i*.16,1.54,.12],.025));
  box(screen,[1.6,.055,.03],m.violet,[-.35,2.3,.12],.02);box(screen,[.9,.045,.03],pearl,[-.7,1,.12],.02);
  // Leadership board: nodes are physically connected and illuminate in sequence.
  const board=group(root,[2.3,.26,-1.3]);box(board,[2.25,1.72,.12],pearl,[0,1.65,0],.1);rod(board,[-.7,.8,0],[-.85,0,.25],.045,m.metal);rod(board,[.7,.8,0],[.85,0,.25],.045,m.metal);
  const nodes=[[-.7,1.98],[0,1.55],[.7,2.02],[.65,1.15]],lights=[];
  for(const[a,b]of[[0,1],[1,2],[1,3]])rod(board,[...nodes[a],.09],[...nodes[b],.09],.022,m.metal);
  nodes.forEach(([x,y],i)=>{const mat=material(i%2?'#348c92':'#7850bd',{roughness:.3,emissive:'#7850bd',emissiveIntensity:.1});lights.push(mat);box(board,[.4,.32,.065],mat,[x,y,.12],.07);box(board,[.23,.025,.015],pearl,[x,y,.16],.005);});
  // Conversation cues rise from attached stems, rather than floating icons.
  const chat=group(root,[2.55,.26,1.1]);rod(chat,[-.42,0,0],[-.42,1.26,0],.035,m.metal);rod(chat,[.43,0,-.22],[.43,1.8,-.22],.035,m.metal);box(chat,[1.4,.1,.85],pearl,[0,.06,0],.08);
  const conversations=[bubble(chat,[-.42,1.32,.05],1.15,m.teal),bubble(chat,[.43,1.95,-.15],1.12,m.violet)];
  const dots=[];conversations.forEach(g=>{for(let i=0;i<3;i++){const mat=material('#f4f0ff',{emissive:'#f4f0ff',emissiveIntensity:.1});sphere(g,.045,mat,[-.23+i*.23,0,.105]);dots.push(mat);}});
  const notebook=group(root,[1.1,.29,2]);notebook.rotation.y=-.16;box(notebook,[1.25,.11,.78],m.teal,[0,0,0],.05);box(notebook,[1.16,.055,.7],pearl,[0,.075,0],.03);for(let i=0;i<6;i++)ring(notebook,.055,.014,m.amber,[-.47+i*.19,.09,-.37],[Math.PI/2,0,0]);
  const tick=({time,reduced})=>{signal.emissiveIntensity=reduced?.25:.3+Math.sin(time*2)*.18;bars.forEach((b,i)=>b.scale.y=reduced?1:.7+Math.sin(time*1.5+i*.45)**2*.6);lights.forEach((mat,i)=>mat.emissiveIntensity=reduced?.1:(Math.floor(time*.8)%4===i?.4:.05));dots.forEach((mat,i)=>mat.emissiveIntensity=reduced?.05:(Math.floor(time*1.2)%6===i?.5:.05));return !reduced;};
  return {root,labels,pickables,update(){},tick,duration:3,camera:[7,7.5,12],target:[0,1,0],metrics:()=>({stationaryPlatform:'true',heroObjects:'microphone,lectern,display,speech bubbles,planning board,cue cards'})};
 }
 // Route activity: a close-framed architectural miniature, not the hero scene.
 box(root,[10,.2,6.8],navy,[0,0,0],.18);box(root,[9.8,.09,6.6],pearl,[0,.15,0],.12);
 const pathMaterial=material('#c4b7df',{roughness:.85});box(root,[8.5,.04,.82],pathMaterial,[-.2,.23,1.2],.08);box(root,[.82,.04,3.1],pathMaterial,[3.5,.23,.1],.08);
 const entrance=group(root,[-4,.23,1.2]);for(const x of[-.43,.43])box(entrance,[.15,1.5,.2],pearl,[x,.75,0],.035);box(entrance,[1.25,.24,.23],m.violet,[0,1.48,0],.06);for(let i=0;i<3;i++)box(entrance,[.06,.14,.02],pearl,[-.25+i*.25,1.48,.13],.01);
 // Three open display stations and their models remain distinct landmarks.
 for(let i=0;i<3;i++){const stall=group(root,[-2.45+i*2.1,.23,-1.3]);box(stall,[1.65,.75,.82],i===1?m.teal:m.violet,[0,.38,0],.07);box(stall,[1.78,.12,.96],pearl,[0,.81,0],.05);box(stall,[1.6,1.3,.09],pearl,[0,1.25,-.45],.06);for(let n=0;n<3;n++)box(stall,[.32,.25,.035],[m.violet,m.teal,m.amber][n],[-.48+n*.48,1.45,-.39],.025);if(i===0){sphere(stall,.22,m.amber,[0,1.1,.1]);}else if(i===1){box(stall,[.6,.4,.36],navy,[0,1.08,.1],.08);for(const x of[-.15,.15])sphere(stall,.055,pearl,[x,1.13,.29]);}else{for(let n=0;n<3;n++)box(stall,[.19,.18+n*.1,.3],m.teal,[-.3+n*.3,.96+n*.05,.15],.03);}}
 const sorting=group(root,[3.5,.23,-1.5]);for(let i=0;i<3;i++){box(sorting,[.43,.65,.48],[m.violet,m.teal,m.amber][i],[-.52+i*.52,.34,0],.06);box(sorting,[.45,.08,.5],navy,[-.52+i*.52,.7,0],.035);box(sorting,[.18,.03,.16],m.metal,[-.52+i*.52,.75,0],.02);}
 arrowSign(root,[2.8,.24,.65],m,m.teal).rotation.y=.3;
 for(const[x,z]of[[-4,-2.3],[4,-2.5]])planter(root,x,z,m,.65);
 // Glowing, dashed guide follows the same path on which the visitor walks.
 const points=[V(-4,.28,1.2),V(-2.5,.28,1.2),V(.6,.28,1.2),V(3.5,.28,1.2),V(3.5,.28,-1.5)];
 const lengths=points.slice(1).map((p,i)=>p.distanceTo(points[i])),total=lengths.reduce((a,b)=>a+b,0);
 function position(t){let distance=Math.max(0,Math.min(1,t))*total;for(let i=0;i<lengths.length;i++){if(distance<=lengths[i]||i===lengths.length-1)return points[i].clone().lerp(points[i+1],distance/lengths[i]);distance-=lengths[i];}return points.at(-1).clone();}
 const segments=[];for(let i=0;i<27;i++){const a=position(i/27),b=position((i+.58)/27),mat=material('#348c92',{emissive:'#348c92',emissiveIntensity:.15,roughness:.4});segments.push(rod(root,a.toArray(),b.toArray(),.055,mat));}
 const person=student(root,[-4,.26,1.2],m,1);person.root.scale.setScalar(.72);student(root,[-1.3,.24,-.1],m,0).root.scale.setScalar(.52);
 const halo=ring(root,.36,.035,m.amber,[-4,.28,1.2],[Math.PI/2,0,0]);
 labels.push({text:'Entrance',point:V(-4,1.65,1.2),position:[10,16]},{text:'Activity Stalls',point:V(-.4,1.8,-1.3),position:[51,8]},{text:'Side Path',point:V(.4,.28,1.2),position:[44,91]},{text:'Sorting Station',point:V(3.5,.9,-1.5),position:[88,29]});
 let metrics={};
 const tick=({state,progress,time,reduced})=>{
  const running=state.playing||state.done,frame=communicationFrame(state.order,running?progress:0),instruction=running?frame.instruction:state.instruction??2;
  const t=running?frame.position:0,p=position(t),look=position(Math.max(0,Math.min(1,t+(frame.to>=frame.from ? .01 : -.01))));person.root.position.copy(p);person.root.position.y=.25;person.root.rotation.y=Math.atan2(look.x-p.x,look.z-p.z);halo.position.set(p.x,.28,p.z);
  person.arms.forEach((a,i)=>a.rotation.x=state.playing&&!reduced?Math.sin(time*7+i*Math.PI)*.22:0);
  segments.forEach((segment,i)=>{const travelled=i/27<=t;segment.material.emissiveIntensity=travelled?.45:.04;segment.material.color.set(travelled?'#348c92':'#b7aed0');});
  metrics={routeInstruction:String(instruction),routeStep:String(frame.step),routePosition:t.toFixed(4),visitorX:p.x.toFixed(3),visitorZ:p.z.toFixed(3),routeOrder:(state.order||[2,0,1]).join(','),audience:state.audience||'Visitors'};return !!state.playing;
 };
 return {root,labels,pickables,update(){},tick,duration:6,camera:[4,5.2,14],target:[0,.8,0],metrics:()=>metrics};
}
