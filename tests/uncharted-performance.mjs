import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const baseline = process.env.BASELINE_URL || "http://127.0.0.1:4393/";
const candidate = process.env.REVIEW_URL || "http://127.0.0.1:4183/";
const output = process.env.REVIEW_OUTPUT || "work/uncharted-performance";
await mkdir(output, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--use-angle=metal", "--enable-webgl", "--ignore-gpu-blocklist"],
});
const widths = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };

function instrument() {
  const stats = window.__passage = {
    contexts: 0, bakes: 0, volumeUploads: 0, volumeDeletes: 0, textures: 0,
    draws: [], longFrames: [], presented: null, prepared: null,
  };
  const contexts = new WeakSet();
  const owned = new WeakSet();
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    const gl = getContext.call(this, type, ...args);
    if (gl && type === "webgl2" && this.closest(".world-scene") && !contexts.has(gl)) {
      contexts.add(gl);
      stats.contexts++;
    }
    return gl;
  };
  const nativeWorker = window.Worker;
  window.Worker = class extends nativeWorker {
    constructor(url, options) {
      super(url, options);
      if (String(url).includes("nebulaDensity.worker")) stats.bakes++;
    }
  };
  const proto = WebGL2RenderingContext.prototype;
  const bind = proto.bindFramebuffer;
  const bindings = new WeakMap();
  proto.bindFramebuffer = function (target, buffer) {
    if (target !== this.READ_FRAMEBUFFER) bindings.set(this, buffer);
    return bind.call(this, target, buffer);
  };
  const clear = proto.clear;
  proto.clear = function (...args) {
    if (contexts.has(this) && this.canvas.closest(".uncharted") && !bindings.get(this)) stats.draws.push(performance.now());
    return clear.apply(this, args);
  };
  const createTexture = proto.createTexture;
  proto.createTexture = function () {
    const texture = createTexture.call(this);
    if (contexts.has(this) && texture) { owned.add(texture); stats.textures++; }
    return texture;
  };
  const volumeTextures = new WeakSet();
  const storage = proto.texStorage3D;
  proto.texStorage3D = function (target, levels, format, width, height, depth) {
    if (contexts.has(this) && width * height * depth > 1_000_000) {
      const texture = this.getParameter(this.TEXTURE_BINDING_3D);
      if (texture) volumeTextures.add(texture);
      stats.volumeUploads++;
    }
    return storage.call(this, target, levels, format, width, height, depth);
  };
  const removeTexture = proto.deleteTexture;
  proto.deleteTexture = function (texture) {
    if (owned.delete(texture)) stats.textures--;
    if (volumeTextures.delete(texture)) stats.volumeDeletes++;
    return removeTexture.call(this, texture);
  };
  const observer = new MutationObserver(() => {
    if (stats.presented === null && document.querySelector(".uncharted[open]")) stats.presented = performance.now();
    if (stats.prepared === null && document.querySelector(".uncharted[open] .uncharted-guide")) stats.prepared = performance.now();
  });
  observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
  if (PerformanceObserver.supportedEntryTypes.includes("long-animation-frame")) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) stats.longFrames.push({
        time: entry.startTime, duration: entry.duration,
        scripts: entry.scripts.map((script) => [script.invoker, script.duration, new URL(script.sourceURL || location.href).pathname]),
      });
    }).observe({ type: "long-animation-frame" });
  }
}

const signal = (page) => page.getByRole("link", { name: "Follow the unidentified signal" });
const dialog = (page) => page.getByRole("dialog", { name: "The Uncharted" });
const entry = async (page, url) => {
  await page.goto(url);
  const eye = page.getByRole("button", { name: "Enter the website" });
  await eye.focus();
  await eye.press("Enter");
  await page.locator(".galactic-eye").waitFor({ state: "detached" });
  await page.locator(".journey-stage canvas").waitFor();
  await page.waitForTimeout(650);
};
const open = async (page, mobile) => {
  await page.evaluate(() => {
    const stats = window.__passage;
    stats.presented = stats.prepared = null;
    stats.clicked = performance.now();
  });
  if (mobile) await signal(page).tap();
  else await signal(page).press("Enter");
  await dialog(page).getByRole("slider").waitFor({ timeout: 40_000 });
  return page.evaluate(() => {
    const { clicked, prepared, presented, contexts, bakes, volumeUploads, volumeDeletes, textures } = window.__passage;
    return { revealMs: presented - clicked, readyMs: prepared - clicked, contexts, bakes, volumeUploads, volumeDeletes, textures };
  });
};
const close = async (page) => {
  await dialog(page).getByRole("button", { name: "Return to portfolio", exact: true }).click();
  await dialog(page).waitFor({ state: "detached" });
};

async function sweep(page, reverse) {
  return page.evaluate(async (reverse) => {
    const viewport = document.querySelector(".uncharted-viewport");
    const stats = window.__passage;
    const from = reverse ? 1 : 0;
    const to = reverse ? 0 : 1;
    const max = viewport.scrollHeight - viewport.clientHeight;
    viewport.scrollTop = from * max;
    await new Promise((resolve) => setTimeout(resolve, 420));
    const duration = 3600;
    stats.draws = [];
    const start = performance.now();
    await new Promise((resolve) => {
      const tick = (now) => {
        const phase = Math.max(0, Math.min(1, (now - start) / duration));
        viewport.scrollTop = (from + (to - from) * phase) * max;
        if (phase < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
    const deltas = stats.draws.slice(1).map((value, index) => value - stats.draws[index]).sort((a, b) => a - b);
    return {
      fps: (stats.draws.length - 1) * 1000 / (stats.draws.at(-1) - stats.draws[0]),
      median: deltas[Math.floor(deltas.length * 0.5)],
      p95: deltas[Math.floor(deltas.length * 0.95)],
      p99: deltas[Math.floor(deltas.length * 0.99)],
      max: deltas.at(-1),
      longFrames: stats.longFrames.filter((frame) => frame.time >= start),
    };
  }, reverse);
}

const measurements = [];
try {
  for (const [revision, url] of [["phase2", baseline], ["phase3", candidate]]) {
    for (const [device, viewport] of Object.entries(widths)) {
      const context = await browser.newContext({ viewport, hasTouch: device === "mobile" });
      const page = await context.newPage();
      await page.addInitScript(instrument);
      await entry(page, url);
      const initial = await page.evaluate(() => {
        const resources = [performance.getEntriesByType("navigation")[0], ...performance.getEntriesByType("resource")];
        return {
          requests: resources.length,
          transferBytes: resources.reduce((sum, resource) => sum + resource.transferSize, 0),
          scriptAndCssBytes: resources.filter((resource) => /\.(js|css)$/.test(resource.name)).reduce((sum, resource) => sum + resource.encodedBodySize, 0),
          dedicated: resources.filter((resource) => /Uncharted-|createPassageScene-|nebulaDensity.worker/.test(resource.name)).map((resource) => resource.name),
        };
      });
      assert.deepEqual(initial.dedicated, []);
      const mobile = device === "mobile";
      const cold = await open(page, mobile);
      const forward = await sweep(page, false);
      const reverse = await sweep(page, true);
      await close(page);
      const warm = await open(page, mobile);
      await close(page);
      const repeated = await open(page, mobile);
      await close(page);
      const idle = revision === "phase3" && device === "desktop"
        ? await page.waitForFunction(() => window.__passage.volumeDeletes === 1, {}, { timeout: 24_000 }).then(() =>
          page.evaluate(() => ({ textures: window.__passage.textures, volumeDeletes: window.__passage.volumeDeletes })))
        : undefined;
      if (revision === "phase3") {
        assert.equal(repeated.contexts, 1);
        assert.equal(repeated.bakes, 1);
        assert.equal(repeated.volumeUploads, 1);
        assert.equal(repeated.textures, warm.textures);
      }
      const result = { revision, device, initial, cold, warm, repeated, forward, reverse, idle };
      measurements.push(result);
      console.log(JSON.stringify(result));
      await context.close();
    }
  }

  const context = await browser.newContext({ viewport: widths.desktop });
  const page = await context.newPage();
  await page.addInitScript(instrument);
  await entry(page, candidate);
  const client = await context.newCDPSession(page);
  await client.send("Network.enable");
  await client.send("Network.emulateNetworkConditions", {
    offline: false, latency: 240, downloadThroughput: 125_000, uploadThroughput: 62_500,
  });
  await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const atReturn = await page.evaluate(() => {
    window.scrollTo({ top: 700, behavior: "instant" });
    return window.scrollY;
  });
  await signal(page).press("Enter");
  await page.locator(".topbar__signal[data-preparing]").waitFor();
  assert.equal(await dialog(page).count(), 0);
  assert.equal(await page.locator(".journey-stage canvas").count(), 1);
  await page.keyboard.press("Escape");
  await page.waitForURL((url) => !url.searchParams.has("experience"));
  assert.equal(await dialog(page).count(), 0);
  assert.equal(await page.evaluate(() => window.scrollY), atReturn);
  const constrained = await open(page, false);
  assert.equal(constrained.contexts, 1);
  await close(page);
  assert.equal(await page.evaluate(() => window.scrollY), atReturn);
  measurements.push({ constrained, cancelRestored: true });
  console.log(JSON.stringify(measurements.at(-1)));
  await context.close();

  const failure = await browser.newContext({ viewport: widths.desktop });
  const fallbackPage = await failure.newPage();
  await fallbackPage.addInitScript(instrument);
  const dustRequests = [];
  await fallbackPage.route("**/astronomical-dust-detail.bin", (route) => {
    dustRequests.push(route.request().url());
    return route.abort();
  });
  await entry(fallbackPage, candidate);
  const fallback = await open(fallbackPage, false);
  assert.equal(dustRequests.length, 1);
  assert.equal(fallback.contexts, 1);
  assert.equal(fallback.volumeUploads, 1);
  await close(fallbackPage);
  measurements.push({ fallback, dustDetailBlocked: true });
  console.log(JSON.stringify(measurements.at(-1)));
  await failure.close();
} finally {
  await writeFile(`${output}/measurements.json`, JSON.stringify(measurements, null, 2));
  await browser.close();
}
