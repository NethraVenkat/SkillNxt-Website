import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { stories } from './achievementStories';
import './achievement-rail.css';

export default function AchievementRail() {
 const rail=useRef(null), dialog=useRef(null);
 const [selected,setSelected]=useState(null);
 const [orderedStories,setOrderedStories]=useState(stories);
 const recycleOffset=useRef(null);
 useLayoutEffect(()=>{if(recycleOffset.current!==null){rail.current.scrollLeft=recycleOffset.current;recycleOffset.current=null;}},[orderedStories]);
 const [paused,setPaused]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [hovered,setHovered]=useState(false), [focused,setFocused]=useState(false);
 const [inView,setInView]=useState(false);
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const change=()=>{setReduced(media.matches);if(media.matches)setPaused(true);};
  media.addEventListener('change',change);
  const observer=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.15});
  observer.observe(rail.current);
  return()=>{observer.disconnect();media.removeEventListener('change',change);};
 },[]);
 useEffect(()=>{
  if(paused||hovered||focused||selected||!inView||reduced)return;
  let frame,last=0,offset=rail.current.scrollLeft;
  const move=time=>{
   const element=rail.current;
   if(last&&!document.hidden){
    const first=element.querySelector('article');
    const stride=first.getBoundingClientRect().width+20;
    offset+=Math.min(time-last,40)*.045;
    // Wait until the entire leading card has crossed the viewport edge.
    // The track's responsive left padding is part of that distance.
    const inset=parseFloat(getComputedStyle(element).paddingLeft)||0;
    if(offset>=stride+inset){
     offset-=stride;
     recycleOffset.current=offset;
     setOrderedStories(items=>[...items.slice(1),items[0]]);
    }else element.scrollLeft=offset;
   }
   last=time;frame=requestAnimationFrame(move);
  };
  frame=requestAnimationFrame(move);
  return()=>cancelAnimationFrame(frame);
 },[paused,hovered,focused,selected,inView,reduced]);
 useEffect(()=>{
  if(!selected)return;
  dialog.current.showModal();
  const before=document.body.style.overflow;
  document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=before;};
 },[selected]);

 function close(){dialog.current.close();}
 return <section className="achievement-rail-section" id="achievements" aria-labelledby="achievement-rail-title">
  <div className="shell achievement-rail-heading"><div><p className="nx-label">Real stories. Remarkable beginnings.</p><p className="achievement-rail-tagline">Your child could be next.</p><h2 id="achievement-rail-title">A little curiosity.<br/><em>A world of possibility.</em></h2><p>Meet young people who turned an observation into an idea worth sharing. Their journeys might spark the next question your child asks.</p></div><aside className="achievement-rail-invitation"><span>The next chapter starts with curiosity</span><h3>One question can start<br/>something remarkable.</h3><p>Give your child the space to explore, create and discover what they can do.</p><a href="#grade-studio">Find their starting point</a></aside></div>
  <div className="achievement-rail-window"><div className="achievement-rail-track" ref={rail} role="region" aria-label="Young achiever stories" tabIndex={0} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}} onPointerDown={()=>setPaused(true)}>
   {orderedStories.map(story=><article className={'achievement-rail-card rail-tone-'+story.id} key={story.id}><div className="achievement-rail-photo"><img src={'/achievements/'+story.image} alt={story.alt} width="800" height="500" loading="lazy" decoding="async" style={{objectPosition:story.position}}/><span>{story.category}</span></div><div className="achievement-rail-copy"><p className="achievement-rail-name">{story.name}</p><p className="achievement-rail-context">{story.context} · {story.place}</p><h3>{story.title}</h3><p className="achievement-rail-result">{story.result}</p><div className="achievement-rail-card-bottom"><span>{story.source}<small>{story.evidence.length} {story.evidence.length===1?'source':'sources'}</small></span><button type="button" aria-haspopup="dialog" onClick={()=>setSelected(story)}>Read {story.name.split(' ')[0]}’s story</button></div></div></article>)}
  </div></div>
  <div className="shell achievement-rail-foot"><button className="achievement-rail-motion" type="button" onClick={()=>setPaused(p=>!p)} disabled={reduced} aria-label={paused?'Play achievement movement':'Pause achievement movement'}><span aria-hidden="true">{paused?'▶':'Ⅱ'}</span>{reduced?'Motion off':paused?'Resume motion':'Pause motion'}</button><p>Independent young achievers, shared for inspiration. These are not SkillNxT student outcomes or endorsements.</p></div>
  <dialog className="achievement-story-dialog" ref={dialog} aria-labelledby="achievement-story-title" onClose={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget)close();}}>
   {selected&&<><div className="achievement-dialog-bar"><span>{selected.category} / A real learning journey</span><button type="button" onClick={close} autoFocus aria-label="Close achievement story">Close</button></div><div className="achievement-dialog-content"><p className="nx-label">{selected.place} · {selected.context}</p><h2 id="achievement-story-title">{selected.name}</h2><p className="achievement-dialog-intro">{selected.intro}</p><div className="achievement-dialog-result">{selected.result}</div><div className="achievement-dialog-columns"><div><h3>How the idea grew</h3><ol>{selected.journey.map(item=><li key={item}>{item}</li>)}</ol><aside><h3>A starting point of your own</h3><p>{selected.prompt}</p><Link to={'/learning-areas/'+selected.area}>{selected.skill}</Link><small>A suggested activity inspired by the story.</small></aside></div><div><h3>Read the published evidence</h3><div className="achievement-dialog-sources">{selected.evidence.map(article=><a href={article.url} key={article.url} target="_blank" rel="noopener noreferrer"><span>{article.kind} · {article.publisher}</span><strong>{article.title}</strong><time>{article.date}</time><p>{article.supports}</p><b>Read source <span className="sr-only">(opens in a new tab)</span></b></a>)}</div></div></div><p className="achievement-dialog-credit">Photo: {selected.credit}. Ages and grades refer to the source’s reporting period. {selected.id==='rishab'?'This student research story does not establish clinical effectiveness.':''}</p></div></>}
  </dialog>
 </section>;
}
