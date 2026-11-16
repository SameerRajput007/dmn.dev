import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const baseline=process.env.CAPTURE_BASELINE==='1';
const root=process.env.DESKTOP_REVIEW_OUTPUT||'work/mobile-review';
await mkdir(`${root}/${baseline?'baseline':'comparison'}`,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader','--disable-font-subpixel-positioning']});
try {
 for(const width of [768,1024,1440]){
  // Capture each theme from a fresh page; theme switching is exercised separately
  // by browser-review, avoiding status-text capture during a theme transition.
  for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
  await page.addInitScript(theme=>{localStorage.setItem('dmn-scroll-theme',theme);let seed=91;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;},theme);
  await page.goto(process.env.REVIEW_URL||'http://127.0.0.1:5173');
  await page.getByRole('button',{name:'Enter the website'}).focus();await page.keyboard.press('Enter');
  await page.locator('.galactic-eye').waitFor({state:'detached'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(2500);
   for(const p of [0,.14,.43,.84,.98]){
    await page.evaluate(p=>{document.documentElement.style.scrollBehavior='auto';const el=document.querySelector('.journey');window.scrollTo(0,p*(el.offsetHeight-innerHeight));},p);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.waitForTimeout(500);
    await page.screenshot();
    const name=`${width}-${theme}-${p}`;
    const layout=await page.locator('.topbar,.chapter-nav,.stage-copy,.world-scene,.planet-hotspot,.scene-status').evaluateAll(nodes=>nodes.map(el=>{const b=el.getBoundingClientRect();return [el.className,el.textContent,[b.x,b.y,b.width,b.height],[getComputedStyle(el).font,getComputedStyle(el).letterSpacing,getComputedStyle(el).color]];}));
    const shot=await page.screenshot({path:`${root}/${baseline?'baseline':'comparison'}/${name}.png`});
    if(baseline)await writeFile(`${root}/baseline/${name}.json`,JSON.stringify(layout));
    else {
     assert.deepEqual(layout,JSON.parse(await readFile(`${root}/baseline/${name}.json`)),`${name}: desktop layout`);
     assert.ok(shot.equals(await readFile(`${root}/baseline/${name}.png`)),`${name}: desktop screenshot differs`);
    }
   }
  await page.close();
  }
 }
 console.log(baseline?'Desktop baselines captured (30 screenshots).':'Desktop layouts and 30 screenshots are byte-identical.');
}finally{await browser.close();}
