import {THREE,V,material,mesh,box,texture,labelTexture,floor,clamp} from './shared';

export function build(scene){
 const root=new THREE.Group();scene.add(root);const wood=material('#c7a780',{map:texture('wood'),roughness:.65}),back=material('#a98c6c',{map:texture('wood')}),cardboard=material('#c7b28f',{map:texture('paper'),roughness:.93}),paper=material('#f8f0df');
 floor(scene,16,12).position.y=-.08;
 box(root,[6.8,3.12,.12],back,[0,1.72,-.77]);for(const x of [-3.3,3.3])box(root,[.2,3.24,1.75],wood,[x,1.72,0]);for(const y of [.25,1.7,3.25]){box(root,[6.8,.16,1.8],wood,[0,y,0]);box(root,[6.9,.08,.12],wood,[0,y+.02,.91]);}for(const x of [-3,3])for(const z of [-.63,.63])box(root,[.18,.2,.18],wood,[x,.1,z]);
 for(const x of [-1.55,0,1.55])box(root,[.1,2.88,1.65],wood,[x,1.76,0]);
 for(const x of [-2.3,-.8,.8,2.3])for(const y of [.32,1.77]){const slot=mesh(root,new THREE.PlaneGeometry(1.1,.025),material('#d7c2a5',{transparent:true,opacity:.45}),[x,y+.01,.66]);slot.rotation.x=-Math.PI/2;slot.castShadow=false;}
 const boxes=Array.from({length:8},(_,i)=>{
  const group=new THREE.Group();root.add(group);const mat=cardboard.clone();mat.transparent=true;const body=box(group,[1.25,1.03,1.1],mat,[0,.515,0],.025);box(group,[1.28,.045,1.13],mat,[0,1.04,0],.012);box(group,[.024,.004,1.09],material('#b39a76'),[0,1.065,0],.001);box(group,[.27,.005,1.1],material('#d4c6a3',{transparent:true,opacity:.65}),[0,1.07,0],.002);
  const label=mesh(group,new THREE.PlaneGeometry(.72,.34),new THREE.MeshBasicMaterial({map:labelTexture('Box '+(i+1))}),[0,.62,.558]);label.castShadow=false;
  box(group,[.32,.06,.018],material('#78664e'),[0,.31,.56],.015);box(group,[.36,.09,.01],mat,[0,.35,.572],.01);
  const target=V(-2.325+i%4*1.55,i<4?.33:1.78,.05);group.position.copy(target);group.visible=i<2;return {group,target,amount:i<2?1:0,materials:[...new Set(group.children.flatMap(m=>m.material?[m.material]:[]))]};
 });let quantity=2;
 function update(state,reduced){quantity=state.amount;if(reduced)boxes.forEach((b,i)=>{b.amount=i<quantity?1:0;b.group.visible=i<quantity;b.group.position.copy(b.target);b.materials.forEach(m=>m.opacity=1);});}
 return {root:root,ambient:false,duration:0,camera:{position:V(6,4.6,10),target:V(0,1.65,0),span:5.3},labels:()=>[['Reusable storage',V(-.2,3.65,0)],['8 fixed positions',V(0,-.05,1)]],update,reset(){},tick({dt,reduced}){let moving=false;boxes.forEach((b,i)=>{const target=i<quantity?1:0;if(Math.abs(b.amount-target)>.002){b.amount=THREE.MathUtils.damp(b.amount,target,9,dt||.016);moving=true;}else b.amount=target;const a=b.amount;b.group.visible=a>.002;b.group.position.copy(b.target);b.group.position.z+=Math.pow(1-a,2)*1.4;b.group.position.y+=Math.sin((1-a)*Math.PI)*.18;b.materials.forEach(m=>{m.transparent=a<.999;m.opacity=clamp(a*1.6,0,1);});});return moving;},count:()=>boxes.filter(b=>b.group.visible).length};
}
