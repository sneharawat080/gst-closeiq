import assert from "node:assert/strict";
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
const url = process.argv[2] || "http://localhost:5173/";
const context = await b.newContext(),
  p = await context.newPage(),
  errors = [];
p.setDefaultTimeout(12000);
p.on("pageerror", (e) => errors.push(e.message));
const nav = (t) => p.getByTitle(t, { exact: true }).click();
const click = (t) =>
  p.getByRole("button", { name: t, exact: true }).first().click();
const scope = p.getByLabel("All GSTINs");
const refresh = (s) => p.getByLabel("Simulate Data Refresh").selectOption(s);
const read = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("gst-closeiq")));
const head = async () => (await read()).rows[0];
const blocked = async () =>
  assert.equal(
    await p
      .getByRole("button", { name: "Simulate Filing", exact: true })
      .isDisabled(),
    true,
  );
try {
  await p.goto(url);
  await scope.selectOption("West Bengal");
  for (const s of [
    "Close Guard",
    "Approval Centre",
    "Audit Trail",
    "Reports",
    "Close Guard",
  ]) {
    await nav(s);
    await p
      .locator("main h1")
      .getByText(s, { exact: true })
      .or(p.locator("main h1").filter({ hasText: s }))
      .first()
      .waitFor();
    assert.equal(await scope.inputValue(), "West Bengal");
    assert.match(p.url(), /WB-19-DEMO/);
  }
  await p.reload();
  await p
    .getByText(/West Bengal · WB-19-DEMO/)
    .first()
    .waitFor();
  assert.equal(await scope.inputValue(), "West Bengal");
  console.log("TC11 registration persisted across navigation and reload");
  await scope.selectOption("Maharashtra");
  await refresh("Metadata only");
  let m = await head();
  assert.equal(m.v, 2);
  assert.deepEqual(m.values, [86000000, 0]);
  await blocked();
  await refresh("Zero net change");
  m = await head();
  assert.equal(m.v, 3);
  assert.deepEqual(m.values, [86000000, 1800000]);
  await blocked();
  await click("Continue as Ananya · Tax Analyst");
  await click("Request reapproval");
  await click("Review request");
  await click("Continue as Priya · Tax Manager");
  await click("Approve latest version");
  const second = await context.newPage();
  await second.goto(url + "#/close-guard");
  await second
    .getByLabel("Simulate Data Refresh")
    .selectOption("Financial refresh");
  await second.close();
  await p.getByLabel("Reason").fill("Old decision");
  await p.locator("dialog button.primary").click();
  await p.getByRole("alert").waitFor();
  await p.keyboard.press("Escape");
  await nav("Close Guard");
  assert.equal((await head()).v, 4);
  assert.equal((await head()).request, undefined);
  await blocked();
  console.log(
    "TC02–05 metadata, zero-net V3 and stale cross-tab review blocked",
  );
  await click("Continue as Ananya · Tax Analyst");
  await click("Request reapproval");
  await click("Review request");
  await click("Continue as Priya · Tax Manager");
  await click("Approve latest version");
  await p.getByLabel("Reason").fill("Rechecked V4 and reversal");
  await click("Confirm approval of V4");
  await p.locator("dialog").waitFor({ state: "hidden" });
  const saved = await read();
  assert.equal(saved.rows[0].approved, 4);
  await p.reload();
  await scope.waitFor();
  assert.deepEqual(await read(), saved);
  console.log("TC12 exact persistence of all records, approvals and audit");
  await nav("Close Guard");
  await refresh("Failed ERP refresh");
  await blocked();
  await refresh("Metadata only");
  await blocked();
  await refresh("Retry ERP sync");
  await click("Test filing with incorrect data");
  assert.equal((await head()).filed, undefined);
  await click("Simulate Filing");
  assert.deepEqual((await head()).filed, (await head()).decision);
  console.log("TC08–10 sync failure, retry and filing verification passed");
  await nav("Pre-Filing Health Check");
  await scope.selectOption("");
  await p.locator("tbody tr").nth(83).waitFor();
  assert.equal(await p.locator("tbody tr").count(), 84);
  await p.getByTitle("Switch demo role").click();
  await click("Reset Demo");
  await p.getByRole("checkbox").check();
  await click("Confirm reset");
  await p.getByText("66.7%", { exact: true }).first().waitFor();
  await nav("Close Guard");
  await refresh("Metadata only");
  assert.equal((await head()).v, 1);
  await click("Simulate Filing");
  assert.equal((await head()).filed.id, (await head()).decision.id);
  console.log("TC01 approved V1 preserved, 84 health rows rendered");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
