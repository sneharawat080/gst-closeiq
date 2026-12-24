# GST CloseIQ | Product requirements

A tax analyst needs to identify what prevents close across multiple states. A tax manager needs to know whether the numbers they approved are still current. A finance head needs a defensible summary before filing.

## Decision rule
A registration is ready when the exact active financial version has approval and there is no critical issue or open review. A first submission awaits approval. A financial drift remains blocked even while awaiting reapproval. Compare each tax field independently. A change in timestamp alone carries forward the baseline approval.

## Core journeys
1. Start with 12 synthetic GSTINs, 7 ready, 3 awaiting approval and 2 blocked. Drill into individual records and download the current view.
2. Reconcile Karnataka's four missing supplier invoices for ₹2,40,000. Correct, validate, explain and submit. Retain the investigation trail.
3. Replay Maharashtra refreshes from V1. Identify a ₹18,000 ITC change, two offsetting changes or an unchanged return. Show the values and block changed versions until the Maker submits and the Checker approves with a reason.
4. Reject stale approvals, preserve prior decisions and provide the reviewer, evidence, time and financial snapshot for audit.
5. Let executives explore the current exposure and export reports without changing records in the Viewer role.

## Evaluation
The three primary indicators are the share of registrations ready, unresolved critical issues and the count of filing simulations accepted against a stale version. The target for the last measure is zero. Real taxpayer access, statutory submission and legal eligibility decisions are outside this prototype.
