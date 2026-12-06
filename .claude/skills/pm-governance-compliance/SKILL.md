---
name: pm-governance-compliance
description: PM ONLY - checking at every batch and sub-batch close (Step 10 and Step 11) that every applicable governance document was actually updated per the tier ledger in workflow-10-governance, including System Manual, System Impact Map, batch records, scope files and the database map. NOT for writing the documents, NOT a Langston review.
---

# PM governance compliance (KD-43, KD-223)

Kyle, 2026-12-06: governance documents are "how we record the decisions we make, the context around those decisions", so every applicable one is completed at close.

## The canonical table
`.claude/skills/workflow-10-governance/SKILL.md`, THE TIER LEDGER (class matrix: document by `architecture | non_architecture | sub_batch | hotfix`) and the per-document WHEN-IT-APPLIES table. That file is the authority; never a copy here.
Ledger rows still being added (database map, MASTER_PLAN): PM_TASK_LIST T12.

## When it fires
A session reaches Step 10, posts a Step 10 block, or pushes a completion report (the scribe lists them).

## The check (cheap model, one pass)
Spawn ONE Agent with `model: sonnet`. Brief: `git fetch -q`; report the 40-character sha of `origin/migration/aws-supabase` and the exit code of every read (non-zero = `UNREADABLE`, never `MISSING`). Read the scope's declared `change-class` and the ledger rows for that class. For each applicable document, read the batch's own change to it: `git log --format=%H --grep=<batch-id> origin/migration/aws-supabase -- <doc>`, then `git show <sha> -- <doc>`. Mark it `content updated (<sha>)` only when the ADDED lines describe this batch's change. A rename, move, reformat or diffstat is not evidence, and neither is the completion report's own governance-files-changed list (that list is what is being checked). Otherwise `judged not applicable (reason given in the report)` or `MISSING`. Under 200 words back.

## Acting on it
MISSING items go to the owner at once; if the report is already with Langston, to both. A close with a MISSING applicable document is not a close: keep the batch open in `OPEN_BATCH_REGISTER.md` and on the board. Log the pass in `SESSION_LOG.md`.
