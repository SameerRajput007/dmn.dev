import { encounter } from './portfolio-journey-fixture.mjs';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
const axe=createRequire(import.meta.url)('axe-core');
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
const results=[];
try {
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.goto(process.env.REVIEW_URL||'http://127.0.0.1:5173');
 await page.getByRole('button',{name:'Enter the website'}).focus();await page.keyboard.press('Enter');
 await page.locator('.galactic-eye').waitFor({state:'detached'});
 const audit=async name=>{await page.evaluate(axe.source);const r=await page.evaluate(()=>window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));results.push({name,violations:r.violations});console.log(name,JSON.stringify(r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))));};
 await audit('Mobile light portfolio');
 await page.getByRole('button',{name:'Switch to dark theme'}).click();await audit('Mobile dark portfolio');
 await (await encounter(page,'equinox')).click();
 const dialog=page.getByRole('dialog',{name:'Planetary command center'});await dialog.waitFor();
 await dialog.getByRole('button',{name:/Frozen Expanse/}).click();
 await dialog.locator('.mobile-camera-viewport').scrollIntoViewIfNeeded();
 await dialog.locator('.mobile-camera-viewport canvas').waitFor({timeout:60000});
 await page.waitForTimeout(1000);await audit('Mobile dark command');
 await page.screenshot({path:'work/mobile-review/390-camera-settled.png'});
 await page.evaluate(()=>{document.documentElement.dataset.theme='light';});await audit('Mobile light command');
 await dialog.getByRole('button',{name:'Expand camera'}).click();
 await page.waitForTimeout(1000);await page.screenshot({path:'work/mobile-review/390-expanded-settled.png'});
 await writeFile('work/mobile-review/accessibility.json',JSON.stringify(results,null,2));
}finally{await browser.close();}
if(results.some(r=>r.violations.length))process.exitCode=1;
