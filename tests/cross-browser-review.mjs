import { encounter } from './portfolio-journey-fixture.mjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';
import {launchReviewBrowser} from './launch-review-browser.mjs';

const output='work/cross-browser-review';
await mkdir(output,{recursive:true});
const results=[];
for(const [name,engine] of Object.entries({chromium,firefox,webkit}).filter(([name])=>!process.env.REVIEW_BROWSERS||process.env.REVIEW_BROWSERS.split(",").includes(name))){
 let browser,close;
 try{
  const session=await launchReviewBrowser(name,engine,{headless:true,...(name==='chromium'?{args:['--enable-unsafe-swiftshader']}: {})});
  browser=session.browser;close=session.close;
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(process.env.REVIEW_URL||'http://127.0.0.1:4192');
  assert.equal(response.status(),200);
  await page.getByRole('button',{name:'Enter the website'}).focus();
  await page.keyboard.press('Enter');
  await page.locator('.galactic-eye').waitFor({state:'detached',timeout:30000});
  const scroll=async fraction=>{
   await page.evaluate(fraction=>{
    document.documentElement.style.scrollBehavior='auto';
    const el=document.querySelector('.journey');
   if(!el){document.getElementById('skills').scrollIntoView();return;}
    window.scrollTo(0,el.offsetTop+fraction*(el.offsetHeight-innerHeight));
   },fraction);
   await page.waitForTimeout(700);
  };
  const entry=await encounter(page,'aetheris');
  await entry.focus();await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog',{name:'Planetary command center'});
  await dialog.waitFor({timeout:30000});
  assert.equal(await dialog.locator('.cc-areas .cc-screen').count(),8);
  await dialog.locator('.cc-areas .cc-screen').first().focus();
  await page.keyboard.press('Enter');
  assert.equal(await dialog.locator('.cc-sector-survey-face').count(),4);
  await dialog.locator('.cc-fixed-cameras .cc-feed').first().click();
  const view=dialog.locator('.cc-view');
  await view.locator('canvas').waitFor({timeout:120000});
  await page.waitForTimeout(2000);
  assert.equal(await view.locator('[data-cloud-error="true"]').count(),0);
  await page.screenshot({path:output+'/'+name+'-camera.png'});
  await view.getByRole('button',{name:/BACK TO COMMAND/}).click();
  await dialog.getByRole('button',{name:/RETURN TO ORBIT/}).click();
  await dialog.waitFor({state:'detached'});
  await page.setViewportSize({width:390,height:844});
  await page.locator('.journey-stage .world-scene canvas').waitFor();
  await scroll(.25);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.site-shell').getAttribute('data-motion'),'off');
  await page.screenshot({path:output+'/'+name+'-mobile.png'});
  assert.deepEqual(errors,[]);
  results.push({browser:name,status:'passed'});
 }catch(error){
  results.push({browser:name,status:'failed',error:String(error)});
 }finally{await close?.();}
}
await writeFile(output+"/results"+(process.env.REVIEW_BROWSERS?"-"+process.env.REVIEW_BROWSERS:"")+".json",JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
if(results.some(r=>r.status==='failed'))process.exitCode=1;
