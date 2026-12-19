import { areas } from './content.js';

const pages = {
 '/':['SkillNxT | Career Readiness Program for School Students','SkillNxT helps students in Grades 3–9 develop future-ready skills through hands-on learning in AI, coding, robotics, communication, financial literacy, entrepreneurship and life skills.'],
 '/about':['About SkillNxT | Our Purpose and Principles','Discover the purpose, vision and learning principles behind SkillNxT’s approach to helping children use knowledge with confidence.'],
 '/programs':['The SkillNxT Program | Learning by Grade','See how learning progresses from discovery in Grades 3–5 to experimentation in Grades 6–7 and independent application in Grades 8–9.'],
 '/learning-areas':['Six Connected Learning Areas | SkillNxT','Explore digital thinking, STEM, communication, finance, entrepreneurship and emotional intelligence through an interactive skill studio.'],
 '/schools':['School Partnerships | SkillNxT','Explore partnership priorities, implementation conversations and a sample classroom-session planner for your school.'],
 '/parents':['A Parent’s Guide to Future Skills | SkillNxT','Discover ways to recognise your child’s interests and support practical thinking, communication and resilience at home.'],
 '/beyond-the-classroom':['Beyond the Classroom | SkillNxT','Explore how showcases, challenges and school-dependent interactions can connect classroom work to audiences and real-world settings.'],
 '/impact':['Student Progress & Sample Portfolio | SkillNxT','Explore an illustrative student portfolio showing how project work, presentations, feedback and reflection can make learning visible.'],
 '/faq':['Frequently Asked Questions | SkillNxT','Find clear answers about who SkillNxT serves, what students explore and how the program complements the school curriculum.'],
 '/contact':['Contact SkillNxT | Schools, Parents & Partnerships','Connect with SkillNxT about school programs, your child’s learning journey or a potential partnership.'],
 '/privacy':['Enquiry Data and Privacy | SkillNxT','Understand what the school enquiry form records and how to contact SkillNxT about information you have submitted.'],
 '/login':['Resource Library | SkillNxT','Browse public learner, educator and parent resources. Choose a role to discover practical activities and useful program information.'],
};

export function metadataFor(path) {
 // React Router accepts this Programs alias; metadata must resolve it identically.
 if(path==='/programs/')path='/programs';
 if(path==='/contact/')path='/contact';
 const area=areas.find(([slug])=>path==='/learning-areas/'+slug);
 return area?[area[1]+' | SkillNxT','Discover '+area[1].toLowerCase()+' through an age-appropriate explanation and a short, practical activity.']:pages[path]||['Page Not Found | SkillNxT','Find your next destination in the SkillNxT learning program.'];
}
