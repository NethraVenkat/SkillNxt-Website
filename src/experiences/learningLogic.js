export const materials=['Paper','Plastic','Metal','Unknown'];
export function sortingResult(rule,item){return item==='Unknown'?'manual':rule===item?'matched':'other';}
export function widthResult(opening,width){const clearance=Number(opening)-width;return {clearance,status:clearance>0?'clear':clearance===0?'zero':'blocked'};}
export const supplies=[['Direction signs',100],['Reusable markers',40],['Display labels',20]];
export function normalQuantity(value){return Math.min(10,Math.max(0,Math.floor(Number(value)||0)));}
export const pitchFields=[['user','Who is it for?','Visitors new to the fair'],['problem','What problem do they face?','They cannot find the sorting station'],['benefit','What would your idea help them do?','Describe one practical benefit'],['cost','What resources would it need?','Materials, time or people']];
export const announcementLines=['Please take the side path.','Look for the sorting sign after the stalls.','Keep the entrance clear for people arriving.'];
export const conversationBranches=[
 {choice:'Choose my own idea immediately',line:'I spent time on my idea too. Why did we skip it?',next:['Ask what matters most to them','Suggest testing both ideas'],responses:['You learn that keeping the entrance clear matters most to your teammate. Can your plan address that concern?','The team can compare ideas. Agree on the same test conditions before starting.']},
 {choice:'Ask what matters to my teammate',line:'I want visitors to find it without blocking the gate.',next:['Restate the concern before suggesting a plan','Invite a shared route test'],responses:['You check your understanding before proposing a solution. What would make your teammate feel heard?','You move to a shared question: can a new visitor find it while the gate stays clear?']},
 {choice:'Take a vote straight away',line:'I can accept the vote, but I still worry about the queue.',next:['Invite the concern into the plan','Test the winning idea together'],responses:['A vote chose an option but did not remove the concern. Build a check into the plan.','A shared test gives the team evidence beyond preference. Agree what would count as a blocked path.']}
];
