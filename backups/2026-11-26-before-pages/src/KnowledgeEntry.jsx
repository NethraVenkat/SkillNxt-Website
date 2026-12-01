import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import './knowledge.css';

const roles = [
  { id: 'learner', title: 'Learner', verb: 'Make a decision.', hint: 'Try an idea, test someone else’s plan, and see what changes.', mark: '↗',
    resources: [
      ['School fair challenge', 'Plan a fair route and hand it to a teammate for a blind test.', '/challenge'],
      ['Skill activities', 'Try coding rules, budgets, pitches, and other practical challenges.', '/learning-areas'],
      ['Find your grade band', 'See how the same project grows in complexity.', '/programs']
    ] },
  { id: 'educator', title: 'Educator', verb: 'Turn it into a lesson.', hint: 'Build a classroom trial and see what students’ work can reveal.', mark: '▦',
    resources: [
      ['Classroom session planner', 'Choose the grade band and build a 25-, 40-, or 60-minute session.', '/schools#session-title'],
      ['Observation rubric', 'Look for reasoning, collaboration, and evidence of revision.', '/impact'],
      ['School enquiry', 'Talk with SkillNxT about bringing the program to your school.', '/contact']
    ] },
  { id: 'parent', title: 'Parent', verb: 'See how they think.', hint: 'Understand what your child is practising and how to talk about it.', mark: '◎',
    resources: [
      ['Parent guide', 'Explore the practical skills and what you can look for at home.', '/parents'],
      ['Try the first challenge', 'Make a fair decision together and talk through the trade-offs.', '/challenge'],
      ['Common questions', 'Find out who the program is for and how it fits alongside school.', '/faq']
    ] }
];

const trials = [
  { id: 'gate', label: 'Put a sign at the gate', observed: 'Visitors see the sign when they enter. By the time they reach the fork, some forget which way to turn.' },
  { id: 'fork', label: 'Put a sign at the fork', observed: 'Visitors see the arrow when they need to turn. The stall path stays clear.' },
  { id: 'guide', label: 'Send a guide to the fork', observed: 'Visitors can ask for help. One teammate has to leave their stall to guide them.' }
];

export default function KnowledgeEntry() {
  const [params, setParams] = useSearchParams();
  const selected = roles.find(role => role.id === params.get('role')) || roles[0];
  const opened = params.get('view') === 'resources';
  const [query, setQuery] = useState('');
  const [trial, setTrial] = useState(null);
  const [previous, setPrevious] = useState(null);
  const results = selected.resources.filter(([title, description]) =>
    (title + ' ' + description).toLowerCase().includes(query.trim().toLowerCase())
  );

  function selectRole(role) {
    setQuery('');
    setParams(opened ? {role, view: 'resources'} : {role}, {replace: true});
  }

  return <section className="knowledge-entry">
    <div className="shell knowledge-layout">
      <figure className="knowledge-object">
        <img src="/wayfinding-trial.webp" alt="Miniature fair junction with a blue direction sign, a stall and a recycling station" width="1000" height="1000"/>
        {trial && !opened && <span className={'trial-marker trial-marker-' + trial.id} aria-hidden="true">{trial.id === 'guide' ? 'G' : '↗'}</span>}
        <figcaption><strong>{opened ? selected.verb : 'Help visitors find their way.'}</strong></figcaption>
      </figure>
      <div className="knowledge-panel">
        <p className="eyebrow">SkillNxT Knowledge Base</p>
        <h1>{opened ? selected.title + ' resources' : 'Fix the missed turn.'}</h1>
        <p className="knowledge-intro">{opened ? selected.hint : 'Visitors keep walking past the turn to the recycling station. What would you try first?'}</p>
        {!opened && <>
          <fieldset className="knowledge-trials">
            <legend>Try a change</legend>
            {trials.map(option => <button type="button" key={option.id} aria-pressed={trial?.id === option.id} onClick={() => {
              if (trial?.id !== option.id) {
                setPrevious(trial);
                setTrial(option);
              }
            }}>{option.label}</button>)}
          </fieldset>
          <div className="trial-result" role="status">
            {trial && <><strong>What happened</strong><p>{trial.observed}</p>{previous && <p><strong>Previous test:</strong> {previous.observed}</p>}</>}
          </div>
        </>}
        <p className="knowledge-role-label">{opened ? 'Switch role' : 'Explore resources by role'}</p>
        <div className="knowledge-roles" role="group" aria-label="Choose a role">
          {roles.map(role => <button key={role.id} type="button" aria-pressed={selected.id === role.id} onClick={() => selectRole(role.id)}>
            <span aria-hidden="true">{role.mark}</span>{role.title}
          </button>)}
        </div>
        {opened ? <>
          <label className="knowledge-search">Search {selected.title.toLowerCase()} resources
            <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by topic"/>
          </label>
          <ul className="knowledge-results" aria-live="polite">
            {results.map(([title, description, path]) => <li key={title}><Link to={path}><strong>{title}</strong><span>{description}</span><b aria-hidden="true">↗</b></Link></li>)}
            {!results.length && <li>No resources match your search.</li>}
          </ul>
        </> : <>
          <Link className="button knowledge-continue" to={'/login?role=' + selected.id + '&view=resources'}>Continue as {selected.title.toLowerCase()} <span aria-hidden="true">→</span></Link>
          <p className="knowledge-guest">Guest access · No account required</p>
        </>}
        <Link className="knowledge-back" to="/challenge">Back to the school fair</Link>
      </div>
    </div>
  </section>;
}

