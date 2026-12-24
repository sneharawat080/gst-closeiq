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
export type Reg = {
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
  approvedFingerprint?: string;
  verificationPending?: boolean;
  history?: { version: number; values: number[] }[];
};
export const diff = (r: Reg) => r.values.map((n, i) => n - r.base[i]);
export const net = ([a, b]: number[]) => a - b;
export const fingerprint = (values: number[]) => JSON.stringify(values.map(Number));
export const status = (r: Reg) =>
  r.verificationPending || r.issue || r.queue === returned || r.queue === re || r.queue === "Changed"
    ? blocked
    : r.v === r.approved && !r.queue && (r.approvedFingerprint ?? fingerprint(r.base)) === fingerprint(r.values)
      ? ready
      : pending;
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
export function seed(): DB {
  const rows =
    "Maharashtra:MH-27 Karnataka:KA-29 Delhi:DL-07 Gujarat:GJ-24 Haryana:HR-06 Tamil_Nadu:TN-33 Uttar_Pradesh:UP-09 Rajasthan:RJ-08 Telangana:TS-36 West_Bengal:WB-19 Punjab:PB-03 Kerala:KL-32"
      .split(" ")
      .map((s, i) => {
        const [name, code] = s.split(":"),
          waiting = [3, 6, 9].includes(i),
          base = [i ? (324000 + i * 27300) * 100 : 84200000, 0];
        return {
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
    const s = site(r);
    r.proof.push(s.ref + " · " + s.location);
    const draft = { ...r, approved: 0, queue: "" };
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
    const draft = { ...r, approved: 0, queue: "" };
    const request = { ...draft, queue: pending };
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
          snapshot({ ...r, approved: 0, queue: pending }),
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
  const reason = note.trim();
  if (!reason) throw Error("Enter a reason or comment");
  if (scenarios.includes(a)) {
    if (i !== 0) throw Error("Only Maharashtra supports refresh simulations");
    r.verificationPending = false;
    if (a !== scenarios[2]) {
      const next = [86000000, a === scenarios[1] ? 1800000 : 0];
      if (fingerprint(next) !== fingerprint(r.values)) {
        (r.history ??= []).push({ version: r.v, values: [...r.values] });
        r.values = next;
        r.v++;
        r.queue = "Changed";
        r.proof.push("2B-MH / " + a + " #" + (n + 1));
      }
    }
  } else
    switch (a) {
      case "Approved":
      case "Returned":
      case "Clarification requested":
        if (u !== 1 || ![pending, re].includes(r.queue) || r.issue)
          throw Error("Requires a submitted, issue-free version and Checker");
        if (a === "Approved") {
          r.approved = r.v;
          r.approvedFingerprint = fingerprint(r.values);
          r.queue = "";
        } else r.queue = returned;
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
      case "Failed synchronization":
        r.verificationPending = true;
        break;
      case "Simulate Filing":
        if (status(r) !== ready || r.v !== r.approved)
          throw Error("Filing blocked until approved");
        break;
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
        ? "Compared with V1, other ITC increased by " +
          money(d[0]) +
          " and reversals by " +
          money(d[1]) +
          ". Net difference " +
          money(net(d)) +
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
