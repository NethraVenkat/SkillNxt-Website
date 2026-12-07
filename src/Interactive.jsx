import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './interactive.css';
import './motion.css';
import { useInView } from './useReveal';
import { areas, areaCopy } from './content';
import { Stack } from './Pages';

/* Hero line that types itself out. Screen readers get the whole sentence at once;
   visitors who prefer reduced motion see it fully, straight away. */
export function TypeLine({ text, delay = 650, speed = 34 }) {
  return <span className="type-line">
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">{[...text].map((ch, i) =>
      <span key={i} className="type-ch" style={{ animationDelay: (delay + i * speed) + 'ms' }}>{ch}</span>)}</span>
  </span>;
}

/* Skills strip: each card flips to show what a child actually does */
export function FlipCard({ icon, title, front, back }) {
  const [flipped, setFlipped] = useState(false);
  return <button type="button" className={'flip-card' + (flipped ? ' is-flipped' : '')} aria-pressed={flipped}
    onClick={() => setFlipped(!flipped)} aria-label={title + '. ' + (flipped ? back : front) + ' Tap to flip.'}>
    <span className="flip-inner" aria-hidden="true">
      <span className="flip-face flip-front"><span className="flip-icon">{icon}</span><span className="flip-body"><strong>{title}</strong><small>{front}</small></span><i className="flip-cue">See it in action ↻</i></span>
      <span className="flip-face flip-back"><em>What your child does</em><small>{back}</small></span>
    </span>
  </button>;
}

/* About: exam-ready vs future-ready */
const examRows = [
  ['Knows the formula', 'Uses it to solve a real problem'],
  ['Writes the right answer', 'Explains and defends their thinking'],
  ['Works alone on a test', 'Works in a team on a project'],
  ['Learns about money in a chapter', 'Plans a real budget and sticks to it'],
  ['Follows the steps', 'Invents a better way']
];
export function ExamToggle() {
  const [side, setSide] = useState(1);
  return <div className="exam-toggle">
    <div className="segmented" role="group" aria-label="Compare">
      <button type="button" aria-pressed={side === 0} onClick={() => setSide(0)}>Exam-ready <small>what school builds</small></button>
      <button type="button" aria-pressed={side === 1} onClick={() => setSide(1)}>Future-ready <small>what SkillNxT adds</small></button>
    </div>
    <ul className={'exam-list side-' + side} aria-live="polite">
      {examRows.map(([a, b]) => <li key={a}><span className="exam-a">{a}</span><span className="exam-arrow" aria-hidden="true">→</span><span className="exam-b">{b}</span></li>)}
    </ul>
    <p className="exam-foot">Both matter. Together they make a complete learner.</p>
  </div>;
}

/* Programs: four steps, followed through one real project */
export function ApproachStepper({ steps }) {
  const [i, setI] = useState(0);
  return <div className="stepper">
    <ol className="stepper-tabs">
      {steps.map(([n], k) => <li key={n}><button type="button" aria-pressed={i === k} onClick={() => setI(k)}><span>{k + 1}</span>{n}</button></li>)}
    </ol>
    <div className="stepper-panel">
      <div className="stepper-progress" aria-hidden="true"><span style={{ width: ((i + 1) / steps.length * 100) + '%' }}/></div>
      <Stack active={i}>{steps.map(([name, tagline, what, project], k) => <div key={name}>
        <p className="eyebrow">Step {k + 1} of {steps.length}</p>
        <h3>{name}: {tagline}</h3>
        <p>{what}</p>
        <div className="stepper-project"><strong>In the school fair project</strong><p>{project}</p></div>
        <div className="stepper-nav">
          <button type="button" className="button outline" disabled={k === 0} tabIndex={i === k ? 0 : -1} onClick={() => setI(k - 1)}>← Previous</button>
          {k < steps.length - 1
            ? <button type="button" className="button" tabIndex={i === k ? 0 : -1} onClick={() => setI(k + 1)}>Next: {steps[k + 1][0]} →</button>
            : <Link className="button" tabIndex={i === k ? 0 : -1} to="/challenge">Try the full School Fair Challenge →</Link>}
        </div>
      </div>)}</Stack>
    </div>
  </div>;
}

/* Schools: how a partnership works */
const partnership = [
  ['Let’s talk', 'We understand your students, goals and timetable.'],
  ['We plan together', 'A program shaped around your grades and schedule.'],
  ['Students start building', 'Agree on the delivery arrangements, then begin the planned learning experiences.'],
  ['Everyone sees the growth', 'Choose appropriate ways to discuss participation, work and development.']
];
export function PartnershipSteps() {
  const list = useRef(null);
  const seen = useInView(list);
  return <ol className={'partner-steps' + (seen ? '' : ' is-waiting')} ref={list}>
    {partnership.map(([t, d], k) => <li key={t}><span className="partner-num">{k + 1}</span><h3>{t}</h3><p>{d}</p></li>)}
  </ol>;
}

/* Parents: questions to ask your child tonight */
const questions = [
  ['Technology', '“If you could build an app for our family, what would it do?”', 'Turns screen time into creator thinking.'],
  ['STEM', '“What’s something at home you’d redesign to work better?”', 'Builds an engineer’s eye for problems.'],
  ['Communication', '“What was the best question someone asked today?”', 'Values curiosity over right answers.'],
  ['Money', '“If you had ₹100 for the weekend, how would you plan it?”', 'Practises needs, wants and choices.'],
  ['Business', '“What problem at school would you love to fix?”', 'Plants the seed of a creator.'],
  ['Life skills', '“What went wrong today, and what did you try next?”', 'Makes mistakes part of learning.']
];
export function ParentQuestions() {
  const [i, setI] = useState(0);
  return <div className="parent-q">
    <Stack active={i} className="parent-q-card">{questions.map(([area, q, why]) => <div key={area}>
      <span className="future-pill">{area}</span>
      <p className="parent-q-text">{q}</p>
      <p className="parent-q-why"><strong>Why it helps:</strong> {why}</p>
    </div>)}</Stack>
    <div className="parent-q-controls">
      <div className="parent-q-chips" role="group" aria-label="Choose a skill area">
        {questions.map(([a], k) => <button type="button" key={a} aria-pressed={i === k} onClick={() => setI(k)}>{a}</button>)}
      </div>
      <button type="button" className="button" onClick={() => setI((i + 1) % questions.length)}>Another question ↻</button>
    </div>
  </div>;
}

/* Impact: a clearly labelled sample portfolio */
const portfolio = [
  ['Project', 'Sorting station, version 2', 'Version 1 sat beside the stalls and blocked the queue. Version 2 moved to the side path, with a sign where the paths split.'],
  ['Presentation', 'A 3-minute team pitch', 'The team explained their plan to classmates, including a ₹250 budget for materials and signs, and answered questions.'],
  ['Reflection', 'In the students’ words', '“Our first plan looked good on paper. Testing showed people missed the turn, so we added a sign.”'],
  ['Teacher’s note', 'What to build on', 'Explains choices clearly and listens to feedback. Next step: ask classmates for feedback earlier in the design.']
];
export function PortfolioSample() {
  const [i, setI] = useState(0);
  const [, heading, body] = portfolio[i];
  return <div className="portfolio">
    <div className="portfolio-head"><span className="portfolio-badge">Sample</span><span>Student portfolio · Grades 6–7 · School fair project · for illustration</span></div>
    <div className="tabs" role="group" aria-label="Portfolio section">
      {portfolio.map(([t], k) => <button type="button" key={t} aria-pressed={i === k} onClick={() => setI(k)}>{t}</button>)}
    </div>
    <div aria-live="polite"><h3>{heading}</h3><p>{body}</p></div>
  </div>;
}

/* FAQ with audience filters */
export function FaqFilter({ items }) {
  const [who, setWho] = useState('all');
  const shown = items.filter(([, , a]) => who === 'all' || a === 'all' || a === who);
  return <>
    <div className="faq-chips" role="group" aria-label="Show questions for">
      {[['all', 'All'], ['schools', 'For schools'], ['parents', 'For parents']].map(([k, t]) =>
        <button type="button" key={k} aria-pressed={who === k} onClick={() => setWho(k)}>{t}</button>)}
    </div>
    {shown.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
  </>;
}

/* Footer: back to the top of the page */
export function BackToTop() {
  const up = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return <button type="button" className="back-to-top" onClick={up} aria-label="Back to top"><span aria-hidden="true">↑</span></button>;
}

/* Footer: the six skill areas as glowing icons. Hover or focus one to see its promise;
   click to open the area. */
const shortNames = ['Coding & AI', 'Robotics', 'Communication', 'Money', 'Business', 'Life skills'];
export function FooterSkills() {
  const [i, setI] = useState(1);
  const [slug, title] = areas[i];
  return <div className="footer-skills">
    <ul className="footer-skill-row">
      {areas.map(([s, t], k) => <li key={s}>
        <Link to={'/learning-areas/' + s} className={'footer-skill' + (i === k ? ' is-on' : '')}
          onMouseEnter={() => setI(k)} onFocus={() => setI(k)} aria-label={t + ': ' + areaCopy[k][0]}>
          <span className="footer-skill-icon"><img src={'/future-area-' + k + '.webp'} alt="" width="96" height="96" loading="lazy"/></span>
          <span className="footer-skill-name">{shortNames[k]}</span>
        </Link>
      </li>)}
    </ul>
    <p className="footer-skill-caption" aria-hidden="true">
      <span className="cap-text"><strong className="cap-long">{title}</strong><strong className="cap-short">{shortNames[i]}</strong> “{areaCopy[i][0]}”</span><Link to={'/learning-areas/' + slug} tabIndex={-1}>Explore →</Link>
    </p>
  </div>;
}

/* About: a card that flips to show what the idea looks like in practice.
   Both faces share one grid cell, so the card never changes size. */
export function InfoFlip({ title, front, backTitle, back }) {
  const [flipped, setFlipped] = useState(false);
  return <button type="button" className={'info-flip' + (flipped ? ' is-flipped' : '')} aria-pressed={flipped}
    onClick={() => setFlipped(!flipped)} aria-label={title + '. ' + (flipped ? back : front) + ' Press to flip.'}>
    <span className="info-flip-inner" aria-hidden="true">
      <span className="info-face info-front"><strong>{title}</strong><span>{front}</span><em>Tap to see it in practice ↻</em></span>
      <span className="info-face info-back"><strong>{backTitle}</strong><span>{back}</span><em>Tap to flip back ↻</em></span>
    </span>
  </button>;
}

/* About: three beliefs that glow on hover; the explanation sits in a fixed one-line caption */
const beliefs = [
  ['🛠️', 'Learn by doing', 'Children understand more when they build, test and explain.'],
  ['🗣️', 'Every child has a voice', 'Confidence grows when ideas are heard and questioned kindly.'],
  ['🔁', 'Mistakes are data', 'A failed test is the start of version 2, not the end.']
];
export function BeliefChips() {
  const [i, setI] = useState(0);
  return <div className="beliefs">
    <ul className="belief-row">
      {beliefs.map(([icon, t, d], k) => <li key={t}>
        <button type="button" className={'belief-chip' + (i === k ? ' is-on' : '')} aria-pressed={i === k}
          onMouseEnter={() => setI(k)} onFocus={() => setI(k)} onClick={() => setI(k)}>
          <span aria-hidden="true">{icon}</span>{t}
        </button>
        <span className="belief-mobile">{d}</span>
      </li>)}
    </ul>
    <p className="belief-caption" aria-live="polite">{beliefs[i][2]}</p>
  </div>;
}

/* About: exam-ready vs future-ready as two panels. Hovering or focusing a row lights up its pair. */
export function VersusPanels() {
  const [on, setOn] = useState(-1);
  const side = (k, cls, icon, title, sub) => <div className={'vs-panel ' + cls}>
    <div className="vs-head"><span className="vs-icon" aria-hidden="true">{icon}</span><div><strong>{title}</strong><small>{sub}</small></div></div>
    <ul>{examRows.map((r, j) => <li key={j} tabIndex={0} className={on === j ? 'is-on' : ''}
      onMouseEnter={() => setOn(j)} onMouseLeave={() => setOn(-1)} onFocus={() => setOn(j)} onBlur={() => setOn(-1)}>{r[k]}</li>)}</ul>
  </div>;
  return <div className="versus">
    {side(0, 'vs-exam', '📘', 'Exam-ready', 'What school builds')}
    <span className="vs-plus" aria-hidden="true">+</span>
    {side(1, 'vs-future', '🚀', 'Future-ready', 'What SkillNxT adds')}
  </div>;
}

/* About: three belief cards with a soft spotlight that follows the pointer (background only, nothing moves) */
export function BeliefCards() {
  const glow = e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', (e.clientX - r.left) + 'px'); e.currentTarget.style.setProperty('--my', (e.clientY - r.top) + 'px'); };
  return <ol className="belief-cards">
    {beliefs.map(([icon, t, d], k) => <li key={t} className="belief-card" tabIndex={0} onMouseMove={glow}>
      <span className="belief-num" aria-hidden="true">0{k + 1}</span>
      <span className="belief-icon" aria-hidden="true">{icon}</span>
      <h3>{t}</h3><p>{d}</p>
    </li>)}
  </ol>;
}
