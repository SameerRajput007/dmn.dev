import assert from "node:assert/strict";
import { chromium } from "playwright";

const builds = JSON.parse(process.env.PACING_BUILDS || '{"baseline":4393,"phase3":4395,"phase4":4394,"phase41":4396,"candidate":4183}');
const rounds = Number(process.env.PACING_ROUNDS || 3);
const devices = process.env.PACING_DEVICE ? [process.env.PACING_DEVICE] : ["mobile", "desktop"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH,
  args: ["--use-angle=metal", "--enable-webgl", "--ignore-gpu-blocklist"] });

function instrument() {
  const sample = window.__pacing = { frames: [], longTasks: [], jsTasks: [], otisUploads: [], ready: false };
  if (PerformanceObserver.supportedEntryTypes.includes("long-animation-frame")) {
    new PerformanceObserver(list => {
      for (const frame of list.getEntries()) sample.longTasks.push({
        t: frame.startTime, ms: frame.duration,
        work: frame.scripts.map(s => ({ name: s.invoker, ms: s.duration, source: (s.sourceURL || "").split("/").at(-1) })),
      });
    }).observe({ type: "long-animation-frame" });
  }
  if (PerformanceObserver.supportedEntryTypes.includes("longtask")) {
    new PerformanceObserver(list => {
      for (const task of list.getEntries()) sample.jsTasks.push({ t: task.startTime, ms: task.duration });
    }).observe({ type: "longtask" });
  }
  window.Worker = class extends window.Worker {
    constructor(url, options) {
      super(url, options);
      if (String(url).includes("nebulaDensity.worker")) this.addEventListener("message", () => { sample.ready = true; });
    }
  };
  const gl = WebGL2RenderingContext.prototype;
  const bind = gl.bindFramebuffer;
  const fbo = new WeakMap();
  gl.bindFramebuffer = function (target, buffer) {
    if (target !== this.READ_FRAMEBUFFER) fbo.set(this, buffer);
    return bind.call(this, target, buffer);
  };
  const clear = gl.clear;
  gl.clear = function (mask) {
    if (!fbo.get(this) && this.canvas.closest(".journey-stage .world-scene")) sample.frames.push(performance.now());
    return clear.call(this, mask);
  };
  const tex = gl.texImage2D;
  gl.texImage2D = function (...args) {
    if (!this.canvas.classList.contains("otis-canvas")) return tex.apply(this, args);
    const t = performance.now();
    try { return tex.apply(this, args); }
    finally { sample.otisUploads.push({ t, ms: performance.now() - t, source: args.at(-1)?.currentSrc?.split("/").at(-1) }); }
  };
}

try {
  for (const device of devices) {
    const mobile = device === "mobile";
    const names = Object.keys(builds);
    for (let round = 0; round < rounds; round++) {
      const order = [...names.slice(round % names.length), ...names.slice(0, round % names.length)];
      for (const name of order) {
        const context = await browser.newContext({ viewport: mobile ? {width:390,height:844} : {width:1280,height:800},
          deviceScaleFactor: mobile ? 2 : 1, hasTouch: mobile });
        try {
          const page = await context.newPage();
          await page.addInitScript(instrument);
          await page.goto(`http://127.0.0.1:${builds[name]}/`);
          const gate = page.getByRole("button", {name:"Enter the website"});
          await gate.press("Enter");
          await page.locator(".galactic-eye").waitFor({state:"detached"});
          await page.evaluate(() => {
            const run = document.querySelector(".journey");
            window.scrollTo({top:(run.offsetHeight-innerHeight)*3.2/40.7,behavior:"instant"});
          });
          await page.waitForFunction(() => window.__pacing.ready);
          const stats = await page.evaluate(async mobile => {
            const sample = window.__pacing;
            const run = document.querySelector(".journey");
            const factor=(run.offsetHeight-innerHeight)/40.7;
            const budget=1000/(mobile?30:60);
            const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
            const seek=units=>scrollTo({top:factor*units,behavior:"instant"});
            const summarize=(start,end)=>{
              const frames=sample.frames.filter(t=>t>=start&&t<=end);
              const intervals=frames.slice(1).map((t,i)=>t-frames[i]);
              const ordered=[...intervals].sort((a,b)=>a-b);
              const q=p=>ordered[Math.ceil(ordered.length*p)-1];
              return {frames:frames.length, median:q(.5),p95:q(.95),p99:q(.99),max:ordered.at(-1),
                dropped:intervals.reduce((sum,x)=>sum+Math.max(0,Math.round(x/budget)-1),0),
                over50:intervals.filter(ms=>ms>50).length,
                longTasks:sample.longTasks.filter(x=>x.t>=start&&x.t<=end),
                jsTasks:sample.jsTasks.filter(x=>x.t>=start&&x.t<=end),
                otisUploads:sample.otisUploads.filter(x=>x.t>=start&&x.t<=end)};
            };
            async function sweep(from,to) {
              seek(from);
              await wait(320);
              const start=performance.now();
              await new Promise(resolve=>{
                function tick(now) {
                  const t=Math.min(1,(now-start)/3400);
                  seek(from+(to-from)*t);
                  if(t<1)requestAnimationFrame(tick);else resolve();
                }
                requestAnimationFrame(tick);
              });
              const end=performance.now();
              await wait(100);
              return summarize(start,end);
            }
            await wait(900);
            return {forward:await sweep(3.2,5.6),reverse:await sweep(5.6,3.2)};
          }, mobile);
          assert.ok(stats.forward.frames > 30 && stats.reverse.frames > 30, `${name} ${device} rendered the sweeps`);
          console.log(JSON.stringify({name,device,round,...stats}));
        } finally { await context.close(); }
      }
    }
  }
} finally { await browser.close(); }
