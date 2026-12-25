import React, { useRef, useLayoutEffect } from "react";
import { ArrowLeft, RotateCcw, Download, X } from "lucide-react";
export const steps = [
  [
    "blocked",
    "Find what’s holding up filing",
    "Each state has its own GST return. Seven are ready and two need attention. This practice session won’t change your saved work.",
    "Click Blocked registrations.",
  ],
  [
    "Karnataka",
    "Two states need different fixes",
    "Karnataka has a supplier problem. Maharashtra changed after approval. Let’s look at the missing paperwork first.",
    "Click Karnataka in the table.",
  ],
  [
    "compare",
    "Four invoices are missing",
    "Karnataka recorded ₹2,40,000 in tax credits that the supplier statement doesn’t show. Leave it blocked until the supplier confirms the invoices.",
    "Click Compare Maharashtra.",
  ],
  [
    "refresh",
    "Why was approval paused?",
    "Priya approved ₹8,42,000 in tax credit. A refresh added ₹18,000. Let’s see what happens when a matching deduction cancels that increase.",
    "Open Simulate Data Refresh and choose Different amounts, same total.",
  ],
  [
    "explain",
    "The total is back to ₹8,42,000",
    "One entry adds ₹18,000 and another takes ₹18,000 away. The total matches, but both entries are new.",
    "Click Explain this change.",
  ],
  [
    "return",
    "The approval belongs to version 1",
    "Close Guard checks each amount. Version 3 needs a new review even though the total is the same. The assistant can explain the change but cannot approve it.",
    "Click Back to Maharashtra.",
  ],
  [
    "submit",
    "Send the new version for review",
    "You’re Ananya, the analyst. You’ve checked both entries. Send version 3 to Priya, the manager who can approve it.",
    "Click Request reapproval.",
  ],
  [
    "review",
    "Your request is in the queue",
    "Maharashtra is still blocked. Sending a request does not count as approval.",
    "Click Review request.",
  ],
  [
    "switch",
    "Now see the manager’s side",
    "Ananya prepared the request, so she can’t approve it herself. Switch to Priya, the person who checks her work.",
    "Click Continue as Priya · Tax Manager.",
  ],
  [
    "approve",
    "Review as Priya",
    "You’re looking at Maharashtra’s version 3. The two changes cancel out. Open the confirmation to record why you accept them.",
    "Click Approve latest version.",
  ],
  [
    "confirm",
    "Record your decision",
    "Read the example reason and edit it if you like. Confirming will clear Maharashtra in this practice session only.",
    "Click Confirm approval of V3.",
  ],
  [
    "ready",
    "You cleared Maharashtra",
    "Ready returns rose from 7 to 8 out of 12. Karnataka remains blocked because its supplier evidence is still missing. You can download the practice history before leaving.",
    "Finish to restore your saved workspace.",
  ],
];
export default function Coach({
  step,
  jump,
  audit,
  error,
}: {
  step: number;
  jump: (i: number) => void;
  audit: () => void;
  error: string;
}) {
  const box = useRef<HTMLElement>(null),
    ring = useRef<HTMLDivElement>(null);
  const [key, title, description, action] = steps[step];
  const last = step === steps.length - 1;
  useLayoutEffect(() => {
    const el = box.current!,
      mask = ring.current!;
    let target: HTMLElement | null = null,
      frame = 0;
    const selector = '[data-guide="' + key + '"]';
    function place() {
      if (!target) return;
      const rect = target.getBoundingClientRect(),
        w = el.offsetWidth,
        h = el.offsetHeight;
      const middle = rect.left + rect.width / 2;
      const x = Math.max(10, Math.min(innerWidth - w - 10, middle - w / 2));
      const top =
        key === "confirm"
          ? (document.querySelector("[data-edit]")?.getBoundingClientRect()
              .top ?? rect.top)
          : rect.top;
      const below =
        innerHeight - rect.bottom > top ||
        (["return", "compare", "blocked", "ready"].includes(key) &&
          innerHeight - rect.bottom > h + 40);
      const space = below ? innerHeight - rect.bottom : top;
      el.style.maxHeight = Math.max(130, space - 37) + "px";
      const y = below
        ? rect.bottom + 22
        : top - 22 - Math.min(h, Math.max(130, space - 37));
      Object.assign(mask.style, {
        left: rect.left - 6 + "px",
        top: rect.top - 6 + "px",
        width: rect.width + 12 + "px",
        height: rect.height + 12 + "px",
        visibility: "visible",
      });
      Object.assign(el.style, {
        left: x + "px",
        top: Math.max(6, y) + "px",
        visibility: "visible",
      });
      el.style.setProperty(
        "--tip",
        Math.max(18, Math.min(w - 18, middle - x)) + "px",
      );
      el.dataset.side = below ? "below" : "above";
    }
    function init() {
      target = document.querySelector<HTMLElement>(selector);
      if (!target) {
        el.style.visibility = "visible";
        el.style.left = "10px";
        el.style.top = "10px";
        return;
      }
      target.setAttribute("aria-describedby", "instruction");
      target.scrollIntoView({
        block: "center",
        inline: "nearest",
        behavior: "instant",
      });
      target.focus({ preventScroll: true });
      place();
      frame = requestAnimationFrame(place);
    }
    frame = requestAnimationFrame(init);
    function allowed(n: EventTarget | null) {
      return (
        n instanceof Element &&
        (el.contains(n) || target?.contains(n) || n.closest("[data-edit]"))
      );
    }
    function block(e: Event) {
      if (!allowed(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        target?.scrollIntoView({ block: "center", behavior: "instant" });
        place();
      }
    }
    function keydown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        jump(-1);
        return;
      }
      if (e.key === "Tab") {
        const buttons = [
          target,
          document.querySelector<HTMLElement>("[data-edit]"),
          ...Array.from(el.querySelectorAll("button")),
        ].filter(Boolean) as HTMLElement[];
        const i = buttons.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        buttons[
          (i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length
        ].focus({ preventScroll: true });
      } else if (!allowed(e.target) && e.key === "Enter") e.preventDefault();
    }
    const observer = new ResizeObserver(place);
    observer.observe(el);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("click", block, true);
    document.addEventListener("pointerdown", block, true);
    document.addEventListener("keydown", keydown, true);
    return () => {
      target?.removeAttribute("aria-describedby");
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("click", block, true);
      document.removeEventListener("pointerdown", block, true);
      document.removeEventListener("keydown", keydown, true);
    };
  }, [step]);
  return (
    <>
      <div className="spot" ref={ring} />
      <section
        className="coach"
        ref={box}
        aria-live="polite"
        aria-label="Guided practice"
      >
        <div className="coach-inner">
          <div className="row">
            <b>
              Practice · {step + 1} of {steps.length}
            </b>
            <button onClick={() => jump(-1)}>
              Exit <X />
            </button>
          </div>
          <div className="steps">
            {steps.map(([s], i) => (
              <i key={s} className={i <= step ? "done" : ""} />
            ))}
          </div>
          <h2>{title}</h2>
          <p>{description}</p>
          <strong id="instruction">{error || action}</strong>
          <div className="actions">
            {step > 0 && (
              <button onClick={() => jump(step - 1)}>
                <ArrowLeft />
                Back
              </button>
            )}
            {step > 0 && (
              <button
                title="Restart"
                aria-label="Restart"
                onClick={() => jump(0)}
              >
                <RotateCcw />
              </button>
            )}
            {step < 6 && (
              <button onClick={() => jump(step + 1)}>Skip step</button>
            )}
            {last && (
              <>
                <button onClick={audit}>
                  <Download />
                  Audit
                </button>
                <button className="primary" onClick={() => jump(-1)}>
                  Finish
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
