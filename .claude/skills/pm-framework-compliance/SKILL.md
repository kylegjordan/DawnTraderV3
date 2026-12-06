---
name: pm-framework-compliance
description: PM ONLY - making sure every batch that calibrates, or creates or changes a threshold, gate, confidence score, index or any metric that affects trading, runs the current edge-finding / predictive-model framework (KD-184) at its start. Fires at that batch's Step 1 and Step 2. NOT for doing the analysis or judging its result.
---

# PM framework compliance (KD-184, KD-216, KD-223)

Kyle, 2026-12-06: "when we get to a batch where we are calibrating, or we are looking to create thresholds or gates or confidence scores or indexes or any kind of metric that affects our ability to trade, that we are taking it through the framework."

## The framework, current version
- Method: `Claude Comms and Packages/Langston Design Asks/KD-184_edge-finding-method_coltrane_r4.md` (r4, consensus under KD-209). Earlier r1-r3 in the same folder are SUPERSEDED.
- With: `1-system-manual/STUDY_FRAMEWORK.md` for any study.
- ⚠️ As of 2026-12-06 r4 is not yet in a canonical governance document, and the 2026-11-30 framework review (`pm/reviews/2026-11-30_OPENING_RANGE_AND_CALIBRATION_FRAMEWORK.md`) is not marked superseded. PM_TASK_LIST T13 tracks both; update this section when done.

## When it applies (any one)
The batch fits, sets or changes: a calibration value, a threshold, a gate (EV gate, entry gate, filter cut-off), a confidence or probability score, an index, a ranking weight, or any metric the SQE, RTB pool, sizing or exits use. KD-216 exceptions: working out which data to collect, and the preliminary Opening Range and DejaBrew work.

## The check
At Step 1: the scope names the framework and its version and says how each framework step will be met (or why one does not apply). At Step 2: the pre-audit shows the framework's steps applied, with the data population named. Missing either is a MISSING item under `pm-step-compliance`, reported the same way: to the session, or to Langston and the session if already dispatched.
