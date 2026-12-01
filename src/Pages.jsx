import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { areas, areaCopy } from './content';
import './pages.css';

/* Several panels share one grid cell; only the active one is visible. The box is always as tall
   as the tallest panel, so switching never moves anything on the page. */
export function Stack({ active, children, className = '' }) {
  return <div className={'stack ' + className}>
    {React.Children.map(children, (child, k) => <div className={'stack-item' + (k === active ? ' is-on' : '')} aria-hidden={k !== active}>{child}</div>)}
  </div>;
}

/* ---------- Programs: grade-band cards that select the grade ---------- */
const gradeCards = [
  ['3–5', 'Discover & Explore', 'Curiosity and confidence through play: games, storytelling, creative tasks, simple coding and first ideas about money and technology.'],
  ['6–7', 'Build & Experiment', 'Structured thinking through hands-on challenges: coding, STEM projects, team presentations, budgeting and first business ideas.'],
  ['8–9', 'Apply & Innovate', 'Independent projects that solve real problems: technology activities, entrepreneurship challenges and leadership experiences.']
];
export function GradeCards({ chosen, onPick }) {
  return <div className="program-grade-grid grade-pick">
    {gradeCards.map(([g, t, d], k) => <button type="button" key={g} className={'grade-card' + (chosen === k ? ' is-on' : '')} aria-pressed={chosen === k} onClick={() => onPick(k)}>
      <span className="grade-badge">Grades {g}</span>
      <h3>{t}</h3>
      <p>{d}</p>
      <span className="grade-cta">{chosen === k ? '✓ Showing this band above' : 'Show this band ↑'}</span>
    </button>)}
  </div>;
}

/* ---------- Learning areas: filter that dims cards that don't match ---------- */
export const areaGroups = [['all', 'All six', null], ['tech', 'Tech', [0, 1]], ['people', 'People', [2, 5]], ['money', 'Money & ideas', [3, 4]]];
export function AreaFilter({ group, setGroup }) {
  return <div className="area-filter" role="group" aria-label="Filter learning areas">
    {areaGroups.map(([k, t]) => <button type="button" key={k} aria-pressed={group === k} onClick={() => setGroup(k)}>{t}</button>)}
  </div>;
}

/* ---------- Area pages: hint and previous / next ---------- */
export const areaHints = [
  'Start with one simple rule, like “if it’s paper, it goes left”. What would your second rule be?',
  'Test three shapes first: a flat card, a bottle cap and a crumpled ball. Which one gets stuck?',
  'Ask one classmate what confused them, then change just that part of your explanation.',
  'List every cost first. If you’re over budget, cut the item that matters least.',
  'Ask “What’s the hardest part of…?” instead of “Do you like my idea?”',
  'Before fixing the model, ask each teammate what they noticed. Who hasn’t spoken yet?'
];
export function HintReveal({ index }) {
  const [open, setOpen] = useState(false);
  return <div className="hint">
    <button type="button" className="button outline hint-btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide the hint' : 'Show a hint 💡'}</button>
    <p className={'hint-text' + (open ? ' is-on' : '')} aria-hidden={!open}>{areaHints[index]}</p>
  </div>;
}
export function AreaNav({ index }) {
  const prev = (index + areas.length - 1) % areas.length, next = (index + 1) % areas.length;
  return <nav className="area-nav" aria-label="More learning areas">
    <Link className="area-nav-card" to={'/learning-areas/' + areas[prev][0]}>
      <img src={'/future-area-' + prev + '.webp'} alt="" width="96" height="96" loading="lazy"/>
      <span><small>← Previous area</small><strong>{areas[prev][1]}</strong></span>
    </Link>
    <Link className="area-nav-card is-next" to={'/learning-areas/' + areas[next][0]}>
      <span><small>Next area →</small><strong>{areas[next][1]}</strong></span>
      <img src={'/future-area-' + next + '.webp'} alt="" width="96" height="96" loading="lazy"/>
    </Link>
  </nav>;
}

/* ---------- Schools: tick what matters, then enquire with that shortlist ---------- */
export const schoolBenefits = [
  ['🧭', 'Structured program', 'A Career Readiness Program for Grades 3–9, planned by age group.'],
  ['🛠️', 'Hands-on projects', 'Projects, challenges and activities across six skill areas.'],
  ['🎤', 'Showcases', 'Student showcases, presentations and inter-school challenges.'],
  ['🏭', 'Real-world links', 'Industry interactions and educational visits, where partnerships allow.'],
  ['📈', 'Visible progress', 'Portfolios, rubrics and reflections that show growth.']
];
export function Shortlist() {
  const [picked, setPicked] = useState([]);
  const toggle = k => setPicked(p => p.includes(k) ? p.filter(x => x !== k) : [...p, k].sort());
  const names = picked.map(k => schoolBenefits[k][1]);
  return <div className="shortlist">
    <ul className="shortlist-cards">
      {schoolBenefits.map(([icon, t, d], k) => <li key={t}>
        <button type="button" className={'pick-card' + (picked.includes(k) ? ' is-on' : '')} aria-pressed={picked.includes(k)} onClick={() => toggle(k)}>
          <span className="pick-tick" aria-hidden="true">{picked.includes(k) ? '✓' : '+'}</span>
          <span className="pick-icon" aria-hidden="true">{icon}</span>
          <strong>{t}</strong><span className="pick-desc">{d}</span>
        </button>
      </li>)}
    </ul>
    <div className="shortlist-bar" aria-live="polite">
      <div className="shortlist-text"><strong>Your shortlist ({picked.length}/5)</strong><span>{names.length ? names.join(' · ') : 'Tick what matters most to your school.'}</span></div>
      <Link className={'button' + (picked.length ? '' : ' shortlist-wait')} to={'/contact?shortlist=' + picked.join(',')}
        aria-disabled={!picked.length} tabIndex={picked.length ? 0 : -1} onClick={e => { if (!picked.length) e.preventDefault(); }}>Enquire with my shortlist ↗</Link>
    </div>
  </div>;
}
export function shortlistMessage(param) {
  const ks = String(param || '').split(',').filter(x => x.trim() !== '').map(Number).filter(k => Number.isInteger(k) && k >= 0 && k < schoolBenefits.length);
  return ks.length ? 'Our shortlist: ' + [...new Set(ks)].map(k => schoolBenefits[k][1]).join(', ') + '.' : '';
}

/* ---------- Parents: three-question quiz that suggests a starting area ---------- */
const quiz = [
  ['On a free afternoon, your child would rather…', [['Build or take apart something', [1, 0]], ['Talk, perform or organise friends', [2, 5]], ['Run a stall or plan a sale', [4, 3]]]],
  ['When something breaks, they usually…', [['Try to fix it themselves', [1]], ['Ask how it works', [0]], ['Help everyone stay calm', [5]]]],
  ['Their favourite question is…', [['“How does it work?”', [0, 1]], ['“Why do people do that?”', [5, 2]], ['“How much does it cost?”', [3, 4]]]]
];
export function ParentQuiz() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState([0, 0, 0, 0, 0, 0]);
  const answer = picks => { setScore(s => s.map((v, k) => v + (picks.includes(k) ? 1 : 0))); setStep(step + 1); };
  const best = score.indexOf(Math.max(...score));
  const restart = () => { setStep(0); setScore([0, 0, 0, 0, 0, 0]); };
  return <div className="quiz">
    <div className="quiz-progress" aria-hidden="true">{quiz.map((_, k) => <span key={k} className={k < step ? 'is-done' : k === step ? 'is-now' : ''}/>)}</div>
    <Stack active={step} className="quiz-stack">
      {quiz.map(([q, options], k) => <div className="quiz-panel" key={q}>
        <p className="quiz-count">Question {k + 1} of {quiz.length}</p>
        <h3>{q}</h3>
        <div className="quiz-options">{options.map(([label, picks]) => <button type="button" key={label} tabIndex={step === k ? 0 : -1} onClick={() => answer(picks)}>{label}</button>)}</div>
      </div>)}
      <div className="quiz-panel quiz-result">
        <img src={'/future-area-' + best + '.webp'} alt="" width="96" height="96" loading="lazy"/>
        <div>
          <p className="quiz-count">A great place to start</p>
          <h3>{areas[best][1]}</h3>
          <p>“{areaCopy[best][0]}” Every child grows in all six areas; this is simply a starting point.</p>
          <div className="quiz-actions">
            <Link className="button" to={'/learning-areas/' + areas[best][0]} tabIndex={step === quiz.length ? 0 : -1}>Explore this area →</Link>
            <button type="button" className="button outline" onClick={restart} tabIndex={step === quiz.length ? 0 : -1}>Start again ↻</button>
          </div>
        </div>
      </div>
    </Stack>
  </div>;
}

/* ---------- Beyond: opportunities list with a fixed description panel ---------- */
const opportunities = [
  ['🏆', 'Innovation showcases', 'Students present what they built.', 'Projects are shown to an audience, so students practise explaining their thinking and answering questions with confidence.'],
  ['🤝', 'Inter-school challenges', 'Teams compete, collaborate and learn from others.', 'Working against a brief and a deadline, next to teams from other schools, shows students new ways to solve the same problem.'],
  ['🎬', 'Project demos', 'Ideas explained to parents, teachers and guests.', 'A short demo turns a classroom project into a real presentation for the people who matter most to students.'],
  ['🏭', 'Industry interactions', 'Conversations with people who build things for a living.', 'Hearing how real work gets done connects classroom skills to careers, where school partnerships allow.'],
  ['🚌', 'Educational visits', 'See how the real world works.', 'Visits show students the systems behind everyday life, where school partnerships allow.']
];
export function OpportunityExplorer() {
  const [i, setI] = useState(0);
  return <div className="opp">
    <ol className="opp-list">
      {opportunities.map(([icon, t, line], k) => <li key={t}>
        <button type="button" className={'opp-item' + (i === k ? ' is-on' : '')} aria-pressed={i === k} onMouseEnter={() => setI(k)} onFocus={() => setI(k)} onClick={() => setI(k)}>
          <span className="opp-num" aria-hidden="true">0{k + 1}</span><span className="opp-icon" aria-hidden="true">{icon}</span><span className="opp-title">{t}</span>
        </button>
        <p className="opp-mobile">{line}</p>
      </li>)}
    </ol>
    <Stack active={i} className="opp-panel">
      {opportunities.map(([icon, t, line, more]) => <div key={t}>
        <span className="opp-big" aria-hidden="true">{icon}</span>
        <h3>{t}</h3><p className="opp-line">{line}</p><p>{more}</p>
      </div>)}
    </Stack>
  </div>;
}

/* ---------- Impact: rubric rows linked to the sample portfolio ---------- */
const rubric = [
  ['Build and test a model', 'Improves the design after testing.', 0],
  ['Present a prototype', 'Explains a choice clearly.', 1],
  ['Gather peer feedback', 'Listens and responds to another view.', 2],
  ['Set a goal', 'Identifies what to improve next.', 3]
];
const portfolio = [
  ['Project', 'Sorting station, version 2', 'Version 1 sat beside the stalls and blocked the queue. Version 2 moved to the side path, with a sign where the paths split.'],
  ['Presentation', 'A 3-minute team pitch', 'The team explained their plan to classmates, including a ₹250 budget for materials and signs, and answered questions.'],
  ['Reflection', 'In the students’ words', '“Our first plan looked good on paper. Testing showed people missed the turn, so we added a sign.”'],
  ['Teacher’s note', 'What to build on', 'Explains choices clearly and listens to feedback. Next step: ask classmates for feedback earlier in the design.']
];
export function ImpactExplorer() {
  const [i, setI] = useState(0);
  return <div className="impact-x">
    <div className="impact-rubric">
      <p className="eyebrow">Illustrative observation rubric</p>
      <p className="impact-hint">Click a row to see the matching evidence in the sample portfolio.</p>
      <ul>{rubric.map(([a, b, tab]) => <li key={a}>
        <button type="button" className={'rubric-row' + (i === tab ? ' is-on' : '')} aria-pressed={i === tab} onClick={() => setI(tab)}>
          <strong>{a}</strong><span>{b}</span><em aria-hidden="true">→</em>
        </button>
      </li>)}</ul>
    </div>
    <div className="portfolio">
      <div className="portfolio-head"><span className="portfolio-badge">Sample</span><span>Student portfolio · Grades 6–7 · School fair project · for illustration</span></div>
      <div className="tabs" role="group" aria-label="Portfolio section">
        {portfolio.map(([t], k) => <button type="button" key={t} aria-pressed={i === k} onClick={() => setI(k)}>{t}</button>)}
      </div>
      <Stack active={i}>{portfolio.map(([t, h, body]) => <div key={t}><h3>{h}</h3><p>{body}</p></div>)}</Stack>
    </div>
  </div>;
}

/* ---------- FAQ: search + audience chips; the list keeps its full height so nothing jumps ---------- */
export function FaqExplorer({ items }) {
  const [who, setWho] = useState('all');
  const [q, setQ] = useState('');
  const box = useRef(null);
  const [minH, setMinH] = useState(0);
  useLayoutEffect(() => { if (box.current) setMinH(box.current.offsetHeight); }, []);
  const words = q.trim().toLowerCase();
  const shown = items.filter(([question, answer, a]) => (who === 'all' || a === 'all' || a === who) && (!words || (question + ' ' + answer).toLowerCase().includes(words)));
  return <>
    <div className="faq-tools">
      <label className="faq-search"><span className="sr-only">Search questions</span><span aria-hidden="true">🔍</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search questions, e.g. “coding”"/></label>
      <div className="faq-chips" role="group" aria-label="Show questions for">
        {[['all', 'All'], ['schools', 'For schools'], ['parents', 'For parents']].map(([k, t]) => <button type="button" key={k} aria-pressed={who === k} onClick={() => setWho(k)}>{t}</button>)}
      </div>
    </div>
    <p className="faq-count" aria-live="polite">{shown.length} of {items.length} questions</p>
    <div className="faq-list" ref={box} style={minH ? { minHeight: minH } : undefined}>
      {shown.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      {!shown.length && <p className="faq-none">No matches. <Link to="/contact">Ask us directly →</Link></p>}
    </div>
  </>;
}

/* ---------- 404: pick a skill ---------- */
export function LostSkills() {
  return <div className="lost">
    <p className="eyebrow">Lost? Pick a skill</p>
    <ul className="lost-row">{areas.map(([slug, title], k) => <li key={slug}>
      <Link to={'/learning-areas/' + slug} className="lost-skill"><span><img src={'/future-area-' + k + '.webp'} alt="" width="96" height="96" loading="lazy"/></span><small>{title}</small></Link>
    </li>)}</ul>
  </div>;
}

/* ---------- Privacy: the short version ---------- */
export function PrivacySummary() {
  return <ul className="privacy-sum">
    <li><span aria-hidden="true">📝</span><strong>What we keep</strong><p>Your name, role, school, email, city, grades and message.</p></li>
    <li><span aria-hidden="true">💬</span><strong>Why</strong><p>Only to review your enquiry and reply to you.</p></li>
    <li><span aria-hidden="true">🛡️</span><strong>Please don’t share</strong><p>Student details. Keep them out of your message.</p></li>
  </ul>;
}

/* ---------- About: floating chips around the hero photo (decoration only) ---------- */
export function FloatChips() {
  return <div className="float-chips" aria-hidden="true">
    <span className="fchip fchip-1"><b>🎯</b>Grades 3–9</span>
    <span className="fchip fchip-2"><b>🧩</b>6 connected skills</span>
    <span className="fchip fchip-3"><b>🛠️</b>Learning by doing</span>
    <span className="fbubble fbubble-1"><img src="/future-area-1.webp" alt="" width="96" height="96"/></span>
    <span className="fbubble fbubble-2"><img src="/future-area-0.webp" alt="" width="96" height="96"/></span>
  </div>;
}

/* ---------- About: soft light orbs drifting behind a dark band ---------- */
export function Orbs() {
  return <div className="orbs" aria-hidden="true"><span className="orb orb-1"/><span className="orb orb-2"/><span className="orb orb-3"/></div>;
}

/* ---------- About: six skills on an orbit. The icons bob gently; the panel never changes size. ---------- */
const orbitNames = ['Coding & AI', 'Robotics', 'Communication', 'Money', 'Business', 'Life skills'];
export function SkillOrbit() {
  const [i, setI] = useState(0);
  return <div className="orbit-wrap">
    <div className="orbit-stage">
      <svg className="orbit-lines" viewBox="0 0 100 100" aria-hidden="true">
        <circle className="orbit-ring" cx="50" cy="50" r="38"/>
        {areas.map((_, k) => { const a = (k * 60 - 90) * Math.PI / 180; return <line key={k} className={'orbit-spoke' + (i === k ? ' is-on' : '')} x1="50" y1="50" x2={50 + 38 * Math.cos(a)} y2={50 + 38 * Math.sin(a)}/>; })}
      </svg>
      <div className="orbit-core" aria-hidden="true"><strong>Skill<span>NxT</span></strong><small>One journey</small></div>
      {areas.map(([slug, title], k) => { const a = (k * 60 - 90) * Math.PI / 180; return <button type="button" key={slug}
        className={'orbit-node' + (i === k ? ' is-on' : '')} style={{ left: (50 + 38 * Math.cos(a)) + '%', top: (50 + 38 * Math.sin(a)) + '%', '--d': (k * .6) + 's' }}
        aria-pressed={i === k} aria-label={title} onMouseEnter={() => setI(k)} onFocus={() => setI(k)} onClick={() => setI(k)}>
        <span className="orbit-bob"><img src={'/future-area-' + k + '.webp'} alt="" width="96" height="96"/></span>
        <small>{orbitNames[k]}</small>
      </button>; })}
    </div>
    <Stack active={i} className="orbit-panel">
      {areas.map(([slug, title], k) => <div key={slug}>
        <p className="eyebrow">Skill {k + 1} of 6</p>
        <h3>{title}</h3>
        <p className="orbit-promise">“{areaCopy[k][0]}”</p>
        <div className="orbit-try"><strong>Try this</strong><p>{areaCopy[k][1]}</p></div>
        <Link className="button" to={'/learning-areas/' + slug} tabIndex={i === k ? 0 : -1}>Explore {orbitNames[k]} →</Link>
      </div>)}
    </Stack>
  </div>;
}

/* ---------- About: beliefs as clean editorial rows ---------- */
const beliefRows = [
  [1, 'Learn by doing', 'Children understand more when they build, test and explain.'],
  [2, 'Every child has a voice', 'Confidence grows when ideas are heard and questioned kindly.'],
  [4, 'Mistakes are data', 'A failed test is the start of version 2, not the end.']
];
export function BeliefList() {
  return <div className="beliefs2">
    <div className="beliefs2-head">
      <p className="eyebrow">What we believe</p>
      <h2>Three ideas behind every session.</h2>
      <p>Every activity, project and conversation in SkillNxT is built on these.</p>
    </div>
    <ol className="beliefs2-list">
      {beliefRows.map(([img, t, d], k) => <li key={t} tabIndex={0}>
        <span className="b2-num" aria-hidden="true">0{k + 1}</span>
        <span className="b2-art" aria-hidden="true"><img src={'/future-area-' + img + '.webp'} alt="" width="96" height="96" loading="lazy"/></span>
        <span className="b2-text"><strong>{t}</strong><span>{d}</span></span>
      </li>)}
    </ol>
  </div>;
}

/* ---------- About: vision and mission as two clear statements ---------- */
export function VisionMission() {
  return <div className="vm2">
    <article className="vm2-card vm2-vision">
      <p className="vm2-label">Our vision</p>
      <h3>A generation of curious, confident, creative children who shape the future instead of just following it.</h3>
      <p className="vm2-practice"><strong>In practice:</strong> children who ask “why?”, build their own answers and aren’t afraid to try again.</p>
    </article>
    <article className="vm2-card vm2-mission">
      <p className="vm2-label">Our mission</p>
      <h3>Make future-ready skills a joyful, everyday part of school life.</h3>
      <p className="vm2-practice"><strong>In practice:</strong> hands-on sessions, real projects and time to reflect, planned around each school’s timetable.</p>
    </article>
  </div>;
}

/* ---------- About: closing call to action ---------- */
export function AboutCta() {
  return <div className="about-cta">
    <div>
      <p className="vm2-label">Let’s prepare them together</p>
      <h2>The Future Won’t Wait. Let’s Prepare Them.</h2>
      <p>Bring structured, hands-on future skills to your school, alongside your curriculum.</p>
    </div>
    <div className="about-cta-actions">
      <Link className="button about-cta-main" to="/contact">Partner with SkillNxT ↗</Link>
      <Link className="button outline about-cta-alt" to="/programs">See how it works</Link>
    </div>
  </div>;
}
