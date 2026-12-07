import { areas } from './content';

const pages = {
 '/':['SkillNxT | Career Readiness Program for School Students','SkillNxT helps students in Grades 3–9 develop future-ready skills through hands-on learning in AI, coding, robotics, communication, financial literacy, entrepreneurship and life skills.'],
 '/about':['About SkillNxT | Our Purpose and Principles','Discover the purpose, vision and learning principles behind SkillNxT’s approach to helping children use knowledge with confidence.'],
 '/programs':['The SkillNxT Program | Learning by Grade','See how learning progresses from discovery in Grades 3–5 to experimentation in Grades 6–7 and independent application in Grades 8–9.'],
 '/learning-areas':['Six Connected Learning Areas | SkillNxT','Explore digital thinking, STEM, communication, finance, entrepreneurship and emotional intelligence through an interactive skill studio.'],
 '/schools':['School Partnerships | SkillNxT','Explore partnership priorities, implementation conversations and a sample classroom-session planner for your school.'],
 '/parents':['A Parent’s Guide to Future Skills | SkillNxT','Discover ways to recognise your child’s interests and support practical thinking, communication and resilience at home.'],
 '/beyond-the-classroom':['Beyond the Classroom | SkillNxT','Explore how showcases, challenges and school-dependent interactions can connect classroom work to audiences and real-world settings.'],
 '/impact':['Student Achievements & Stories | SkillNxT','Discover independently published young achiever stories, explore the skills behind their ideas and find a practical starting point for your own learning journey.'],
 '/faq':['Frequently Asked Questions | SkillNxT','Find clear answers about who SkillNxT serves, what students explore and how the program complements the school curriculum.'],
 '/contact':['Contact SkillNxT | School Partnership Enquiry','Share your school’s location, grade bands and learning priorities to begin a program discussion with SkillNxT.'],
 '/privacy':['Enquiry Data and Privacy | SkillNxT','Understand what the school enquiry form records and how to contact SkillNxT about information you have submitted.'],
 '/login':['Resource Library | SkillNxT','Browse public learner, educator and parent resources. Choose a role to discover practical activities and useful program information.'],
 '/challenge':['School Fair Challenge | SkillNxT','Plan a visitor route, ask a teammate to test it and use their feedback to revise your school-fair design.']
};

export function metadataFor(path) {
 const area=areas.find(([slug])=>path==='/learning-areas/'+slug);
 return area?[area[1]+' | SkillNxT','Discover '+area[1].toLowerCase()+' through an age-appropriate explanation and a short, practical activity.']:pages[path]||['Page Not Found | SkillNxT','Find your next destination in the SkillNxT learning program.'];
}
