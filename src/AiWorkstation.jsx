import React,{useEffect,useRef} from 'react';

// Uses the installed Three.js renderer and the site's rounded geometry helpers.
// This scene is allocated only near the viewport and stops rendering offscreen.
export default function AiWorkstation(){
  const host=useRef(null);
  useEffect(()=>{
    let dispose=()=>{},cancelled=false,loaded=false;
    const observer=new IntersectionObserver(async entries=>{
      if(!entries.some(entry=>entry.isIntersecting)||loaded)return;loaded=true;observer.disconnect();
      const {createWorkstation}=await import('./experiences/ai3d/workstation');
      if(cancelled)return;
      try{dispose=await createWorkstation(host.current);}catch{if(!cancelled)host.current.dataset.failed='true';}
      if(cancelled)dispose();
    },{rootMargin:'120px'});
    observer.observe(host.current);
    return()=>{cancelled=true;observer.disconnect();dispose();};
  },[]);
  return <div className="ai-workstation" ref={host} role="img" aria-label="Three-dimensional coding workstation with a laptop, connected logic tiles and an AI neural processor"><span className="ai-scene-loading">Preparing the digital workstation...</span></div>;
}
