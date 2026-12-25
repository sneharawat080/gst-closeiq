import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";
import { site, ledger } from "./examples";
export const users = ["Ananya Sharma", "Priya Mehta", "Rahul Verma"],
  roles = [
    "Tax Analyst · Maker",
    "Tax Manager · Checker",
    "Finance Head · Viewer",
  ];
export const period = "November 2026",
  ready = "Ready for filing",
  pending = "Awaiting approval",
  blocked = "Blocked",
  returned = "Returned for clarification",
  re = "Reapproval required";
export const money = (p: number) => "₹" + (p / 100).toLocaleString("en-IN");
export const invoices = [62500, 48000, 74200, 55300].map((v, i) => ({
  invoice: "AIC-26-" + (781 + i * 5),
  date: 6 + i * 5 + " Nov",
  itc: v * 100,
}));
export const exposure = invoices.reduce((a, b) => a + b.itc, 0);
export type Ref = { id: string; fingerprint: string };
type Version = Ref & { version: number; values: number[]; time: string };
export type Reg = {
  versions: Version[];
  request?: Ref;
  decision?: Ref;
  failed?: boolean;
  refreshed?: string;
  filed?: Ref;
  state: string;
  id: string;
  v: number;
  approved: number;
  values: number[];
  base: number[];
  issue: boolean;
  fixed: boolean;
  valid: boolean;
  owner: number;
  queue: string;
  updated: string;
  submitted: string;
  files?: { name: string; url: string }[];
  proof: string[];
  epoch: number;
};
export function fingerprint(id: string, values: number[]) {
  return bytesToHex(
    sha256(
      new TextEncoder().encode(
        JSON.stringify([id, period, "GSTR-3B", "IGST", ...values]),
      ),
    ),
  );
}
export function current(r: Reg) {
  return r.versions[r.versions.length - 1];
}
function ref(v: Version): Ref {
  return { id: v.id, fingerprint: v.fingerprint };
}
function append(r: Reg, time: string) {
  const entry = {
    id: r.id + "-V" + r.v + "-" + crypto.randomUUID(),
    version: r.v,
    time,
    values: [...r.values],
    fingerprint: fingerprint(r.id, r.values),
  };
  r.versions.push(entry);
}
function same(a: Ref | undefined, b: Ref) {
  return a?.id === b.id && a.fingerprint === b.fingerprint;
}
export function verified(r: Reg) {
  const v = current(r);
  return (
    v?.version === r.v &&
    v.fingerprint === fingerprint(r.id, r.values) &&
    v.fingerprint === fingerprint(r.id, v.values)
  );
}
export function filingMatches(r: Reg, payload: Ref & { values: number[] }) {
  return (
    status(r) === ready &&
    same(r.decision, payload) &&
    fingerprint(r.id, payload.values) === payload.fingerprint
  );
}
export function upgrade(db: DB) {
  for (const r of db.rows) {
    if (r.versions) continue;
    r.versions = [];
    const latest = [...r.values];
    r.v = 1;
    r.values = [...r.base];
    append(r, "15 Dec 2026");
    if (r.approved) {
      r.approved = 1;
      r.decision = ref(current(r));
    }
    if (fingerprint(r.id, latest) !== current(r).fingerprint) {
      r.v = 2;
      r.values = latest;
      append(r, r.updated);
      r.queue = "Changed";
    }
    if (r.queue === pending) r.request = ref(current(r));
  }
  return db;
}
export const comparison = (r: Reg) =>
  r.versions.find((v) => v.version === r.approved && r.v !== r.approved) ??
  r.versions[0];
export const diff = (r: Reg) =>
  r.values.map((n, i) => n - comparison(r).values[i]);
export const signed = (n: number) =>
  (n < 0 ? "−" : n > 0 ? "+" : "") + money(Math.abs(n));
export const net = ([a, b]: number[]) => a - b;
export function waitMinutes(submitted: string, now: string) {
  const minutes = (stamp: string) => {
    const [day, , year, time] = stamp.split(" ");
    const [hour, minute] = time.split(":").map(Number);
    return Date.UTC(Number(year), 11, Number(day), hour, minute) / 60000;
  };
  return Math.max(0, minutes(now) - minutes(submitted));
}
export function duration(minutes: number) {
  if (minutes === 0) return "Just submitted";
  return [
    minutes >= 60 ? Math.floor(minutes / 60) + "h" : "",
    minutes % 60 ? (minutes % 60) + "m" : "",
  ]
    .filter(Boolean)
    .join(" ");
}
export function reviewInsights(rows: Reg[], now: string) {
  const changed = rows.filter((x) => x.approved && x.v !== x.approved);
  const queue = rows
    .filter((x) => x.queue === pending || x.queue === re)
    .sort(
      (a, b) => waitMinutes(b.submitted, now) - waitMinutes(a.submitted, now),
    );
  return {
    supplier: rows.filter((x) => x.issue).length * exposure,
    change: changed.reduce((sum, x) => sum + net(diff(x)), 0),
    fields: changed.reduce((sum, x) => sum + diff(x).filter(Boolean).length, 0),
    oldest: queue[0],
  };
}
export const status = (r: Reg) =>
  !verified(r) ||
  r.failed ||
  !r.proof.length ||
  r.issue ||
  r.queue === returned ||
  r.queue === re ||
  r.queue === "Changed"
    ? blocked
    : r.v === r.approved && !r.queue && same(r.decision, current(r))
      ? ready
      : r.queue === pending && same(r.request, current(r))
        ? pending
        : blocked;
export const impact = (r: Reg) => (r.issue ? exposure : net(diff(r)));
export const counts = (rs: Reg[]) => [
  rs.length,
  ...[ready, pending, blocked].map(
    (s) => rs.filter((r) => status(r) === s).length,
  ),
];
function event(
  r: Reg,
  u: number,
  action: string,
  reason: string,
  previous: string,
  time: string,
  n: number,
) {
  return {
    snapshotId: current(r).id,
    fingerprint: current(r).fingerprint,
    requestId:
      r.request?.id || (action === "Approved" ? r.decision?.id : "") || "",
    approvedId: r.decision?.id || "",
    sync: r.failed ? "Unverified" : "Verified",
    event: "EV-" + (1001 + n),
    time,
    user: users[u],
    role: roles[u],
    gstin: r.id,
    state: r.state,
    period,
    action,
    previous,
    updated: snapshot(r),
    version: "V" + r.v,
    reason,
    evidence: r.proof.join(" | "),
  };
}
function snapshot(r: Reg) {
  return [
    status(r),
    r.queue,
    "V" + r.v,
    "approved " + r.approved,
    r.values.map(money).join("/"),
    users[r.owner],
    r.fixed ? "corrected" : "",
    r.valid ? "validated" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export type DB = {
  rows: Reg[];
  events: ReturnType<typeof event>[];
  session: string;
};
export function seed(refresh = true): DB {
  const rows: Reg[] =
    "Maharashtra:MH-27 Karnataka:KA-29 Delhi:DL-07 Gujarat:GJ-24 Haryana:HR-06 Tamil_Nadu:TN-33 Uttar_Pradesh:UP-09 Rajasthan:RJ-08 Telangana:TS-36 West_Bengal:WB-19 Punjab:PB-03 Kerala:KL-32"
      .split(" ")
      .map((s, i) => {
        const [name, code] = s.split(":"),
          waiting = [3, 6, 9].includes(i),
          base = [i ? (324000 + i * 27300) * 100 : 84200000, 0];
        return {
          versions: [],
          state: name.replace("_", " "),
          id: code + "-DEMO",
          v: 1,
          approved: waiting || i === 1 ? 0 : 1,
          base,
          values: [...base],
          queue: waiting ? pending : "",
          issue: i === 1,
          fixed: false,
          valid: false,
          owner: 0,
          updated: "15 Dec 2026 14:" + String(10 + i),
          submitted: "15 Dec 2026 12:00",
          proof: [
            i === 1
              ? "PR-KA / 2B-KA · Nov"
              : "Return workbook " + code + " / Nov",
          ],
          epoch: 0,
        };
      });
  const db: DB = { rows, events: [], session: crypto.randomUUID() };
  rows.forEach((r, i) => {
    append(r, "15 Dec 2026 10:" + String(20 + i));
    if (r.approved) r.decision = ref(current(r));
    if (r.queue === pending) r.request = ref(current(r));
    const s = site(r);
    r.proof.push(s.ref + " · " + s.location);
    const draft = {
      ...r,
      approved: 0,
      decision: undefined,
      request: undefined,
      queue: "",
    };
    db.events.push(
      event(
        draft,
        0,
        "Source import",
        s.location + " · " + ledger(r, invoices).length + " purchase records",
        "No import",
        "15 Dec 2026 10:" + String(20 + i),
        db.events.length,
      ),
    );
  });
  rows.forEach((r, i) => {
    if (i === 1) return;
    const draft = {
      ...r,
      approved: 0,
      decision: undefined,
      request: undefined,
      queue: "",
    };
    const request = { ...draft, queue: pending, request: ref(current(r)) };
    r.submitted = "15 Dec 2026 12:" + String(10 + i);
    if (!r.approved) r.updated = r.submitted;
    db.events.push(
      event(
        request,
        0,
        "Submitted",
        site(r).review,
        snapshot(draft),
        r.submitted,
        db.events.length,
      ),
    );
  });
  rows.forEach((r, i) => {
    if (r.approved)
      db.events.push(
        event(
          r,
          1,
          "Approved",
          site(r).review + " Verified " + site(r).ref + ".",
          snapshot({
            ...r,
            approved: 0,
            decision: undefined,
            request: ref(current(r)),
            queue: pending,
          }),
          r.updated,
          db.events.length,
        ),
      );
  });
  rows[1].updated = "16 Dec 2026 08:30";
  db.events.push(
    event(
      rows[1],
      0,
      "Supplier mismatch",
      "Apex · " + money(exposure),
      "Checking",
      rows[1].updated,
      db.events.length,
    ),
  );
  if (!refresh) return db;
  return mutate(db, 0, 0, "Financial refresh", "2B import", 0);
}
export const scenarios = [
  "Financial refresh",
  "Zero net change",
  "Metadata only",
];
export function mutate(
  input: DB,
  i: number,
  u: number,
  a: string,
  note: string,
  expected: number,
  file?: string,
  payload?: Ref & { values: number[] },
): DB {
  const db = structuredClone(input),
    r = db.rows[i],
    old = snapshot(r),
    n = db.events.length,
    time =
      "16 Dec 2026 " +
      new Date(
        Date.UTC(
          2026,
          11,
          16,
          9,
          n - db.events.findIndex((e) => e.action === "Supplier mismatch") - 1,
        ),
      )
        .toISOString()
        .slice(11, 16);
  if (u !== 0 && u !== 1) throw Error("Viewer access is read-only");
  if (expected !== r.epoch)
    throw Error("Record changed. Reopen the latest version.");
  let reason = note.trim();
  if (!reason) throw Error("Enter a reason or comment");
  if (!verified(r))
    throw Error("Financial snapshot mismatch. Review the stored data.");
  if (
    scenarios.includes(a) ||
    a === "Failed ERP refresh" ||
    a === "Retry ERP sync"
  ) {
    if (i !== 0) throw Error("Only Maharashtra supports refresh simulations");
    r.refreshed = time;
    if (a === "Failed ERP refresh") {
      r.failed = true;
      reason = "ERP unavailable. Filing blocked until sync succeeds.";
    } else if (a === "Metadata only") {
      reason = "Timestamp updated. Financial snapshot unchanged.";
    } else {
      r.failed = false;
      const values =
        a === "Retry ERP sync"
          ? r.values
          : [86000000, a === "Zero net change" ? 1800000 : 0];
      if (fingerprint(r.id, values) !== current(r).fingerprint) {
        const stale = r.request;
        r.values = values;
        r.v++;
        append(r, time);
        r.request = undefined;
        r.queue = "Changed";
        r.proof.push("2B-MH / " + a + " · V" + r.v);
        if (stale) reason += " · Superseded request " + stale.id;
      } else reason += " · No financial change";
    }
  } else
    switch (a) {
      case "Approved":
      case "Returned":
      case "Clarification requested":
        if (u !== 1 || ![pending, re].includes(r.queue) || r.issue)
          throw Error("Requires a submitted, issue-free version and Checker");
        if (r.failed || !r.proof.length || !same(r.request, current(r)))
          throw Error(
            "Stale or unverified request. Revalidate the latest snapshot.",
          );
        if (a === "Approved") {
          r.decision = ref(current(r));
          r.approved = r.v;
          r.queue = "";
        } else r.queue = returned;
        r.request = undefined;
        break;
      case "Return for clarification":
        if (u !== 1 || r.queue !== "Changed")
          throw Error("Checker review required");
        r.queue = returned;
        break;
      case "Corrected supplier records":
        if (!r.issue) throw Error("No supplier issue");
        r.fixed = true;
        r.valid = false;
        r.proof.push("Apex corrected 2B · 4 invoices");
        break;
      case "Validation":
        if (r.issue) r.valid = r.fixed;
        break;
      case "Submitted":
        if (u !== 0) throw Error("Switch to Ananya, the Maker, to submit");
        if (r.issue) {
          if (!r.valid || !r.fixed)
            throw Error("Correct records and validate first");
          r.issue = false;
        } else if (!["Changed", returned].includes(r.queue))
          throw Error("No submission due");
        if (r.failed || !r.proof.length)
          throw Error("Verify the source and evidence first");
        r.request = ref(current(r));
        r.queue = r.approved ? re : pending;
        r.submitted = time;
        break;
      case "Assigned":
        r.owner = users.indexOf(reason);
        if (r.owner < 0 || r.owner > 1) throw Error("Invalid owner");
        break;
      case "Evidence added":
        r.proof.push(reason);
        if (file) (r.files ??= []).push({ name: reason, url: file });
        break;
      case "Simulate Filing": {
        const incoming = payload ?? {
          ...ref(current(r)),
          values: [...r.values],
        };
        if (!filingMatches(r, incoming))
          throw Error(
            "Filing blocked: payload does not match the approved snapshot.",
          );
        r.filed = ref(current(r));
        reason =
          "Simulation only · Approved and submitted fingerprints match: " +
          incoming.fingerprint;
        break;
      }
      case "Test payload mismatch": {
        if (status(r) !== ready) throw Error("Requires an approved version");
        const incoming = {
          ...ref(current(r)),
          values: r.values.map((v) => v + 100),
        };
        if (filingMatches(r, incoming)) throw Error("Unexpected match");
        reason =
          "Filing blocked · Different fields, equal net. Test fingerprint " +
          fingerprint(r.id, incoming.values);
        break;
      }
      case "Comment":
      case "Supplier clarification requested":
        break;
      default:
        throw Error("Unknown action");
    }
  r.epoch++;
  r.updated = time;
  db.events.push(event(r, u, a, reason, old, time, n));
  return db;
}
export function explain(r: Reg) {
  if (r.failed)
    return (
      r.state +
      " · ERP sync failed. Filing is blocked. Retry ERP sync to verify V" +
      r.v +
      "."
    );
  const d = diff(r);
  return (
    r.state +
    " · " +
    status(r) +
    " · V" +
    r.v +
    ". " +
    (r.issue
      ? "Apex Industrial Components · " +
        money(exposure) +
        (r.fixed
          ? " corrected. " +
            (r.valid
              ? "Submit with a resolution reason."
              : "Re-run validation.")
          : " missing from GSTR-2B. Request corrected records.")
      : d.some(Boolean)
        ? "Compared with V" +
          comparison(r).version +
          ", other ITC " +
          signed(d[0]) +
          " and reversals " +
          signed(d[1]) +
          ". Net difference " +
          signed(net(d)) +
          ". " +
          (status(r) === ready
            ? "Latest version approved."
            : "Each changed field requires review, even when the net is zero. " +
              (r.queue === re
                ? "Review the request."
                : "Submit for reapproval."))
        : status(r) === ready
          ? "Approved values match."
          : r.queue === returned
            ? "Respond and resubmit."
            : "Manager review due.") +
    " Source: " +
    r.proof.join(", ")
  );
}
export function answer(db: DB, q: string) {
  const s = q.toLowerCase(),
    rs = db.rows;
  if (/legal|eligib|^approve|^submit|^resolve/.test(s))
    return "Unavailable. I can explain demo records only.";
  if (/maharashtra|18,?000|difference|changed|zero/.test(s))
    return explain(rs[0]);
  if (s.includes("karnataka")) return explain(rs[1]);
  const record = rs.slice(2).find((r) => s.includes(r.state.toLowerCase()));
  if (record) {
    const details = site(record);
    return (
      explain(record) +
      " " +
      details.location +
      " · " +
      money(net(record.values)) +
      " modelled credit. " +
      details.review +
      " Source: " +
      details.ref +
      "."
    );
  }
  if (/activity/.test(s))
    return (
      db.events
        .filter(
          (e) =>
            e.time.startsWith("16") &&
            [
              "Approved",
              "Submitted",
              "Returned",
              "Clarification requested",
            ].includes(e.action),
        )
        .map((e) => [e.time, e.state, e.action, e.user, e.reason].join(" · "))
        .join("\n") || "No approval activity today."
    );
  if (/ready|cfo|attention|pending|summary/.test(s)) {
    const [total, a, b, c] = counts(rs);
    return (
      period +
      " · " +
      a +
      "/" +
      total +
      " ready, " +
      b +
      " pending, " +
      c +
      " blocked.\n" +
      rs
        .filter((r) =>
          s.includes("ready") ? status(r) === ready : status(r) !== ready,
        )
        .map(explain)
        .join("\n")
    );
  }
  return "Information unavailable in this demo.";
}
