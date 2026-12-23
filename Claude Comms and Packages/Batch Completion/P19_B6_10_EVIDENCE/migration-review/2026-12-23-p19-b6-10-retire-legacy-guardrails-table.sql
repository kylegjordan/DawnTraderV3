-- ═══════════════════════════════════════════════════════════════════════════
-- P19-B6.10 (row 185) — retire the legacy `public.guardrails` table (migration D).
-- Plan: Claude Comms and Packages/Scope Files/P19_B6_10_PRE_AUDIT.md (Step 2 PROCEED with C-1..C-5, Langston).
-- ═══════════════════════════════════════════════════════════════════════════
--
-- WHY IT IS SAFE (pre-audit C-4 census, shared 3bc4949f5): no live writer (upsertGuardrails throws), no live reader
-- (the legacy GET and the state service read guardrails_v2), no dependent view, no inbound foreign key, no trigger,
-- and no SELECT for the Data API roles. guardrails_v2 is the live store and is untouched.
--
-- ⛔ ROLLBACK ORDER (C-1): the 2a sizing rollback recreates v_guardrails_transitional with a JOIN on this table.
-- So this file's rollback MUST run BEFORE the 2e, 2c and 2a rollbacks. See the rollback file's header.
-- ⛔ NEVER list this file in scripts/dt-deploy-allowed-orphans.txt (C-1(b)): an orphan-listed name never prompts
-- its rollback.
-- ═══════════════════════════════════════════════════════════════════════════

BEGIN;

-- Refuse if anything has come to depend on the table since the census (a view, or a foreign key into it).
-- Views are counted once each (DISTINCT ev_class): pg_depend holds one row per referenced column.
DO $$
DECLARE
  dep_count integer;
BEGIN
  SELECT count(DISTINCT r.ev_class) INTO dep_count
    FROM pg_depend d
    JOIN pg_rewrite r ON r.oid = d.objid
   WHERE d.refobjid = 'public.guardrails'::regclass
     AND r.ev_class <> 'public.guardrails'::regclass;
  IF dep_count > 0 THEN
    RAISE EXCEPTION 'P19-B6.10 D refused: % view(s) depend on public.guardrails', dep_count;
  END IF;

  SELECT count(*) INTO dep_count
    FROM pg_constraint
   WHERE confrelid = 'public.guardrails'::regclass;
  IF dep_count > 0 THEN
    RAISE EXCEPTION 'P19-B6.10 D refused: % foreign key(s) reference public.guardrails', dep_count;
  END IF;
END
$$;

-- No CASCADE: a dependency missed by the checks above must fail the drop, not be removed with it.
DROP TABLE public.guardrails;

COMMIT;
