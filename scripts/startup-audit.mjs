import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import os from "node:os";
import process from "node:process";

const base = process.env.AUDIT_URL || "http://localhost:3006";
const results = [];

for (const width of [1440, 320, 390, 430, 768]) {
  console.log("Testing:", width + "px");

  const browser = await chromium.launch({
    headless: process.env.HEADLESS === "true",
    args: process.env.AUDIT_SOFTWARE_WEBGL === "1" ? ["--enable-unsafe-swiftshader"] : []
  });

  try {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      deviceScaleFactor: width < 768 ? 2 : 1,
      isMobile: width < 768,
      hasTouch: width < 768
    });

    const page = await context.newPage();
    const errors = [];

    page.on("pageerror", error => {
      errors.push(error.message);
    });

    await page.addInitScript(() => {
      window.startupTasks = [];

      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          window.startupTasks.push({
            start: Math.round(entry.startTime),
            duration: Math.round(entry.duration)
          });
        }
      }).observe({ type: "longtask", buffered: true });
    });

    await page.goto(base + "/mission-control/", {
      waitUntil: "domcontentloaded",
      timeout: 60000
    });

    await page.waitForTimeout(4000);

    const metrics = await page.evaluate(() => {
      const nav =
        performance.getEntriesByType("navigation")[0];

      return {
        domReadyMs: nav.domContentLoadedEventEnd,
        loadMs: nav.loadEventEnd,
        longTasks: window.startupTasks,
        resources: performance
          .getEntriesByType("resource")
          .sort((a, b) => b.duration - a.duration)
          .slice(0, 15)
          .map(r => ({
            name: r.name,
            durationMs: Math.round(r.duration),
            bytes: r.transferSize
          })),
        submitLabel: document
          .querySelector('#chamber-form button[type="submit"]')
          ?.getAttribute("aria-label"),
        responseTabIndex: document
          .querySelector("#chamber-response")?.tabIndex
      };
    });

    const record = { width, errors, metrics };

    try {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();

      record.violations = result.violations.map(v => ({
        id: v.id,
        impact: v.impact,
        targets: v.nodes.map(n => n.target)
      }));

      console.log(
        width + "px:",
        record.violations.length,
        "accessibility violations;",
        errors.length,
        "JavaScript errors"
      );
    } catch (error) {
      record.accessibilityError = error.message;
      console.log("Accessibility test:", error.message);
    }

    results.push(record);
    await context.close();

  } catch (error) {
    results.push({ width, error: error.message });
    console.log("Test failed:", error.message);
  } finally {
    await browser.close();
  }
}

const output =
  process.env.AUDIT_OUTPUT || os.homedir() + "/Desktop/dmn-startup-audit.json";

fs.writeFileSync(
  output,
  JSON.stringify(results, null, 2)
);

console.log("Audit saved:", output);
