---
name: pm-governance-compliance
description: PM ONLY - checking at every batch and sub-batch close (Step 10 and Step 11) that every applicable governance document was actually updated per the tier ledger in workflow-10-governance, including System Manual, System Impact Map, batch records, scope files and the database map. NOT for writing the documents, NOT a Langston review.
---

# PM governance compliance (KD-43, KD-223)

Kyle, 2026-12-06: governance documents are "how we record the decisions we make, the context around those decisions", so every applicable one is completed at close.

## The canonical table
`.claude/skills/workflow-10-governance/SKILL.md`, THE TIER LEDGER (class matrix: document by `architecture | non_architecture | sub_batch | hotfix`) and the per-document WHEN-IT-APPLIES table. That file is the authority; never a copy here.
⚠️ As of 2026-12-06 the database map (`docs/database-map/`, B-DB-MAP, KD-101) is not in that ledger or in CLAUDE.md §4. PM_TASK_LIST T12 brings the proposal to its owner and Langston: a ledger row that applies whenever a batch adds, drops or changes a table or column, or a retention rule.

## When it fires
A session reaches Step 10, posts a Step 10 block, or pushes a completion report (the scribe lists them).

## The check (cheap model, one pass)
Spawn ONE Agent with `model: sonnet`: read the scope's declared `change-class`, the ledger rows for that class, the completion report's governance-files-changed list, and `git log` for the batch's commits; for each applicable document mark `content updated (commit)`, `judged not applicable (reason given)`, or `MISSING`. Reorganising a document is not updating it. Under 200 words back.

## Acting on it
MISSING items go to the owner at once; if the report is already with Langston, to both. A close with a MISSING applicable document is not a close: keep the batch open in `OPEN_BATCH_REGISTER.md` and on the board. Log the pass in `SESSION_LOG.md`.
