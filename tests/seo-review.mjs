import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { profile, projects, skills } from '../src/content/portfolio.js';
const url=process.env.REVIEW_URL||'http://127.0.0.1:4188';
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({javaScriptEnabled:false});
 const response=await page.goto(url);
 assert.equal(response.status(),200);
 assert.equal(await page.locator('h1').innerText(),profile.name);
 const content=await page.locator('main').innerText();
 for(const item of [...projects.map(p=>p.title),...skills.map(s=>s.name)])assert.ok(content.includes(item),item);
 const data=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
 assert.ok(data['@graph'].some(x=>x['@type']==='Person'&&x.name===profile.name));
 assert.ok(data['@graph'].some(x=>x['@type']==='WebSite'&&x.name==='dmn.dev'));
 assert.equal(await page.locator('a[href="/resume/"]').count(),1);
 assert.equal((await page.request.get(new URL('/resume/',url).href)).status(),200);
 const person=data['@graph'].find(x=>x['@type']==='Person');
 const website=data['@graph'].find(x=>x['@type']==='WebSite');
 assert.equal(website.author['@id'],person['@id']);
 assert.equal(website.hasPart.length,projects.length);
 for(const project of projects){
  const entity=data['@graph'].find(x=>x['@type']==='CreativeWork'&&x.name===project.title);
  assert.ok(entity,project.title);
  assert.equal(entity.description,project.description);
  assert.equal(entity.creator['@id'],person['@id']);
  assert.ok(website.hasPart.some(part=>part['@id']===entity['@id']));
 }
 console.log('GEO verified: all project entities, author references and website relationships');
 if(process.env.SITE_URL){
  const home=new URL('/',process.env.SITE_URL).href;
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),home);
  assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'),home);
  for(const selector of ['meta[property="og:image"]','meta[name="twitter:image"]'])assert.equal(await page.locator(selector).getAttribute('content'),home+'images/social-preview.jpg');
  const image=await page.request.get(new URL('/images/social-preview.jpg',url).href);
  assert.equal(image.status(),200);
  assert.match(image.headers()['content-type'],/^image\//);
  const sitemap=await page.request.get(new URL('/sitemap.xml',url).href);
  assert.equal(sitemap.status(),200);
  const xml=await sitemap.text();
  for(const address of [home,home+'resume/'])assert.ok(xml.includes('<loc>'+address+'</loc>'));
  const robots=await page.request.get(new URL('/robots.txt',url).href);
  assert.ok((await robots.text()).includes('Sitemap: '+home+'sitemap.xml'));
  await page.goto(new URL('/resume/',url).href);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),home+'resume/');
  assert.ok(data['@graph'].some(x=>x['@type']==='WebSite'&&x.url===home));
  console.log('Advanced SEO verified: canonical URLs, social image, sitemap, robots and structured data');
 }
 console.log('SEO verified: JavaScript-free portfolio, projects, skills, structured data and resume response');
} finally {await browser.close();}
