import { encounter } from './portfolio-journey-fixture.mjs';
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
 const worlds=[['inkfall',6],['aetheris',8],['moonfall',6],['arcadia',7],['equinox',8]];
 for(const [name,count] of worlds){
  const entry=await encounter(page,name);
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
