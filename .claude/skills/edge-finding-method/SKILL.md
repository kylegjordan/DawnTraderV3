---
name: edge-finding-method
description: EDGE-FINDING METHOD ONLY - load before you calibrate, or create or change a trading threshold, gate, strategy or regime setting, index, confidence score or any other trading score. Points to the approved method (KD-184) and the study framework, and lists what the scope and pre-audit must show from them. NOT for bug investigation, NOT for a batch that changes no trading number, NOT a copy of the method.
---

# Edge-finding method (KD-184, KD-209, KD-224)

Kyle, 2026-12-06: "when we get to a batch where we are calibrating, or we are looking to create thresholds or gates or confidence scores or indexes or any kind of metric that affects our ability to trade, that we are taking it through the framework."

## Read these, at the ref, before Step 1
- `1-system-manual/EDGE_FINDING_METHOD.md`: how a prediction is built, tested and adopted (seven steps, approved r4). This skill keeps no copy of it.
- `1-system-manual/STUDY_FRAMEWORK.md`: the study plan records (question, population, source, controls, decision rule).

## When it applies
The batch fits, sets or changes a calibration value, a threshold, a gate (EV gate, entry gate, filter cut-off), a strategy or regime setting, a confidence or probability score, an index, a ranking weight, or any number the SQE, the RTB pool, sizing or exits use. Exceptions (KD-216): working out which data to collect, and the preliminary Opening Range and DejaBrew work.

## What the scope (Step 1) must show
- The method and its version, and that this skill was loaded.
- The decision a better prediction changes, who acts, when, and the cost of each kind of error (method step 1).
- The eligible cases and whose outcomes we will see (step 2).
- The prediction written first: cases, forecast, horizon, baseline and score, recorded before the final test is opened.
- For each of the seven steps, how it will be met, or why it does not apply.

## What the pre-audit (Step 2) must show
- The steps applied, with the data population named and counted (rows, independent groups, date range, source ref).
- The simple baseline, the time-ordered train, validation and final-test split, and the known-positive and negative controls (steps 3-4).
- The worthwhile gain, frozen before the final period is opened, and the scoring plan (step 5).
- The STUDY_FRAMEWORK plan record for the study.

PM checks this at Steps 1 and 2 (`pm-framework-compliance`); a missing item is reported like any other step gap.
