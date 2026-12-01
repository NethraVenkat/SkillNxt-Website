import React from 'react';
import { Link } from 'react-router-dom';
import { areas, approach, faqs } from './content';
import './future.css';

const areaSummaries = [
  'Explore coding, AI awareness and responsible digital skills.',
  'Build, test and improve models through hands-on STEM.',
  'Speak with confidence, listen well and lead together.',
  'Learn to save, budget and make informed choices.',
  'Spot everyday problems and turn ideas into value.',
  'Build empathy, resilience and adaptability.'
];
const skills = [
  ['💡', 'Think Creatively', 'Encourage curiosity, imagination and innovative thinking.'],
  ['⚙️', 'Solve Real Problems', 'Turn concepts into practical solutions through hands-on projects.'],
  ['💬', 'Communicate with Confidence', 'Develop speaking, collaboration and presentation skills.'],
  ['🏆', 'Create What’s Next', 'Explore enterprise, financial awareness and innovation.']
];
export const pageArt = {
  about: 'future-about.webp',
  schools: 'future-schools.webp',
  parents: 'future-parents.webp'
};

export function FutureAreas() {
  return <div className="future-areas">{areas.map(([slug, title], index) =>
    <Link key={slug} to={'/learning-areas/' + slug} className={'future-area area-tone-' + index}>
      <div><h3>{title}</h3><p>{areaSummaries[index]}</p></div>
      <img className="future-area-art" src={'/future-area-' + index + '.webp'} alt="" width="96" height="96" loading="lazy"/>
      <span className="future-arrow" aria-hidden="true">→</span>
    </Link>
  )}</div>;
}

export default function FutureHome({ ContactForm }) {
  return <div className="future-home">
    <section className="future-hero">
      <div className="shell future-hero-inner">
        <div className="future-hero-copy">
          <span className="future-pill">Career Readiness Program</span>
          <h1>The Future Won’t Wait.<br/><em>Let’s Prepare Them.</em></h1>
          <p>SkillNxT equips students with the skills, mindset and confidence to think creatively, solve problems, communicate effectively and adapt to an ever-changing world.</p>
          <div className="future-actions">
            <Link className="button" to="/contact">Partner with SkillNxT <span aria-hidden="true">→</span></Link>
            <Link className="button outline" to="/programs">Explore the Program</Link>
          </div>
          <ul className="future-hero-facts">
            <li><span aria-hidden="true">✦</span>Grades 3–9</li>
            <li><span aria-hidden="true">◈</span>Six learning areas</li>
            <li><span aria-hidden="true">↗</span>Hands-on projects</li>
          </ul>
        </div>
        <img className="future-hero-art" src="/future-hero.webp" alt="Students working together to build a robot" width="1200" height="800" fetchPriority="high"/>
      </div>
    </section>

    <div className="shell future-stack">
      <section className="future-capabilities" aria-labelledby="beyond-textbooks">
        <h2 id="beyond-textbooks">Beyond textbooks.<br/><em>Into the future.</em></h2>
        {skills.map(([icon,title,body]) => <article key={title}><span aria-hidden="true">{icon}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}
      </section>

      <section aria-labelledby="future-learning">
        <div className="future-section-title"><h2 id="future-learning">Our Learning Areas</h2><p>Six interconnected areas that help children develop a broader skill set.</p></div>
        <FutureAreas/>
      </section>

      <div className="future-feature-row">
        <section className="future-about">
          <img src="/future-about.webp" alt="A student thinking about what she could create" width="900" height="600" loading="lazy"/>
          <div><span className="future-pill">About SkillNxT</span><h2>Preparing Children for a Future We Cannot Predict.</h2><p>We bring together technology, communication, financial literacy, entrepreneurship and creative problem-solving so children can discover their strengths and build skills for life.</p><Link className="button" to="/about">Learn more →</Link></div>
        </section>
        <section className="future-impact">
          <span className="future-pill">Our Impact</span><h2>Skills That Grow with Every Experience.</h2>
          <p>Projects, presentations and reflection help schools see how students’ skills develop over time.</p>
          <ul><li>Project portfolios</li><li>Activity-based rubrics</li><li>Reflection and goal-setting</li></ul>
          <Link to="/impact">See how learning is observed →</Link>
        </section>
      </div>

      <div className="future-feature-row future-feature-equal">
        <section className="future-cinema future-approach">
          <span className="future-pill">Our Approach</span>
          <h2>Less Passive Learning.<br/>More Purposeful Doing.</h2>
          <p>Students explore ideas, experiment, learn from mistakes and discover solutions together.</p>
          <ol>{approach.map(([label],index)=><li key={label}><span aria-hidden="true">{['◇','✦','◎','↗'][index]}</span>{label}</li>)}</ol>
          <Link to="/programs">See how students learn →</Link>
        </section>
        <section className="future-cinema future-schools">
          <span className="future-pill">For Schools</span>
          <h2>Make Future-Ready Learning Part of Your School.</h2>
          <p>Bring structured, age-appropriate skill development into the classroom through practical activities and projects.</p>
          <Link className="button" to="/schools">Explore school partnerships →</Link>
        </section>
      </div>

      <div className="future-feature-row future-feature-equal">
        <section className="future-parents">
          <div><span className="future-pill">For Parents</span><h2>Give Your Child the Confidence to Use What They Learn.</h2><p>Give children opportunities to express ideas, explore technology, and solve problems with others.</p><Link className="button" to="/parents">Explore the parent guide →</Link></div>
          <img src="/future-parents.webp" alt="A parent and child working on an activity together" width="900" height="600" loading="lazy"/>
        </section>
        <section className="future-beyond">
          <span className="future-pill">Beyond the Classroom</span>
          <h2>Connecting Learning with the Real World.</h2>
          <p>Explore student showcases, inter-school challenges and project demonstrations. Opportunities depend on the school’s plan and available partnerships.</p>
          <Link className="button" to="/beyond-the-classroom">Explore opportunities →</Link>
        </section>
      </div>

      <section className="future-practice">
        <div><span className="future-pill">Try an activity</span><h2>Make a decision. See what changes.</h2><p>Plan a school-fair route, hand it to a teammate to test, then use their feedback to revise it.</p></div>
        <Link className="button" to="/challenge">Try the School Fair Challenge →</Link>
      </section>

      <div className="future-feature-row future-feature-equal future-bottom">
        <section className="future-faq">
          <h2>FAQs</h2><p>Quick answers about SkillNxT.</p>
          {faqs.slice(0,4).map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
          <Link className="button outline" to="/faq">View all FAQs →</Link>
        </section>
        <section className="future-contact"><h2>Contact Us</h2><p>Let’s build a future together.</p><ContactForm compact /></section>
      </div>
      <section className="future-banner"><div><h2>Tomorrow Is Unwritten. Let’s Prepare Them.</h2><p>Preparing Minds for What’s Next.</p></div><Link className="button" to="/contact">Connect with SkillNxT →</Link></section>
    </div>
  </div>;
}

