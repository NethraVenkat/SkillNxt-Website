import ContactExperience from './ContactPage';
import FaqExperience from './FaqPage';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { areas, areaGuides, grades, faqPageItems as faqs } from './content';
import { OpportunityExplorer, FaqExplorer } from './Pages';
import { PartnershipSteps } from './Interactive';
import SchoolsExperience from './schools/SchoolsPage';
import {ConnectedStudio,ShowcasePlanner,PrivacyJourney,RouteFinder} from './experiences/PageExperiences';
import './inner-pages.css';
import './learning-collection.css';
import LearningWorld from './LearningWorld';
import LearningAreaExperience from './LearningAreaExperience';
import BeyondPremium from './BeyondPremium';
import Icon from './Icon';
import AreaIcon from './ProgramIcon';
import ProgramsExperience from './ProgramsPage';
import ParentsStory from './ParentsPage';

const palettes = ['#ece6ff','#e4dcfa','#f0eaff','#e7dfff','#eae2fb','#e2d9f6'];
function Label({ children }) { return <p className="nx-label">{children}</p>; }
function SectionTitle({ label, title, text }) { return <div className="nx-section-title"><Label>{label}</Label><h2>{title}</h2>{text && <p>{text}</p>}</div>; }
function Endcap({ title = 'Their next chapter starts with you.', text = 'Bring practical, connected skill development to your school.', to = '/contact', action = 'Start a conversation' }) { return <section className="nx-endcap shell"><div><Label>Let’s prepare them together</Label><h2>{title}</h2><p>{text}</p></div><Link className="button nx-button-light" to={to}>{action}</Link></section>; }
function Art({ src, alt = '', className = '' }) { return <img className={className} src={'/' + src} alt={alt} width="900" height="600" loading="lazy" decoding="async"/>; }

export function ProgramsPage() {
 return <ProgramsExperience/>;
}
export function LearningPage() { return <LearningWorld/>; }

export function AreaPage() {
 const {slug}=useParams();const i=areas.findIndex(a=>a[0]===slug);
 if(i<0)return <MissingPage/>;
 return <LearningAreaExperience key={slug} index={i}/>;
}

export function SchoolsPage() { return <SchoolsExperience/>; }

export function ParentsPage() {return <ParentsStory/>;}

export function BeyondPage() { return <BeyondPremium/>; }

export function FaqPage() {return <FaqExperience/>;}

export function ContactPage() {return <ContactExperience/>;}

export function PrivacyPage() {return <div className="nx-page nx-privacy"><section className="shell nx-privacy-heading"><div className="nx-privacy-mark" aria-hidden="true">◇</div><Label>Website information</Label><h1>A clear view of<br/><em>what you share.</em></h1><p>The school enquiry form helps SkillNxT understand your request and contact you about it.</p></section><section className="shell nx-privacy-content"><PrivacyJourney/><div className="nx-policy-body"><article><Label>The enquiry record</Label><h2>Contact details and school context.</h2><p>The website stores the name, role, school, email, city, grade-band selection and message you submit, together with a submission reference and time. Please do not include student information.</p><p>If you enquire from a session plan or shortlist, those choices may be included in your message.</p></article><article><Label>Preferences and questions</Label><h2>Your theme choice stays in your browser.</h2><p>The day or night preference is saved locally on your device. The parent interest activity and illustration choices are not submitted with a school enquiry.</p><p>Use the contact form to ask SkillNxT about information you have shared, including access, correction or removal requests.</p><Link className="button" to="/contact">Ask about your information</Link></article></div></section></div>;}

export function MissingPage() {return <div className="nx-page nx-missing shell"><div><Label>Page not found</Label><h1>A new direction<br/>is still possible.</h1><p>The address may have changed. Choose a useful starting point below.</p><div className="actions"><Link className="button" to="/learning-areas">Browse the curriculum</Link><Link className="button outline" to="/">Return to Home</Link></div></div><RouteFinder/></div>;}
