import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const pitches = ['Find the sorting station', 'Keep the entrance clear', 'Make recycling easy'];
const speech = ['Tell visitors where to go', 'Explain why the route changed', 'Get everyone’s attention'];

export default function SkillActivity({ index }) {
  const [rule, setRule] = useState('Paper');
  const [item, setItem] = useState('Paper');
  const [gap, setGap] = useState(8);
  const [order, setOrder] = useState(speech);
  const [signs, setSigns] = useState(1);
  const [need, setNeed] = useState(pitches[0]);
  const [pitch, setPitch] = useState('');
  const [response, setResponse] = useState(0);

  function move(index, direction) {
    setOrder(previous => {
      const next = [...previous];
      const target = index + direction;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  const exercises = [
    <><h2>Test a sorting rule.</h2><div className="activity-inputs">
      <label>If the material is <select value={rule} onChange={e => setRule(e.target.value)}>{['Paper', 'Plastic', 'Metal'].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Test an item <select value={item} onChange={e => setItem(e.target.value)}>{['Paper', 'Plastic', 'Metal'].map(value => <option key={value}>{value}</option>)}</select></label>
    </div><p role="status">{item === rule ? 'Rule matched. Send the item to this recycling bin.' : 'Rule did not match. Send the item to the next rule for checking.'}</p></>,
    <><h2>Check what fits.</h2><label>Sorting chute opening · {gap} cm<input type="range" min="5" max="16" value={gap} onChange={e => setGap(Number(e.target.value))}/></label><p role="status">A 7 cm cup {gap >= 7 ? 'fits' : 'does not fit'}. A 12 cm container {gap >= 12 ? 'fits' : 'does not fit'}.</p></>,
    <><h2>Reorder the announcement.</h2><ol className="activity-order">{order.map((line, i) => <li key={line}><span>{line}</span><button disabled={i === 0} onClick={() => move(i, -1)} aria-label={'Move up: ' + line}>↑</button><button disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label={'Move down: ' + line}>↓</button></li>)}</ol><p aria-live="polite">Opening: {order[0]}. Try saying it aloud to a teammate.</p></>,
    <><h2>Can you afford the signs?</h2><label>Signs at ₹100 each <select value={signs} onChange={e => setSigns(Number(e.target.value))}>{[0, 1, 2, 3, 4].map(value => <option key={value}>{value}</option>)}</select></label><p role="status">{signs <= 3 ? 'Remaining budget: ₹' + (300 - signs * 100) : 'Over budget by ₹' + (signs * 100 - 300)}. Starting budget: ₹300.</p></>,
    <><h2>Pitch one improvement.</h2><label>Visitor need <select value={need} onChange={e => setNeed(e.target.value)}>{pitches.map(value => <option key={value}>{value}</option>)}</select></label><label>Your pitch<textarea rows="3" maxLength={160} value={pitch} onChange={e => setPitch(e.target.value)}/></label><p>{pitch.trim() ? 'Read your pitch to a teammate. Can they tell how it helps visitors ' + need.toLowerCase() + '?' : 'Describe your idea and how it would help a visitor.'}</p></>,
    <><h2>Respond to a disagreement.</h2><label>Two teammates disagree about the entrance. What do you say?<select value={response} onChange={e => setResponse(Number(e.target.value))}><option value="0">Let’s hear both reasons.</option><option value="1">Let’s vote immediately.</option><option value="2">Let’s test both ideas.</option></select></label><p role="status">{['Both teammates get to explain what they noticed.', 'A vote might be quick. Ask whether you know what each person is worried about.', 'A short test can give both teammates evidence to discuss.'][response]}</p></>
  ];

  return <section className="skill-activity" aria-label="Try this skill">
    <p className="eyebrow">Practice at the fair</p>
    {exercises[index]}
    <Link to="/challenge">Return to the fair →</Link>
  </section>;
}

