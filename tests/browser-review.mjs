import { chapter } from './portfolio-journey-fixture.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

// Start Vite first. CHROME_PATH optionally selects an installed Chromium.
const output = process.env.REVIEW_OUTPUT || 'work/browser-review';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  let losingContext = false;
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    if (losingContext && /^(THREE\.WebGLRenderer: )?Context Lost\.?$/i.test(message.text())) return;
    errors.push(message.text());
  });
  await page.goto(process.env.REVIEW_URL || 'http://localhost:5173');
  // Enter through the current opening using its keyboard-accessible control.
  const entry = page.getByRole('button', { name: 'Enter the website' });
  await entry.focus();
  await page.keyboard.press('Enter');
  await page.locator('.galactic-eye').waitFor({ state: 'detached', timeout: 30000 });
  await page.waitForTimeout(1800);
  for (const name of ['capital', 'fighter']) {
    const response = await page.request.get(new URL(`/models/spacecraft/${name}.bin`, page.url()).href);
    assert.ok(response.ok());
    assert.equal((await response.body()).length, 720000);
  }
  const scrollTo = async p => {
    await page.evaluate(p => {
      document.documentElement.style.scrollBehavior = 'auto';
      const el = document.querySelector('.journey');
      if (!el) { document.getElementById('skills').scrollIntoView(); return; }
      window.scrollTo(0, el.offsetTop + p * (el.offsetHeight - innerHeight));
    }, p);
    await page.waitForTimeout(700);
  };
  for (const p of [0.07, 0.209, 0.272, 0.35, 0.4214, 0.5186, 0.8236, 0.209]) {
    await scrollTo(p);
    await page.screenshot({ path: `${output}/desktop-${p}.png` });
  }
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.screenshot({ path: `${output}/dark.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.journey-stage .world-scene canvas').waitFor();
  await scrollTo(0.25);
  await page.screenshot({ path: `${output}/mobile.png` });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.site-shell').getAttribute('data-motion'), 'off');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const toggle = page.getByRole('button', { name: 'Reduce motion', exact: true });
  await toggle.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.site-shell').getAttribute('data-motion'), 'off');
  await page.getByRole('button', { name: 'Motion on', exact: true }).click();
  assert.equal(await page.locator('.site-shell').getAttribute('data-motion'), 'on');
  // Context loss must retain readable DOM content and show the poster fallback.
  const canvas = page.locator('.journey-stage .world-scene canvas');
  await canvas.waitFor();
  losingContext = true;
  await canvas.evaluate(canvas => {
    canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
  });
  const fallback = page.locator('.world-scene.scene-failed .world-scene__fallback');
  await fallback.waitFor();
  await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.world-scene__fallback')).opacity) > 0);
  losingContext = false;
  await chapter(page, 'skills');
  assert.ok(await page.getByText('A practical toolkit, growing with every project.').isVisible());
  assert.deepEqual(errors, []);
  console.log('Passed: desktop/reverse scroll, dark theme, mobile overflow, keyboard motion toggle, reduced motion, context-loss fallback; no browser errors.');
} finally {
  await browser.close();
}
