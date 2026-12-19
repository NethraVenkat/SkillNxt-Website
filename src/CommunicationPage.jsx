import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import Icon from './ProgramIcon';
import StationArt from './LearningStationArt';
import LearningScene from './experiences/LearningScene';
import useLearningViewport from './experiences/useLearningViewport';
import {announcementLines} from './experiences/learningLogic';
import {communicationFrame,communicationFeedback} from './experiences/communicationRoute';
import './ai-digital-page.css';
import './communication-page.css';

const collection='/learning-areas?station=2#learning-collection';
const audiences=['Visitors','Stall team','Organisers'];
const context={Visitors:'Visitors need clear directions from the entrance to the station.','Stall team':'Stall teams need directions they can pass on to visitors.',Organisers:'Organisers need to coordinate the route and keep the entrance clear.'};
const openings={Visitors:'Welcome to the fair.','Stall team':'A quick update for our stall teams.',Organisers:'A route update for the organising team.'};
const questions={Visitors:'Can someone new follow it without a map?','Stall team':'Does the team know what to tell customers?',Organisers:'Who will check that the route stays clear?'};
const related=[[3,'financial-literacy','Financial Literacy','Understand money, plan resources and make thoughtful financial decisions.'],[4,'entrepreneurship-business','Entrepreneurship & Business','Think creatively, identify opportunities and turn ideas into meaningful solutions.']];

function CommunicationStudio(){
 const [audience,setAudience]=useState('Visitors'),[order,setOrder]=useState([2,0,1]),[instruction,setInstruction]=useState(2),[run,setRun]=useState(0),[playing,setPlaying]=useState(false),[done,setDone]=useState(false),[progress,setProgress]=useState(0);
 const complete=useCallback(()=>{setPlaying(false);setDone(true);setProgress(1);},[]);
 const cancel=()=>{setRun(v=>v+1);setPlaying(false);setDone(false);setProgress(0);};
 const active=playing||done?communicationFrame(order,progress).instruction:instruction;
 const rows=useRef(null),positions=useRef(new Map());
 useEffect(()=>{const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;for(const row of rows.current.children){const id=row.dataset.id,y=row.getBoundingClientRect().top,previous=positions.current.get(id);if(!reduced&&previous!==undefined&&previous!==y)row.animate([{transform:`translateY(${previous-y}px)`},{transform:'translateY(0)'}],{duration:220,easing:'ease-out'});positions.current.set(id,y);}},[order]);
 const move=(index,delta)=>{cancel();setOrder(value=>{const next=[...value];[next[index],next[index+delta]]=[next[index+delta],next[index]];return next;});};
 return <div className="ai-simulator cm-studio" data-running={playing} data-audience={audience} data-order={order.join(',')}>
  <div className="ai-controls cm-controls"><div className="ai-control-heading"><h3>Communication Studio</h3><p>Choose your audience, arrange the instructions and preview your announcement.</p></div>
   <div className="cm-audiences" role="group" aria-label="Message audience">{audiences.map(name=><button key={name} aria-pressed={audience===name} onClick={()=>{setAudience(name);cancel();}}>{name}</button>)}</div>
   <p className="cm-context">{context[audience]}</p>
   <ol className="cm-instructions" ref={rows}>{order.map((id,index)=><li key={id} data-id={id} data-active={active===id}><span className="cm-number">0{index+1}</span><button className="cm-select" aria-pressed={active===id} onClick={()=>{cancel();setInstruction(id);}}>{announcementLines[id]}</button><span className="cm-moves"><button aria-label={'Move instruction '+(index+1)+' up'} disabled={index===0} onClick={()=>move(index,-1)}><Icon name="previous"/></button><button aria-label={'Move instruction '+(index+1)+' down'} disabled={index===2} onClick={()=>move(index,1)}><Icon name="next"/></button></span></li>)}</ol>
   <div className="ai-actions"><button className="button ai-button cm-preview" disabled={playing} onClick={()=>{setRun(v=>v+1);setProgress(0);setDone(false);setPlaying(true);}}>{playing?'Previewing...':'Preview Announcement'}<Icon name="arrow"/></button><button className="ai-reset" onClick={()=>{setOrder([2,0,1]);setInstruction(2);cancel();}}>Reset Order</button></div>
  </div>
  <div className="cm-visual"><div className="cm-scene-heading"><span>{['Side Path','Sorting Station','Entrance'][active]}</span><span>Instruction {order.indexOf(active)+1} of 3</span></div>
   <LearningScene kind="communication-premium" state={{audience,order,instruction,run,playing,done}} onProgress={setProgress} onComplete={complete} label="School fair route with a visible visitor, entrance, activity stalls, side path and sorting station following the selected instruction order"/>
   <div className="cm-announcement" data-done={done} aria-live="off"><span className="cm-live-label">Live announcement · {audience}</span><h4>{openings[audience]}</h4><div className="cm-live-lines">{order.map(id=><p key={id} data-id={id} data-active={active===id}>{announcementLines[id]}</p>)}</div><p className="cm-feedback" role="status">{done?communicationFeedback(order):questions[audience]}</p></div>
  </div>
 </div>;
}

export default function CommunicationPage(){
 const page=useRef(null);useLearningViewport(page);
 useEffect(()=>{let frame,cancelled=false;if(location.hash==='#skill-lab')document.fonts.ready.then(()=>{frame=requestAnimationFrame(()=>{if(!cancelled)document.getElementById('skill-lab')?.scrollIntoView({block:'start',behavior:'instant'});});});return()=>{cancelled=true;cancelAnimationFrame(frame);};},[]);
 return <div className="ai-detail communication-page" ref={page}>
  <section className="ai-hero" data-ls-section><div className="shell ai-hero-inner ai-reveal ls-reveal"><div className="ai-hero-copy"><Link className="ai-back" to={collection}><Icon name="previous"/>All learning areas</Link><h1>Communication <em>&amp; Leadership</em></h1><p>Help students express their ideas clearly, listen thoughtfully, communicate with confidence and develop the ability to lead and collaborate with others.</p><ul className="ai-themes"><li><Icon name="speak"/>Public Speaking &amp; Storytelling</li><li><Icon name="reflect"/>Active Listening &amp; Communication</li><li><Icon name="collaborate"/>Teamwork &amp; Leadership</li></ul><div className="ai-hero-actions"><a className="button ai-button" href="#skill-lab">Explore Interactive Demo<Icon name="arrow"/></a><Link className="ai-link" to={collection}>Explore All Learning Areas<Icon name="arrow"/></Link></div></div><div className="ai-workstation cm-hero-art"><LearningScene kind="communication-hero" label="Isometric communication workstation with a professional microphone, lectern, presentation display, connected leadership board, conversation bubbles and cue cards"/></div></div></section>
  <section className="ai-lab" id="skill-lab" data-ls-section><div className="shell ai-reveal ls-reveal"><div className="ai-heading"><h2>Make Every Word Count.</h2><p>Discover how clear instructions and thoughtful communication help people understand what to do next.</p></div><CommunicationStudio/></div></section>
  <section className="ai-related"><div className="shell ai-reveal ls-reveal"><div className="ai-heading"><h2>Continue Your Learning Journey</h2></div><div className="ai-related-grid">{related.map(([index,slug,title,text])=><Link className="ai-related-card" to={'/learning-areas/'+slug} key={slug}><StationArt index={index}/><div><h3>{title}</h3><p>{text}</p></div><Icon name="arrow"/></Link>)}</div><div className="ai-progression"><h3>Find the right learning journey.</h3><div>{['3–5','6–7','8–9'].map((band,index)=><Link className="button outline" to={'/programs?grade='+index} key={band}><span>Grades {band}</span><Icon name="arrow"/></Link>)}</div></div></div></section>
 </div>;
}
