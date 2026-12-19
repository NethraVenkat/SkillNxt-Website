import {THREE,V,disposeTree} from './shared';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const loaders=[()=>import('./storyScene'),()=>import('./planterScene'),()=>import('./shelfScene')];
export async function createProgramScene(host,grade,initial,onUpdate,onLabels){
 const element=document.createElement('canvas'),context=element.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(!context)throw new Error('WebGL2 unavailable');
 const renderer=new THREE.WebGLRenderer({canvas:element,context,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 const canvas=renderer.domElement;canvas.className='program-webgl-canvas';canvas.setAttribute('aria-hidden','true');canvas.dataset.scene=String(grade);host.append(canvas);
 const scene=new THREE.Scene();const hemi=new THREE.HemisphereLight('#fff8e9','#8e809c',2.3);scene.add(hemi);
 const key=new THREE.DirectionalLight('#fff2db',3.5);key.position.set(-4,9,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.normalBias=.035;key.shadow.bias=-.0002;key.shadow.radius=3;scene.add(key);
 const fill=new THREE.DirectionalLight('#c9dce8',1.1);fill.position.set(5,4,-5);scene.add(fill);
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.07);scene.environment=environment.texture;scene.environmentIntensity=.55;room.dispose();pmrem.dispose();
 let model;try{const module=await loaders[grade]();model=module.build(scene);}catch(error){environment.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();throw error;}
 const camera=new THREE.OrthographicCamera();camera.position.copy(model.camera.position);camera.lookAt(model.camera.target);
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(model.root);const corners=[];for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])corners.push(V(x,y,z).applyMatrix4(camera.matrixWorldInverse));const projected=new THREE.Box3().setFromPoints(corners);
 let state={...initial},elapsed=0,ambient=0,frame=0,last=0,notify=0,frames=0,visible=true,disposed=false,dirty=true,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function labels(){const rect=host.getBoundingClientRect();if(!rect.width)return;onLabels((model.labels(state)||[]).map(([text,p])=>{const point=p.clone().project(camera);return {text,x:THREE.MathUtils.clamp((point.x+1)*50,7,93),y:THREE.MathUtils.clamp((1-point.y)*50,8,91)};}));}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const aspect=w/h,span=Math.max((projected.max.y-projected.min.y)*1.12,(projected.max.x-projected.min.x)*1.12/aspect),cx=(projected.max.x+projected.min.x)/2,cy=(projected.max.y+projected.min.y)/2;camera.left=cx-span*aspect/2;camera.right=cx+span*aspect/2;camera.top=cy+span/2;camera.bottom=cy-span/2;camera.updateProjectionMatrix();labels();dirty=true;wake();}
 function theme(){const night=document.documentElement.dataset.theme==='night';scene.background=new THREE.Color(night?'#17172c':'#f1edf6');hemi.intensity=night?.65:.85;key.intensity=night?1.8:2.2;fill.intensity=night?.7:.5;model.theme?.(night);dirty=true;wake();}
 function render(time){frame=0;if(disposed||!visible||document.hidden)return;const delta=last?(time-last)/1000:0,dt=Math.min(delta,.25);last=time;
  if(!reduced)ambient+=dt;
  if(state.playing&&grade<2){elapsed=reduced?model.duration:Math.min(model.duration,elapsed+delta);if(elapsed>=model.duration){state.playing=false;onUpdate({elapsed,progress:1,status:'complete'});}}
  const progress=grade<2?elapsed/model.duration:0;const moving=model.tick({state,dt,time:ambient,progress,reduced});
  if(dirty||moving||state.playing||(!reduced&&model.ambient)){renderer.render(scene,camera);frames++;canvas.dataset.frames=String(frames);dirty=false;}
  if(time-notify>150||(!moving&&!state.playing)){notify=time;canvas.dataset.progress=progress.toFixed(4);canvas.dataset.objects=String(model.count?.()??0);canvas.dataset.geometries=String(renderer.info.memory.geometries);if(state.playing)onUpdate({elapsed,progress,status:'playing'});}
  if(state.playing||moving||(!reduced&&model.ambient))frame=requestAnimationFrame(render);
 }
 function wake(){if(!frame&&!disposed&&visible&&!document.hidden){last=0;frame=requestAnimationFrame(render);}}
 function update(next){const restart=next.runId!==state.runId,reset=next.resetId!==state.resetId||next.choice!==state.choice;state={...next};if(restart||reset){elapsed=0;model.reset?.(state);onUpdate({elapsed:0,progress:0,status:state.playing?'playing':'ready'});}model.update?.(state,reduced);labels();dirty=true;wake();}
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;canvas.dataset.visible=String(visible);if(!visible){cancelAnimationFrame(frame);frame=0;last=0;}else wake();},{threshold:.01});observer.observe(host);
 const ro=new ResizeObserver(resize);ro.observe(host);
 const mo=new MutationObserver(theme);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 const media=matchMedia('(prefers-reduced-motion: reduce)'),motion=()=>{reduced=media.matches;dirty=true;wake();},visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0;}else wake();};media.addEventListener('change',motion);document.addEventListener('visibilitychange',visibility);
 theme();resize();model.reset?.(state);model.update?.(state,reduced);wake();canvas.dataset.ready='true';
 return {update,dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();ro.disconnect();mo.disconnect();media.removeEventListener('change',motion);document.removeEventListener('visibilitychange',visibility);model.dispose?.();disposeTree(scene);environment.dispose();renderer.dispose();canvas.dataset.disposed='true';renderer.forceContextLoss();canvas.remove();}};
}
