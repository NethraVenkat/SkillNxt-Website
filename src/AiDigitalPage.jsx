import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import Icon from './ProgramIcon';
import AiWorkstation from './AiWorkstation';
import StationArt from './LearningStationArt';
import LearningScene from './experiences/LearningScene';
import {materials,sortingResult} from './experiences/learningLogic';
import useLearningViewport from './experiences/useLearningViewport';
import './ai-digital-page.css';

const collection='/learning-areas?station=0#learning-collection';
const related=[['robotics-stem-innovation','Robotics, STEM & Innovation','Bring ideas to life through engineering, experimentation and creative problem-solving.','build'],['communication-leadership','Communication & Leadership','Develop the confidence to express ideas, collaborate and lead effectively.','speak']];
const stages=[['3 to 5','Discover & Explore'],['6 to 7','Build & Experiment'],['8 to 9','Apply & Innovate']];

function SortingSimulator(){
 const [rule,setRule]=useState('Paper'),[item,setItem]=useState('Plastic'),[run,setRun]=useState(0),[playing,setPlaying]=useState(false),[done,setDone]=useState(false),[annotations,setAnnotations]=useState(false);
 const destination=sortingResult(rule,item),complete=useCallback(()=>{setPlaying(false);setDone(true);},[]);
 const clear=()=>{setRun(value=>value+1);setPlaying(false);setDone(false);};
 const start=()=>{if(playing)return;setRun(value=>value+1);setDone(false);setPlaying(true);};
 const reset=()=>{setRule('Paper');setItem('Plastic');clear();};
 const title=playing?'Checking the Material':!done?'Ready to Sort':destination==='matched'?'Material Matches the Rule':destination==='other'?'Material Does Not Match':'Manual Review Required';
 const explanation=playing?'The machine is applying the selected material rule.':!done?'Start a test to see where the material goes.':destination==='manual'?'An unknown material needs a person to identify it before the rule can be applied.':destination==='matched'?item+' matches the '+rule.toLowerCase()+' rule and moves to the Match tray.':item+' does not match the '+rule.toLowerCase()+' rule and moves to the No Match tray.';
 return <div className="ai-simulator" data-running={playing}>
   <div className="ai-controls">
     <div className="ai-control-heading"><h3>Smart Sorting Simulator</h3><p>Choose a material rule, select a test material and watch the machine make its decision.</p></div>
     <label className="ai-rule">Sorting Rule<select value={rule} onChange={event=>{setRule(event.target.value);clear();}}>{materials.slice(0,3).map(name=><option key={name}>{name}</option>)}</select></label>
     <fieldset className="ai-materials"><legend>Test Material</legend><div>{materials.map((name,index)=><button type="button" key={name} aria-pressed={item===name} onClick={()=>{setItem(name);clear();}}><span className={'ai-material ai-material-'+index} aria-hidden="true"/>{name}</button>)}</div></fieldset>
     <div className="ai-actions"><button type="button" className="button ai-button" onClick={start} disabled={playing}>Start Sorting <Icon name="arrow"/></button><button type="button" className="ai-reset" onClick={reset}>Reset</button></div>
     <label className="ai-annotation-toggle"><input type="checkbox" checked={annotations} onChange={event=>setAnnotations(event.target.checked)}/>Show machine labels</label>
   </div>
   <div className="ai-machine" data-annotations={annotations}>
     <LearningScene kind="sort" state={{rule,item,run,playing,done}} onComplete={complete} label="Interactive three-dimensional sorting machine: material enters a roller conveyor, passes a rule check and moves to its result tray"/>
     <div className="ai-destinations" aria-label="Sorting outcomes">{[['matched','Match'],['other','No Match'],['manual','Manual Check']].map(([value,text])=><span key={value} data-active={done&&destination===value}>{done&&destination===value&&<Icon name="check"/>}{text}</span>)}</div>
     <div className="ai-result" role="status" aria-live="polite" data-result={done?destination:'ready'}><strong>{title}</strong><p>{explanation}</p></div>
   </div>
 </div>;
}

export default function AiDigitalPage(){
 const page=useRef(null);useLearningViewport(page);
 useEffect(()=>{
  let frame,cancelled=false;
  if(location.hash==='#skill-lab')document.fonts.ready.then(()=>{frame=requestAnimationFrame(()=>{if(!cancelled)document.getElementById('skill-lab')?.scrollIntoView({block:'start',behavior:'instant'});});});
  return()=>{cancelled=true;cancelAnimationFrame(frame);};
 },[]);
 return <div className="ai-detail" ref={page}>
  <section className="ai-hero" data-ai-screen="hero" data-ls-section aria-labelledby="ai-title"><div className="shell ai-hero-inner ai-reveal ls-reveal"><div className="ai-hero-copy"><Link className="ai-back" to={collection}><Icon name="previous"/>All learning areas</Link><h1 id="ai-title">AI, Coding &amp; <em>Digital Skills</em></h1><p>Prepare students for a world shaped by technology. Develop logical thinking, coding skills, AI awareness and the confidence to create digital solutions.</p><ul className="ai-themes"><li><Icon name="digital"/>Artificial Intelligence</li><li><Icon name="build"/>Coding &amp; Logical Thinking</li><li><Icon name="create"/>Responsible Digital Skills</li></ul><div className="ai-hero-actions"><a className="button ai-button" href="#skill-lab">Explore Interactive Demo <Icon name="arrow"/></a><Link className="ai-link" to={collection}>Explore All Learning Areas <Icon name="arrow"/></Link></div></div><AiWorkstation/></div></section>
  <section className="ai-lab" id="skill-lab" data-ai-screen="lab" data-ls-section aria-labelledby="ai-lab-title"><div className="shell ai-reveal ls-reveal"><div className="ai-heading"><h2 id="ai-lab-title">See Technology in Action.</h2><p>Explore how a simple coding rule can help a machine recognise and sort materials.</p></div><SortingSimulator/></div></section>
  <section className="ai-related" data-ai-screen="related" aria-labelledby="ai-related-title"><div className="shell ai-reveal ls-reveal"><div className="ai-heading"><h2 id="ai-related-title">Continue Your Learning Journey</h2></div><div className="ai-related-grid">{related.map(([slug,title,text],index)=><Link to={'/learning-areas/'+slug} className="ai-related-card" key={slug}><StationArt index={index+1}/><div><h3>{title}</h3><p>{text}</p></div><Icon name="arrow"/></Link>)}</div><div className="ai-progression"><h3>Learning Across Grade Levels</h3><div>{stages.map(([grade,title],index)=><Link className="button outline" to={'/programs?grade='+index} key={grade} title={title}><span>Grades {grade.replace(' to ','–')}</span><Icon name="arrow"/></Link>)}</div></div></div></section>
 </div>;
}
