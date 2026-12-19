import { metadataFor } from '../src/pageMetadata.js';

const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export function pageHtml(template,path,origin){
 const [title,description]=metadataFor(path);
 const base=new URL(origin).origin;
 const image=new URL('/social-share.png',base).href;
 const canonical=new URL(path,base).href;
 const tags=[['property','og:type','website'],['property','og:site_name','SkillNxT'],['property','og:title',title],['property','og:description',description],['property','og:url',canonical],['property','og:image',image],['property','og:image:alt','Illustration of students exploring robotics together'],['name','twitter:card','summary_large_image'],['name','twitter:title',title],['name','twitter:description',description],['name','twitter:image',image]].map(([kind,name,value])=>`<meta ${kind}="${name}" content="${escape(value)}">`).join('\n');
 return template.replace(/<title>[\s\S]*?<\/title>/,`<title>${escape(title)}</title>`).replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${escape(description)}">`).replace(/<!-- social-meta:start -->[\s\S]*?<!-- social-meta:end -->/,`<!-- social-meta:start -->\n${tags}\n<link rel="canonical" href="${escape(canonical)}">\n<!-- social-meta:end -->`);
}
