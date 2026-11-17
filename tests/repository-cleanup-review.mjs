import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.REVIEW_URL||'http://127.0.0.1:4321';
const output=process.env.CLEANUP_REVIEW_OUTPUT||'work/repository-cleanup';
const capture=process.env.CAPTURE_BASELINE==='1';
await mkdir(`${output}/${capture?'baseline':'comparison'}`,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader','--disable-font-subpixel-positioning']});
const results=[];
try{
 for(const width of [320,390,768,1440])for(const theme of ['light','dark'])for(const route of ['/','/mission-control/']){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[],failed=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)failed.push({path:new URL(r.url()).pathname,status:r.status()});});
  await page.route('**/api/telemetry',r=>r.fulfill({json:{publicRepos:0,repositories:[]}}));
  await page.addInitScript(({theme})=>{localStorage.setItem('dmn-scroll-theme',theme);sessionStorage.setItem('dmn-entered','1');let seed=91;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;},{theme});
  await page.clock.install({time:new Date('2026-11-17T00:00:00Z')});
  await page.clock.pauseAt(new Date('2026-11-17T00:00:01Z'));
  await page.goto(base+route);
  await page.waitForTimeout(1500);
  await page.clock.fastForward(3000);
  await page.waitForTimeout(1500);
  await page.clock.fastForward(3000);
  await page.waitForTimeout(300);
  await page.clock.fastForward(1000);
  await page.evaluate(()=>document.fonts.ready);
  const name=`${width}-${theme}-${route==='/'?'portfolio':'mission'}`;
  const layout=await page.locator('h1,h2,.mc-launch,.topbar,.chapter-nav,.stage-copy,#chamber-form').evaluateAll(nodes=>nodes.map(el=>{const b=el.getBoundingClientRect(),s=getComputedStyle(el);return{tag:el.tagName,text:el.textContent,box:[b.x,b.y,b.width,b.height],font:s.font,color:s.color};}));
  const screenshot=await page.screenshot({path:`${output}/${capture?'baseline':'comparison'}/${name}.png`,animations:'disabled'});
  const record={name,errors,failed,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),layout};
  if(capture)await writeFile(`${output}/baseline/${name}.json`,JSON.stringify(record));
  else{
   const expected=JSON.parse(await readFile(`${output}/baseline/${name}.json`));
   assert.deepEqual(record,expected,`${name}: layout/errors/assets changed`);
   const identical=screenshot.equals(await readFile(`${output}/baseline/${name}.png`));
   results.push({name,layoutIdentical:true,pngIdentical:identical});
  }
  console.log(name,capture?'captured':results.at(-1));await context.close();
 }
 await writeFile(`${output}/${capture?'baseline':'comparison'}-results.json`,JSON.stringify(results,null,2));
 if(!capture&&results.some(r=>!r.pngIdentical))process.exitCode=1;
}finally{await browser.close();}
