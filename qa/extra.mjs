import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "msedge" }),
  context = await b.newContext(),
  p = await context.newPage(),
  q = await context.newPage(),
  url = "http://localhost:5173/",
  errors = [];
for (const t of [p, q]) {
  t.on("pageerror", (e) => errors.push(e.message));
  t.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  t.setDefaultTimeout(8000);
}
const click = (s, t = p) => t.getByText(s, { exact: true }).first().click(),
  nav = (s) => p.getByTitle(s, { exact: true }).click(),
  shot = (s) => p.screenshot({ timeout: 30000, path: "qa/" + s + ".png" });
try {
  await p.goto(url + "#/approval-centre");
  await click("Approve latest version");
  await q.goto(url + "#/approval-centre");
  await click("Review & version history", q);
  await q.getByLabel("Reason").fill("Updated evidence");
  await click("Add comment", q);
  await p.getByLabel("Reason").fill("Old review");
  await click("Confirm approval of V1");
  await p.getByRole("alert").waitFor();
  console.log(await p.getByRole("alert").innerText());
  await q.close();
  await p.bringToFront();
  await p.keyboard.press("Escape");
  await nav("Audit Trail");
  await p.getByLabel("Action", { exact: true }).selectOption("Comment");
  assert.equal(await p.locator("tbody tr").count(), 1);
  await shot("audit");
  await nav("AI Assistant");
  await click("Why is Karnataka blocked?");
  await shot("assistant");
  await nav("Pre-Filing Health Check");
  await shot("health");
  await click("Investigate Karnataka");
  await p
    .locator("input[type=file]")
    .setInputFiles({
      name: "test.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("demo"),
    });
  await p.locator("dialog a").waitFor();
  await p.keyboard.press("Escape");
  await nav("Overview");
  await p.getByLabel("All GSTINs").selectOption("Delhi");
  await p.getByText("100%", { exact: true }).first().waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator(".hamb").click();
  await nav("Close Guard");
  await p.getByLabel("Simulate Data Refresh").selectOption("Metadata only");
  await p.getByText("Simulate Filing", { exact: true }).click();
  await p.getByRole("status").waitFor();
  await shot("mobile-guard");
  console.log(
    "Filters, assistant, evidence, mobile menu and metadata filing passed",
    errors,
  );
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
