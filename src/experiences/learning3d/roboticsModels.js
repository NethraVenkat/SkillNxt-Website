import {THREE,V,material,mesh,box,cylinder,sphere,group,ring,rod,kit,label} from './objects';
import {ease} from '../program3d/shared';
export function buildRoboticsModel(scene,kind,initial){
 const root=group(scene),m=kit(),labels=[],pickables=[];
 const floor=mesh(root,new THREE.PlaneGeometry(15,14),new THREE.ShadowMaterial({opacity:.18}),[0,-.05,0],[-Math.PI/2,0,0]);floor.userData.cameraIgnore=true;floor.castShadow=false;
 let update=()=>{},tick=()=>false,metrics=()=>({});
 if(kind==='robotics-hero'){
  box(root,[9,.28,6.7],m.ink,[0,.1,0],.2);box(root,[8.8,.12,6.5],m.white,[0,.3,0],.12);
  for(const x of [-4,4])for(const z of [-2.8,2.8])cylinder(root,.13,.17,.16,m.metal,[x,.02,z]);
  const robot=group(root,[-1.65,.4,1.1]);box(robot,[2.35,.55,1.9],m.white,[0,.55,0],.23);box(robot,[1.9,.13,1.5],m.violet,[0,.9,0],.1);
  const wheels=[];for(const x of [-1.15,1.15])for(const z of [-.58,.58]){const w=cylinder(robot,.43,.43,.27,m.rubber,[x,.45,z],40);w.rotation.z=Math.PI/2;wheels.push(w);const hub=cylinder(robot,.24,.24,.29,m.metal,[x,.45,z],32);hub.rotation.z=Math.PI/2;}
  const head=group(robot,[0,1.05,.15]);box(head,[1.4,.7,.65],m.ink,[0,.3,0],.2);for(const x of [-.4,.4]){cylinder(head,.16,.16,.08,m.metal,[x,.32,.37]).rotation.x=Math.PI/2;sphere(head,.11,material('#80dcf3',{emissive:'#39bfd9',emissiveIntensity:.35}),[x,.32,.43],[1,1,.45]);}
  const board=group(root,[1.6,.42,1.55]);box(board,[1.8,.08,1.35],m.teal,[0,0,0],.05);box(board,[.7,.09,.6],m.ink,[0,.1,0],.025);for(let i=0;i<8;i++){box(board,[.08,.1,.12],m.metal,[-.7+i*.2,.09,.55]);box(board,[.08,.1,.12],m.metal,[-.7+i*.2,.09,-.55]);}box(board,[.3,.16,.22],m.metal,[-.85,.12,0]);for(const x of [-.4,.3])cylinder(board,.08,.08,.16,m.amber,[x,.15,-.2]);
  const base=group(root,[1.8,.42,-1.4]);cylinder(base,.65,.8,.3,m.ink,[0,.15,0]);cylinder(base,.5,.5,.2,m.violet,[0,.4,0]);const shoulder=group(base,[0,.55,0]);sphere(shoulder,.3,m.metal,[0,0,0]);rod(shoulder,[0,0,0],[0,1.8,0],.22,m.white);box(shoulder,[.32,1.4,.3],m.violet,[0,.9,.05],.08);const elbow=group(shoulder,[0,1.8,0]);sphere(elbow,.29,m.metal,[0,0,0]);rod(elbow,[0,0,0],[1.5,0,0],.18,m.white);box(elbow,[1.1,.22,.25],m.violet,[.75,.04,0],.06);const wrist=group(elbow,[1.5,0,0]);sphere(wrist,.22,m.ink,[0,0,0]);rod(wrist,[.1,-.1,-.2],[.5,-.45,-.2],.065,m.metal);rod(wrist,[.1,-.1,.2],[.5,-.45,.2],.065,m.metal);
  const panel=group(root,[-2.3,.42,-1.8]);box(panel,[2.4,1.5,.14],m.ink,[0,1,0],.1);label(panel,'INNOVATION LAB',[0,1.25,.09],2.05,.3,{size:35});for(let i=0;i<5;i++)box(panel,[.15,.2+i*.12,.04],i%2?m.teal:m.violet,[-.8+i*.4,.6+i*.06,.11]);rod(panel,[-.7,.3,0],[-.7,0,.3],.06,m.metal);rod(panel,[.7,.3,0],[.7,0,.3],.06,m.metal);
  const sensor=group(root,[-.3,.45,-1.9]);box(sensor,[.85,.1,.5],m.teal,[0,0,0]);for(const x of [-.24,.24])cylinder(sensor,.18,.18,.16,m.metal,[x,.2,0]).rotation.x=Math.PI/2;
  const light=sphere(board,.06,material('#80e5bd',{emissive:'#32c994',emissiveIntensity:.5}),[.6,.13,.1]);
  tick=({time,reduced})=>{shoulder.rotation.z=-.45+(reduced?0:Math.sin(time*.65)*.07);elbow.rotation.z=-.5+(reduced?0:Math.sin(time*.65+.5)*.12);head.rotation.y=reduced?0:Math.sin(time*.4)*.05;light.material.emissiveIntensity=reduced?.4:.5+Math.sin(time*1.5)*.2;return !reduced};
  return {root,labels,pickables,update,tick,duration:3,camera:[7,7.5,12],target:[0,1,0]};
 }
 // One world unit equals two centimetres; both inner guide faces and object widths use it.
 box(root,[9.5,.35,10.5],m.ink,[0,.18,0],.16);box(root,[9.2,.08,10.2],m.metal,[0,.4,0],.06);box(root,[8.8,.04,9.8],m.white,[0,.47,0],.04);
 for(const x of [-4.2,4.2])for(const z of [-4.7,4.7])cylinder(root,.13,.18,.18,m.ink,[x,.03,z]);
 for(const z of [-.6,.6])box(root,[8.9,.1,.12],m.ink,[0,.55,z],.03);
 for(let i=0;i<=32;i++)box(root,[.018,.01,i%2?.12:.22],m.ink,[-4+i*.25,.5,-1]);
 const guides=[-1,1].map(sign=>{const g=group(root);g.userData.sign=sign;box(g,[.2,1.7,.45],m.metal,[0,1.35,0],.04);box(g,[.08,1.55,.5],m.violet,[-sign*.06,1.35,0],.02);box(g,[.25,.08,.55],m.ink,[0,2.22,0],.025);return g});
 const measure=box(root,[4,.018,.025],m.violet,[0,.52,-.85]);
 for(const z of [2.7,3.4,4.1,-2.7,-3.4,-4.1]){rod(root,[-.13,.51,z+.16],[0,.51,z],.018,m.violet);rod(root,[.13,.51,z+.16],[0,.51,z],.018,m.violet)}
 let object,measurementLabel,measurementText='',name='',current=8,z=3,opening=8,width=7,status='clear';
 function retire(o){if(!o)return;root.remove(o);o.traverse(n=>n.geometry?.dispose())}
 update=s=>{const text=(s.gap||8)+' cm';if(text!==measurementText){if(measurementLabel){root.remove(measurementLabel);measurementLabel.geometry.dispose();measurementLabel.material.map.dispose();measurementLabel.material.dispose();}measurementLabel=label(root,text,[0,2.65,-.05],2.2,.55,{background:'#263548',color:'#f1f3f5',size:46});measurementText=text;}if(name===s.object)return;retire(object);name=s.object;object=group(root);if(name==='Container'){box(object,[6,1.15,1.5],m.teal,[0,.61,0],.16);box(object,[5.9,.08,1.4],m.white,[0,1.23,0],.06);for(const x of [-2.7,2.7])box(object,[.2,.12,.5],m.ink,[x,1.2,0],.025)}else{const profile=[[0,0],[1.22,0],[1.75,1.65],[1.69,1.65],[1.17,.07],[0,.07]].map(([x,y])=>new THREE.Vector2(x,y));mesh(object,new THREE.LatheGeometry(profile,48),m.paper);ring(object,1.72,.035,m.white,[0,1.65,0],[Math.PI/2,0,0]);label(object,'STEM',[0,.8,1.5],.8,.4,{background:'#f8f1df',color:'#7850bd'})}};
 tick=({state,dt,progress,reduced})=>{opening=state.gap||8;width=state.object==='Container'?12:7;status=opening>width?'clear':opening===width?'zero':'blocked';current=reduced?opening:THREE.MathUtils.damp(current,opening,20,dt);guides.forEach(g=>g.position.x=g.userData.sign*(current*.25+.1));measure.scale.x=current/8;const depth=state.object==='Container'?.75:1.75,stop=depth+.25;z=3+(status==='clear'?-6:stop-3)*(state.playing||state.done?ease(progress):0);object.position.set(0,.5,z);return state.playing||Math.abs(current-opening)>.002};
 metrics=()=>({opening:String(opening),objectWidth:String(width),innerGuideWidth:(current*.5).toFixed(3),objectZ:z.toFixed(3),destination:status});
 return {root,labels,pickables,update,tick,metrics,duration:3.1,camera:[3.2,8,12],target:[0,.7,0]};
}
