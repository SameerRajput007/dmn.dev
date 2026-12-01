import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { launchReviewBrowser } from "./launch-review-browser.mjs";

const url = process.env.REVIEW_URL || "http://127.0.0.1:4183/";
const output = process.env.REVIEW_OUTPUT;
if (output) await mkdir(output, { recursive: true });

const signalName = "Follow the unidentified signal";
const enter = async (page) => {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const eye = page.getByRole("button", { name: "Enter the website" });
  await eye.focus();
  await page.keyboard.press("Enter");
  await page.locator(".galactic-eye").waitFor({ state: "detached" });
};
const settled = async (page) => page.locator(".uncharted[open]:not([data-preparing])").waitFor();
const save = async (page, name) => {
  if (output) await page.screenshot({ path: `${output}/${name}.jpg`, type: "jpeg", quality: 90 });
};
if (!process.env.REVIEW_BROWSERS || process.env.REVIEW_BROWSERS.split(",").includes("chromium")) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--enable-unsafe-swiftshader"] });
  try {
    for (const width of [320, 360, 375, 390, 414, 430, 767, 768, 1440]) {
      const mobile = width < 768;
      const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, hasTouch: mobile });
      const page = await context.newPage();
      const assets = [];
      page.on("request", (request) => assets.push(new URL(request.url()).pathname));
      await page.addInitScript(() => {
        window.__sceneDraws = { portfolio: 0, passage: 0, otis: 0 };
        const drawElements = WebGL2RenderingContext.prototype.drawElements;
        WebGL2RenderingContext.prototype.drawElements = function (...args) {
          if (this.canvas.classList.contains("otis-canvas")) window.__sceneDraws.otis++;
          return drawElements.apply(this, args);
        };
        const draw = WebGL2RenderingContext.prototype.drawArrays;
        WebGL2RenderingContext.prototype.drawArrays = function (...args) {
          if (this.canvas.closest(".uncharted")) window.__sceneDraws.passage++;
          else if (this.canvas.closest(".world-scene")) window.__sceneDraws.portfolio++;
          return draw.apply(this, args);
        };
      });
      await enter(page);
      if (width === 1440) await page.getByRole("button", { name: "Switch to dark theme" }).click();
      const previousTheme = await page.locator("html").getAttribute("data-theme");
      const signal = page.getByRole("link", { name: signalName });
      await signal.waitFor();
      assert.equal(await page.getByText("The Uncharted", { exact: true }).count(), 0);
      assert.equal(assets.some((asset) => /\/Uncharted-|\/uncharted\/Uncharted\.jsx/.test(asset)), false);
      const bounds = await signal.boundingBox();
      assert.ok(bounds.width >= 44 && bounds.height >= 44);
      const topbar = await page.locator(".topbar__right").boundingBox();
      assert.ok(bounds.x + bounds.width <= topbar.x && topbar.x + topbar.width <= width);
      await page.evaluate(() => window.scrollTo({ top: 777, behavior: "instant" }));
      const before = await page.evaluate(() => window.scrollY);
      if (width === 1440 || width === 390) await save(page, `signal-${width}`);
      if (mobile) await signal.tap();
      else {
        await signal.focus();
        await page.keyboard.press("Enter");
      }
      const dialog = page.getByRole("dialog", { name: "The Uncharted" });
      await dialog.waitFor();
      assert.equal(await page.getByRole("navigation", { name: "Journey chapters" }).count(), 0);
      await settled(page);
      await dialog.getByRole("slider", { name: "Passage progress" }).waitFor();
      assert.ok(assets.some((asset) => /\/Uncharted-|\/uncharted\/Uncharted\.jsx/.test(asset)));

      if (width === 390 || width === 1440) {
        await page.waitForTimeout(770);
        await save(page, `entry-${width}`);
        const stoppedDraws = await page.evaluate(() => window.__sceneDraws.portfolio);
        if (mobile) {
          const session = await page.context().newCDPSession(page);
          await session.send("Input.synthesizeScrollGesture", { x: width / 2, y: 400, yDistance: -580, speed: 1800, gestureSourceType: "touch" });
        } else {
          await page.mouse.move(720, 430);
          await page.mouse.wheel(780, 780);
        }
        await page.waitForFunction(() => Number(document.querySelector(".uncharted-guide input").value) > 0);
        const slider = dialog.getByRole("slider");
        await slider.focus();
        await slider.press("Home");
        await slider.press("ArrowRight");
        assert.ok(Number(await slider.inputValue()) > 0);
        const seek = (progress) => page.locator(".uncharted-viewport").evaluate((viewport, target) => {
          viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) * target;
        }, progress);
        await seek(0.39 * 0.72);
        const adrian = dialog.getByRole("button", { name: "Explore planet Adrian" });
        await adrian.waitFor();
        if (mobile) await adrian.tap();
        else await adrian.press("Enter");
        const returnToJourney = dialog.getByRole("button", { name: "Return to journey" });
        await returnToJourney.waitFor();
        assert.ok(await dialog.getByRole("heading", { name: /^Adrian$/i }).isVisible());
        await returnToJourney.press("Enter");
        assert.equal(await adrian.evaluate((marker) => marker === document.activeElement), true);
        await seek(0.90 * 0.72);
        await page.waitForFunction(() => document.querySelector(".uncharted .world-scene[data-nebula]"));
        await page.waitForTimeout(600);
        await save(page, `nebula-${width}`);
        const metrics = await page.evaluate(() => window.__sceneDraws);
        assert.equal(metrics.portfolio, stoppedDraws);
        assert.ok(metrics.passage > 30);
        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        assert.deepEqual(axe.violations.map(({ id }) => id), []);
        if (!mobile) {
          const beforeLoss = await slider.inputValue();
          await page.locator(".uncharted canvas").evaluate((canvas) => {
            const extension = canvas.getContext("webgl2").getExtension("WEBGL_lose_context");
            canvas.addEventListener("webglcontextlost", () => setTimeout(() => extension.restoreContext(), 650), { once: true });
            extension.loseContext();
          });
          await dialog.getByText("The live passage is unavailable on this device.").waitFor();
          await slider.waitFor();
          assert.equal(await slider.inputValue(), beforeLoss);
          await slider.focus();
        }
        await seek(0.91);
        await dialog.getByText("The Armada", { exact: true }).waitFor();
        await save(page, `armada-${width}`);
        await seek(0.39 * 0.72);
        await adrian.waitFor();
        await slider.press("End");
        await dialog.getByRole("button", { name: "Finish passage" }).waitFor();
        await page.waitForTimeout(550);
        await save(page, `exit-${width}`);
        await slider.press("Home");
        await page.waitForFunction(() => document.querySelector(".uncharted-copy").hasAttribute("data-intro"));
      }

      if (width === 1440) await page.goBack();
      else if (width === 767) await page.keyboard.press("Escape");
      else await dialog.getByRole("button", { name: "Return to portfolio", exact: true }).click();
      await dialog.waitFor({ state: "detached" });
      await page.waitForFunction(() => document.activeElement?.classList.contains("topbar__signal"));
      assert.equal(await page.evaluate(() => window.scrollY), before);
      assert.equal(await page.locator("html").getAttribute("data-theme"), previousTheme);
      assert.equal(new URL(page.url()).searchParams.has("experience"), false);
      if (width === 1440) {
        await page.goForward();
        await dialog.waitFor();
        await page.evaluate(() => history.back());
        await page.locator(".uncharted[open][data-leaving]").waitFor();
        await page.evaluate(() => history.forward());
        await page.locator(".uncharted[open]:not([data-leaving])").waitFor();
        await dialog.getByRole("button", { name: "Return to portfolio", exact: true }).click();
        await dialog.waitFor({ state: "detached" });
        assert.equal(await page.evaluate(() => window.scrollY), before);

        await page.evaluate(() => {
          const journey = document.querySelector(".journey");
          window.scrollTo({ top: (journey.offsetHeight - innerHeight) * 6.2 / 40.7, behavior: "instant" });
        });
        const otis = page.getByRole("button", { name: /Otis. Grab and stretch/ });
        await otis.waitFor();
        await page.waitForFunction(() => window.__sceneDraws.otis > 0);
        const mood = page.locator(".otis-mood");
        const previousMood = await mood.textContent();
        await otis.press("Enter");
        await page.waitForFunction((previous) => document.querySelector(".otis-mood")?.textContent !== previous, previousMood);
        const expression = await mood.textContent();
        const otisPosition = await page.evaluate(() => window.scrollY);
        await signal.press("Enter");
        await dialog.waitFor();
        await page.waitForTimeout(5200);
        await dialog.getByRole("button", { name: "Return to portfolio", exact: true }).click();
        await dialog.waitFor({ state: "detached" });
        assert.equal(await mood.textContent(), expression);
        assert.equal(await page.evaluate(() => window.scrollY), otisPosition);
      }
      console.log(`Chromium ${width}px: discovery, lazy load, passage, exact scroll and focus return`);
      await context.close();
    }

    for (const mode of ["reduced", "no-webgl", "module-error"]) {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      if (mode === "no-webgl") await page.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type.startsWith("webgl") ? null : getContext.call(this, type, ...args);
        };
      });
      if (mode === "module-error") await page.route(/\/Uncharted-.*\.js|\/uncharted\/Uncharted\.jsx/, (route) => route.abort());
      const requests = [];
      page.on("request", (request) => requests.push(new URL(request.url()).pathname));
      await page.goto(new URL("?experience=uncharted", url).href);
      const dialog = page.getByRole("dialog", { name: mode === "module-error" ? "Signal unavailable" : "The Uncharted" });
      await dialog.waitFor();
      if (mode !== "module-error") {
        await settled(page);
        assert.equal(await dialog.getByRole("slider").count(), 0);
        assert.equal(await page.locator(".journey-stage .world-scene").count(), 0);
        assert.equal(requests.some((path) => /createJourneyScene|\/models\//.test(path)), false);
        if (mode === "reduced") {
          await dialog.getByText("Inside the nebula").waitFor();
          await dialog.getByRole("button", { name: "View the Armada" }).click();
          await dialog.getByText("The Armada", { exact: true }).waitFor();
          await dialog.getByRole("button", { name: "View the nebula" }).click();
          await dialog.getByText("Inside the nebula").waitFor();
        }
        else await dialog.getByText("The live passage is unavailable on this device.").waitFor();
      }
      await dialog.getByRole("button", { name: "Return to portfolio", exact: true }).click();
      await dialog.waitFor({ state: "detached" });
      await page.locator(".journey-stage .world-scene").waitFor();
      assert.equal(new URL(page.url()).searchParams.has("experience"), false);
      console.log(`Chromium direct entry: ${mode} and return`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

for (const engine of [firefox, webkit]) {
  if (process.env.REVIEW_BROWSERS && !process.env.REVIEW_BROWSERS.split(",").includes(engine.name())) continue;
  const { browser: other, close } = await launchReviewBrowser(engine.name(), engine);
  try {
    const context = await other.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await enter(page);
    await page.getByRole("link", { name: signalName }).click();
    await settled(page);
    await page.getByRole("button", { name: "Return to portfolio", exact: true }).click();
    await page.getByRole("dialog", { name: "The Uncharted" }).waitFor({ state: "detached" });
    console.log(`${engine.name()}: mobile-size reduced-motion entry and return`);
  } finally {
    await close();
  }
}
