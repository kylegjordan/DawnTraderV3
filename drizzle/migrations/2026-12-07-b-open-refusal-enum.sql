-- B-OPEN-REFUSAL-DURABLE-ROW (row 8a, #1083) Step 3 P6, migration 1 of 2: the REFUSED decision value.
-- Scope:     Claude Comms and Packages/Scope Files/B_OPEN_REFUSAL_DURABLE_ROW_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_OPEN_REFUSAL_DURABLE_ROW_PRE_AUDIT.md (§13; §18 condition 1)
--
-- WHAT: execution_decision gains 'REFUSED' — a committed RTB promotion that did not open for any reason other than the
-- guardrail. OPENED and BLOCKED keep their exact meaning (BLOCKED = checkGuardrailRisk refused, block_reason as before).
--
-- WHY ITS OWN FILE: a value added by ALTER TYPE … ADD VALUE cannot be USED in the transaction that adds it. Migration 2
-- (2026-12-07-b-open-refusal-durable-row.sql) and the batch's writer both use it, so this file is ordered first in
-- MANIFEST.txt and runs alone. Precedent: 2026-10-02-b-pattern-enum-drift-abcd.sql, 2026-11-05-b-balance-session-pairing-
-- block-reasons.sql. IF NOT EXISTS makes it idempotent. One column uses the type (execution_attempt_audit.decision);
-- adding a value rewrites no rows. Window-safe: older code writes only OPENED and BLOCKED.
--
-- Rollback: 2026-12-07-b-open-refusal-enum-rollback.sql — run AFTER the durable-row rollback, on the previous sha.

ALTER TYPE execution_decision ADD VALUE IF NOT EXISTS 'REFUSED';
