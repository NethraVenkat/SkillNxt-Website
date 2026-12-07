export const areas=[
 ['ai-coding-digital-skills','AI, Coding & Digital Skills','Think in systems','Computational thinking, coding fundamentals, AI awareness and responsible technology use. Activities may include Scratch, Python basics and introductory digital projects.','Map the decisions a sorting tool would make before writing code.','⌘'],
 ['robotics-stem-innovation','Robotics, STEM & Innovation','Build, test, improve','Explore robotics, electronics, microcontrollers and IoT through designing and testing simple models.','Build a cardboard sorting station and test how different shapes move through it.','⚙'],
 ['communication-leadership','Communication & Leadership','Find your voice','Practise public speaking, storytelling, group discussion, teamwork, listening and presentation.','Explain a design choice and use peer questions to improve it.','◎'],
 ['financial-literacy','Financial Literacy','Make thoughtful choices','Learn about saving, budgeting, needs versus wants, responsible spending and informed decisions.','Compare two school event plans against a fixed budget.','₹'],
 ['entrepreneurship-business','Entrepreneurship & Business','Turn ideas into action','Identify everyday problems, develop ideas, understand value creation and explore business through mini-projects.','Interview potential users and pitch a solution to their needs.','↗'],
 ['life-skills-emotional-intelligence','Life Skills & Emotional Intelligence','Grow with others','Develop self-awareness, empathy, collaboration, resilience, adaptability and responsible choices through guided activities and reflection.','Reflect on how teammates listened and responded when a test failed.','◇']
];
/* One-line promise and a "Try this" challenge for each learning area, in the same order as areas */
export const areaCopy=[
 ['Think like a computer, create like a human.','Map the decisions a sorting machine would make before writing any code.'],
 ['Build it, test it, make it better.','Build a cardboard sorting station and test how different shapes move through it.'],
 ['Speak up, listen well, lead together.','Explain a design choice, then use your classmates’ questions to improve it.'],
 ['Smart choices start small.','Compare two school event plans against a fixed budget. Which one wins?'],
 ['See a problem, create a solution.','Interview three people about a problem, then pitch them your fix.'],
 ['Grow stronger together.','When a test fails, how did your team listen and respond?']
];

export const areaGuides = [
 {summary:'Explore the relationship between a rule, the information it receives and the result it produces.',challenge:'Can a simple rule make a useful decision?',context:'A digital system follows the instructions it is given. Start by making those instructions clear enough for someone else to test.',steps:['State the rule in one sentence.','Try an example that should match and one that should not.','Describe a case where the rule would need improving.'],hint:'Separate the condition from the action: if this is true, do this.'},
 {summary:'Investigate the small design decisions that determine whether a physical model works as intended.',challenge:'What changes when one measurement changes?',context:'A promising design still needs a fair test. Keep the object and test conditions the same while you adjust one feature of the model.',steps:['Predict what will happen before testing.','Change one measurement and observe the result.','Explain what the observation tells you about the design.'],hint:'A model that fails can still give you useful information if you know what changed.'},
 {summary:'Build an explanation around the people listening: what they need to know, and what helps them follow.',challenge:'What does your audience need to hear first?',context:'A message can contain the right information and still be difficult to follow. Organising it well is part of communicating thoughtfully.',steps:['Name the audience and the purpose of the message.','Choose an opening that gives people a reason to listen.','Ask a listener what they understood and revise one part.'],hint:'Try saying the message out loud. Notice where you need to add context or slow down.'},
 {summary:'Weigh a decision against a real constraint, then explain what you would prioritise and why.',challenge:'How would you decide what matters most?',context:'A budget makes trade-offs visible. Rather than choose an option by price alone, consider the need it meets and what else the money could support.',steps:['List the costs before making a choice.','Check how the total compares with the amount available.','Explain one thing you would keep and one you could change.'],hint:'Over budget? Revisit the least essential cost before cutting every item equally.'},
 {summary:'Look at an idea through the eyes of the person it is intended to help, then test the underlying assumption.',challenge:'Would someone else find your idea useful?',context:'A good pitch begins with understanding a need. Ask a specific question, listen to the answer and use it to sharpen the proposal.',steps:['Describe the person and the problem in plain language.','Explain the benefit of your proposed change.','Identify an assumption that a short conversation could test.'],hint:'Ask about an experience someone has had, rather than whether they like your idea.'},
 {summary:'Recognise how a group responds to uncertainty and practise a response that makes room for every perspective.',challenge:'How can disagreement lead to a better decision?',context:'Working together involves more than reaching agreement quickly. The way a group listens and responds affects what it is able to notice.',steps:['Invite each person to explain their concern.','Restate a viewpoint before responding to it.','Agree on an observation or small test that could help.'],hint:'A useful question is: what have we each noticed that the others may have missed?'}
];
/* [range, stage, in the fair project students…, what they make, the teacher asks, in one line] */
export const grades=[
 ['3–5','Discover & Explore','Create a story map with a character, a problem and two possible endings. Share it with a partner and listen to their interpretation.','A storyboard, a spoken explanation and a revised ending.','“What else could your character try?”','Explore ideas through stories, play and simple choices.'],
 ['6–7','Build & Experiment','Design a water-saving planter, estimate the materials required and compare two ways to release water into the soil.','A model, a materials budget and a record of observations.','“What would make this a fair test?”','Connect investigation, teamwork and design decisions.'],
 ['8–9','Apply & Innovate','Identify a small community need, gather feedback and develop a proposal that considers value, costs and practical constraints.','An evidence summary, a proposal and a short pitch.','“Whose perspective could change your recommendation?”','Develop an independent point of view and support it with evidence.']
];
/* [step, tagline, what happens, in the school fair project] */
export const approach=[
 ['Discover','Begin with a worthwhile question.','Notice a situation, ask what matters and connect it to something students already understand.','A class investigates why two identical plants might need different amounts of water.'],
 ['Create','Give the idea a form.','Use a sketch, model, experiment or explanation to make the thinking available for discussion.','Teams sketch a simple watering system and choose materials for a first model.'],
 ['Collaborate','Let another perspective in.','Discuss different approaches, share responsibility and make decisions that the group can explain.','A partner checks the test plan and points out a condition the team had overlooked.'],
 ['Reflect & Grow','Use the experience to move forward.','Compare the intention with what happened and identify a specific improvement worth trying.','The class records one useful observation, one limitation and one change for a second test.']
];
/* [question, answer, audience: all | schools | parents] */
export const faqs=[
 ['What is SkillNxT?','A Career Readiness Program that adds hands-on learning in technology, communication, money, entrepreneurship and life skills to school education.','all'],
 ['Which grades is it for?','Grades 3–9, with activities matched to each age group.','all'],
 ['Is it just a coding class?','No. Coding is one of six areas. Children also build, present, budget, pitch ideas and work in teams.','parents'],
 ['How is it different from regular classes?','Children learn by doing: projects, teamwork and challenges instead of only listening and memorising.','parents'],
 ['Does it replace our curriculum?','No. It supports your curriculum, subjects and exam preparation, and never replaces them.','schools'],
 ['How do we get started?','Contact us. We’ll discuss your students, timetable and goals, then suggest a plan that fits.','schools']
];

export const faqPageItems=[
 ...faqs.map((entry,index)=>index===3?['How does the learning work?','Students explore ideas through activities, practical projects, discussion and reflection. These experiences build on the knowledge they develop in school.','parents']:entry),
 ['Are visits and industry interactions guaranteed?','These opportunities depend on the school’s implementation plan and available partnerships. Discuss the options and practical arrangements with SkillNxT.','schools'],
 ['What can show student progress?','Project work, presentations, observations and student reflection can provide different kinds of evidence. The Impact page shows an illustrative example, rather than verified program results.','all'],
 ['Is the parent activity an assessment?','No. It suggests a learning area to explore together. It does not measure a child’s ability or predict a career.','parents'],
 ['Do the public resources need an account?','No. The resource library provides guest access to activities and information for learners, educators and parents.','all']
];
