import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { areas, areaCopy, approach, faqs } from './content';
import { TypeLine, FlipCard } from './Interactive';
import './future.css';
import './motion.css';
import useReveal from './useReveal';
import HomePartners from './HomePartners';
import Icon from './Icon';
import { trackEvent } from './analytics';
import {HomeFaq, ReadinessScene, useSurfaceDepth} from './HomePremium';

const skills = [
  ['idea', 'Think Creatively', 'Explore ideas, ask better questions and discover new possibilities.', 'Designs a new use for everyday waste and sketches three versions before picking one.'],
  ['build', 'Solve Real Problems', 'Apply knowledge to practical challenges and build working solutions.', 'Builds a model, tests it, finds what fails and fixes it.'],
  ['speak', 'Communicate with Confidence', 'Express ideas clearly, listen actively and collaborate effectively.', 'Presents a project to the class and answers questions about it.'],
  ['trophy', 'Turn Ideas into Action', 'Develop ideas, experiment with possibilities and create something meaningful.', 'Spots a problem at school, plans a solution and pitches it on a budget.']
];
export const pageArt = {
  about: 'future-about.webp',
  schools: 'future-schools.webp',
  parents: 'future-parents.webp'
};

export function FutureAreas({ show = null }) {
  return <div className="future-areas">{areas.map(([slug, title], index) =>
    <Link key={slug} to={'/learning-areas/' + slug} className={'future-area area-tone-' + index + (show ? (show.includes(index) ? ' is-match' : ' is-dim') : '')}>
      <div><h3>{title}</h3><p>{areaCopy[index][0]}</p></div>
      <img className="future-area-art" src={'/future-area-' + index + '.webp'} alt="" width="96" height="96" loading="lazy"/>
      <span className="future-arrow" aria-hidden="true">→</span>
      <span className="area-try" aria-hidden="true"><b>Try this</b><span>{areaCopy[index][1]}</span><i>Open {title} →</i></span>
    </Link>
  )}</div>;
}

export default function FutureHome({ ContactForm }) {
  const home = useRef(null);
  useSurfaceDepth(home);
  useReveal(home, {
    items: '.future-section-title, .future-feature-row > section, .future-practice, .future-banner',
    groups: '.future-capabilities, .future-areas'
  });
  return <div className="future-home" ref={home}>
    <HomePartners/>
    <section className="future-hero">
      <div className="shell future-hero-inner">
        <div className="future-hero-copy">
          <span className="future-pill">Career Readiness Program · Grades 3–9</span>
          <h1 className="hero-long"><span className="hl-line"><span>Tomorrow’s Jobs</span> <span>Don’t Exist Yet.</span></span><em><TypeLine text="Let’s Raise the Children Who’ll Create Them."/></em></h1>
          <p>SkillNxT builds the creativity, confidence and real-world skills children need to shape the future, not just fit into it.</p>
          <div className="future-actions">
            <Link className="button" to="/contact" onClick={()=>trackEvent('hero_cta_click',{action:'partnership'})}>Partner with SkillNxT <span aria-hidden="true">→</span></Link>
            <a className="button outline" href="#beyond-textbooks" onClick={()=>trackEvent('hero_cta_click',{action:'programs'})}>See How It Works</a>
          </div>
          <ul className="future-hero-facts">
            <li><span aria-hidden="true">✦</span>Grades 3–9</li>
            <li><span aria-hidden="true">◈</span>Six connected skill areas</li>
            <li><span aria-hidden="true">↗</span>Learning by doing</li>
          </ul>
        </div>
        <figure className="future-hero-figure"><img className="future-hero-art" src="/future-hero-900.webp" srcSet="/future-hero-420.webp 420w, /future-hero-600.webp 600w, /future-hero-720.webp 720w, /future-hero-900.webp 900w, /future-hero.webp 1440w" sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 48px), 50vw" alt="Illustration of students working together to build a robot" width="1200" height="800" fetchPriority="high"/></figure>
      </div>
    </section>

    <div className="future-stack">
      <section id="beyond-textbooks" className="learning-ecosystem" aria-labelledby="beyond-textbooks-title">
        <h2 id="beyond-textbooks-title">Beyond Textbooks.<br/><em>Into the Future.</em></h2>
        <div className="future-capabilities">
        {skills.map(([icon, title, front, back], index) => <FlipCard key={title} visual={index} icon={<Icon name={icon}/>} title={title} front={front} back={back}/>)}
        </div>
        <div className="future-section-title"><h2 id="future-learning">Six Skills. One Connected Journey.</h2><p>Every project uses more than one skill, just like real life.</p></div>
        <FutureAreas/>
      </section>

      <div className="future-feature-row">
        <section className="future-about">
          <img src="/future-about.webp" alt="Illustration of a student imagining what she could create" width="900" height="600" loading="lazy"/>
          <div><span className="future-pill">About SkillNxT</span><h2>School Gets Them Exam-Ready. We Help Them Get Future-Ready.</h2><p>We don’t know what tomorrow’s jobs will be. But we know what the people who create them can do: think for themselves, work with others, adapt and turn ideas into action.</p><Link className="button" to="/about">Discover our purpose</Link></div>
        </section>
        <section className="future-impact">
          <span className="future-pill">Our Impact</span><h2>Growth You Can See, Not Just Grades You Can Count.</h2>
          <p>Skills grow over time. SkillNxT makes that growth visible through work students are proud of.</p>
          <ul><li>Project portfolios</li><li>Activity rubrics</li><li>Presentations</li><li>Reflection and goals</li></ul>
          <Link to="/impact">See a sample portfolio →</Link>
        </section>
      </div>

      <div className="future-feature-row future-feature-equal">
        <section className="future-cinema future-approach">
          <span className="future-pill">Our Approach</span>
          <h2>Less Listening.<br/>More Doing.</h2>
          <p>Every SkillNxT session follows four steps. Follow an illustrative project through them: designing a water-saving planter.</p>
          <ol>{approach.map(([label],index)=><li key={label}><span aria-hidden="true">{<Icon name={['search','create','collaborate','reflect'][index]}/>} </span>{label}</li>)}</ol>
          <Link to="/programs#learning-rhythm">See the four steps in action →</Link>
        </section>
        <section className="future-cinema future-schools">
          <span className="future-pill">For Schools</span>
          <h2>Make Your School the One Parents Talk About.</h2>
          <p>Parents today want more than marks. SkillNxT gives your school a structured, ready-to-run future-skills program that fits your timetable.</p>
          <Link className="button" to="/schools#partnership">How a partnership works →</Link>
        </section>
      </div>

      <div className="future-feature-row future-feature-equal">
        <section className="future-parents">
          <div><span className="future-pill">For Parents</span><h2>Give Your Child More Than Marks.</h2><p>Every child has ideas. SkillNxT helps them speak up, build things, understand money and work with others.</p><Link className="button" to="/parents#parent-conversations">Questions to ask your child tonight →</Link></div>
          <img src="/future-parents.webp" alt="Illustration of a parent and child exploring an activity together" width="900" height="600" loading="lazy"/>
        </section>
        <section className="future-beyond">
          <span className="future-pill">Beyond the Classroom</span>
          <h2>Where Classroom Ideas Meet the Real World.</h2>
          <p>Some of the best learning happens outside the classroom. Activities depend on each school’s plan and available partnerships.</p>
          <ul className="beyond-chips">
            {[['trophy', 'Showcases'], ['collaborate', 'Inter-school challenges'], ['demo', 'Project demos'], ['industry', 'Industry interactions'], ['visit', 'Educational visits']].map(([icon, t],index) =>
              <li key={t}><Link to={'/beyond-the-classroom?experience='+['showcases','challenges','demos','industry','visits'][index]+'#opportunities'}><Icon name={icon}/>{t}</Link></li>)}
          </ul>
          <Link className="button" to="/beyond-the-classroom#opportunities">Explore opportunities →</Link>
        </section>
      </div>

      <div className="future-feature-row future-feature-equal future-bottom">
        <section className="future-faq">
          <h2>Questions? We’ve Got Answers.</h2><p>Quick answers about SkillNxT.</p>
          <HomeFaq items={faqs}/>
          <div className="home-faq-more"><div><strong>Still have a question?</strong><span>Search every answer, or ask us directly.</span></div><Link className="button outline" to="/faq">Search FAQs →</Link></div>
        </section>
        <section className="future-contact"><h2>Let’s Build the Future Together.</h2><p>Tell us about your school and the grades you’d like to support.</p><ContactForm compact /></section>
      </div>
      <section className="future-banner"><div className="readiness-copy"><h2>The Future Won’t Wait.<br/>Let’s Prepare Them.</h2><p>Together, let’s give children the skills to think, adapt, create and lead.</p><p className="banner-tag">SkillNxT: Preparing Minds for What’s Next.</p></div><ReadinessScene/><Link className="button" to="/contact">Connect with SkillNxT <span aria-hidden="true">↗</span></Link></section>
    </div>
  </div>;
}
