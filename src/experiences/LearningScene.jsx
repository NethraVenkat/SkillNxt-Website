import React,{useEffect,useRef,useState} from 'react';
import StationArt from '../LearningStationArt';

// Only scenes near the viewport allocate WebGL. Updates use one live instance.
export default function LearningScene({kind='fair',state={},onComplete,onProgress,onSelect,paused=false,label='Interactive miniature learning scene'}){
 const host=useRef(null),api=useRef(null),latest=useRef({state,onComplete,onProgress,onSelect,paused});latest.current={state,onComplete,onProgress,onSelect,paused};
 const [visible,setVisible]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false),[labels,setLabels]=useState([]);
 useEffect(()=>{const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting){setVisible(true);observer.disconnect();}},{rootMargin:'100px'});observer.observe(host.current);return()=>observer.disconnect();},[]);
 useEffect(()=>{if(!visible)return;let cancelled=false,instance;const node=host.current;
  const fail=()=>{if(cancelled)return;node.removeEventListener('webglcontextlost',fail,true);const previous=instance;instance=null;previous?.dispose();api.current=null;setFailed(true);setReady(false);};
  node.addEventListener('webglcontextlost',fail,true);
  import('./learning3d/engine').then(({createLearningScene})=>{if(cancelled)return null;return createLearningScene(node,kind,latest.current.state,{complete:()=>latest.current.onComplete?.(),progress:p=>latest.current.onProgress?.(p),select:i=>latest.current.onSelect?.(i),labels:setLabels});}).then(scene=>{if(!scene)return;instance=scene;if(cancelled){scene.dispose();return;}api.current=scene;scene.update(latest.current.state);scene.pause(latest.current.paused);setReady(true);}).catch(fail);
  return()=>{cancelled=true;node.removeEventListener('webglcontextlost',fail,true);api.current=null;instance?.dispose();};
 },[visible,kind]);
 useEffect(()=>{api.current?.update(state);},[state]);
 useEffect(()=>{api.current?.pause(paused);},[paused]);
 useEffect(()=>{if(!failed||!state.playing)return;const timer=setTimeout(()=>latest.current.onComplete?.(),matchMedia('(prefers-reduced-motion: reduce)').matches?0:1200);return()=>clearTimeout(timer);},[failed,state.playing,state.run]);
 return <div className={'ls-scene ls-scene-'+kind+(failed?' is-fallback':'')} aria-label={label} role="img" data-ready={ready} data-playing={!!state.playing}>
  <div ref={host} className="ls-scene-host"/>
  {!ready&&!failed&&<div className="ls-loading" role="status">Preparing the learning scene…</div>}
  {ready&&<div className={'ls-scene-labels'+(labels.some(l=>l.annotated)?' has-annotations':'')} aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">{labels.filter(l=>l.annotated).map(({text,x,y,anchorX,anchorY})=><g key={text}><path d={'M'+x+' '+(y<15?y+5:y>85?y-5:y)+'L'+anchorX+' '+anchorY}/><circle cx={anchorX} cy={anchorY} r=".55"/></g>)}</svg>{labels.map(({text,x,y,annotated})=><span key={text} className={annotated?'ls-annotation':''} style={{left:x+'%',top:y+'%'}}>{text}</span>)}</div>}
  {failed&&<div className="ls-fallback"><StationArt index={{sort:0,fit:1,communication:2,finance:3,idea:4,team:5}[kind]??0}/><p>Interactive text mode. The controls and results below remain available.</p></div>}
 </div>;
}
