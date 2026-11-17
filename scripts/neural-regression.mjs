import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";

const browser = await chromium.launch({
  headless: process.env.HEADLESS === "true",
    args: process.env.AUDIT_SOFTWARE_WEBGL === "1" ? ["--enable-unsafe-swiftshader"] : []
});

const report = [];

try {
  for (const scenario of [
    ["Open AI Signal"],
    [
      "Open Workspace Activity",
      "Open Voice Activity",
      "Open AI Signal"
    ]
  ]) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 }
    });

    const page = await context.newPage();
    const errors = [];

    page.on("pageerror", error => {
      errors.push(error.message);
    });

    await page.goto(
      (process.env.AUDIT_URL || "http://localhost:3006") + "/mission-control/",
      { waitUntil: "load", timeout: 60000 }
    );

    await page.waitForTimeout(3000);

    for (const command of scenario) {
      const input = page.locator("#chamber-question");

      await input.fill(command);
      await input.press("Enter");

      await page.waitForTimeout(5000);

      const state = await page.evaluate(() => ({
        response: document.querySelector(
          "#chamber-response"
        )?.innerText,
        panels: [...document.querySelectorAll(".screen")]
          .map(element => {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();

            return {
              title: element.querySelector("h2")
                ?.textContent.trim(),
              display: style.display,
              visibility: style.visibility,
              opacity: style.opacity,
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              x: Math.round(rect.x),
              y: Math.round(rect.y),
              classes: element.className
            };
          })
      }));

      const entry = {
        scenario,
        command,
        ...state,
        errors: [...errors]
      };

      report.push(entry);

      console.log(
        command,
        "=>",
        state.response
      );

      if (command === "Open AI Signal") {
        await page.screenshot({
          path: (process.env.AUDIT_OUTPUT || os.homedir() + "/Desktop/") +
            "dmn-neural-" +
            scenario.length + ".png"
        });
      }
    }

    await context.close();
  }
} finally {
  await browser.close();

  fs.writeFileSync(
    (process.env.AUDIT_OUTPUT || os.homedir() + "/Desktop/") + "dmn-neural-regression.json",
    JSON.stringify(report, null, 2)
  );
}

console.log("Neural regression report saved.");
