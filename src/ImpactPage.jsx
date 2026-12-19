import React, {useEffect, useRef} from 'react';
import {Link, useLocation} from 'react-router-dom';
import useReveal from './useReveal';
import {OutcomeVisual, ConnectedMindset, Arrow} from './impact/OutcomeVisual';
import './impact/impact.css';

const outcomes = [
  {title:'AI-Ready Innovators', description:'Students who understand artificial intelligence, use emerging technologies responsibly and create digital solutions.', capabilities:['AI literacy','Digital fluency','Computational thinking']},
  {title:'Technology-Driven Problem Solvers', description:'Students who apply engineering, technology and logical thinking to real-world challenges.', capabilities:['Engineering mindset','Analytical thinking','Practical innovation']},
  {title:'Confident Communicators & Leaders', description:'Students who express ideas clearly, influence positively, collaborate and take initiative.', capabilities:['Communication','Leadership','Collaboration']},
  {title:'Financially Informed Decision-Makers', description:'Students who understand money, manage resources responsibly and make informed financial choices.', capabilities:['Financial awareness','Resource management','Responsible decision-making']},
  {title:'Entrepreneurial Thinkers & Future Business Leaders', description:'Students who identify opportunities, understand market needs and turn ideas into valuable solutions.', capabilities:['Opportunity recognition','Business mindset','Value creation']},
  {title:'Emotionally Intelligent Individuals', description:'Students who manage emotions, build relationships, overcome setbacks and adapt to changing environments.', capabilities:['Self-awareness','Empathy','Resilience']}
];
const stages = [
  ['3–5','Discover & Explore','Curious & Confident Learners','Develop curiosity, creativity, communication and confidence in exploring new ideas.'],
  ['6–7','Build & Experiment','Independent & Capable Thinkers','Strengthen analytical thinking, collaboration, technology skills and responsible decision-making.'],
  ['8–9','Apply & Innovate','Innovative & Future-Ready Individuals','Apply knowledge more independently, develop entrepreneurial thinking and take greater responsibility for decisions and outcomes.']
];

export default function ImpactPage() {
  const root=useRef(null), {hash}=useLocation();
  useReveal(root,{items:'.io-reveal',repeat:true});
  useEffect(()=>{
    const sections=[...root.current.querySelectorAll('[data-impact-screen]')];
    const measure=()=>{
      const header=document.querySelector('.site-header')?.getBoundingClientRect().height||77;
      sections.forEach(section=>section.classList.toggle('io-fits',section.getBoundingClientRect().height<=innerHeight-header+1));
    };
    const observer=new ResizeObserver(measure);sections.forEach(section=>observer.observe(section));
    window.addEventListener('resize',measure);measure();
    return()=>{observer.disconnect();window.removeEventListener('resize',measure);};
  },[]);
  // Keep the new Impact metadata local to this route. Other routes retain their
  // existing shared metadata implementation, including on browser navigation.
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      const title='Student Outcomes & Future Readiness | SkillNxT';
      const description='Discover the six intended student outcomes of the SkillNxT Career Readiness Program: technological competence, leadership, financial awareness, entrepreneurship and emotional intelligence.';
      document.title=title;
      for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])document.querySelector(selector)?.setAttribute('content',description);
      for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]'])document.querySelector(selector)?.setAttribute('content',title);
    });
    return()=>cancelAnimationFrame(frame);
  },[hash]);
  return <div className="impact-outcomes" ref={root}>
    <section className="io-hero" data-impact-screen aria-labelledby="impact-title">
      <div className="shell io-hero-grid">
        <div className="io-hero-copy"><p className="io-eyebrow">The SkillNxT Impact</p>
          <h1 id="impact-title">Preparing the Next Generation of <em>Innovators, Leaders and Entrepreneurs.</em></h1>
          <p className="io-lede">Beyond academic knowledge, SkillNxT equips students with the practical capabilities and mindset needed for their future careers, businesses and personal lives.</p>
          <a className="button io-button" href="#student-outcomes">Discover the Impact <Arrow/></a>
        </div>
        <figure className="io-hero-visual"><div className="io-portrait"><img src="/impact/learners-hero.webp" width="1200" height="1500" alt="Conceptual brand portrait of three young Indian learners in a sunlit courtyard." fetchPriority="high"/></div></figure>
      </div>
    </section>
    <section className="io-outcomes shell" id="student-outcomes" data-impact-screen aria-labelledby="outcomes-title">
      <div className="io-reveal">
        <div className="io-section-heading"><h2 id="outcomes-title">Future-Ready by Design.</h2><p>Six connected learning areas. Six essential capabilities for a changing world.</p></div>
        <div className="io-outcome-grid">{outcomes.map((outcome,index)=><article className="io-outcome-card" key={outcome.title}>
          <div className="io-card-heading"><h3>{outcome.title}</h3><OutcomeVisual kind={index}/></div>
          <p>{outcome.description}</p><ul aria-label="Core capabilities">{outcome.capabilities.map(capability=><li key={capability}>{capability}</li>)}</ul>
        </article>)}</div>
        <p className="io-intended">These capabilities represent the intended developmental outcomes of the SkillNxT Career Readiness Program.</p>
      </div>
    </section>
    <section className="io-connected" aria-labelledby="mindset-title" data-impact-screen>
      <div className="shell io-connected-grid io-reveal"><div><p className="io-eyebrow">One connected transformation</p><h2 id="mindset-title">More Than Knowledge.<br/><em>A Future-Ready Mindset.</em></h2><p>Technological competence, entrepreneurial thinking, financial awareness, leadership and emotional intelligence come together to prepare students for the opportunities and challenges ahead.</p></div><ConnectedMindset/></div>
    </section>
    <section className="io-growth shell" aria-labelledby="growth-title" data-impact-screen>
      <div className="io-reveal"><div className="io-section-heading"><h2 id="growth-title">Growing with Every Stage.</h2></div>
        <div className="io-stages">{stages.map(([grades,name,title,description],index)=><article className="io-stage" key={grades}><div className="io-stage-track"><span className="io-stage-dot" aria-hidden="true"/>{index<2&&<Arrow/>}</div><div className="io-stage-label"><span>Grades {grades}</span><span>{name}</span></div><h3>{title}</h3><p>{description}</p></article>)}</div>
      </div>
    </section>
    <section className="io-closing" aria-labelledby="impact-close-title">
      <div className="shell io-closing-grid io-reveal"><div className="io-closing-copy"><p className="io-eyebrow">The ultimate program outcome</p><h2 id="impact-close-title">Not Just Better Students.<br/><em>Better Prepared Individuals.</em></h2><p>Our Career Readiness Program is designed to prepare young people to think independently, embrace technology, identify opportunities, communicate confidently and approach the future with responsibility and purpose.</p><div className="io-closing-actions"><Link className="button io-button" to="/contact">Bring Future Readiness to Your School <Arrow/></Link><Link className="io-secondary" to="/programs">Explore the Program <Arrow/></Link></div></div><figure className="io-closing-visual"><img src="/impact/learners-future.webp" width="1400" height="1050" alt="Conceptual brand scene of young Indian learners looking toward an open, sunlit horizon." loading="lazy"/></figure></div>
    </section>
  </div>;
}
