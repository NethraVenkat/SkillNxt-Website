import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './fair.css';

const sites = [
  {name: 'Near the entrance', path: 'M24 75 Q23 67 25 60', x: 25, y: 60, benefit: 'Easy to find from the gate', cost: 'The queue gathers near the entrance'},
  {name: 'Beside the stalls', path: 'M24 75 Q24 57 30 49 Q34 44 37 42', x: 37, y: 42, benefit: 'Close to where people buy refreshments', cost: 'Shoppers and the sorting queue share a path'},
  {name: 'Along the side path', path: 'M24 75 Q28 65 35 58 Q41 47 48 40 Q53 37 63 40 L78 44 Q82 46 79 53 Q76 60 84 59', x: 84, y: 59, benefit: 'Keeps the entrance and stalls clear', cost: 'First-time visitors may miss the turn'}
];
const groups = ['3–5', '6–7', '8–9'];
const roles = ['Visitor', 'Stall team', 'Organiser'];
const stages = ['Plan', 'Peer test', 'Reveal', 'Revise'];
const views = [
  ['I can see the station as soon as I walk in.', 'I can find it after I pass the stalls.', 'I need to know where to turn.'],
  ['The stall paths stay clear, but the entrance fills up.', 'Our customers and the sorting queue share the same space.', 'Our stall path stays clear.'],
  ['I would keep an eye on the gate.', 'I would check whether the two queues overlap.', 'I would add directions where the paths split.']
];
const prompts = [
  'Choose where the sorting station should go.',
  'Place the station somewhere easy to find without blocking the entrance.',
  'Balance finding the station, keeping paths clear, and a ₹300 revision budget.'
];
const improvements = [
  {name: 'Keep the plan', cost: 0},
  {name: 'Add a sign at the fork', cost: 100},
  {name: 'Send a guide to the gate', cost: 0}
];

export function ThemeControl() {
  const [theme, setTheme] = useState(() => {
    try {
      const previous = localStorage.getItem('skillnxt-theme');
      if (previous === 'day' || previous === 'night') return previous;
    } catch {}
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('skillnxt-theme', theme); } catch {}
  }, [theme]);
  return <div className="theme-switch" role="group" aria-label="Colour theme">
    {['day', 'night'].map(mode => <button key={mode} type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}>{mode === 'day' ? 'Day' : 'Night'}</button>)}
  </div>;
}

function FairModel({ current, comparison, testing, replay, comparing, improvement }) {
  const position = sites[current];
  const other = comparison == null ? null : sites[comparison];
  const visible = !testing || replay > 0;
  return <figure className="fair-model">
    <img src="/fair-night.webp" alt="Miniature school fair with a main gate, market stalls, stage and open courtyard" width="1536" height="1024" fetchPriority="high"/>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="fair-routes">
      {visible && other && comparison !== current && <path d={other.path} className="route-first" vectorEffect="non-scaling-stroke"/>}
      {visible && <path d={position.path} pathLength="100" className={'route-current' + (comparing ? ' replay-' + replay : '')} vectorEffect="non-scaling-stroke"/>}
      {visible && (!comparing || replay === 2) && <circle cx={position.x} cy={position.y} r="1.35" className="route-pin" vectorEffect="non-scaling-stroke"/>}
      {improvement === 1 && <g className="route-marker"><circle cx="48" cy="40" r="3"/><text x="48" y="41">→</text></g>}
      {improvement === 2 && <g className="route-marker"><circle cx="24" cy="74" r="3"/><text x="24" y="75">G</text></g>}
    </svg>
    <figcaption>{visible && <span><i/> {testing ? 'Your test route' : 'Current route'}</span>}{visible && other && comparison !== current && <span><i className="prior"/> Comparison route</span>}{!visible && <span>Choose a route to begin the test.</span>}</figcaption>
  </figure>;
}

export function FairExperience({ active }) {
  const [grade, setGrade] = useState(1);
  const [role, setRole] = useState(0);
  const [phase, setPhase] = useState(0);
  const [plan, setPlan] = useState(2);
  const [test, setTest] = useState(null);
  const [reason, setReason] = useState('');
  const [revision, setRevision] = useState(2);
  const [improvement, setImprovement] = useState(0);
  const [replay, setReplay] = useState(0);
  const [note, setNote] = useState(false);

  function reset() {
    setPhase(0); setPlan(2); setTest(null); setReason(''); setRevision(2);
    setImprovement(0); setReplay(0); setNote(false); setRole(0);
  }

  const current = phase === 3 ? revision : phase === 1 && test !== null ? test : plan;
  const compare = phase === 2 ? test : phase === 3 ? plan : null;
  const hasTest = test !== null;
  const peerFinding = test === plan
    ? 'Your tester found the station on their first try.'
    : 'Your tester expected the station ' + sites[test ?? 0].name.toLowerCase() + '.';

  return <section className="fair" aria-labelledby="fair-title" hidden={!active}>
    <div className="shell fair-shell">
      <div className="fair-toolbar">
        <p className="eyebrow">SkillNxT school fair challenge</p>
        <label>Grade band <select value={grade} onChange={e => setGrade(Number(e.target.value))}>{groups.map((group, i) => <option key={group} value={i}>Grades {group}</option>)}</select></label>
      </div>
      <div className="fair-layout">
        <div className="fair-controls">
          <ol className="fair-steps" aria-label="Challenge progress">{stages.map((name, index) => <li key={name} aria-current={index === phase ? 'step' : undefined}>{name}</li>)}</ol>
          <h1 id="fair-title">{['One move. A different fair.', 'Test the plan.', 'Two routes. One fair.', 'Make the fair work better.'][phase]}</h1>
          <p className="fair-prompt">{[
            prompts[grade],
            'Pass the device to a teammate. Where would they look for the sorting station first?',
            peerFinding,
            'Use what the test revealed to improve the plan.'
          ][phase]}</p>
          {phase !== 1 && <div className="fair-roles" role="group" aria-label="Viewpoint">
            {roles.map((name, i) => <button key={name} type="button" aria-pressed={role === i} onClick={() => setRole(i)}>{name}</button>)}
          </div>}
          {phase !== 2 && <fieldset className="fair-options">
            <legend>{phase === 1 ? 'Pick the route you would try' : 'Sorting station location'}</legend>
            {sites.map(({name}, i) => <label key={name}><input type="radio" name="fair-location" checked={(phase === 1 ? test : current) === i} onChange={() => phase === 1 ? setTest(i) : phase === 3 ? setRevision(i) : setPlan(i)}/>{name}</label>)}
          </fieldset>}
          {phase === 1 && <p className="fair-feedback">The original choice and reason are hidden until you reveal the result.</p>}
          {phase !== 1 && <p className="fair-feedback" aria-live="polite">{views[role][current]}</p>}
          {phase === 2 && <dl className="fair-details">
            <dt>Designer’s plan</dt><dd>{sites[plan].name}{reason.trim() && ' · ' + reason.trim()}</dd>
            <dt>Test route</dt><dd>{sites[test].name}</dd>
          </dl>}
          {phase === 3 && <label className="fair-reason">Improve the plan
            <select value={improvement} onChange={e => {setImprovement(Number(e.target.value)); setNote(false);}}>
              {improvements.map(({name, cost}, i) => <option key={name} value={i}>{name}{cost ? ' · ₹' + cost : ''}</option>)}
            </select>
          </label>}
          {phase === 3 && improvement === 1 && <Link className="fair-skill-link" to="/learning-areas/financial-literacy">Try the signage budget →</Link>}
          {phase === 3 && improvement === 2 && <Link className="fair-skill-link" to="/learning-areas/communication-leadership">Practise giving directions →</Link>}
          <div className="fair-actions">
            {phase === 0 && <button className="button" onClick={() => setPhase(1)}>Hand off to a teammate <span aria-hidden="true">→</span></button>}
            {phase === 1 && <button className="button" disabled={!hasTest} onClick={() => {setPhase(2); setReplay(0);}}>Reveal both routes <span aria-hidden="true">→</span></button>}
            {phase === 2 && <button className="button" onClick={() => {setRevision(plan); setPhase(3);}}>Revise the plan <span aria-hidden="true">→</span></button>}
            {phase === 3 && <button className="button" onClick={() => setNote(true)}>Show Decision Note</button>}
            {phase > 0 && <button type="button" className="fair-reset" onClick={reset}>Start over</button>}
          </div>
          {phase === 0 && <details className="fair-reason"><summary>Add a reason (optional)</summary><label>Why this location?<input value={reason} maxLength={180} onChange={e => setReason(e.target.value)} placeholder="Give your teammate one reason"/></label></details>}
        </div>
        <div className="fair-display">
          <FairModel current={current} comparison={compare} testing={phase === 1} replay={phase === 1 ? Number(hasTest) : replay} comparing={phase === 2} improvement={phase === 3 ? improvement : 0}/>
          {phase === 2 && <div className="fair-replay">
            <div role="group" aria-label="Replay location">{['At the gate', 'Past the stalls', 'At the station'].map((label, i) => <button type="button" key={label} aria-pressed={replay === i} onClick={() => setReplay(i)}>{label}</button>)}</div>
            <p aria-live="polite">{['At the gate, visitors choose which path to follow.', 'Past the stalls, visitors need an easy-to-spot turn.', peerFinding][replay]}</p>
          </div>}
          {phase === 3 && <p className="fair-revision" aria-live="polite">{improvement === 1
            ? 'The sign gives visitors a direction at the fork. ' + (grade === 2 ? '₹200 of the revision budget remains.' : '')
            : improvement === 2 ? 'A guide can explain the route while they are at the gate.' : sites[revision].benefit + '. ' + sites[revision].cost + '.'}</p>}
        </div>
      </div>
      {note && phase === 3 && <article className="fair-note" aria-label="Decision Note">
        <div><p className="eyebrow">Decision Note · Grades {groups[grade]}</p><h2>What changed?</h2></div>
        <dl><dt>First plan</dt><dd>{sites[plan].name}{reason.trim() && ' · ' + reason.trim()}</dd><dt>What we noticed</dt><dd>{peerFinding}</dd><dt>Revised plan</dt><dd>{sites[revision].name} · {improvements[improvement].name}</dd></dl>
        <div className="fair-actions"><button className="button" onClick={() => window.print()}>Print note</button><Link to="/learning-areas">Explore the skills</Link></div>
      </article>}
    </div>
  </section>;
}

