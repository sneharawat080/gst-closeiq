# GST CloseIQ

[Open the interactive demo](https://sneharawat080.github.io/gst-closeiq/) · [Product requirements](PRD.md) · [Walkthrough](DEMO.md) · [Limitations](LIMITATIONS.md)

GST CloseIQ helps finance teams review monthly GST returns across 12 fictional state registrations. Choose **Start Guided Demo** and **Begin as Ananya** to try the workflow without changing your saved records.

![GST CloseIQ overview](qa/coach-1440-dashboard.png)

## What happens when the total stays the same?

A ₹18,000 increase in input tax credit and an equal reversal leave the net amount unchanged. Close Guard detects both changes and pauses simulated filing until a reviewer approves the current version. The original approval stays in the audit history.

The prototype also includes supplier reconciliation, separate preparer and reviewer roles, a read-only finance view, a rule-based assistant and downloadable reports.

## Run locally

Use Node.js 20.19 or later and npm.

```sh
npm ci
npm run dev
```

Run `npm test` for domain checks and `npm run build` to type-check and generate dist. To run the browser tests, serve the production build with `npx vite preview --port 5173`, then run `node qa/coach.mjs` or `node qa/browser.mjs` with Microsoft Edge installed.

The React and TypeScript client uses Zustand, localStorage, Recharts and hash routing. GitHub Pages serves the production files from the gh-pages branch.

All records are synthetic. Use fictional evidence only. No return is sent to GSTN. Browser roles demonstrate a workflow and do not provide production security.

## Approval integrity checks

Refresh Maharashtra in Close Guard to move from V2 to V3 with **Different amounts, same total**. Request review and select **Financial refresh** again. V4 replaces the pending request without reviving a past approval. Metadata-only updates retain the active snapshot. Failed ERP refresh blocks filing until successful sync. Once a return is approved, **Test filing with incorrect data** demonstrates rejection even if the net amount is identical.

For an independent baseline, use Profile → Reset Demo and select the approved V1 option. This explicitly replaces the local demo session. The guided tour is isolated and leaves saved records unchanged.

Run `node qa/integrity.mjs` against the local preview to exercise cross-tab review, sync failure, payload verification, registration context and persistence in a fresh browser context.
