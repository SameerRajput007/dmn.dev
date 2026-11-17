import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import process from "node:process";

const base = process.env.AUDIT_URL || "http://localhost:3006";
const report = [];

for (const width of [1440, 390, 320, 768]) {
  const browser = await chromium.launch({ headless: process.env.HEADLESS === "true",
    args: process.env.AUDIT_SOFTWARE_WEBGL === "1" ? ["--enable-unsafe-swiftshader"] : [] });

  const result = {
    width,
    checks: [],
    errors: [],
    failedRequests: []
  };

  try {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      isMobile: width < 768,
      hasTouch: width < 768,
      deviceScaleFactor: width < 768 ? 2 : 1
    });

    const page = await context.newPage();

    page.on("pageerror", error => {
      result.errors.push(error.message);
    });

    page.on("requestfailed", request => {
      result.failedRequests.push({
        url: request.url(),
        error: request.failure()?.errorText
      });
    });

    async function check(name, task) {
      try {
        await task();
        result.checks.push({ name, passed: true });
        console.log("PASS:", width, name);
      } catch (error) {
        result.checks.push({
          name,
          passed: false,
          error: error.message
        });
        console.log("FAIL:", width, name);
      }
    }

    await page.goto(base + "/mission-control/", {
      waitUntil: "load",
      timeout: 60000
    });

    await page.waitForTimeout(2500);

    const voiceToggle = page.getByRole("button", {
      name: "VOICE ON",
      exact: true
    });

    if (await voiceToggle.isVisible()) {
      await voiceToggle.click();
    }

    async function command(text) {
      const input = page.locator("#chamber-question");
      const response = page.locator("#chamber-response");

      const expected = text.toLowerCase() === "open inkfall"
        ? "opened inkfall observation."
        : "opened " + text.slice(5).toLowerCase() + ".";

      await input.fill(text);
      await input.press("Enter");

      try {
        await page.waitForFunction(
          expectedResponse => {
            const current = document.querySelector(
              "#chamber-response"
            )?.innerText.trim().toLowerCase();

            return current === expectedResponse;
          },
          expected,
          { timeout: 15000 }
        );
      } catch (error) {
        throw new Error(
          text + " | Expected: " + expected +
          " | Actual: " + await response.innerText() +
          " | " + error.message
        );
      }

      console.log(text, "=>", await response.innerText());
    }

    async function panel(title) {
      const target = page.locator(".screen.active").filter({
        has: page.getByRole("heading", {
          name: title,
          exact: true
        })
      }).first();

      await target.waitFor({
        state: "visible",
        timeout: 15000
      });

      return target;
    }

    await check("Command input available", async () => {
      await page.locator("#chamber-question").waitFor({
        state: "visible"
      });
    });

    await check("Open spacecraft diagnostics", async () => {
      await command("Open Workspace Activity");

      const target = await panel("Workspace activity");

      await target.locator(".ship-viewport canvas").waitFor({
        state: "visible",
        timeout: 15000
      });
    });

    await check("Open voice visualization", async () => {
      await command("Open Voice Activity");

      const target = await panel("Voice activity");

      await target.locator(".dmn-cinematic-field canvas").waitFor({
        state: "visible",
        timeout: 15000
      });
    });

    await check("Open neural visualization", async () => {
      await command("Open AI Signal");

      const target = await panel("AI signal");

      await target.locator(".dmn-cinematic-field canvas").waitFor({
        state: "visible",
        timeout: 15000
      });
    });

    await check("Lazy planetary observation", async () => {
      await command("Open Inkfall");

      await page.waitForFunction(() =>
        performance.getEntriesByType("resource").some(
          entry => entry.name.includes("PlanetObservation")
        ), undefined, { timeout: 15000 }
      );
    });

    await check("No horizontal overflow", async () => {
      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth >
        innerWidth + 1
      );

      if (overflow) {
        throw new Error("Horizontal overflow detected");
      }
    });

    result.response = await page.locator(
      "#chamber-response"
    ).innerText().catch(() => "");

    result.visiblePanels = await page.locator(".screen")
      .evaluateAll(elements =>
        elements.filter(element => {
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();

          return style.display !== "none" &&
            style.visibility !== "hidden" &&
            rect.width > 0 &&
            rect.height > 0;
        }).map(element =>
          element.querySelector("h2")?.textContent.trim()
        )
      );

    await context.close();

  } catch (error) {
    result.scenarioError = error.message;
  } finally {
    report.push(result);
    await browser.close();
  }
}

const output = process.env.AUDIT_OUTPUT || os.homedir() +
  "/Desktop/dmn-interaction-audit.json";

fs.writeFileSync(output, JSON.stringify(report, null, 2));

console.log("Interaction audit saved:", output);
