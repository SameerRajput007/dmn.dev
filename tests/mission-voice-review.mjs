import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const output=process.env.VOICE_REVIEW_OUTPUT||'work/mission-voice-review';
const base=process.env.REVIEW_URL||'http://127.0.0.1:4321';
await mkdir(output,{recursive:true});
// Valid short PCM WAV exercises decoding/playback without contacting a paid provider.
const wav=Buffer.alloc(44+1600);wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(1600,40);
const server=await chromium.launchServer({headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']});
const owner=server.process();let browser;const results=[],audioCleanup=[];
const snapshot=()=>execFileSync('ps',['-axo','pid=,ppid=,stat='],{encoding:'utf8'}).trim().split('\n').map(line=>{const [pid,ppid,state]=line.trim().split(/\s+/);return{pid:Number(pid),ppid:Number(ppid),state};});
try{
 browser=await chromium.connect(server.wsEndpoint());
 for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage(),requests=[],errors=[];
  try{
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/telemetry',r=>r.fulfill({json:{publicRepos:0,repositories:[]}}));
  await page.route('**/api/mission-speech',r=>{requests.push({path:'speech',body:r.request().postDataJSON()});return r.fulfill({contentType:'audio/wav',body:wav});});
  await page.route('**/api/mission-intelligence',r=>{requests.push({path:'intelligence',body:r.request().postDataJSON()});return r.fulfill({json:{reply:'Regression intelligence available.',actions:[]}});});
  await page.addInitScript(()=>{
   window.__dmnReviewAudio=[];
   const NativeAudio=window.AudioContext||window.webkitAudioContext;
   if(NativeAudio)window.AudioContext=class extends NativeAudio{
    constructor(...args){super(...args);window.__dmnReviewAudio.push(this);}
   };
   window.SpeechRecognition=class{
    start(){this.onstart?.();this.onresult?.({results:[[{transcript:'Open AI Signal'}]]});this.onend?.();}
   };
  });
  await page.goto(base+'/mission-control/',{timeout:90000});
  await page.locator('#chamber-mic').focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#chamber-response')?.textContent.toLowerCase()==='opened ai signal.',{},{timeout:30000});
  await page.waitForFunction(()=>document.querySelector('#chamber-status')?.textContent==='NEURAL LINK / STANDBY');
  const input=page.locator('#chamber-question');
  await input.fill('Explain this portfolio');await input.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#chamber-response')?.textContent==='Regression intelligence available.',{},{timeout:30000});
  await page.waitForFunction(()=>document.querySelector('#chamber-status')?.textContent==='NEURAL LINK / STANDBY');
  assert.ok(requests.some(r=>r.path==='intelligence'));
  assert.ok(requests.some(r=>r.path==='speech'));
  assert.deepEqual(errors,[]);
  results.push({width,status:'passed',recognition:'synthetic transcript',intelligence:'mocked provider response',speech:'valid WAV playback',requests:requests.map(r=>r.path)});
  }finally{
   try{
    const cleanup=await page.evaluate(async()=>{
     window.speechSynthesis?.cancel();
     for(const context of window.__dmnReviewAudio||[])if(context.state!=='closed')await context.close();
     for(const media of document.querySelectorAll('audio,video'))media.pause();
     return{contexts:(window.__dmnReviewAudio||[]).length,allClosed:(window.__dmnReviewAudio||[]).every(c=>c.state==='closed'),speechPending:window.speechSynthesis?.pending||false,speechSpeaking:window.speechSynthesis?.speaking||false};
    });
    audioCleanup.push({width,...cleanup});
    assert.equal(cleanup.allClosed,true);assert.equal(cleanup.speechPending,false);assert.equal(cleanup.speechSpeaking,false);
   }finally{await context.close();}
  }
 }
 await writeFile(`${output}/results.json`,JSON.stringify(results,null,2));console.log(results);
}finally{
 const owned=new Set([owner.pid]);
 try{
  const processes=snapshot();
  for(let changed=true;changed;){changed=false;for(const item of processes)if(owned.has(item.ppid)&&!owned.has(item.pid)){owned.add(item.pid);changed=true;}}
 }finally{try{await browser?.close();}finally{await server.close();}}
 let remaining=[];
 for(let attempt=0;attempt<30;attempt++){
  remaining=snapshot().filter(p=>owned.has(p.pid)&&!p.state.startsWith('Z'));
  if(!remaining.length)break;
  await new Promise(resolve=>setTimeout(resolve,100));
 }
 await writeFile(`${output}/cleanup.json`,JSON.stringify({browserPID:owner.pid,ownedPIDs:[...owned],exitCode:owner.exitCode,signalCode:owner.signalCode,remainingProcesses:remaining,audioCleanup,muted:true},null,2));
 assert.deepEqual(remaining,[],'voice test left owned browser processes running');
}
