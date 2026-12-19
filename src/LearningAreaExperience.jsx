import LifeSkillsPage from './LifeSkillsPage';
import CommunicationPage from './CommunicationPage';
import EntrepreneurshipPage from './EntrepreneurshipPage';
import FinancialLiteracyPage from './FinancialLiteracyPage';
import AiDigitalPage from './AiDigitalPage';
import RoboticsPage from './RoboticsPage';
import React,{useRef} from 'react';
import {Link} from 'react-router-dom';
import {areas,areaGuides,grades} from './content';
import Icon from './ProgramIcon';
import LearningScene from './experiences/LearningScene';
import LearningWorldLabs from './experiences/LearningWorldLabs';
import useLearningViewport from './experiences/useLearningViewport';
import './learning-world.css';
import './learning-discovery.css';
import './learning-refinement.css';

const kinds=['sort','fit','communication','finance','idea','team'];
const connections=[
 'Coding helps the fair team organise sorting decisions using clear, testable conditions.',
 'Engineering helps the fair team compare dimensions before building a physical sorting opening.',
 'Communication helps visitors find the sorting station and understand the next step.',
 'Financial literacy helps the fair team plan materials within its sample budget.',
 'Entrepreneurship helps the fair team explain who a useful solution serves and what it needs.',
 'Life skills help teammates work through different priorities and plan a shared next step.'
];
function StandardLearningAreaExperience({index}){return index===1?<RoboticsPage/>:index===2?<CommunicationPage/>:index===3?<FinancialLiteracyPage/>:index===4?<EntrepreneurshipPage/>:index===5?<LifeSkillsPage/>:<ExistingLearningArea index={index}/>;}
function ExistingLearningArea({index}){
 const page=useRef(null);useLearningViewport(page);const [,title,tag,body]=areas[index],guide=areaGuides[index];
 return <div className="learning-discovery ls-area-page" ref={page}>
  <section className="ls-area-hero ls-boundary" data-ls-section><div className="ls-reveal"><Link className="ls-back" to={'/learning-areas?station='+index+'#learning-collection'}><Icon name="previous"/> All learning areas</Link><div className="ls-area-hero-grid"><div><p className="ls-kicker">{tag}</p><h1>{title}</h1><p>{body}</p><a className="button" href="#skill-lab">Step into the skill lab <Icon name="arrow"/></a></div><LearningScene kind={"hero-"+index} state={{rule:'Paper',item:'Plastic',gap:8,object:'Paper cup',counts:[1,1,0],choice:null,completed:[true,true,false,false]}} label={'Miniature '+title.toLowerCase()+' workspace'}/></div></div></section>
  <section className="ls-area-lab ls-boundary" id="skill-lab" data-ls-section><div className="ls-reveal"><div className="ls-area-brief"><p className="ls-kicker">The skill lab</p><h2>{guide.challenge}</h2><p>{guide.context}</p><details><summary>A useful first step</summary><p>{guide.hint}</p><ol>{guide.steps.map(step=><li key={step}>{step}</li>)}</ol></details></div><LearningWorldLabs key={index} index={index} context="embedded"/><p className="ls-project-connection">{connections[index]} <Link to={'/learning-areas?station='+index+'#learning-collection'}>Return to the shared studio <Icon name="arrow"/></Link></p></div></section>
  <section className="ls-related ls-boundary" data-ls-section><div className="ls-reveal"><p className="ls-kicker">Keep the curiosity going</p><h2>There’s another side to every idea.</h2><div className="ls-related-grid">{[1,2].map(offset=>{const n=(index+offset)%6;return <Link key={n} to={'/learning-areas/'+areas[n][0]}><span>Another perspective</span><strong>{areas[n][1]}</strong><span>Explore area <Icon name="arrow"/></span></Link>;})}</div><div className="ls-grade-links"><h3>A progression for every stage</h3>{grades.map(([band],g)=><Link to={'/programs?grade='+g} key={band}>Grades {band}</Link>)}</div></div></section>
 </div>;
}

export default function LearningAreaExperience({index}){return index===0?<AiDigitalPage/>:<StandardLearningAreaExperience index={index}/>;}
