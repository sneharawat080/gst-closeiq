import React, { useState as S, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, useLocation, useNavigate } from "react-router-dom";
import { create } from "zustand";
import {
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import {
  LayoutDashboard,
  ShieldCheck,
  ClipboardCheck,
  ScanHeart,
  Sparkles,
  History,
  ChartNoAxesCombined,
  Settings,
  LifeBuoy,
  RotateCcw,
  PanelLeft,
  Building2,
  Search,
  Bell,
  CalendarDays,
  Play,
  Clock3,
  Layers,
  CheckCircle2,
  Hourglass,
  TriangleAlert,
  ArrowRight,
  Download,
  X,
  ChevronRight,
  Menu,
  Send,
  ChevronDown,
} from "lucide-react";
import {
  seed,
  reviewInsights,
  waitMinutes,
  duration,
  mutate,
  status,
  counts,
  ready,
  pending,
  blocked,
  re,
  returned,
  users,
  roles,
  period,
  scenarios,
  current,
  comparison,
  signed,
  upgrade,
  verified,
  explain,
  answer,
  money,
  net,
  diff,
  impact,
  invoices,
  exposure,
  type DB,
  type Reg,
} from "./domain";
import "@fontsource-variable/inter";
import "./style.css";
import { site, ledger, months } from "./examples";
const key = "gst-closeiq";
function read(): DB {
  return upgrade(JSON.parse(localStorage.getItem(key) || "null") || seed());
}
const initial = read();
localStorage.setItem(key, JSON.stringify(initial));
const useData = create(() => ({ db: initial, u: 1, tour: -1 }));
window.addEventListener("storage", () => {
  if (useData.getState().tour < 0) useData.setState({ db: read() });
});
const nav = [
  "Overview",
  "Pre-Filing Health Check",
  "Close Guard",
  "Approval Centre",
  "AI Assistant",
  "Audit Trail",
  "Reports",
  "Settings",
  "Quick help",
  "Reset Demo",
  "Demo roles",
  "Notifications",
  "Search",
  "Investigation",
  "Confirm approval",
  "Registration details",
  "Welcome to GST CloseIQ",
];
const icons = [
  LayoutDashboard,
  ScanHeart,
  ShieldCheck,
  ClipboardCheck,
  Sparkles,
  History,
  ChartNoAxesCombined,
  Settings,
  LifeBuoy,
  RotateCcw,
];
const labels = ["Total registrations", ready, pending, "Blocked registrations"],
  colors = ["#2563eb", "#059c79", "#f59e0b", "#ef4444"];
const tabs = ["Pending Approval", re, "Approved", returned, "Approval History"];
const prompts = [
  "Why is Maharashtra blocked?",
  "Explain the ₹18,000 difference.",
  "What changed after approval?",
  "Which registrations need attention today?",
  "Why is Karnataka blocked?",
  "What are my pending actions?",
  "Generate a CFO summary",
  "What needs review in Gujarat?",
  "Which registrations are ready for filing?",
  "Summarise today's approval activity",
];
const reports = [
  "Filing readiness",
  "Outstanding exceptions",
  "Approval history",
  "Version comparison",
  "Audit evidence package",
  "Purchase register",
  "Monthly readiness history",
];
import Coach, { steps } from "./Coach";
const helpText = [
  "Start with the blocked count to see which registrations need attention. Choose a state to see what is holding it up.",
  "Open Karnataka. As Ananya, simulate corrected records, run validation again and provide a reason before submitting.",
  "Compare each field with V1. As Ananya, request reapproval. Even offsetting changes require a fresh review.",
  "Switch to Priya in your profile. Check Pending Approval for first submissions and Reapproval Required for changed returns.",
  "Choose a suggested question for a source-based explanation. The assistant cannot approve changes.",
  "Filter by user, action or date. Use the GSTIN selector to narrow the history to one state.",
  "Select a report, then download CSV or JSON. Choose Print to save a PDF.",
];
function save(name: string, data: string) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([data]));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function download(name: string, list: object[], json = false) {
  const quote = (v: unknown) =>
    '"' +
    String(v)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  save(
    name + (json ? ".json" : ".csv"),
    json
      ? JSON.stringify(list, null, 2)
      : "\ufeff" +
          [Object.keys(list[0] || {}), ...list.map(Object.values)]
            .map((row) => row.map(quote).join(","))
            .join("\r\n"),
  );
}
function table(rows: object[], click?: (n: number) => void) {
  return rows.length ? (
    <div
      className={
        Object.keys(rows[0]).includes("Return field")
          ? "scroll comparison"
          : "scroll"
      }
    >
      <table>
        <thead>
          <tr>
            {Object.keys(rows[0]).map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              onClick={() => click?.(i)}
              className={click ? "hit" : ""}
            >
              {Object.values(row).map((v, j) => (
                <td key={j} data-label={Object.keys(row)[j]}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>No matching records.</p>
  );
}
function Dialog({
  title,
  close,
  children,
  center,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  center: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className={center ? "center" : ""} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function badge(r: Reg) {
  return (
    <span className={"badge b" + [ready, pending, blocked].indexOf(status(r))}>
      {status(r)}
    </span>
  );
}
const tourPages = [0, 0, 0, 2, 2, 2, 2, 2, 3, 3, 3, 0];
function App() {
  const { db, u, tour } = useData(),
    navigate = useNavigate(),
    { pathname: path, search: queryString } = useLocation();
  const selectedId = new URLSearchParams(queryString).get("gstin");
  const scope =
    tour >= 0 ? "" : db.rows.find((x) => x.id === selectedId)?.state || "";
  const page =
    tourPages[tour] ??
    Math.max(
      0,
      nav.findIndex((t) => path === "/" + t.toLowerCase().replaceAll(" ", "-")),
    );
  const [small, collapse] = S(false),
    [mobile, menu] = S(false),
    [panel, show] = S(-1),
    [idx, select] = S(0),
    [stamp, setStamp] = S(""),
    [note, write] = S(""),
    [error, fail] = S(""),
    [toast, tell] = S(""),
    [filter, setFilter] = S(0),
    [term, search] = S(""),
    [pg, paginate] = S(0),
    [sort, order] = S(""),
    [only, toggle] = S(false),
    [baseline, setBaseline] = S(false),
    [tab, switchTab] = S(0),
    [busy, run] = S(""),
    [draft, generate] = S(""),
    [chat, ask] = S<string[]>([]),
    [question, type] = S(""),
    [report, pick] = S(0),
    [who, userFilter] = S(""),
    [action, actFilter] = S(""),
    [date, day] = S(""),
    [seen, mark] = S(0),
    [globalTerm, setGlobal] = S(""),
    [timeline, view] = S(false);
  const { rows, events } = db,
    mh = rows[0],
    ka = rows[1],
    r = rows[idx],
    all = rows.filter((x) => !scope || x.state === scope),
    metrics = counts(all),
    pct = +((100 * metrics[1]) / metrics[0]).toFixed(1);
  const active = all.filter((x) => status(x) !== ready),
    waiting = rows.filter((x) => [pending, re].includes(x.queue)),
    history = events.slice().reverse(),
    issues = active.filter((x) => status(x) === blocked),
    viewer = u === 2;
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => tell(""), 3200);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function open(p = -1, i = idx) {
    if (p === 16) tell("");
    if (p === 9) setBaseline(false);
    select(i);
    setStamp(db.session + "-" + rows[i].epoch);
    show(p);
    write("");
    fail("");
    generate("");
    menu(false);
    if (p === 11) mark(events.length);
  }
  function go(p: number, selected = scope) {
    open();

    if (p === 3) switchTab(0);
    navigate(
      "/" +
        nav[p].toLowerCase().replaceAll(" ", "-") +
        (selected
          ? "?gstin=" + rows.find((x) => x.state === selected)?.id
          : ""),
    );
    search("");
    paginate(0);
    setFilter(0);
    window.scrollTo(0, 0);
  }
  function commit(
    i: number,
    a: string,
    n: string,
    close = false,
    file?: string,
  ) {
    try {
      const latest = tour < 0 ? read() : useData.getState().db;
      if (
        latest.session !== db.session ||
        (panel === 14 && stamp !== latest.session + "-" + latest.rows[i].epoch)
      )
        throw Error("Stale review. Reopen the latest version.");
      const next =
        a === "Validation" && panel !== 13
          ? all.reduce(
              (data, x) => mutate(data, rows.indexOf(x), u, a, n, x.epoch),
              latest,
            )
          : mutate(
              latest,
              i,
              u,
              a,
              n,
              rows[i].epoch,
              file,
              a === "Simulate Filing"
                ? { ...current(rows[i]), values: rows[i].values }
                : undefined,
            );
      if (tour < 0) localStorage.setItem(key, JSON.stringify(next));
      useData.setState({ db: next });
      fail("");
      write("");
      tell(
        a === "Validation" && panel !== 13
          ? n
          : a === "Test payload mismatch"
            ? "Mismatch detected · Filing blocked"
            : a === "Simulate Filing"
              ? "Simulation complete · Nothing filed"
              : a + " · " + rows[i].state,
      );
      if (tour === 3 && a === scenarios[1]) return start(4, next);
      if (tour === 6 && a === "Submitted") return start(7, next);
      if (tour === 10 && a === "Approved") return start(11, next);
      if (close) open();
    } catch (e) {
      fail((e as Error).message);
      tell((e as Error).message);
    }
  }
  const previous = useRef({ u, chat, scope, page, tab, report });
  function start(step: number, snapshot?: DB) {
    tell("");
    if (tour < 0) previous.current = { u, chat, scope, page, tab, report };
    if (step < 0 || step >= steps.length) {
      const saved = previous.current;
      useData.setState({ tour: -1, u: saved.u, db: read() });
      go(saved.page, saved.scope);
      ask(saved.chat);
      switchTab(saved.tab);
      pick(saved.report);
      tell("Tour closed · Your saved workspace is unchanged");
      return;
    }
    let data = seed();
    if (step >= 4)
      data = mutate(data, 0, 0, scenarios[1], "Practice refresh", 1);
    if (step >= 7)
      data = mutate(
        data,
        0,
        0,
        "Submitted",
        "Request review of " + data.rows[0].proof.join(", "),
        2,
      );
    if (snapshot) data = snapshot;
    if (step === 11 && status(data.rows[0]) !== ready) return;
    useData.setState({ tour: step, u: step >= 9 ? 1 : 0, db: data });
    toggle(false);
    open();
    search("");
    paginate(0);
    setFilter(0);
    window.scrollTo(0, 0);
    switchTab(1);
    ask(step === 5 ? [prompts[1]] : []);
    if (step === 1 || step === 2) setFilter(3);
    if (step === 2) open(13, 1);
    if (step === 5) open(4);
    if (step === 10) {
      open(14, 0);
      setStamp(data.session + "-" + data.rows[0].epoch);
      write(
        "I checked the ₹18,000 credit and matching reversal against the refreshed workbook.",
      );
    }
  }
  const tourBox = tour >= 0 && (
    <Coach
      key={tour}
      step={tour}
      jump={(s) => start(s)}
      error={error}
      audit={() => download("Practice audit", history, true)}
    />
  );
  function investigate(x: Reg) {
    const i = rows.indexOf(x);
    if (!i) {
      go(2, scope ? x.state : "");
    } else open(i === 1 ? 13 : 15, i);
  }
  function queue(x: Reg) {
    go(3, scope ? x.state : "");
    switchTab(
      x.queue === re
        ? 1
        : x.queue === returned
          ? 3
          : status(x) === ready
            ? 2
            : 0,
    );
  }
  function kpi(i: number) {
    setFilter(i);
    search("");
    paginate(0);
    document.querySelector("#register")?.scrollIntoView({ behavior: "smooth" });
  }
  const matches = (v: string) => v.toLowerCase().includes(term.toLowerCase());
  const filtered = all
    .filter(
      (x) =>
        matches(x.state + x.id) &&
        (!filter || status(x) === [ready, pending, blocked][filter - 1]),
    )
    .sort((a, b) =>
      sort
        ? sort === "State"
          ? a.state.localeCompare(b.state)
          : sort === "Updated"
            ? b.updated.localeCompare(a.updated)
            : status(a).localeCompare(status(b))
        : 0,
    );
  const info = (x: Reg) => ({
    State: x.state,
    GSTIN: x.id,
    Return: "GSTR-3B",
    Period: period,
    Readiness: status(x),
    Current: "V" + x.v,
    Approved: x.approved ? "V" + x.approved : "—",
    Health: x.failed
      ? "Unverified"
      : x.issue
        ? "Critical"
        : x.queue === "Changed" || x.queue === re
          ? "Changed"
          : "Passed",
    Owner: users[x.owner],
    Updated: x.updated,
  });
  const audit = history.filter(
    (e) =>
      (!scope || scope === e.state) &&
      (!who || who === e.user) &&
      (!action || action === e.action) &&
      (!date || e.time.startsWith(date)) &&
      matches(Object.values(e).join(" ")),
  );
  const purchaseRows = (x: Reg) =>
    ledger(x, invoices).map((v) => ({
      Invoice: v.invoice,
      Date: v.date,
      Supplier: v.supplier,
      Item: v.description,
      ITC: money(v.itc),
      Status: v.match,
    }));
  const historyRows = (x: Reg) =>
    months
      .map((month, i) => ({
        Month: month + " 2026",
        Readiness: (
          { R: ready, A: pending, B: blocked } as Record<string, string>
        )[site(x).track[i]],
      }))
      .concat({ Month: period, Readiness: status(x) });
  const exports = [
    all.map(info),
    issues.map((x) => ({
      ...info(x),
      Impact: money(impact(x)),
      Details: explain(x),
    })),
    history.filter(
      (e) => e.action === "Approved" && (!scope || scope === e.state),
    ),
    all.map((x) => ({
      ...info(x),
      Baseline: comparison(x).values.map(money).join("/"),
      Latest: x.values.map(money).join("/"),
      Differences: diff(x).map(money).join("/"),
      Net: money(net(diff(x))),
    })),
    history.filter((e) => !scope || scope === e.state),
    all.flatMap((x) =>
      purchaseRows(x).map((row) => ({
        State: x.state,
        Site: site(x).location,
        ...row,
      })),
    ),
    all.flatMap((x) =>
      historyRows(x).map((row) => ({ State: x.state, GSTIN: x.id, ...row })),
    ),
  ][report];
  const dropdown = (
    label: string,
    v: string,
    items: string[],
    change: (s: string) => void,
  ) => (
    <select
      aria-label={label}
      data-guide={label === "Simulate Data Refresh" ? "refresh" : undefined}
      value={v}
      onChange={(e) => change(e.target.value)}
    >
      <option value="">{label}</option>
      {items.map((s) => (
        <option key={s} value={s}>
          {label === "Simulate Data Refresh"
            ? (
                {
                  "Financial refresh": "Change the tax credit",
                  "Zero net change": "Different amounts, same total",
                  "Metadata only": "Update timestamp only",
                  "Failed ERP refresh": "Simulate a failed data refresh",
                  "Retry ERP sync": "Retry data refresh",
                } as Record<string, string>
              )[s] || s
            : s}
        </option>
      ))}
    </select>
  );
  const query = (
    <label className="input">
      <Search />
      <input
        placeholder="Search records"
        value={term}
        onChange={(e) => {
          search(e.target.value);
          paginate(0);
        }}
      />
    </label>
  );
  const comment = (
    <textarea
      aria-label="Reason"
      data-edit={tour === 10 && panel === 14 ? "yes" : undefined}
      value={note}
      onChange={(e) => write(e.target.value)}
      placeholder="Enter a reason or comment…"
    />
  );
  function button(i: number, a: string, label = a, n = note, close = false) {
    return (
      <button disabled={viewer} onClick={() => commit(i, a, n, close)}>
        {label}
      </button>
    );
  }
  function log(list: typeof events) {
    return list.length ? (
      list.map((e) => (
        <div className="event" key={e.event}>
          <b>
            {e.state} · {e.action}
          </b>
          <p>
            {e.user} · {e.version} · {e.time}
          </p>
          {e.reason}
        </div>
      ))
    ) : (
      <p>No activity.</p>
    );
  }
  const roleButton = (id: number) => (
    <button
      data-guide="switch"
      onClick={() => {
        if (tour === 8) return start(9, db);
        useData.setState({ u: id });
        tell("Demo role · " + users[id]);
      }}
    >
      Continue as {id ? "Priya · Tax Manager" : "Ananya · Tax Analyst"}
    </button>
  );
  const approval = (x: Reg) =>
    u !== 1 ? (
      roleButton(1)
    ) : (
      <button
        className="primary"
        disabled={u !== 1 || x.failed}
        data-guide="approve"
        onClick={() => (tour === 9 ? start(10, db) : open(14, rows.indexOf(x)))}
      >
        Approve latest version
      </button>
    );
  const filing = (x: Reg) => (
    <button
      disabled={viewer || status(x) !== ready}
      title="Requires approval of the current version"
      onClick={() =>
        commit(rows.indexOf(x), "Simulate Filing", "Verify submitted fields")
      }
    >
      Simulate Filing
    </button>
  );
  const avatar = (
    <span className="avatar">{users[u].split(" ").map((v) => v[0])}</span>
  );
  function link(i: number) {
    const Icon = icons[i],
      count = [
        0,
        all.filter((x) => x.issue).length,
        all.filter((x) => x.approved && x.v !== x.approved).length,
        waiting.filter((x) => all.includes(x)).length,
      ][i];
    return (
      <button
        key={i}
        aria-label={nav[i]}
        title={nav[i]}
        className={"nav " + (page === i ? "on" : "")}
        onClick={() => (i === 9 ? open(i) : go(i))}
      >
        <Icon />
        <span>{nav[i]}</span>
        {!!count && <small>{count}</small>}
      </button>
    );
  }
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s);
      tell("Copied");
    } catch {
      fail("Clipboard unavailable. Select the text to copy.");
    }
  }
  const assistant = (
    <section className="stack">
      <h2 className="purple">
        <Sparkles /> CloseIQ Assistant
      </h2>
      <p>Simulated AI · All registrations · Read only</p>
      <div className="actions">
        {prompts.map((q) => (
          <button key={q} onClick={() => ask([...chat, q])}>
            {q}
          </button>
        ))}
      </div>
      {chat
        .slice()
        .reverse()
        .map((q, i) => (
          <article key={i}>
            <b>{q}</b>
            <p className="whitespace-pre-line">{answer(db, q)}</p>
            <div className="actions">
              <button onClick={() => copy(answer(db, q))}>Copy response</button>
              {rows
                .filter((x) => answer(db, q).includes(x.state))
                .map((x) => (
                  <button
                    key={x.id}
                    data-guide="return"
                    onClick={() => (tour === 5 ? start(6, db) : investigate(x))}
                  >
                    {tour === 5 ? "Back to Maharashtra" : x.state + " ↗"}
                  </button>
                ))}
            </div>
          </article>
        ))}
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (question.trim()) {
            ask([...chat, question]);
            type("");
          }
        }}
      >
        <input
          className="grow"
          placeholder="Ask about this close…"
          value={question}
          onChange={(e) => type(e.target.value)}
        />
        <button className="primary" aria-label="Send">
          <Send />
        </button>
      </form>
      <button onClick={() => save("CFO-summary.txt", answer(db, "cfo"))}>
        <Download /> Download management summary
      </button>
    </section>
  );
  const slices = metrics
    .slice(1)
    .flatMap((count, i) => (count ? [{ count, color: colors[i + 1] }] : []));
  const donut =
    slices.length === 1
      ? slices[0].color
      : "conic-gradient(" +
        slices
          .map(({ count, color }, i) => {
            const end =
              (slices.slice(0, i + 1).reduce((s, x) => s + x.count, 0) * 100) /
              metrics[0];
            return color + " 0 " + (end - 0.65) + "%,white 0 " + end + "%";
          })
          .join(",") +
        ")";
  const trend = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((month, i) => ({
    month,
    Ready:
      i === 5
        ? pct
        : +(
            (100 * all.filter((x) => site(x).track[i] === "R").length) /
            all.length
          ).toFixed(1),
  }));
  const register = (
    <article id="register">
      <div className="row">
        <h2>
          Registration readiness <small>{filtered.length}</small>
        </h2>
        <div className="actions">
          {query}
          {dropdown(
            "All statuses",
            filter ? labels[filter] : "",
            labels.slice(1),
            (s) => {
              setFilter(Math.max(0, labels.indexOf(s)));
              paginate(0);
            },
          )}
          {dropdown("Sort by", sort, ["State", "Updated", "Readiness"], order)}
          <button onClick={() => download("registrations", filtered.map(info))}>
            <Download /> Export
          </button>
        </div>
      </div>
      {table(
        filtered.slice(pg * 6, pg * 6 + 6).map((x) => {
          const a = info(x);
          return {
            State: (
              <button data-guide={x.state} className="plain">
                {x.state}
              </button>
            ),
            GSTIN: a.GSTIN,
            Readiness: badge(x),
            Return: a.Return,
            Health: a.Health,
            Current: a.Current,
            Approved: a.Approved,
            Owner: a.Owner,
            Updated: a.Updated,
            Review: <ChevronRight />,
          };
        }),
        (i) =>
          tour === 1 ? start(2) : open(15, rows.indexOf(filtered[pg * 6 + i])),
      )}
      <div className="row">
        <p>
          Page {pg + 1} of {Math.max(1, Math.ceil(filtered.length / 6))}
        </p>
        <div className="actions">
          <button disabled={!pg} onClick={() => paginate(pg - 1)}>
            Previous
          </button>
          <button
            disabled={pg * 6 + 6 >= filtered.length}
            onClick={() => paginate(pg + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </article>
  );
  const now = history[0].time;
  const insights = reviewInsights(all, now);
  const overview = (
    <>
      <div className="kpis">
        {metrics.map((n, i) => {
          const Icon = [Layers, CheckCircle2, Hourglass, TriangleAlert][i];
          return (
            <button
              key={i}
              data-guide={i === 3 ? "blocked" : i === 1 ? "ready" : undefined}
              onClick={() =>
                tour === 0 ? start(1) : tour === 11 ? start(-1) : kpi(i)
              }
              className="kpi"
            >
              <span style={{ color: colors[i], background: colors[i] + "14" }}>
                <Icon />
              </span>
              <div>
                {labels[i]}
                <strong>{n}</strong>
              </div>
              <ChevronRight />
            </button>
          );
        })}
      </div>
      <section className="insights" aria-label="Financial review">
        <div>
          <span>Supplier credit under review</span>
          <b>{money(insights.supplier)}</b>
          <p>
            {insights.supplier
              ? ka.fixed
                ? "Awaiting resolution"
                : "4 missing invoices · Karnataka"
              : "No open supplier differences"}
          </p>
        </div>
        <div>
          <span>Net change since approval</span>
          <b>{signed(insights.change)}</b>
          <p>
            {insights.fields
              ? insights.fields +
                " changed " +
                (insights.fields === 1 ? "field" : "fields") +
                " awaiting review"
              : "No changes awaiting review"}
          </p>
        </div>
        <div title={"Simulated time · " + now}>
          <span>Longest approval wait</span>
          <b>
            {insights.oldest
              ? duration(waitMinutes(insights.oldest.submitted, now))
              : "—"}
          </b>
          <p>
            {insights.oldest
              ? insights.oldest.state + " · as of " + now.slice(-5)
              : "No pending reviews"}
          </p>
        </div>
      </section>
      <article className="brief">
        <span className="magic">
          <Sparkles />
        </span>
        <div>
          <h2>
            Daily briefing <small>Simulated AI</small>
          </h2>
          <div>
            {issues.map(
              (x) =>
                x.state +
                (x.failed
                  ? " needs a verified ERP refresh. "
                  : x.issue
                    ? " has " + money(exposure) + " in supplier discrepancies. "
                    : x.queue === returned
                      ? " needs clarification. "
                      : " changed after approval · ITC " +
                        signed(diff(x)[0]) +
                        ", reversals " +
                        signed(diff(x)[1]) +
                        ", net " +
                        signed(net(diff(x))) +
                        ". "),
            )}
            {metrics[2]
              ? metrics[2] + " awaiting approval."
              : !issues.length
                ? "All registrations are ready."
                : ""}
          </div>
          <div className="actions">
            {issues.map((x) => (
              <button key={x.id} onClick={() => investigate(x)}>
                {x.issue ? "Investigate" : "Review"} {x.state}
                <ArrowRight />
              </button>
            ))}
            {!!metrics[2] && (
              <button
                onClick={() => {
                  go(3);
                  switchTab(0);
                }}
              >
                View pending approvals <ArrowRight />
              </button>
            )}
          </div>
        </div>
      </article>
      <div className="charts">
        <article>
          <div className="row">
            <h2>Filing readiness</h2>
            <small>{metrics[0]} GSTINs</small>
          </div>
          <div className="donutrow">
            <div className="donut" style={{ background: donut }}>
              <div>
                <strong>{pct}%</strong>Ready
              </div>
            </div>
            <div className="grow">
              {metrics.slice(1).map((v, i) => (
                <button key={i} className="legend" onClick={() => kpi(i + 1)}>
                  <i style={{ background: colors[i + 1] }} />
                  {["Ready", "Awaiting approval", "Blocked"][i]}
                  <b>{v}</b>
                  <p>{+((100 * v) / metrics[0]).toFixed(1)}%</p>
                </button>
              ))}
            </div>
          </div>
        </article>
        <article>
          <div className="row">
            <h2>Readiness trend</h2>
            <p>Last 6 months</p>
          </div>
          <div style={{ height: 196, minWidth: 0 }}>
            <ResponsiveContainer initialDimension={{ width: 340, height: 196 }}>
              <AreaChart
                data={trend}
                margin={{ top: 12, right: 16, bottom: 0, left: -16 }}
              >
                <defs>
                  <linearGradient id="fill" x2="0" y2="1">
                    <stop stopColor="#2563eb" stopOpacity=".18" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 4" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  dy={7}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Area
                  isAnimationActive={false}
                  unit="%"
                  dataKey="Ready"
                  type="monotone"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "white", strokeWidth: 2 }}
                  fill="url(#fill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
      {register}
      <div className="charts">
        <article>
          <h2>Priority actions</h2>
          <p>{active.length} registrations need attention</p>
          {active.map((x) => (
            <button className="wide" key={x.id} onClick={() => investigate(x)}>
              {x.state}
              {badge(x)}
              <ChevronRight />
            </button>
          ))}
        </article>
        <article>
          <h2>Recent activity</h2>
          {log(history.slice(0, 4))}
        </article>
      </div>
    </>
  );
  const d = diff(mh);
  const focus = all[0];
  const trail = (x: Reg) => {
    const stages = x.versions.flatMap((v) => {
      const approval = events.find(
        (e) =>
          e.state === x.state &&
          e.action === "Approved" &&
          (e.snapshotId
            ? e.snapshotId === v.id
            : e.version === "V" + v.version && v.version === 1),
      );
      return [
        {
          title:
            "V" +
            v.version +
            " · " +
            (approval ? "Approved" : v.version === 1 ? "Prepared" : "Changed"),
          detail: money(net(v.values)) + " net",
          when: approval?.time || v.time,
          ok: !!approval,
        },
      ];
    });
    const last = x.failed
      ? "Refresh failed"
      : x.issue
        ? "Missing invoices"
        : x.queue === returned
          ? "Needs clarification"
          : x.request
            ? "Sent to Priya"
            : status(x) === ready
              ? "Ready for filing"
              : "Review required";
    return (
      <section className="progression">
        <h2>Approval timeline</h2>
        <ol>
          {[
            ...stages,
            {
              title: last,
              detail:
                status(x) === ready
                  ? "Latest version approved"
                  : x.request
                    ? "Awaiting decision"
                    : "Filing blocked",
              when: x.updated,
              ok: status(x) === ready,
            },
          ].map((s, i) => (
            <li key={i} className={s.ok ? "complete" : ""}>
              {s.ok ? <CheckCircle2 /> : <Clock3 />}
              <div>
                <b>{s.title}</b>
                <span>{s.detail}</span>
                <p>{s.when.replace(" 2026", "")}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  };
  const guard =
    focus !== mh ? (
      <article>
        <div className="row">
          <h2>
            <ShieldCheck /> {focus.state} · {focus.id} {badge(focus)}
          </h2>
          {filing(focus)}
        </div>
        <p>
          GSTR-3B · {period} · {site(focus).location}
        </p>
        <div className="summary">
          <div>
            Approved
            <strong>{focus.approved ? "V" + focus.approved : "Pending"}</strong>
          </div>
          <div>
            Current<strong>V{focus.v}</strong>
          </div>
          <div>
            Net ITC<strong>{money(net(focus.values))}</strong>
          </div>
        </div>
        <p>{explain(focus)}</p>
        <div className="actions">
          <button onClick={() => investigate(focus)}>
            Review {focus.state}
          </button>
          {!focus.issue && (
            <button onClick={() => queue(focus)}>Open approval queue</button>
          )}
        </div>
        <p>
          Refresh simulations are available for Maharashtra. Select it in the
          registration menu to try one.
        </p>
        {trail(focus)}
        <h2>Version history</h2>
        {log(history.filter((e) => e.state === focus.state))}
      </article>
    ) : (
      <>
        <article>
          <div className="row">
            <h2>
              <ShieldCheck /> Maharashtra · MH-27-DEMO {badge(mh)}
            </h2>
            {!viewer &&
              dropdown(
                "Simulate Data Refresh",
                "",
                tour === 3
                  ? [scenarios[1]]
                  : [
                      ...scenarios,
                      "Failed ERP refresh",
                      ...(mh.failed ? ["Retry ERP sync"] : []),
                    ],
                (s) => s && commit(0, s, "Refresh from V" + mh.v + " · " + s),
              )}
          </div>
          <p>
            GSTR-3B · {period} · Refreshes apply to the latest stored version.
            Comparing against approved V{comparison(mh).version}.
          </p>
          {trail(mh)}
          {mh.failed && (
            <div className="alert">
              Data refresh failed. Filing is blocked. Select Retry data refresh
              to recheck the source.
            </div>
          )}
          {mh.v !== mh.approved && (
            <div className="alert">
              Changes detected after approval. Filing has been blocked until the
              latest version is reviewed.
            </div>
          )}
          <div className="summary">
            <div>
              Baseline · V{comparison(mh).version}
              <strong>{money(net(comparison(mh).values))}</strong>
              <p>Approved version</p>
            </div>
            <div>
              Current · V{mh.v}
              <strong>{money(net(mh.values))}</strong>
              <p>
                {mh.failed ? "Sync failed" : "Last refresh"} ·{" "}
                {mh.refreshed || mh.updated}
              </p>
            </div>
            <div>
              Net difference
              <strong>{signed(net(d))}</strong>
              <p>
                {d.filter(Boolean).length} of {d.length} fields changed
              </p>
            </div>
          </div>
          <div className="row">
            <h2>Version comparison</h2>
            <button
              data-guide="explain"
              className="purple"
              onClick={() => {
                if (tour === 4) return start(5, db);
                ask([...chat, prompts[2]]);
                open(4);
              }}
            >
              <Sparkles /> Explain this change
            </button>
            <label>
              <input
                type="checkbox"
                checked={only}
                onChange={() => toggle(!only)}
              />{" "}
              Show changed fields only
            </label>
          </div>
          {table(
            ["4(A)(5) · All other ITC", "4(B)(2) · Others"]
              .map((field, i) => ({
                "Return field": field,
                "Tax head": "IGST",
                ["Approved V" + comparison(mh).version]: money(
                  comparison(mh).values[i],
                ),
                ["Current V" + mh.v]: (
                  <b className={d[i] ? "changed" : ""}>{money(mh.values[i])}</b>
                ),
                Difference: signed(d[i]),
                Status: d[i] ? "Changed" : "Unchanged",
              }))
              .filter((v, i) => !only || d[i]),
          )}
          <div className="row">
            <p>Modelled fields only · ITC less reversals</p>
            <h2>
              Net {money(net(mh.values))} · Δ {money(net(d))}
            </h2>
          </div>
          <p>{explain(mh)}</p>
          <p>
            Latest approval · Priya Mehta · V{mh.approved} ·{" "}
            {
              history.find(
                (e) =>
                  e.state === mh.state &&
                  e.action === "Approved" &&
                  e.version === "V" + mh.approved,
              )?.time
            }
          </p>
          <div className="actions">
            {mh.queue === "Changed" || mh.queue === returned ? (
              <>
                {u !== 0 ? (
                  roleButton(0)
                ) : (
                  <button
                    data-guide="submit"
                    className="primary"
                    onClick={() =>
                      commit(
                        0,
                        "Submitted",
                        "Request review of " + mh.proof.join(", "),
                      )
                    }
                  >
                    Request reapproval
                  </button>
                )}
              </>
            ) : mh.queue === re ? (
              <button
                data-guide="review"
                onClick={() => (tour === 7 ? start(8, db) : queue(mh))}
              >
                Review request
              </button>
            ) : null}
            {filing(mh)}
            {!viewer && status(mh) === ready && (
              <button
                onClick={() => commit(0, "Test payload mismatch", "Test only")}
              >
                Test filing with incorrect data
              </button>
            )}
          </div>
        </article>
        <article>
          <h2>Saved financial versions</h2>
          {table(
            mh.versions
              .slice()
              .reverse()
              .map((v) => ({
                Version: "V" + v.version,
                Created: v.time,
                ITC: money(v.values[0]),
                Reversal: money(v.values[1]),
                Net: money(net(v.values)),
                "Verification ID": (
                  <span title={v.fingerprint}>
                    {v.fingerprint.slice(0, 14)}…
                  </span>
                ),
                Review:
                  mh.decision?.id === v.id
                    ? "Latest approval"
                    : mh.request?.id === v.id
                      ? "Submitted"
                      : v.version === mh.v
                        ? "Needs review"
                        : "Historical",
              })),
          )}
          <h2>Reviewer comments & version history</h2>
          {comment}
          <div className="actions">
            {button(0, "Comment", "Add comment")}
            {u === 1 &&
              mh.queue === "Changed" &&
              button(0, "Return for clarification")}
          </div>
          {log(history.filter((e) => e.state === mh.state))}
        </article>
      </>
    );
  const check = (
    <button
      disabled={viewer || !!busy}
      className="primary"
      onClick={() => {
        run("Comparing sources…");
        setTimeout(() => run("Validating evidence…"), 350);
        setTimeout(() => {
          run("");
          commit(
            panel === 13 ? 1 : rows.indexOf(all[0]),
            "Validation",
            panel === 13
              ? ka.fixed
                ? "Invoices matched"
                : "Four missing invoices"
              : "Health check · " +
                  (scope || "All GSTINs") +
                  " · " +
                  checks.filter((x) => x.Result === "Critical").length +
                  " critical",
          );
        }, 800);
      }}
    >
      {busy || (panel === 13 ? "Re-run validation" : "Run Health Check")}
    </button>
  );
  const tests = [
    "Purchase register vs GSTR-2B",
    "Missing supporting evidence",
    "Pending supplier clarifications",
    "Unverified return differences",
    "Outdated source data",
    "Pending approvals",
    "Post-approval financial changes",
  ];
  const checks = all.flatMap((x) =>
    tests.map((t, j) => ({
      Registration: x.state,
      Check: t,
      Result:
        (x.issue && !x.valid && j === 0) ||
        (!x.proof.length && j === 1) ||
        (!verified(x) && j === 3) ||
        (x.failed && j === 4) ||
        (x.approved && x.v !== x.approved && j === 6)
          ? "Critical"
          : (j === 5 && x.queue) ||
              (j === 2 && x.issue && !x.fixed) ||
              (j === 3 && x.queue === returned)
            ? "Warning"
            : "Passed",
    })),
  );
  const health = (
    <>
      <article>
        <div className="row">
          <h2>Validation results</h2>
          {check}
        </div>
        <div className="actions">
          {["Passed", "Warning", "Critical"].map((s) => (
            <b key={s}>
              {s} · {checks.filter((c) => c.Result === s).length}
            </b>
          ))}
          <b>Exposure · {money(issues.reduce((s, x) => s + impact(x), 0))}</b>
        </div>
      </article>
      {issues.map((x) => (
        <article key={x.id}>
          <h2>
            {x.state} {badge(x)}
          </h2>
          <p>{explain(x)}</p>
          <div className="row">
            {users[x.owner]} · Due 18 Dec 2026
            <button onClick={() => investigate(x)}>
              Investigate {x.state}
            </button>
          </div>
        </article>
      ))}
      <article>
        {table(
          checks.sort(
            (a, b) =>
              Number(a.Result === "Passed") - Number(b.Result === "Passed"),
          ),
        )}
      </article>
    </>
  );
  const requests = all.filter(
    (x) =>
      [
        x.queue === pending,
        x.queue === re,
        status(x) === ready,
        x.queue === returned,
      ][tab],
  );
  const approvals = (
    <>
      <div className="actions">
        {tabs.map((s, i) => (
          <button
            key={s}
            className={tab === i ? "primary" : ""}
            onClick={() => switchTab(i)}
          >
            {s}
          </button>
        ))}
      </div>
      <p>
        Only the Checker can approve. Use your profile to switch demo roles.
      </p>
      {tab === 4 ? (
        <article>
          {table(
            history.filter(
              (e) =>
                [
                  "Approved",
                  "Returned",
                  "Clarification requested",
                  "Submitted",
                ].includes(e.action) &&
                (!scope || scope === e.state),
            ),
          )}
        </article>
      ) : requests.length ? (
        requests.map((x) => (
          <article key={x.id}>
            <div className="row">
              <h2>
                {x.state} · V{x.v} {badge(x)}
              </h2>
              <b>Net impact {money(impact(x))}</b>
            </div>
            <p>
              {period} · Submitted by{" "}
              {history.find(
                (e) => e.action === "Submitted" && e.state === x.state,
              )?.user || users[0]}{" "}
              · {x.submitted} · Reviewer Priya Mehta{" "}
              {waiting.includes(x) &&
                " · " +
                  (waitMinutes(x.submitted, now)
                    ? duration(waitMinutes(x.submitted, now)) + " waiting"
                    : "Just submitted") +
                  " · as of " +
                  now.slice(-5)}
            </p>
            <p>{explain(x)}</p>
            <div className="review-note">
              <b>
                {site(x).location} · {money(net(x.values))} net credit
              </b>
              <p>{site(x).review}</p>
            </div>
            <div className="actions">
              <button onClick={() => open(15, rows.indexOf(x))}>
                Review & version history
              </button>
              {waiting.includes(x) && approval(x)}
              {filing(x)}
            </div>
          </article>
        ))
      ) : (
        <article>No requests in this queue.</article>
      )}
    </>
  );
  const investigation = (
    <>
      <h2>Apex Industrial Components</h2>
      <p>
        Critical · Purchase register invoices missing from GSTR-2B ·{" "}
        {money(exposure)} potential ITC · Due 18 Dec
      </p>
      {table(
        invoices.map((v) => ({
          Invoice: v.invoice,
          Date: v.date,
          "PR ITC": money(v.itc),
          "GSTR-2B": ka.fixed ? money(v.itc) : "Missing",
        })),
      )}
      {ka.issue && (
        <>
          <div className="actions">
            {button(
              1,
              "Supplier clarification requested",
              "Request clarification",
              "Awaiting Apex invoice confirmation",
            )}
            <button
              onClick={() =>
                generate(
                  "Subject: November 2026 reconciliation\nDear Apex Industrial Components,\nPlease confirm the following invoices missing from our GSTR-2B: " +
                    invoices
                      .map((v) => v.invoice + " (" + money(v.itc) + ")")
                      .join(", ") +
                    ". Total ITC under review is " +
                    money(exposure) +
                    ". Please share corrected records by 18 December.\nAster Tax Team",
                )
              }
            >
              Generate supplier email draft
            </button>
          </div>
          {draft && (
            <>
              <textarea
                value={draft}
                onChange={(e) => generate(e.target.value)}
              />
              <button onClick={() => copy(draft)}>Copy email draft</button>
            </>
          )}
          <div className="actions">
            {!ka.fixed &&
              button(
                1,
                "Corrected supplier records",
                "Simulate corrected supplier records",
                "Apex replacement import",
              )}
            {check}
          </div>
          <p>
            {ka.valid
              ? "Validation passed. Enter a resolution reason below."
              : "Validation required before submission."}
          </p>
        </>
      )}
    </>
  );
  const details = (
    <>
      <h2>
        {r.state} · {r.id} {badge(r)}
      </h2>
      <p>{explain(r)}</p>
      {panel === 13 && investigation}
      {panel === 15 && (
        <>
          <div className="review-note">
            <b>{site(r).location}</b>
            <p>
              {r.id.startsWith("KA") && !r.issue
                ? "All four Apex invoices have been reconciled."
                : site(r).review}
            </p>
            <p>Goods receipt record · {site(r).ref}</p>
          </div>
          <details className="evidence" open>
            <summary>Purchase records · {purchaseRows(r).length}</summary>
            <p>
              Modelled net input tax credit · <b>{money(net(r.values))}</b>
            </p>
            {r.issue && (
              <p>
                Includes {money(exposure)} of Apex credit still under review.
              </p>
            )}
            {table(purchaseRows(r))}
            <button
              onClick={() => download(r.state + " purchases", purchaseRows(r))}
            >
              <Download /> Export purchases
            </button>
          </details>
          <details className="evidence">
            <summary>Six-month readiness history</summary>
            {table(historyRows(r))}
          </details>
        </>
      )}
      <div className="actions">
        {panel === 15 && idx < 2 && (
          <button onClick={() => investigate(r)}>
            {idx ? "Investigate Karnataka" : "Open Close Guard"}
          </button>
        )}
        {filing(r)}
        {waiting.includes(r) && approval(r)}
      </div>
      <p>Owner · {users[r.owner]}</p>
      {!viewer &&
        dropdown(
          "Assign owner",
          "",
          users.slice(0, 2),
          (n) => n && commit(idx, "Assigned", n),
        )}
      <h2>Supporting evidence</h2>
      <p>{r.proof.join(" · ")}</p>
      {!viewer && (
        <label>
          Attach synthetic evidence · 500 KB max
          <input
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                if (file.size > 512000) {
                  fail("Select a synthetic file under 500 KB");
                  return;
                }
                const reader = new FileReader();
                reader.onload = () =>
                  commit(
                    idx,
                    "Evidence added",
                    file.name + " (" + file.size + " bytes)",
                    false,
                    String(reader.result),
                  );
                reader.onerror = () => fail("Could not read file");
                reader.readAsDataURL(file);
              }
            }}
          />
        </label>
      )}
      {r.files?.map((f, i) => (
        <a
          className="blue"
          key={i}
          href={f.url}
          download={f.name.split(" (")[0]}
        >
          Download {f.name}
        </a>
      ))}
      {comment}
      <div className="actions">
        {button(idx, "Comment", "Add comment")}
        {(r.issue || r.queue === returned) &&
          (u !== 0
            ? roleButton(0)
            : button(idx, "Submitted", "Submit for approval", note, true))}
        {waiting.includes(r) && u === 1 && (
          <>
            {button(idx, "Returned", "Return for correction", note, true)}
            {button(
              idx,
              "Clarification requested",
              "Request clarification",
              note,
              true,
            )}
          </>
        )}
      </div>
      <h2>Activity & version history</h2>
      {log(history.filter((e) => e.state === r.state))}
    </>
  );
  const profiles = users.map((s, i) => (
    <button
      key={s}
      className={"wide " + (i === u ? "on" : "")}
      onClick={() => {
        useData.setState({ u: i });
        open();
      }}
    >
      {s} · {roles[i]}
    </button>
  ));
  const content = [
    overview,
    health,
    guard,
    approvals,
    assistant,
    <article>
      <div className="actions">
        {query}
        {dropdown("Date", date, ["15 Dec", "16 Dec"], day)}
        {dropdown("User", who, users, userFilter)}
        {dropdown(
          "Action",
          action,
          [...new Set(events.map((e) => e.action))],
          actFilter,
        )}
        <button onClick={() => view(!timeline)}>
          {timeline ? "Table" : "Timeline"}
        </button>
        <button onClick={() => download("audit", audit)}>Export</button>
      </div>
      {timeline ? log(audit) : table(audit)}
    </article>,
    <article>
      <div className="actions">
        {reports.map((s, i) => (
          <button
            key={s}
            className={report === i ? "primary" : ""}
            onClick={() => pick(i)}
          >
            {s}
          </button>
        ))}
      </div>
      <h2>{reports[report]}</h2>
      <p>
        Aster Manufacturing Pvt. Ltd. · {period} · {scope || "All GSTINs"} ·
        Synthetic data
      </p>
      <div className="actions">
        <button onClick={() => download(reports[report], exports)}>
          Download CSV
        </button>
        <button onClick={() => download(reports[report], exports, true)}>
          Download JSON
        </button>
        <button onClick={() => window.print()}>Print / PDF</button>
      </div>
      {table(exports)}
    </article>,
    <article>
      <h2>Switch role · demonstration only</h2>
      {profiles}
      <p>
        Local browser storage · 16 December 2026 · Internal close 18 December
      </p>
      <button onClick={() => open(9)}>Reset Demo</button>
    </article>,
    <article>
      <h2>Review a monthly close</h2>
      <p>
        Run Health Check, correct missing records, revalidate and submit with a
        reason. In Close Guard, request reapproval after reviewing both fields.
        Switch to Priya in your profile and open Approval Centre.
      </p>
      <p>
        For a stale review, reopen the request. Export the audit package before
        resetting. This offline prototype provides no statutory advice, secure
        access control or real filing. Use synthetic evidence only.
      </p>
      <button onClick={() => open(16)}>Start Guided Demo</button>
    </article>,
  ][page];
  const popup =
    panel === 16 ? (
      <section className="intro">
        <div className="introLead">
          <small>
            <Clock3 /> 3-minute practice · November 2026
          </small>
          <h1>What’s holding up this month’s GST filing?</h1>
          <p>
            GST CloseIQ helps finance teams check monthly GST returns before
            filing. It shows what’s missing, who needs to approve and whether
            the numbers have changed since approval.
          </p>
        </div>
        <div className="case">
          <b>Your company · Aster Manufacturing</b>
          <p>
            You have two days to close the month across 12 states. Seven returns
            are ready, three need approval and two are blocked. You’ll
            investigate both blocks and clear one.
          </p>
        </div>
        <div className="cast">
          {[
            "Find missing invoices and send a changed return for review.",
            "Check the changed amounts and approve the latest version.",
            "Monitor which states are ready without editing returns.",
          ].map((task, i) => (
            <div key={i}>
              <span className="avatar">{["AS", "PM", "RV"][i]}</span>
              <div>
                <b>{users[i]}</b> · {roles[i].split(" ·")[0]}
                <p>{task}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="introEnd">
          <p>
            Follow the blue outline. This practice uses fictional data and won’t
            file a return.
          </p>
          <button className="primary" onClick={() => start(0)}>
            Begin as Ananya <ArrowRight />
          </button>
        </div>
      </section>
    ) : panel === 4 ? (
      assistant
    ) : panel === 9 ? (
      <>
        <p>
          Replace all local workflow and audit data with the original synthetic
          dataset?
        </p>
        <label>
          <input
            type="checkbox"
            checked={baseline}
            onChange={(e) => setBaseline(e.target.checked)}
          />{" "}
          Start Maharashtra at approved V1, before the first refresh
        </label>
        <button
          disabled={tour >= 0}
          onClick={() => {
            const data = seed(!baseline);
            localStorage.setItem(key, JSON.stringify(data));
            window.history.replaceState(null, "", location.pathname);
            location.reload();
          }}
        >
          Confirm reset
        </button>
      </>
    ) : panel === 8 ? (
      <>
        <h2>{nav[page]}</h2>
        <p>{helpText[page] || helpText[0]}</p>
        <button onClick={() => open(16)}>
          <Play />
          Start Guided Demo
        </button>
        <button onClick={() => open(10)}>Switch demo role</button>
      </>
    ) : panel === 10 ? (
      <>
        <p>
          Choose a demo role. Ananya submits returns, Priya reviews them and
          Rahul has read-only access.
        </p>
        {profiles}
        {tour < 0 && (
          <div className="row">
            <button onClick={() => open(8)}>
              <LifeBuoy />
              Help for this page
            </button>
            <button onClick={() => open(9)}>
              <RotateCcw />
              Reset Demo
            </button>
          </div>
        )}
      </>
    ) : panel === 11 ? (
      <>{log(history.slice(0, 8))}</>
    ) : panel === 12 ? (
      <>
        <input
          placeholder="Search state or GSTIN"
          value={globalTerm}
          onChange={(e) => setGlobal(e.target.value)}
        />
        {!rows.some((x) =>
          (x.state + x.id).toLowerCase().includes(globalTerm.toLowerCase()),
        ) && <p>No matching registrations.</p>}
        {rows
          .filter((x) =>
            (x.state + x.id).toLowerCase().includes(globalTerm.toLowerCase()),
          )
          .map((x) => (
            <button
              key={x.id}
              className="wide"
              onClick={() => open(15, rows.indexOf(x))}
            >
              {x.state} {badge(x)}
            </button>
          ))}
      </>
    ) : panel === 14 ? (
      <>
        <h2>
          {r.state} · GSTR-3B · {period}
        </h2>
        <p>{explain(r)}</p>
        <p>
          Request · {r.request?.id.slice(0, 20)}… · Verification ID{" "}
          {r.request?.fingerprint.slice(0, 14)}…
        </p>
        <p>
          {users[u]} · {roles[u]} · Approval reason required
        </p>
        {comment}
        <button
          className="primary"
          data-guide="confirm"
          onClick={() => commit(idx, "Approved", note, true)}
        >
          Confirm approval of V{r.v}
        </button>
      </>
    ) : (
      details
    );
  return (
    <div
      className={
        (small ? "small " : "") +
        (mobile ? "mobile " : "") +
        (tour >= 0 ? "guided" : "")
      }
    >
      <aside>
        <div className="brand">
          <svg width="32" height="36" viewBox="0 0 32 36">
            <path fill="#2563eb" d="M16 1L30 6V17Q30 28 16 35Q2 28 2 17V6Z" />
            <path
              d="M9 17l5 5 10-11"
              stroke="white"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <span>
            GST Close<span className="blue">IQ</span>
          </span>
          <button
            title="Toggle sidebar"
            onClick={() => {
              collapse(!small);
              menu(false);
            }}
          >
            <PanelLeft />
          </button>
        </div>
        <h4>Workspace</h4>
        {[0, 1, 2, 3].map(link)}
        <h4>Intelligence</h4>
        {[4, 5, 6].map(link)}
        <div className="grow" />

        <button
          title="Demo roles and reset"
          className="profile"
          onClick={() => open(10)}
        >
          {avatar}
          <div>
            {users[u]}
            <p>{roles[u].split(" ·")[0]}</p>
          </div>
          <ChevronDown />
        </button>
      </aside>
      {mobile && <div className="shade" onClick={() => menu(false)} />}
      <main>
        <header>
          <button
            aria-label="Open navigation"
            className="hamb"
            onClick={() => {
              menu(true);
              collapse(false);
            }}
          >
            <Menu />
          </button>
          <div title="Aster Manufacturing Pvt. Ltd." className="company">
            <Building2 />
            <span className="shortName">Aster Mfg.</span>
            <span className="longName">Aster Manufacturing Pvt. Ltd.</span>
          </div>
          <div className="periodText">
            <CalendarDays /> FY 2026–27 <span>·</span> {period}
          </div>
          {dropdown(
            "All GSTINs",
            scope,
            rows.map((x) => x.state),
            (s) => {
              navigate({
                pathname: path,
                search: s
                  ? "?gstin=" + rows.find((x) => x.state === s)?.id
                  : "",
              });
              paginate(0);
            },
          )}
          <div className="grow" />
          <button
            title="Search"
            onClick={() => {
              setGlobal("");
              open(12);
            }}
          >
            <Search />
          </button>
          <button className="purple" title="Assistant" onClick={() => open(4)}>
            <Sparkles />
          </button>
          <button
            title="Notifications"
            className={events.length > seen ? "dot" : ""}
            onClick={() => open(11)}
          >
            <Bell />
          </button>
          <button title="Switch demo role" onClick={() => open(10)}>
            {avatar}
          </button>
        </header>
        <div className="body stack">
          <div className="row heading">
            <div>
              <h1>
                {page ? nav[page] : "Good morning, " + users[u].split(" ")[0]}
              </h1>
              <p>
                {page
                  ? period + " · GSTR-3B"
                  : "See which states are ready to file and what still needs your review."}
              </p>
            </div>
            <div className="actions">
              <span
                className="deadline"
                title="16 December 2026 · Internal close on 18 December"
              >
                <Clock3 />
                Internal close in{" "}
                <b>
                  {Math.ceil(
                    (Date.UTC(2026, 11, 18) - Date.UTC(2026, 11, 16)) /
                      86400000,
                  )}{" "}
                  days
                </b>
              </span>
              {tour < 0 && (
                <>
                  <button
                    title="Help for this page"
                    aria-label="Help for this page"
                    onClick={() => open(8)}
                  >
                    <LifeBuoy />
                  </button>
                  <button className="primary" onClick={() => open(16)}>
                    <Play /> Start Guided Demo
                  </button>
                </>
              )}
            </div>
          </div>
          {panel < 0 && tourBox}
          {content}
          <footer>Demo environment · Synthetic data · 16 December 2026</footer>
        </div>
      </main>
      {panel >= 0 ? (
        <Dialog
          key={panel}
          title={nav[panel]}
          center={[9, 10, 14, 16].includes(panel)}
          close={() => (tour >= 0 ? start(-1) : open())}
        >
          {tourBox}
          {tour === 2 && panel === 13 ? (
            <>
              <h2>Apex Industrial Components</h2>
              {table(
                invoices.map((v) => ({
                  Invoice: v.invoice,
                  "Register ITC": money(v.itc),
                  "GSTR-2B": "Missing",
                })),
              )}
              <p>
                GSTR-2B is the supplier statement used here to check purchase
                records.
              </p>
              <button
                className="primary"
                data-guide="compare"
                onClick={() => start(3)}
              >
                Compare Maharashtra <ArrowRight />
              </button>
            </>
          ) : (
            popup
          )}
          {error && (
            <div role="alert" className="alert">
              {error}
            </div>
          )}
          {toast && (
            <div role="status" className="toast">
              {toast}
            </div>
          )}
        </Dialog>
      ) : (
        <>
          {toast && (
            <div role="status" className="toast">
              {toast}
            </div>
          )}
        </>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
