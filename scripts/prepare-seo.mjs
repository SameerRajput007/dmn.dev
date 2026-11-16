import { readFile, writeFile } from 'node:fs/promises';
import { profile, projects, skills, services } from '../src/content/portfolio.js';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list = items => items.map(item => '<li>'+escape(item)+'</li>').join('');
const fallback = '<main><h1>'+escape(profile.name)+'</h1><p>'+escape(profile.role+' · '+profile.focus)+'</p><p>A real-time interactive portfolio built with React and Three.js.</p><h2>Selected work</h2>'+projects.map(p=>'<article><h3>'+escape(p.title)+'</h3><p>'+escape(p.description)+'</p><p>'+escape(p.stack.join(', '))+'</p>'+(p.href?'<a href="'+escape(p.href)+'">'+escape(p.linkLabel)+'</a>':'')+'</article>').join('')+'<h2>Skills</h2><ul>'+list(skills.map(s=>s.name))+'</ul><h2>Services</h2><ul>'+list(services.map(s=>s.title+': '+s.text))+'</ul><h2>Contact</h2><p><a href="mailto:'+escape(profile.email)+'">Email</a> · <a href="'+escape(profile.github)+'">GitHub</a> · <a href="/resume/">Resume</a></p><p>Enable JavaScript for the interactive journey.</p></main>';
const graph={'@context':'https://schema.org','@graph':[{'@type':'Person','@id':'#person',name:profile.name,jobTitle:profile.role,sameAs:[profile.github],knowsAbout:skills.map(s=>s.name)},{'@type':'WebSite',name:'dmn.dev',author:{'@id':'#person'},description:'A cinematic interactive developer portfolio.'}]};
const person=graph['@graph'][0];
const website=graph['@graph'][1];
person.description=profile.role+' and '+profile.focus;
website.inLanguage='en';
website.hasPart=projects.map(p=>({'@id':'#project-'+p.number}));
for(const p of projects){
 graph['@graph'].push({'@type':'CreativeWork','@id':'#project-'+p.number,name:p.title,description:p.description,creator:{'@id':'#person'},keywords:p.stack.join(', '),...(p.href?{url:p.href}:{})});
}
const file=new URL('../dist/index.html',import.meta.url);
let html=await readFile(file,'utf8');
if(!html.includes('<div id="root"></div>'))throw Error('Missing root placeholder');
html=html.replace('<div id="root"></div>','<div id="root">'+fallback+'</div>').replace(/<noscript id="static-noscript">[\s\S]*?<\/noscript>/,'').replace('</head>','<script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,'\\u003c')+'</script>\n</head>');
const configured=process.env.SITE_URL?.trim();
if(configured){
 const url=new URL(configured);
 if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('SITE_URL must be a public HTTPS origin without a path');
 const home=url.origin+'/';
 const image=url.origin+'/images/social-preview.jpg';
 for(const entity of graph['@graph']){
  if(entity['@id']?.startsWith('#'))entity['@id']=home+entity['@id'];
  for(const key of ['author','creator'])if(entity[key]?.['@id']?.startsWith('#'))entity[key]['@id']=home+entity[key]['@id'];
  for(const part of entity.hasPart||[])part['@id']=home+part['@id'];
 }
 graph['@graph'][1].url=home;
 graph['@graph'][1]['@id']=home+'#website';
 html=html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'<script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,'\\u003c')+'</script>');
 html=html.replaceAll('content="/images/social-preview.jpg"','content="'+escape(image)+'"');
 html=html.replace('</head>','<link rel="canonical" href="'+escape(home)+'" />\n<meta property="og:url" content="'+escape(home)+'" />\n</head>');
 const resume=new URL('../dist/resume/index.html',import.meta.url);
 let resumeHtml=await readFile(resume,'utf8');
 if(!/<link[^>]+rel=["']canonical["']/i.test(resumeHtml))resumeHtml=resumeHtml.replace('</head>','<link rel="canonical" href="'+escape(home+'resume/')+'" />\n</head>');
 await writeFile(resume,resumeHtml);
 await writeFile(new URL('../dist/sitemap.xml',import.meta.url),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+escape(home)+'</loc></url><url><loc>'+escape(home+'resume/')+'</loc></url></urlset>\n');
 await writeFile(new URL('../dist/robots.txt',import.meta.url),'User-agent: *\nAllow: /\nSitemap: '+home+'sitemap.xml\n');
 console.log('SEO: canonical URLs, absolute social images and sitemap generated');
}else{
 console.log('SEO: SITE_URL not configured; skipping public canonical URLs and sitemap');
}
await writeFile(file,html);
console.log('SEO: static portfolio content and Person/WebSite structured data generated');
