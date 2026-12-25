import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" }),
  p = await b.newPage(),
  errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const url = "http://localhost:5173/",
  click = (t) => p.getByText(t, { exact: true }).first().click(),
  nav = (t) => p.locator("aside").getByText(t, { exact: true }).click(),
  wait = (t) => p.getByText(t, { exact: true }).first().waitFor(),
  shot = async (t) => {
    await p.waitForTimeout(1000);
    await p.screenshot({ path: "qa/" + (process.argv[2] || "") + t + ".png" });
  };
try {
  await p.goto(url);
  p.setDefaultTimeout(5000);
  await wait("58.3%");
  for (const width of [390, 768, 1280, 1440]) {
    await p.setViewportSize({ width, height: 930 });
    await shot(width);
    console.log(
      width,
      await p.evaluate(() => document.documentElement.scrollWidth),
    );
  }
  await p.locator(".kpi").last().click();
  assert.equal(await p.locator("tbody tr").count(), 2);
  await nav("Close Guard");
  await shot("guard");
  await p.getByLabel("Simulate Data Refresh").selectOption("Zero net change");
  await wait("Net ₹8,42,000 · Δ ₹0");
  await click("Continue as Ananya · Tax Analyst");
  await click("Request reapproval");
  await click("Review request");
  await click("Continue as Priya · Tax Manager");
  await shot("approvals");
  await click("Approve latest version");
  await click("Confirm approval of V3");
  await wait("Enter a reason or comment");
  await p.getByLabel("Reason").fill("Both offsets checked");
  await click("Confirm approval of V3");
  await nav("Overview");
  await wait("66.7%");
  await p.reload();
  await wait("66.7%");
  console.log("approval and persistence pass");
  await click("Investigate Karnataka");
  await shot("investigation");
  await click("Simulate corrected supplier records");
  await click("Re-run validation");
  await wait("Validation passed. Enter a resolution reason below.");
  await p.getByLabel("Reason").fill("Matched");
  await click("Continue as Ananya · Tax Analyst");
  await click("Submit for approval");
  await p.locator("dialog").waitFor({ state: "hidden" });
  console.log("Karnataka passed");
  await nav("Reports");
  await shot("reports");
  for (const s of [
    "Filing readiness",
    "Outstanding exceptions",
    "Approval history",
    "Version comparison",
    "Audit evidence package",
    "Purchase register",
    "Monthly readiness history",
  ]) {
    await click(s);
    for (const f of ["CSV", "JSON"]) {
      const [dl] = await Promise.all([
        p.waitForEvent("download"),
        click("Download " + f),
      ]);
      console.log(dl.suggestedFilename(), await dl.failure());
    }
  }
  await p.getByTitle("Switch demo role").click();
  await click("Reset Demo");
  await click("Confirm reset");
  await wait("58.3%");
  await click("Start Guided Demo");
  await click("Begin as Ananya");
  for (const key of [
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
  ]) {
    const target = p.locator('[data-guide="' + key + '"][aria-describedby]');
    if (key === "refresh") await target.selectOption("Zero net change");
    else await target.click();
  }
  await click("Finish");
  await wait("58.3%");
  console.log("guided demo passed");
} finally {
  console.log(errors);
  await b.close();
}
