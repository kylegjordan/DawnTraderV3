---
name: pm-step-compliance
description: PM ONLY - observing EVERY scope (Step 1) and EVERY pre-audit (Step 2), and every ad hoc system audit not tied to a batch, against what its workflow skill requires. PM is an observer, never a gate in front of Langston. Fires when a session starts, pushes or dispatches a scope or audit. NOT for judging the technical content, NOT a review of record.
---

# PM step compliance (KD-222, KD-223)

Kyle, 2026-12-06: "I don't want you to be a bottleneck or sit in between [...] but just because you are not sitting in between [...] doesn't mean you don't check every scope and every audit." Ad hoc audits of whole systems, run when nobody is sure how a system works or whether the System Impact Map or System Manual is complete, follow `workflow-02-audit-and-plan` too (CLAUDE.md §9.5 trigger).

## When it fires
- A session says it is starting Step 1 or Step 2, or an ad hoc audit: watch for it.
- A scope, pre-audit or audit document is pushed or revised (the scribe lists them).
- A session dispatches one to Langston.

## The check (one pass per document version, cheap model)
Spawn ONE Agent with `model: sonnet`. Brief: read the step skill (`.claude/skills/workflow-01-scope/SKILL.md` or `workflow-02-audit-and-plan/SKILL.md`) and the document AT ITS PUSHED REF, then mark every required item `present`, `N/A with reason given`, or `MISSING`, with the line in the document. Under 200 words back.

The required items, as of 2026-12-06 (the step skill wins if it has changed):
- **Scope:** numbered objectives with verification criteria; `change-class:` line; batch id written into its plan row in the same commit; architectural read of System Impact Map and System Manual; provenance read with dispositions; ledger and existence check; code search with the ref recorded (or `N/A — no code touched`); self-review; board card; Study Framework for any study; for any metric that affects trading, the framework check (`pm-framework-compliance`).
- **Pre-audit / ad hoc audit:** the title form; audit before plan, each plan item tied to a finding; previously-stated-versus-now block; System Impact Map read per component; System Manual contradiction or silence flagged; six sources named; ledger search before each finding; provenance read; component census at every hop; entry points first; deletion state-write census where anything is removed; `AUDIT AIDS RUN` section; database map consulted for any table touched; plain-language summary; fresh reader on load-bearing claims.

## Acting on it
- **Caught before dispatch:** tell the session once, listing each MISSING item and the skill line that requires it.
- **Already with Langston:** post to Langston and the session together (Langston's name leading): "PM step check: <doc> at <ref> is incomplete against <skill>; missing <items>. Please complete before ruling." Do not re-argue content.
- **All present:** say nothing; log it.
- Log every pass in `SESSION_LOG.md`: document, ref, result, message id.
