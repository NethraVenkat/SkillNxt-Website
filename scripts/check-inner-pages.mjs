// Render initial states through Vite's real JSX pipeline. This is a structural
// smoke check, not a replacement for browser interaction or visual testing.
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
globalThis.window={matchMedia:()=>({matches:false})};
globalThis.matchMedia=window.matchMedia;
globalThis.document={hidden:false};
const server=await createServer({server:{middlewareMode:true},appType:'custom',ssr:{noExternal:['react-router','react-router-dom'],resolve:{conditions:['module','import','development']}},plugins:[{name:'page-check-router',resolveId(id){if(id==='virtual:page-check-router')return '\0page-check-router';},load(id){if(id==='\0page-check-router')return "export {MemoryRouter,Routes,Route} from 'react-router-dom';";}}]});
try{
 const {MemoryRouter,Routes,Route}=await server.ssrLoadModule('virtual:page-check-router');
 const pages=await server.ssrLoadModule('/src/InnerPages.jsx');
 const {AboutPage}=await server.ssrLoadModule('/src/BrandPages.jsx');
 const {default:Impact}=await server.ssrLoadModule('/src/ImpactPage.jsx');
 const {default:Resources}=await server.ssrLoadModule('/src/experiences/ResourceLibrary.jsx');
 const {default:Enquiry}=await server.ssrLoadModule('/src/experiences/GuidedEnquiry.jsx');
 const {FairExperience}=await server.ssrLoadModule('/src/FairExperience.jsx');
 const {areas}=await server.ssrLoadModule('/src/content.js');
 function render(url,element,path='*'){
  const html=renderToStaticMarkup(React.createElement(MemoryRouter,{initialEntries:[url]},React.createElement(Routes,null,React.createElement(Route,{path,element}))));
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,url+' must have one primary heading');
  assert.ok(!html.includes('undefined'),url+' rendered an undefined value');
  for(const img of html.matchAll(/<img\b[^>]*>/g))assert.match(img[0],/\balt=/,url+' image needs alt');
  return html;
 }
 const element=Component=>React.createElement(Component);
 render('/about',element(AboutPage));
 for(let grade=0;grade<3;grade++){
  const html=render('/programs?grade='+grade,element(pages.ProgramsPage));
  assert.ok(html.includes('path-grade='+grade),'Learning path must use selected grade');
 }
 render('/learning-areas',element(pages.LearningPage));
 const labTitles=['See Technology in Action.','Think like an engineer.','Make Every Word Count.','Make Every Rupee Count.','Turn Your Idea Into Reality.','Find a Better Way Forward, Together.'];
 for(const [i,[slug]] of areas.entries())assert.ok(render('/learning-areas/'+slug,element(pages.AreaPage),'/learning-areas/:slug').includes(labTitles[i]));
 render('/schools',element(pages.SchoolsPage));
 const restored=render('/schools?grade=8-9&duration=60&shortlist=0,4',element(pages.SchoolsPage));
 assert.ok(restored.includes('duration=60'),'School CTA preserves legacy session duration');
 assert.ok(restored.includes('shortlist=0%2C4'),'School CTA preserves selected priorities');
 const restoredPath=render('/programs?grade=2&focus=plan',element(pages.ProgramsPage));
 assert.ok(restoredPath.includes('focus=plan'));
 assert.ok(restoredPath.includes('List setup and upkeep costs'));
 render('/parents',element(pages.ParentsPage));
 render('/beyond-the-classroom',element(pages.BeyondPage));
 render('/impact',element(Impact));
 render('/faq',element(pages.FaqPage));
 render('/privacy',element(pages.PrivacyPage));
 render('/not-a-route',element(pages.MissingPage));
 for(const role of ['learner','educator','parent'])render('/login?role='+role,element(Resources));
 for(const query of ['','?grade=6-7&duration=40&shortlist=1,4','?path-grade=2&focus=plan']){
  const html=render('/contact'+query,React.createElement(pages.ContactPage,{Form:Enquiry}));
  if(query.includes('path-grade'))assert.ok(html.includes('Plan &amp; lead'));
  if(query.includes('duration'))assert.ok(html.includes('40 minutes'));
 }
 // /challenge is retired in the public router; do not assert the legacy fair as a route.
 render('/challenge',element(pages.MissingPage));
 console.log('Inner page rendering passed: all routes, six labs, three grade bands, resource roles and enquiry contexts.');
}finally{await server.close();delete globalThis.window;delete globalThis.document;delete globalThis.matchMedia;}
