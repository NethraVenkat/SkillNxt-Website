import React from 'react';
import { LearningScene } from './LearningArt';
import './learning-cover.css';

const subjects=['Digital & AI','Robotics & STEM','Communication','Financial literacy','Entrepreneurship','Life skills'];

export default function LearningCover({active,onSelect,heroRef}){
 return <section className="learning-cover" ref={heroRef}>
  <div className="learning-cover-art"><LearningScene index={4}/></div>
  <div className="shell learning-cover-inner"><div className="learning-cover-copy"><p className="nx-label">Six learning areas / Grades 3–9</p><h1>Every kind of potential<br/><em>belongs here.</em></h1><p>There’s more than one way to think, contribute or create. Explore a curriculum that gives different strengths room to develop together.</p><nav className="learning-cover-subjects" aria-label="Start with a learning area">{subjects.map((subject,i)=><a key={subject} href="#learning-collection" aria-current={active===i?'true':undefined} onClick={()=>onSelect(i)}>{subject}</a>)}</nav><a className="button" href="#learning-collection">Open the interactive studio</a><span className="learning-cover-note">One connected program. Many ways to participate.</span></div></div>
  <div className="shell learning-cover-caption"><span>Learning is something students do.</span><span>Illustrative project scene</span></div>
 </section>;
}
