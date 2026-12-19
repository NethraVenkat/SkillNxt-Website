export const sites = [
  {name: 'Near the entrance', benefit: 'Easy to find from the gate', cost: 'The queue gathers near the entrance'},
  {name: 'Beside the stalls', benefit: 'Close to where people buy refreshments', cost: 'Shoppers and the sorting queue share a path'},
  {name: 'Along the side path', benefit: 'Keeps the entrance and stalls clear', cost: 'First-time visitors may miss the turn'}
];
export const groups = ['3–5', '6–7', '8–9'];
export const roles = ['Visitor', 'Stall team', 'Organiser'];
export const stages = ['Plan', 'Peer test', 'Reveal', 'Revise'];
export const views = [
  ['I can see the station as soon as I walk in.', 'I can find it after I pass the stalls.', 'I need to know where to turn.'],
  ['The stall paths stay clear, but the entrance fills up.', 'Our customers and the sorting queue share the same space.', 'Our stall path stays clear.'],
  ['I would keep an eye on the gate.', 'I would check whether the two queues overlap.', 'I would add directions where the paths split.']
];
export const prompts = [
  'Choose where the sorting station should go.',
  'Place the station somewhere easy to find without blocking the entrance.',
  'Balance finding the station, keeping paths clear, and a ₹300 revision budget.'
];
export const improvements = [
  {name: 'Keep the plan', cost: 0},
  {name: 'Add a sign at the fork', cost: 100},
  {name: 'Send a guide to the gate', cost: 0}
];
