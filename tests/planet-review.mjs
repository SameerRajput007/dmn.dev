import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

const output=process.env.REVIEW_OUTPUT||'work/planet-review';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(process.env.REVIEW_URL||'http://localhost:4173');
 await page.getByRole('button',{name:'Enter the website'}).focus();
 await page.keyboard.press('Enter');
 await page.locator('.galactic-eye').waitFor({state:'detached',timeout:30000});
 const worlds=[['inkfall',5.25/37.2,6],['aetheris',16.0888889/37.2,8],['moonfall',21.8666667/37.2,6],['arcadia',29/37.2,7],['equinox',31.4/37.2,8]];
 for(const [name,fraction,count] of worlds){
  await page.evaluate(fraction=>{
   document.documentElement.style.scrollBehavior='auto';
   const el=document.querySelector('.journey');
   window.scrollTo(0,el.offsetTop+fraction*(el.offsetHeight-innerHeight));
  },fraction);
  const entry=page.getByRole('button',{name:new RegExp(name+' · EXPLORE WORLD','i')});
  await entry.waitFor({state:'visible',timeout:30000});
  await entry.focus();await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog',{name:'Planetary command center'});
  await dialog.waitFor({state:'visible',timeout:30000});
  assert.equal(await dialog.locator('.cc-areas .cc-screen').count(),count);
  const region=dialog.locator('.cc-areas .cc-screen').first();
  await region.focus();await page.keyboard.press('Enter');
  assert.equal(await dialog.locator('.cc-sector-survey-face').count(),4);
  assert.equal(await dialog.locator('.cc-fixed-cameras .cc-feed').count(),2);
  const start=Date.now();
  await dialog.locator('.cc-fixed-cameras .cc-feed').first().click();
  const view=dialog.locator('.cc-view');
  const canvas=view.locator('canvas');
  await canvas.waitFor({state:'visible',timeout:120000});
  await page.waitForTimeout(2000);
  assert.equal(await view.locator('[data-cloud-error="true"]').count(),0);
  assert.equal(await dialog.locator('.cc-body canvas').count(),0);
  await view.locator('.cc-panorama').focus();await page.keyboard.press('ArrowRight');
  await page.screenshot({path:output+'/'+name+'.png'});
  console.log(name+': camera canvas ready, controls exercised, '+(Date.now()-start)+' ms including settling');
  await view.getByRole('button',{name:/BACK TO COMMAND/}).click();
  await view.waitFor({state:'detached'});
  await dialog.getByRole('button',{name:/RETURN TO ORBIT/}).click();
  await dialog.waitFor({state:'detached'});
 }
 assert.deepEqual(errors,[]);
 console.log('Passed: five planetary command centers, region/sector/camera counts, representative fullscreen camera and return navigation; no uncaught page errors.');
} finally {await browser.close();}
