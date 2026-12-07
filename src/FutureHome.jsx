import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { areas, areaCopy, approach, faqs } from './content';
import { TypeLine, FlipCard } from './Interactive';
import './future.css';
import './motion.css';
import useReveal from './useReveal';
import HomePartners from './HomePartners';

const skills = [
  ['💡', 'Think Creatively', 'Curiosity first, answers second.', 'Designs a new use for everyday waste and sketches three versions before picking one.'],
  ['⚙️', 'Solve Real Problems', 'Ideas become working solutions.', 'Builds a model, tests it, finds what fails and fixes it.'],
  ['💬', 'Communicate with Confidence', 'Every child gets a voice.', 'Presents a project to the class and answers questions about it.'],
  ['🏆', 'Create What’s Next', 'From idea to value.', 'Spots a problem at school, plans a solution and pitches it on a budget.']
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
          <h1 className="hero-long"><span className="hl-line">Tomorrow’s Jobs Don’t Exist Yet.</span><br/><em><TypeLine text="Let’s Raise the Children Who’ll Create Them."/></em></h1>
          <p>SkillNxT builds the creativity, confidence and real-world skills children need to shape the future, not just fit into it.</p>
          <div className="future-actions">
            <Link className="button" to="/contact">Partner with SkillNxT <span aria-hidden="true">→</span></Link>
            <Link className="button outline" to="/programs">See How It Works</Link>
          </div>
          <ul className="future-hero-facts">
            <li><span aria-hidden="true">✦</span>Grades 3–9</li>
            <li><span aria-hidden="true">◈</span>Six connected skill areas</li>
            <li><span aria-hidden="true">↗</span>Learning by doing</li>
          </ul>
        </div>
        <img className="future-hero-art" src="/future-hero.webp" alt="Students working together to build a robot" width="1200" height="800" fetchPriority="high"/>
      </div>
    </section>

    <div className="shell future-stack">
      <section className="future-capabilities" aria-labelledby="beyond-textbooks">
        <h2 id="beyond-textbooks">Beyond Textbooks.<br/><em>Into the Future.</em></h2>
        {skills.map(([icon, title, front, back]) => <FlipCard key={title} icon={icon} title={title} front={front} back={back}/>)}
      </section>

      <section aria-labelledby="future-learning">
        <div className="future-section-title"><h2 id="future-learning">Six Skills. One Connected Journey.</h2><p>Every project uses more than one skill, just like real life.</p></div>
        <FutureAreas/>
      </section>

      <div className="future-feature-row">
        <section className="future-about">
          <img src="/future-about.webp" alt="A student thinking about what she could create" width="900" height="600" loading="lazy"/>
          <div><span className="future-pill">About SkillNxT</span><h2>School Gets Them Exam-Ready. We Help Them Get Future-Ready.</h2><p>We don’t know what tomorrow’s jobs will be. But we know what the people who create them can do: think for themselves, work with others, adapt and turn ideas into action.</p><Link className="button" to="/about">Exam-ready vs future-ready →</Link></div>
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
          <p>Every SkillNxT session follows four steps. Follow one real project through them: making the school fair produce less waste.</p>
          <ol>{approach.map(([label],index)=><li key={label}><span aria-hidden="true">{['◇','✦','◎','↗'][index]}</span>{label}</li>)}</ol>
          <Link to="/programs">See the four steps in action →</Link>
        </section>
        <section className="future-cinema future-schools">
          <span className="future-pill">For Schools</span>
          <h2>Make Your School the One Parents Talk About.</h2>
          <p>Parents today want more than marks. SkillNxT gives your school a structured, ready-to-run future-skills program that fits your timetable.</p>
          <Link className="button" to="/schools">How a partnership works →</Link>
        </section>
      </div>

      <div className="future-feature-row future-feature-equal">
        <section className="future-parents">
          <div><span className="future-pill">For Parents</span><h2>Give Your Child More Than Marks.</h2><p>Every child has ideas. SkillNxT helps them speak up, build things, understand money and work with others.</p><Link className="button" to="/parents">Questions to ask your child tonight →</Link></div>
          <img src="/future-parents.webp" alt="A parent and child working on an activity together" width="900" height="600" loading="lazy"/>
        </section>
        <section className="future-beyond">
          <span className="future-pill">Beyond the Classroom</span>
          <h2>Where Classroom Ideas Meet the Real World.</h2>
          <p>Some of the best learning happens outside the classroom. Activities depend on each school’s plan and available partnerships.</p>
          <ul className="beyond-chips">
            {[['🏆', 'Showcases'], ['🤝', 'Inter-school challenges'], ['🎬', 'Project demos'], ['🏭', 'Industry interactions'], ['🚌', 'Educational visits']].map(([icon, t]) =>
              <li key={t}><Link to="/beyond-the-classroom"><span aria-hidden="true">{icon}</span>{t}</Link></li>)}
          </ul>
          <Link className="button" to="/beyond-the-classroom">Explore opportunities →</Link>
        </section>
      </div>

      <section className="future-practice">
        <div><span className="future-pill">Try an activity</span><h2>Make a decision. See what changes.</h2><p>Plan a school-fair route, hand it to a teammate to test, then use their feedback to revise it.</p></div>
        <Link className="button" to="/challenge">Try the School Fair Challenge →</Link>
      </section>

      <div className="future-feature-row future-feature-equal future-bottom">
        <section className="future-faq">
          <h2>Questions? We’ve Got Answers.</h2><p>Quick answers about SkillNxT.</p>
          <div className="home-faq-list">{faqs.map(([question,answer])=><details key={question} name="home-faq"><summary>{question}</summary><p>{answer}</p></details>)}</div>
          <div className="home-faq-more"><div><strong>Still have a question?</strong><span>Search every answer, or ask us directly.</span></div><Link className="button outline" to="/faq">Search FAQs →</Link></div>
        </section>
        <section className="future-contact"><h2>Let’s Build the Future Together.</h2><p>Tell us about your school and the grades you’d like to support.</p><ContactForm compact /></section>
      </div>
      <section className="future-banner"><div><h2>The Future Won’t Wait. Let’s Prepare Them.</h2><p>Together, let’s give children the skills to think, adapt, create and lead.</p><p className="banner-tag">SkillNxT — Preparing Minds for What’s Next.</p></div><Link className="button" to="/contact">Connect with SkillNxT →</Link></section>
    </div>
  </div>;
}
