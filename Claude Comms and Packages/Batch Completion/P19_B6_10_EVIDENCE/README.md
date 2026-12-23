# P19-B6.10 (row 185) — Step 3 evidence: migration D, its rollback, and the rehearsals

Owner: CC-A (OLD Claude). Plan: `Claude Comms and Packages/Scope Files/P19_B6_10_PRE_AUDIT.md` (Step 2 PROCEED with C-1..C-5, Langston `1585093897737216073`).

## Why the migration pair is here and not in `drizzle/migrations/`

`scripts/db-migrate.ts` applies every name in `drizzle/migrations/MANIFEST.txt` that the database has not applied, and `dt-deploy` runs it on every deploy. A file listed there would therefore drop the table at the next deploy by **any** session, before Step 4 review and before PM sets its slot against row 99's fence-a (C-2). So the pair sits in `migration-review/` for review. At the slot it moves, unchanged, to `drizzle/migrations/` (`git add -f`), and only the forward file is added to `MANIFEST.txt`; the rollback stays in git beside it. It is never named in `scripts/dt-deploy-allowed-orphans.txt` (C-1(b)).

## The rehearsals (offline; local PostgreSQL 17.5 embedded build; staging runs 17.6)

Run from `rehearsal/` with `NODE_PATH=<clone>/node_modules node rehearse.cjs` and `node fresh.cjs` (`PG_BIN` overrides the PostgreSQL binaries path). Each migration file is sent as one query string, as `scripts/db-migrate.ts:193` does. The sizing rollbacks and `MANIFEST.txt` are read from git `HEAD`; the D pair from `migration-review/`. Results: `rehearsal/rehearsal-result.json`, `rehearsal/fresh-result.json`.

**Upgraded database (`rehearse.cjs`).** Seed = the live staging shapes and rows, exported read-only through `dt-sql` on 2026-12-23: columns (`cols.csv`), constraints (`cons.csv`), enum labels (`enum.csv`) for `guardrails`, `guardrails_v2`, `goals_presets`, `module_constants`, `_migrations`; rows of `guardrails` (2), `guardrails_v2` (2), `goals_presets` (10); and `_migrations` holding the three sizing increments. Session `search_path` pinned to `public` and `TimeZone` to UTC.

| scenario | what it shows | result |
|---|---|---|
| A — pass test (C-3) | D drops the table; D's rollback restores it with columns and constraints equal to live and rows byte-equal to the live export; then the 2e, 2c and 2a rollbacks run; `v_guardrails_transitional` returns `live` and `paper` with every `legacy_*` column non-null; `_migrations` ends empty | PASS |
| B — order control (C-1(a)) | skip D's rollback: the 2a rollback fails with `relation "guardrails" does not exist`, the view is absent, and 2a's own column add is rolled back with it | PASS |
| C — guard controls | a dependent view makes D refuse (`1 view(s)`), a foreign key makes D refuse (`1 foreign key(s)`), the table survives each refusal, and D drops it once both are removed | PASS |

**Fresh database (`fresh.cjs`).** The whole `MANIFEST.txt` at `HEAD` (246 files; 66 carry the runner's `-- db-migrate:skip` marker and are recorded without running, `scripts/db-migrate.ts:172-185`), then D, D's rollback, and the 2e, 2c and 2a rollbacks. Fresh `guardrails` and `guardrails_v2` start empty. Result PASS: the 2a view rebuilds, D's rollback leaves both mode rows, the view has one row per `guardrails_v2` row (zero), and the four ledger rows are gone.

**Stand-ins, stated:** six hosted-platform roles created empty (`anon`, `authenticated`, `service_role`, `authenticator`, `dt_reader`, `supabase_admin`); and pgvector, absent from the embedded build, replaced in the initial schema only for `semantic_memory.embedding` (`real[]`) and its HNSW index (4 substitutions, counted in the result). Neither touches the guardrails tables. CI's Postgres image carries pgvector.

**Not shown here:** behaviour on 17.6 itself; lock waits under live traffic (D takes an `ACCESS EXCLUSIVE` lock on a table nothing reads); and, on a fresh database, D's rollback inserts the two staging rows into a table that started empty — the rollback restores staging, which is the only database it is for.
