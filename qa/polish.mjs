import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(12000);
  await p.goto(process.argv[2] || "http://localhost:5173/");
  const nav = (t) => p.getByTitle(t, { exact: true }).click();
  const click = (t) => p.getByText(t, { exact: true }).first().click();
  const summary = () => p.locator(".insights").innerText();
  assert.match(await summary(), /20h 47m/);
  assert.match(await summary(), /₹2,40,000/);
  assert.equal(await p.locator("header select").count(), 1);
  await nav("Close Guard");
  const trail = () => p.locator(".progression").innerText();
  assert.match(await trail(), /V1 · Approved/);
  await p
    .getByLabel("Simulate Data Refresh")
    .selectOption({ label: "Different amounts, same total" });
  assert.match(await trail(), /V3 · Changed/);
  await nav("Overview");
  assert.match(await summary(), /2 changed fields/);
  assert.match(await summary(), /20h 48m/);
  await nav("Close Guard");
  await click("Continue as Ananya · Tax Analyst");
  await click("Request reapproval");
  assert.match(await trail(), /Sent to Priya/);
  await click("Review request");
  await click("Continue as Priya · Tax Manager");
  await click("Approve latest version");
  await p.getByLabel("Reason").fill("Verified changes");
  await click("Confirm approval of V3");
  await nav("Close Guard");
  assert.match(await trail(), /V3 · Approved/);
  await nav("Overview");
  assert.match(await summary(), /No changes awaiting review/);
  for (const width of [390, 768, 1280, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    await p.waitForTimeout(500);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Financial figures, wait duration, timeline, approval and four viewport widths passed",
  );
} finally {
  await browser.close();
}
