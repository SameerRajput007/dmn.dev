import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const require=createRequire(import.meta.url);
const axe=require('axe-core');
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
const results=[];
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.goto(process.env.REVIEW_URL||'http://127.0.0.1:4180');
 async function audit(name){
  await page.evaluate(axe.source);
  const result=await page.evaluate(()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
  results.push({name,violations:result.violations,incomplete:result.incomplete});
  console.log(name+': '+result.violations.length+' violation types');
  for(const v of result.violations) console.log(v.impact,v.id,v.nodes.map(n=>n.target.join(' ')).join('; '));
 }
 await page.getByRole('button',{name:'Enter the website'}).waitFor();
 await audit('Opening');
 await page.getByRole('button',{name:'Enter the website'}).focus();
 await page.keyboard.press('Enter');
 await page.locator('.galactic-eye').waitFor({state:'detached',timeout:30000});
 await audit('Portfolio');
 await page.evaluate(()=>{const el=document.querySelector('.journey');document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,el.offsetTop+16.0888889/37.2*(el.offsetHeight-innerHeight));});
 const entry=page.getByRole('button',{name:/aetheris · EXPLORE WORLD/i});
 await entry.waitFor({state:'visible',timeout:30000});
 await entry.focus();await page.keyboard.press('Enter');
 const dialog=page.getByRole('dialog',{name:'Planetary command center'});
 await dialog.waitFor();
 await audit('Aetheris command center');
 await dialog.locator('.cc-areas .cc-screen').first().focus();
 await page.keyboard.press('Enter');
 await audit('Aetheris selected region');
 await dialog.locator('.cc-fixed-cameras .cc-feed').first().click();
 await dialog.locator('.cc-view canvas').waitFor({timeout:120000});
 await audit('Fullscreen camera');
 await page.setViewportSize({width:390,height:844});
 await audit('Mobile fullscreen camera');
} finally {
 await mkdir('work/accessibility-review',{recursive:true});
 await writeFile('work/accessibility-review/report.json',JSON.stringify(results,null,2));
 await browser.close();
}
if(results.some(r=>r.violations.length))process.exitCode=1;
