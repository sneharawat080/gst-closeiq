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
    const next = mutate(db, 0, 0, s, "test", 1),
      m = next.rows[0];
    expect(next.rows.slice(1)).toEqual(db.rows.slice(1));
    expect(status(m)).toBe(i === 2 ? ready : blocked);
    expect(net(diff(m))).toBe(i ? 0 : 1800000);
    expect(m.v).toBe(i === 2 ? 1 : 2);
    expect(diff(m).filter(Boolean)).toHaveLength([1, 2, 0][i]);
    if (i !== 2)
      expect(() => mutate(next, 0, 1, "Simulate Filing", "test", 2)).toThrow();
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
  expect(db.events).toHaveLength(33);expect(db.events.filter(e=>e.action==='Approved')).toHaveLength(8);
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

