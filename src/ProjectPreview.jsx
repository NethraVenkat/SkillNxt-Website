import React, { useState } from 'react';
import './project-preview.css';

const projects=[
 {title:'Every great story starts with “what if?”',tag:'The story map',caption:'A character. A challenge. A choice that changes the story.',choices:['Build a crossing','Ask for help'],responses:['Mira sketches a bridge from fallen branches. What would she test before taking the first step?','Mira invites a friend to find another route. What might they notice together?'],prompt:'Mira’s path ends at a river. What happens next?'},
 {title:'Small changes. A different result.',tag:'The smart planter',caption:'Make a prediction. Change one thing. Observe what happens.',choices:['A wider opening','A smaller opening'],responses:['Predict how quickly the water might leave. How would you collect evidence?','Predict whether the water would last longer. What would you keep the same for a fair comparison?'],prompt:'Two openings. One investigation. Which would you test first?'},
 {title:'An idea becomes useful when people need it.',tag:'The community venture',caption:'Start with a need. Listen to people. Shape a practical proposal.',choices:['Listen to users','Plan the costs'],responses:['Ask classmates when they last needed an item they rarely use. Would a shared lending shelf help?','List the materials and time needed for a lending shelf. Which could you source without buying new?'],prompt:'Could a shared school shelf make borrowing easier?'}
];

export default function ProjectPreview({grade}){
 const [choice,setChoice]=useState(0);const project=projects[grade];
 const art=[['story','An illustrated storybook world with a young adventurer, a wooden bridge and a turquoise river.'],['planter','An illustrative water-saving planter prototype with a bottle reservoir and an investigation sketchbook.'],['venture','An illustrative school lending shelf and students developing a community project.']][grade];
 return <div className="project-preview project-preview-generated"><figure className="project-preview-artwork"><img src={'/project-preview-'+art[0]+'.webp'} alt={art[1]} width="1200" height="800" loading="lazy" decoding="async"/><div className="project-preview-top"><span>Illustrative project</span><span>Grades {['3–5','6–7','8–9'][grade]}</span></div><figcaption><p>{project.tag}</p><h3>{project.title}</h3></figcaption></figure><div className="project-preview-interaction"><p>{project.prompt}</p><div role="group" aria-label="Explore a project choice">{project.choices.map((label,i)=><button type="button" key={label} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{label}</button>)}</div><p className="project-preview-response" aria-live="polite">{project.responses[choice]}</p></div></div>;
}
