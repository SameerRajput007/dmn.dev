import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const output=process.env.STARTUP_REVIEW_OUTPUT||'work/startup-review',url=process.env.REVIEW_URL||'http://127.0.0.1:4183';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
const results=[];
try{
 for(const theme of ['light','dark'])for(const mode of ['cold','hard-refresh','cached','slow-network','cpu-throttled']){
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await context.newPage();
  await page.addInitScript(theme=>{
   localStorage.setItem('dmn-scroll-theme',theme);
   window.startupFrames=[];window.entryRequested=false;window.startupShifts=[];
   new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.startupShifts.push(entry.value);}).observe({type:'layout-shift',buffered:true});
   const sample=()=>{
    const gate=document.getElementById('startup-entrance'),eye=document.querySelector('.galactic-eye');
    const content=document.querySelector('.site-shell')||document.querySelector('#root>main');
    const cover=gate||eye;
    let visible=!!content;for(let node=content;node;node=node.parentElement){const s=getComputedStyle(node);if(s.visibility==='hidden'||s.display==='none'||Number(s.opacity)===0)visible=false;}
    window.startupFrames.push({time:performance.now(),rootExists:!!document.getElementById("root"),background:getComputedStyle(document.documentElement).backgroundColor,cover:!!cover,opaque:cover?getComputedStyle(cover).backgroundColor:null,portfolioVisible:!!visible,theme:document.documentElement.dataset.theme,entryRequested:window.entryRequested});
    requestAnimationFrame(sample);
   };requestAnimationFrame(sample);
  },theme);
  const cdp=await context.newCDPSession(page);
  if(mode==='cpu-throttled')await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
  if(mode==='slow-network')await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:100000,uploadThroughput:50000});
  if(mode==='cold'||mode==='hard-refresh')await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  const frames=[];
  await cdp.send('Page.enable');
  cdp.on('Page.screencastFrame',async event=>{frames.push({data:event.data,timestamp:event.metadata.timestamp});await cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId});});
  await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1});
  await page.goto(url);
  if(mode==='hard-refresh'||mode==='cached')await page.reload();
  await page.locator('.galactic-eye canvas').waitFor({state:'attached',timeout:90000});
  await page.waitForTimeout(200);
  const before=await page.evaluate(()=>window.startupFrames);
  await writeFile(`${output}/latest-before.json`,JSON.stringify(before,null,2));
  assert.ok(before.length>0);
  console.log(`${theme}/${mode}: entrance remained opaque; ${before.length} frame samples`);
  assert.ok(before.every(f=>!f.portfolioVisible&&((f.cover&&f.opaque==='rgb(0, 0, 0)')||(!f.rootExists&&['rgb(0, 0, 0)','rgb(9, 10, 13)'].includes(f.background)))),`${theme}/${mode}: uncovered content`);
  assert.ok(before.filter(f=>f.theme).every(f=>f.theme===theme));
  const startupCLS=await page.evaluate(()=>window.startupShifts.reduce((a,b)=>a+b,0));
  assert.equal(startupCLS,0,`${theme}/${mode}: startup layout shift`);
  await page.evaluate(()=>window.entryRequested=true);
  await page.getByRole('button',{name:'Enter the website'}).focus();await page.keyboard.press('Enter');
  await page.locator('.galactic-eye').waitFor({state:'detached'});
  const sequence=await page.evaluate(()=>window.startupFrames);
  assert.ok(sequence.filter(f=>f.cover).every(f=>!f.portfolioVisible),'portfolio visible during entrance');
  assert.equal(await page.locator('[data-entrance-pending]').count(),0);
  assert.equal(await page.locator('.site-shell').evaluate(el=>getComputedStyle(el).visibility),'visible');
  await cdp.send('Page.stopScreencast');
  const name=`${theme}-${mode}`;await mkdir(`${output}/${name}`,{recursive:true});
  for(const [i,f] of frames.entries())await writeFile(`${output}/${name}/${String(i).padStart(4,'0')}.png`,Buffer.from(f.data,'base64'));
  await writeFile(`${output}/${name}/samples.json`,JSON.stringify(await page.evaluate(()=>window.startupFrames)));
  results.push({theme,mode,status:'passed',capturedFrames:frames.length,sampledFrames:before.length,startupCLS});
  await context.close();
 }
 for(const mode of ['no-js','module-failure','webgl-failure','early-fallback','react-failure']){
  const context=await browser.newContext({javaScriptEnabled:mode!=='no-js',reducedMotion:'reduce'}),page=await context.newPage();
  if(mode==='module-failure')await page.route('**/assets/*.js',route=>route.abort());
  if(mode==='early-fallback')await page.route('**/assets/*.js',async route=>{await new Promise(r=>setTimeout(r,1500));await route.continue();});
  if(mode==='react-failure')await page.addInitScript(()=>{window.matchMedia=()=>{throw Error('Injected React initialization failure');};});
  if(mode==='webgl-failure')await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
  await page.goto(url,{waitUntil:mode==='early-fallback'?'commit':'domcontentloaded'});
  console.log(`Fallback: ${mode}`);
  if(mode==='no-js'||mode==='react-failure')await page.locator('#root main').waitFor({state:'visible'});
  else if(mode==='module-failure'||mode==='early-fallback'){
   await page.getByRole('link',{name:'View accessible portfolio'}).click();
   await page.waitForLoadState('networkidle');
   assert.equal(await page.locator('#root main').isVisible(),true);
   assert.equal(await page.locator('.galactic-eye').count(),0);
  }else{
   await page.getByRole('button',{name:'Enter the website'}).focus();await page.keyboard.press('Enter');
   await page.locator('.galactic-eye').waitFor({state:'detached'});
  }
  results.push({mode,status:'passed'});await context.close();
 }
 await writeFile(`${output}/results.json`,JSON.stringify(results,null,2));console.log(results);
}finally{await browser.close();}
