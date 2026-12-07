---
name: pm-governance-compliance
description: PM ONLY - checking at every batch and sub-batch close (Step 10 and Step 11) that every applicable governance document was actually updated per the tier ledger in workflow-10-governance, including System Manual, System Impact Map, batch records, scope files and the database map. NOT for writing the documents, NOT a Langston review.
---

# PM governance compliance (KD-43, KD-223)

Kyle, 2026-12-06: governance documents are "how we record the decisions we make, the context around those decisions", so every applicable one is completed at close.

## The canonical table
`.claude/skills/workflow-10-governance/SKILL.md`, THE TIER LEDGER (class matrix: document by `architecture | non_architecture | sub_batch | hotfix`) and the per-document WHEN-IT-APPLIES table. That file is the authority; never a copy here.
The ledger now carries rows for the database map, `MASTER_PLAN.md`, and the study framework with the edge-finding method (B-PM-DISCIPLINE OBJ-6).

## When it fires
A session reaches Step 10, posts a Step 10 block, or pushes a completion report (the scribe lists them).

## The check (cheap model, one pass)
Spawn ONE Agent with `model: sonnet`. Brief: `git fetch -q`; report the 40-character sha of `origin/migration/aws-supabase` and the exit code of every read (non-zero = `UNREADABLE`, never `MISSING`). Start from the machine's own lead: `node scripts/crew-tooling/closeout.mjs --class <declared class> --batch <id> --base <batch's first commit>^ --head <report sha>` (exit 0 none missing, 1 a MISSING row, 2 error = `UNREADABLE`), plus the open `gov-*` alerts for the batch (`scripts/due-alerts.py`). Read the scope's declared `change-class` and the ledger rows for that class. For each applicable document, read the batch's own change to it: `git log --format=%H --grep=<batch-id> origin/migration/aws-supabase -- <doc>`, then `git show <sha> -- <doc>`. Mark it `content updated (<sha>)` only when the ADDED lines describe this batch's change. A rename, move, reformat or diffstat is not evidence, and neither is the completion report's own governance-files-changed list (that list is what is being checked). Otherwise `judged not applicable (reason given in the report)` or `MISSING`. When your search finds no mention of a required document but the closeout range shows a change to it, the verdict is `UNATTRIBUTED`, never `MISSING`: the range covers every batch's commits, not only this one's (`closeout.mjs` `not_covered`). Under 200 words back.

## Acting on it
MISSING items go to the owner at once; if the report is already with Langston, to both. A close with a MISSING applicable document is not a close: keep the batch open in `OPEN_BATCH_REGISTER.md` and on the board. Log the pass in `SESSION_LOG.md`.
