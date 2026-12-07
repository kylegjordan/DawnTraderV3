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
Spawn ONE Agent with `model: sonnet`. Brief: `git fetch -q`; take the sha the session dispatched (`--ref <40-char sha>`, from its dispatch message) and read the step skill (`.claude/skills/workflow-01-scope/SKILL.md` or `workflow-02-audit-and-plan/SKILL.md`) and the document AT THAT SHA with `git show <sha>:<path>`. Only if no sha was dispatched, read at `origin/migration/aws-supabase` and say so in the result. Report the 40-character sha read and the exit code of every read; a read that exits non-zero is `UNREADABLE`, never a list of missing items. Then mark every item the step skill requires `present`, `N/A with reason given`, or `MISSING`, with the line in the document. Under 200 words back.

The step skill is the only list of required items; this skill keeps no copy, so it cannot drift from it (Langston 1579139397377589259). Grading the ledger by machine is `#1099`, B-GOV-LEDGER-GRADE, CC-A, after live: this skill does not do it. For any metric that affects trading, add the framework check (`pm-framework-compliance`).

## Acting on it
- **Caught before dispatch:** tell the session once, listing each MISSING item and the skill line that requires it.
- **Already with Langston:** post to Langston and the session together (Langston's name leading): "PM step check: <doc> at <ref> is incomplete against <skill>; missing <items>. Please complete before ruling." Do not re-argue content.
- **All present:** say nothing; log it.
- Log every pass in `SESSION_LOG.md`: document, ref, result, message id.
