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
 console.log('SEO verified: JavaScript-free portfolio, projects, skills, structured data and resume response');
} finally {await browser.close();}
