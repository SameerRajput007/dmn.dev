import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import process from "node:process";

const browser = await chromium.launch({
  headless: process.env.HEADLESS === "true",
    args: process.env.AUDIT_SOFTWARE_WEBGL === "1" ? ["--enable-unsafe-swiftshader"] : []
});

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  const page = await context.newPage();
  const client = await context.newCDPSession(page);

  await client.send("Profiler.enable");
  await client.send("Profiler.setSamplingInterval", {
    interval: 1000
  });

  await client.send("Profiler.start");

  await page.goto(
    (process.env.AUDIT_URL || "http://localhost:3006") +
    "/mission-control/",
    {
      waitUntil: "load",
      timeout: 60000
    }
  );

  const { profile } = await client.send("Profiler.stop");

  const functions = profile.nodes
    .filter(n => n.hitCount > 0)
    .map(n => ({
      function: n.callFrame.functionName || "(anonymous)",
      source: n.callFrame.url,
      line: n.callFrame.lineNumber + 1,
      samples: n.hitCount
    }))
    .sort((a, b) => b.samples - a.samples);

  const output = process.env.AUDIT_OUTPUT || os.homedir() + "/Desktop/";

  fs.writeFileSync(
    output + "dmn-cpu-profile.cpuprofile",
    JSON.stringify(profile)
  );

  fs.writeFileSync(
    output + "dmn-cpu-audit.json",
    JSON.stringify(functions.slice(0, 100), null, 2)
  );

  console.table(functions.slice(0, 25));

  console.log("CPU audit saved to Desktop.");

} finally {
  await browser.close();
}
