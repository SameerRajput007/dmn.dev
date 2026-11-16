import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const output=process.env.PERF_OUTPUT||'work/mobile-performance/before.json';
const repeats=Number(process.env.PERF_RUNS||3),results=[];
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
try{
 for(let run=0;run<repeats;run++){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const contexts=new WeakMap();let next=0;
   const metrics=window.__perf={contexts:[],draws:[],uploads:[],compiles:[],longTasks:[],rects:0,queries:0};
   new PerformanceObserver(list=>metrics.longTasks.push(...list.getEntries().map(e=>({at:e.startTime,ms:e.duration})))).observe({type:'longtask',buffered:true});
   const get=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){const context=get.call(this,type,...args);if(context&&/^webgl/.test(type)&&!contexts.has(context)){const id=++next;contexts.set(context,id);metrics.contexts.push({id,at:performance.now()});}return context;};
   for(const name of ['drawArrays','drawElements']){const draw=WebGL2RenderingContext.prototype[name];WebGL2RenderingContext.prototype[name]=function(...args){const at=performance.now();const value=draw.apply(this,args);metrics.draws.push({id:contexts.get(this),at,ms:performance.now()-at,kind:this.canvas.closest('.mobile-encounter')?.dataset.planet||this.canvas.parentElement.className});return value;};}
   const upload=WebGL2RenderingContext.prototype.bufferData;WebGL2RenderingContext.prototype.bufferData=function(...args){metrics.uploads.push({id:contexts.get(this),bytes:args[1]?.byteLength||0});return upload.apply(this,args);};
   const compile=WebGL2RenderingContext.prototype.compileShader;WebGL2RenderingContext.prototype.compileShader=function(...args){metrics.compiles.push({id:contexts.get(this),at:performance.now()});return compile.apply(this,args);};
   const rect=Element.prototype.getBoundingClientRect;Element.prototype.getBoundingClientRect=function(...args){if(this.hasAttribute('data-mobile-beat'))metrics.rects++;return rect.apply(this,args);};
   const query=Element.prototype.querySelectorAll;Element.prototype.querySelectorAll=function(selector){if(selector==='[data-mobile-beat]')metrics.queries++;return query.call(this,selector);};
  });
  await page.goto(process.env.REVIEW_URL||'http://127.0.0.1:4173');
  await page.getByRole('button',{name:'Enter the website'}).focus();await page.keyboard.press('Enter');await page.locator('.galactic-eye').waitFor({state:'detached'});
  await page.emulateMedia({reducedMotion:'no-preference'});
  const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');
  const mark=()=>page.evaluate(()=>({at:performance.now(),contexts:window.__perf.contexts.length,uploads:window.__perf.uploads.length,compiles:window.__perf.compiles.length,rects:window.__perf.rects,queries:window.__perf.queries}));
  const delta=async start=>page.evaluate(start=>{
   const m=window.__perf,draws=m.draws.filter(x=>x.at>=start.at),groups={};
   for(const draw of draws){const g=groups[draw.kind]??=[];if(!g.length||draw.at-g.at(-1)>5)g.push(draw.at);}
   const cadence={};for(const [name,times] of Object.entries(groups)){const intervals=times.slice(1).map((v,i)=>v-times[i]).filter(v=>v<200);intervals.sort((a,b)=>a-b);cadence[name]={frames:times.length,p50:intervals[Math.floor(intervals.length*.5)]||0,p95:intervals[Math.floor(intervals.length*.95)]||0};}
   return {contexts:m.contexts.length-start.contexts,uploads:m.uploads.length-start.uploads,uploadBytes:m.uploads.slice(start.uploads).reduce((s,x)=>s+x.bytes,0),compiles:m.compiles.length-start.compiles,rects:m.rects-start.rects,queries:m.queries-start.queries,longTasks:m.longTasks.filter(x=>x.at>=start.at),cadence};
  },start);
  await page.locator('[data-planet="equinox"]').scrollIntoViewIfNeeded();await page.waitForTimeout(600);
  let start=await mark();await page.waitForTimeout(3000);const orbitCadence=await delta(start);
  start=await mark();for(let i=0;i<3;i++){await page.locator('#arrival').scrollIntoViewIfNeeded();await page.waitForTimeout(200);await page.locator('[data-planet="equinox"]').scrollIntoViewIfNeeded();await page.waitForTimeout(300);}const orbitReentry=await delta(start);
  await page.locator('#arrival').scrollIntoViewIfNeeded();start=await mark();await page.evaluate(async()=>{document.documentElement.style.scrollBehavior='auto';for(let i=0;i<60;i++){window.scrollBy(0,3);await new Promise(requestAnimationFrame);}});const scroll=await delta(start);
  await page.getByRole('button',{name:'Explore equinox'}).click();const dialog=page.getByRole('dialog',{name:'Planetary command center'});await dialog.waitFor();
  await dialog.getByRole('button',{name:/Frozen Expanse/}).click();await dialog.locator('.mobile-camera-viewport').scrollIntoViewIfNeeded();await dialog.locator('.mobile-camera-viewport canvas').waitFor({timeout:60000});await page.waitForTimeout(700);
  start=await mark();const switchMs=[];for(let i=0;i<6;i++){const t=performance.now();await dialog.getByRole('group',{name:'Camera selection'}).locator('button').nth((i+1)%2).click();await page.waitForFunction(()=>{const c=document.querySelector('.mobile-camera-viewport canvas');return c&&c.width>0;});await page.waitForTimeout(180);switchMs.push(performance.now()-t);}const cameraSwitch=await delta(start);
  start=await mark();await dialog.getByRole('group',{name:'Survey sectors'}).locator('button').nth(1).click();await page.waitForTimeout(300);const sectorSwitch=await delta(start);
  const heap=(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='JSHeapUsedSize')?.value;
  assert.deepEqual(errors,[]);
  results.push({run,orbitCadence,orbitReentry,scroll,cameraSwitch,sectorSwitch,switchMs,heapBytes:heap});
  console.log(`Performance run ${run+1}/${repeats}: reentry contexts=${orbitReentry.contexts}; switch contexts=${cameraSwitch.contexts}; scroll rects=${scroll.rects}`);
  await page.close();
 }
 await mkdir('work/mobile-performance',{recursive:true});await writeFile(output,JSON.stringify({environment:'Chromium headless SwiftShader on Mac; 390x844 DPR2; no CPU throttle; not physical-device GPU timings',results},null,2));
}finally{await browser.close();}
