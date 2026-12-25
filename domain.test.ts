import { it, expect } from "vitest";
import {
  seed,
  mutate,
  counts,
  scenarios,
  exposure,
  net,
  diff,
  answer,
  status,
  ready,
  blocked,
} from "./domain";
const db = seed();
it("initial", () => {
  expect(counts(db.rows)).toEqual([12, 7, 3, 2]);
  expect(+(700 / 12).toFixed(1)).toBe(58.3);
  expect(exposure).toBe(24000000);
});
scenarios.forEach((s, i) =>
  it(s, () => {
    const baseline = seed(false),
      next = mutate(baseline, 0, 0, s, "test", 0),
      m = next.rows[0];
    expect(next.rows.slice(1)).toEqual(baseline.rows.slice(1));
    expect(status(m)).toBe(i === 2 ? ready : blocked);
    expect(net(diff(m))).toBe(i ? 0 : 1800000);
    expect(m.v).toBe(i === 2 ? 1 : 2);
    expect(diff(m).filter(Boolean)).toHaveLength([1, 2, 0][i]);
    if (i !== 2)
      expect(() => mutate(next, 0, 1, "Simulate Filing", "test", 1)).toThrow();
  }),
);
const req = mutate(db, 0, 0, "Submitted", "test", 1);
it.each([
  [0, "reason", 2],
  [2, "reason", 2],
  [1, "", 2],
  [1, "  ", 2],
  [1, "reason", 1],
] as const)("reject %s %s %s", (u, n, v) =>
  expect(() => mutate(req, 0, u, "Approved", n, v)).toThrow(),
);
it("viewer cannot refresh", () =>
  expect(() => mutate(db, 0, 2, scenarios[2], "test", 1)).toThrow());
it("review", () => {
  const a = mutate(req, 0, 1, "Approved", "checked", 2);
  expect(a.events.at(-1)?.user).toBe("Priya Mehta");
  expect(answer(a, "Maharashtra")).toContain(ready);
  expect(counts(a.rows)).toEqual([12, 8, 3, 1]);
  expect(
    a.events.filter(
      (e) => e.state === "Maharashtra" && e.action === "Approved",
    ),
  ).toHaveLength(2);
  mutate(a, 0, 1, "Simulate Filing", "test", 3);
});
it("exception", () => {
  for (const a of ["Submitted", "Approved", "Simulate Filing"])
    expect(() => mutate(db, 1, 1, a, "test", 0)).toThrow();
  const c = mutate(db, 1, 0, "Corrected supplier records", "test", 0);
  expect(() => mutate(c, 1, 0, "Submitted", "ok", 1)).toThrow();
  const v = mutate(c, 1, 0, "Validation", "test", 1);
  expect(() => mutate(v, 1, 0, "Submitted", " ", 2)).toThrow();
  expect(counts(mutate(v, 1, 0, "Submitted", "ok", 2).rows)).toEqual([
    12, 7, 4, 1,
  ]);
});
it("checker cannot submit own review", () =>
  expect(() => mutate(db, 0, 1, "Submitted", "test", 1)).toThrow(/Maker/));
import { site, ledger } from "./examples";
import { invoices } from "./domain";
it("reconciles every synthetic purchase line with the modelled return", () => {
  expect(db.rows.flatMap((x) => ledger(x, invoices))).toHaveLength(41);
  expect(db.events).toHaveLength(33);
  expect(db.events.filter((e) => e.action === "Approved")).toHaveLength(8);
  for (const r of [
    ...db.rows,
    ...scenarios.map((s) => mutate(db, 0, 0, s, "test", 1).rows[0]),
  ]) {
    expect(site(r).track).toMatch(/^[RAB]{5}$/);
    expect(ledger(r, invoices).reduce((s, x) => s + x.itc, 0)).toBe(
      net(r.values),
    );
  }
  expect(answer(db, "What needs review in Gujarat?")).toContain("Vadodara");
});

import { current, filingMatches, upgrade } from "./domain";
it("TC02 metadata cannot clear a blocked or submitted version", () => {
  for (const source of [db, req]) {
    const before = source.rows[0],
      after = mutate(source, 0, 0, "Metadata only", "sync", before.epoch)
        .rows[0];
    expect(after).toEqual({
      ...before,
      updated: after.updated,
      epoch: before.epoch + 1,
      refreshed: after.refreshed,
    });
    expect(status(after)).toBe(blocked);
  }
});
it("TC04 TC05 versions and requests are immutable and independently scoped", () => {
  const zero = mutate(db, 0, 0, "Zero net change", "test", 1);
  const submit = mutate(zero, 0, 0, "Submitted", "test", 2);
  const changed = mutate(submit, 0, 0, "Financial refresh", "test", 3);
  const r = changed.rows[0];
  expect(r.versions.map((v) => v.version)).toEqual([1, 2, 3, 4]);
  expect(r.versions.slice(0, 3)).toEqual(zero.rows[0].versions);
  expect(r.versions[1].fingerprint).not.toBe(r.versions[2].fingerprint);
  expect(new Set(r.versions.map((v) => v.id)).size).toBe(4);
  expect(r.request).toBeUndefined();
  expect(changed.events.at(-1)?.reason).toContain("Superseded");
  expect(() => mutate(changed, 0, 1, "Approved", "test", 4)).toThrow();
  const retry = mutate(changed, 0, 0, "Submitted", "test", 4);
  retry.rows[0].request = submit.rows[0].request;
  expect(() => mutate(retry, 0, 1, "Approved", "test", 5)).toThrow();
});
it("TC08 failed sync preserves the approval but prevents filing until verified", () => {
  const approved = mutate(req, 0, 1, "Approved", "test", 2);
  const failed = mutate(approved, 0, 0, "Failed ERP refresh", "test", 3);
  expect(failed.rows[0].decision).toEqual(approved.rows[0].decision);
  expect(failed.events.slice(0, -1)).toEqual(approved.events);
  const meta = mutate(failed, 0, 0, "Metadata only", "test", 4);
  expect(status(meta.rows[0])).toBe(blocked);
  expect(() => mutate(meta, 0, 1, "Simulate Filing", "test", 5)).toThrow();
  expect(status(mutate(meta, 0, 0, "Retry ERP sync", "test", 5).rows[0])).toBe(
    ready,
  );
});
it("TC09 TC10 exact approved payload required, including same-net cases", () => {
  const a = mutate(req, 0, 1, "Approved", "test", 2),
    r = a.rows[0];
  const match = current(r);
  expect(filingMatches(r, match)).toBe(true);
  for (const payload of [
    r.versions[0],
    { ...match, values: match.values.map((n) => n + 100) },
    { ...match, id: "wrong" },
  ]) {
    expect(() =>
      mutate(a, 0, 1, "Simulate Filing", "test", 3, undefined, payload),
    ).toThrow();
  }
  const ok = mutate(a, 0, 1, "Simulate Filing", "test", 3, undefined, match);
  expect(ok.rows[0].filed).toEqual(r.decision);
  expect(status(mutate(ok, 0, 0, "Zero net change", "test", 4).rows[0])).toBe(
    blocked,
  );
});
it("legacy versions cannot silently approve ambiguous financial snapshots", () => {
  const a = mutate(req, 0, 1, "Approved", "test", 2);
  const legacy = JSON.parse(
    JSON.stringify(a, (k, v) =>
      ["versions", "decision", "request"].includes(k) ? undefined : v,
    ),
  );
  expect(status(upgrade(legacy).rows[0])).toBe(blocked);
  expect(legacy.events).toEqual(a.events);
});
import { waitMinutes, duration, reviewInsights } from "./domain";
it("uses simulated timestamps and separates supplier exposure from changed fields", () => {
  const now = db.events.at(-1)!.time;
  const summary = reviewInsights(db.rows, now);
  expect(summary.oldest.state).toBe("Gujarat");
  expect(duration(waitMinutes(summary.oldest.submitted, now))).toBe("20h 47m");
  expect(summary.supplier).toBe(24000000);
  expect(summary.change).toBe(1800000);
  const offset = mutate(db, 0, 0, "Zero net change", "test", 1);
  expect(reviewInsights(offset.rows, now)).toMatchObject({
    change: 0,
    fields: 2,
  });
  expect(reviewInsights([db.rows[2]], now)).toMatchObject({
    supplier: 0,
    fields: 0,
    oldest: undefined,
  });
});
