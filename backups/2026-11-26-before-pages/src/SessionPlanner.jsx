import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export const gradeOptions = [['3-5', '3–5'], ['6-7', '6–7'], ['8-9', '8–9']];
const durations = ['25', '40', '60'];

export function readSession(params) {
  const grade = params.get('grade');
  const duration = params.get('duration');
  const band = gradeOptions.find(([value]) => value === grade);
  return band && durations.includes(duration) ? { grade, band: band[1], duration } : null;
}

const objectives = {
  '3-5': 'Explain why a sign would help someone find their way.',
  '6-7': 'Compare two routes and propose a change based on a teammate’s test.',
  '8-9': 'Defend a revision using peer feedback, accessibility and a budget limit.'
};
const agenda = [
  ['Plan', 'In pairs, choose where the sorting station should go and record a reason.'],
  ['Test', 'Swap roles. Give the tester time to choose a route independently.'],
  ['Reveal', 'Compare the planned route with the route the tester actually tried.'],
  ['Revise', 'Choose an improvement, test it together and discuss the Decision Note.']
];
const timings = { '25': [5, 5, 5, 10], '40': [8, 10, 10, 12], '60': [12, 15, 15, 18] };

export default function SessionPlanner() {
  const [grade, adjustGrade] = useState('6-7');
  const [duration, adjustDuration] = useState('40');
  const params = new URLSearchParams({ grade, duration });
  const session = readSession(params);

  return <section className="session-planner" aria-labelledby="session-title">
    <div className="session-config">
      <p className="eyebrow">For teachers</p>
      <h2 id="session-title">Plan a classroom trial.</h2>
      <p>Build a sample session around the fair. Students can work in pairs on one device.</p>
      <label>Grade band
        <select value={grade} onChange={event => adjustGrade(event.target.value)}>
          {gradeOptions.map(([value, band]) => <option key={value} value={value}>Grades {band}</option>)}
        </select>
      </label>
      <label>Available time
        <select value={duration} onChange={event => adjustDuration(event.target.value)}>
          {durations.map(value => <option key={value} value={value}>{value} minutes</option>)}
        </select>
      </label>
      <Link className="button" to={'/contact?' + params.toString()}>Enquire about this session →</Link>
    </div>
    <div className="session-agenda" aria-live="polite">
      <p className="eyebrow">Sample session · Grades {session.band} · {duration} minutes</p>
      <h3>What students will practise</h3>
      <p>{objectives[grade]}</p>
      <ol>{agenda.map(([label, detail], index) => <li key={label}>
        <span className="minutes">{timings[duration][index]} min</span>
        <div><strong>{label}</strong><p>{detail}</p></div>
      </li>)}</ol>
    </div>
  </section>;
}

