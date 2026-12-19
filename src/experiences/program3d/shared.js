import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export {THREE};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
export const clamp=THREE.MathUtils.clamp;
export function seeded(seed=41){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
export function material(color,options={}){return new THREE.MeshStandardMaterial({color,roughness:.72,...options});}
export function mesh(parent,geometry,mat,position=[0,0,0],rotation){const m=new THREE.Mesh(geometry,mat);m.position.set(...position);if(rotation)m.rotation.set(...rotation);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
export function box(parent,size,mat,position,round=.035){return mesh(parent,new RoundedBoxGeometry(...size,2,Math.min(round,...size.map(n=>n/4))),mat,position);}
export function cylinder(parent,r1,r2,h,mat,position,segments=32){return mesh(parent,new THREE.CylinderGeometry(r1,r2,h,segments),mat,position);}
export function sphere(parent,r,mat,position,scale=[1,1,1]){const m=mesh(parent,new THREE.SphereGeometry(r,20,14),mat,position);m.scale.set(...scale);return m;}
export function tube(parent,points,radius,mat,segments=50){const curve=points instanceof THREE.Curve?points:new THREE.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal');return {mesh:mesh(parent,new THREE.TubeGeometry(curve,segments,radius,10,false),mat),curve};}
export function texture(kind){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),random=seeded(kind==='wood'?8:29);x.fillStyle=kind==='wood'?'#d4b18b':kind==='soil'?'#604a35':kind==='grass'?'#849b61':'#c6b598';x.fillRect(0,0,256,256);for(let i=0;i<260;i++){const y=random()*256,a=random()*.055;x.fillStyle=`rgba(${kind==='wood'?'89,55,30':'40,35,25'},${a})`;if(kind==='wood'){x.beginPath();x.ellipse(random()*256,y,10+random()*100,.3+random()*.7,0,0,Math.PI*2);x.fill();}else{x.fillRect(random()*256,y,1+random()*3,1+random()*3);}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
export function labelTexture(text){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#f6f0e0';x.fillRect(0,0,256,128);x.strokeStyle='#b6a084';x.lineWidth=3;x.strokeRect(5,5,246,118);x.fillStyle='#514434';x.font='600 64px Segoe UI, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,66);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
export function floor(parent,width=12,depth=8){const ground=mesh(parent,new THREE.PlaneGeometry(width,depth),new THREE.ShadowMaterial({opacity:.16}),[0,-.08,0],[-Math.PI/2,0,0]);ground.castShadow=false;return ground;}
export function disposeTree(scene){const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of o.material?Array.isArray(o.material)?o.material:[o.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());}
