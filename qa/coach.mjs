import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [390, 1440, 768, 1280]) {
    const p = await b.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
    });
    p.setDefaultTimeout(7000);
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errs.push(m.text());
    });
    const click = (t) => p.getByText(t, { exact: true }).first().click(),
      shot = (t) =>
        p.screenshot({
          path: "qa/coach-" + width + "-" + t + ".png",
          timeout: 30000,
        });
    await p.goto("http://localhost:5173/");
    await p.getByText("58.3%", { exact: true }).first().waitFor();
    await p.evaluate(() => document.fonts.ready);
    await shot("dashboard");
    await click("Start Guided Demo");
    await shot("intro");
    await click("Begin as Ananya");
    for (const [i, key] of [
      "blocked",
      "Karnataka",
      "compare",
      "refresh",
      "explain",
      "return",
      "submit",
      "review",
      "switch",
      "approve",
      "confirm",
      "ready",
    ].entries()) {
      const target = p.locator('[data-guide="' + key + '"][aria-describedby]');
      await target.waitFor().catch(async (e) => {
        console.log(errs, await p.locator("body").innerText());
        await shot("failure");
        throw e;
      });
      await p.waitForTimeout(120);
      const metrics = await p.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        const a = rect(".coach"),
          r = rect("[aria-describedby=instruction]"),
          m = rect(".spot");
        return {
          fit:
            a.bottom <= innerHeight + 1 &&
            a.top >= 0 &&
            a.left >= 0 &&
            a.right <= innerWidth + 1,
          clear: a.bottom < r.top || a.top > r.bottom,
          aligned:
            Math.abs(r.left - m.left - 6) < 2 &&
            Math.abs(r.top - m.top - 6) < 2,
          overflow: document.documentElement.scrollWidth - innerWidth,
          scroll:
            document.querySelector(".coach-inner").scrollHeight -
            document.querySelector(".coach-inner").clientHeight,
        };
      });
      console.log(width, i, key, JSON.stringify(metrics));
      if ([0, 2, 3, 5, 10, 11].includes(i) && width !== 768 && width !== 1280)
        await shot(key);
      if (i === 3) await target.selectOption("Zero net change");
      else if (i === 11) {
        await p.getByText("66.7%", { exact: true }).first().waitFor();
        const [d] = await Promise.all([
          p.waitForEvent("download"),
          click("Audit"),
        ]);
        assert.equal(await d.failure(), null);
        await click("Finish");
      } else await target.click();
    }
    await p.getByText("58.3%", { exact: true }).first().waitFor();
    await click("Start Guided Demo");
    await shot("intro");
    await click("Begin as Ananya");
    await click("Skip step");
    await click("Back");
    await click("Skip step");
    await p.getByTitle("Restart").click();
    await click("Exit");
    console.log(width, "passed", errs);
    await p.close();
  }
} finally {
  await b.close();
}
