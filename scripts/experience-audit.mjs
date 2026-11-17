import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

const browser = await chromium.launch({
  headless: process.env.HEADLESS !== "false",
  args: process.env.AUDIT_SOFTWARE_WEBGL === "1" ? ["--enable-unsafe-swiftshader"] : []
});

const results = [];

const devices = [
  { name: "Desktop", width: 1440, height: 900 },
  { name: "Mobile 320", width: 320, height: 720 },
  { name: "Mobile 390", width: 390, height: 844 },
  { name: "Mobile 430", width: 430, height: 932 },
  { name: "Tablet", width: 768, height: 1024 }
];

const base = process.env.AUDIT_URL ||
  "http://localhost:3006";

for (const device of devices) {
  for (const route of ["/", "/mission-control/"]) {
    const mobile = device.width < 768;

    const context = await browser.newContext({
      viewport: {
        width: device.width,
        height: device.height
      },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1
    });

    const page = await context.newPage();
    const errors = [];
    const failedRequests = [];

    page.on("pageerror", error => {
      errors.push(error.message);
    });

    page.on("requestfailed", request => {
      failedRequests.push({
        url: request.url(),
        error: request.failure()?.errorText
      });
    });

    await page.addInitScript(() => {
      window.auditMetrics = {
        longTasks: [],
        layoutShift: 0,
        lcp: 0
      };

      for (const type of [
        "longtask",
        "layout-shift",
        "largest-contentful-paint"
      ]) {
        try {
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              if (type === "longtask") {
                window.auditMetrics.longTasks.push(
                  entry.duration
                );
              }

              if (type === "layout-shift" &&
                  !entry.hadRecentInput) {
                window.auditMetrics.layoutShift +=
                  entry.value;
              }

              if (type === "largest-contentful-paint") {
                window.auditMetrics.lcp =
                  entry.startTime;
              }
            }
          }).observe({ type, buffered: true });
        } catch {
          // Unsupported performance entry type.
        }
      }
    });

    try {
      await page.goto(base + route, {
        waitUntil: "domcontentloaded",
        timeout: 60000
      });

      await page.waitForTimeout(5000);

      const entrance = page.getByRole("button", {
        name: /enter the galactic eye/i
      }).first();

      if (route === "/" &&
          await entrance.isVisible()) {
        await entrance.click({ timeout: 10000 });
        await page.waitForTimeout(4000);
      }

      const frames = await page.evaluate(async () => {
        const intervals = [];
        let previous = performance.now();
        const start = previous;

        await new Promise(resolve => {
          function sample(now) {
            intervals.push(now - previous);
            previous = now;

            if (now - start < 5000) {
              requestAnimationFrame(sample);
            } else {
              resolve();
            }
          }

          requestAnimationFrame(sample);
        });

        intervals.shift();

        const sorted = [...intervals].sort(
          (a, b) => a - b
        );

        const average = intervals.reduce(
          (sum, value) => sum + value, 0
        ) / intervals.length;

        return {
          fps: Math.round(1000 / average),
          averageFrameMs: +average.toFixed(2),
          p95FrameMs: +(
            sorted[Math.floor(sorted.length * .95)]
          ).toFixed(2),
          framesOver50ms: intervals.filter(
            value => value > 50
          ).length
        };
      });

      if (route === "/") {
        await page.evaluate(async () => {
          const height =
            document.documentElement.scrollHeight;

          for (let i = 0; i <= 20; i++) {
            window.scrollTo(0, height * i / 20);

            await new Promise(resolve =>
              setTimeout(resolve, 150)
            );
          }

          window.scrollTo(0, 0);
        });
      }

      const accessibility = await new AxeBuilder({
        page
      }).withTags([
        "wcag2a",
        "wcag2aa",
        "wcag21aa"
      ]).analyze();

      const metrics = await page.evaluate(() => ({
        ...window.auditMetrics,
        viewport: innerWidth,
        documentWidth:
          document.documentElement.scrollWidth,
        horizontalOverflow:
          document.documentElement.scrollWidth >
          innerWidth + 1,
        canvasCount:
          document.querySelectorAll("canvas").length
      }));

      results.push({
        device: device.name,
        route,
        frames,
        metrics,
        errors,
        failedRequests,
        accessibility:
          accessibility.violations.map(issue => ({
            id: issue.id,
            impact: issue.impact,
            description: issue.description,
            nodes: issue.nodes.map(node => ({
              target: node.target,
              summary: node.failureSummary
            }))
          }))
      });

      console.log(
        device.name,
        route,
        "FPS:", frames.fps,
        "Errors:", errors.length,
        "Accessibility:",
        accessibility.violations.length
      );

    } catch (error) {
      results.push({
        device: device.name,
        route,
        error: error.message,
        errors,
        failedRequests
      });
    } finally {
      await context.close();
    }
  }
}

await browser.close();

const output =
  process.env.AUDIT_OUTPUT || process.env.HOME +
  "/Desktop/dmn-experience-audit.json";

fs.writeFileSync(
  output,
  JSON.stringify(results, null, 2)
);

console.log("\nAudit saved:", output);
