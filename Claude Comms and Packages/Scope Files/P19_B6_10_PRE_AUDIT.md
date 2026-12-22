# P19-B6.10 — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Status:** Step 2 opening checkpoint, offline. **Owner:** OLD Codex. **Placement:** sprint row 185, OLD item 5b. **Scope:** Coltrane approved `e38dcb91188fb08047429c2dd7651497943e25bd` at 2026-12-22 00:45:52 UTC in reply to Discord `1584732736382304387`. Exact CI `50933907257` passed TypeScript Check, Test Suite, Build and Docker Build. **Code inspected:** shared `5bafd41f06c2cbde7df708d3d1fa4ed826ade16b`. Subsequent shared `3048aa93eb4446e3b21627b65ca87c8f25a1907c` changes the governance exception register only.

## Previously stated vs now

- **Previously stated:** The scope named the legacy goal component and the root behavioral probe. **Now:** `scripts/runtime_mode_audit.mjs` also calls the legacy read for both modes and compares the old `riskPerTrade` field. **Reason:** The literal-path search included checked-in operational scripts independently of the TypeScript graph.
- **Previously stated:** The scope required migration and rollback checks before retiring the table. **Now:** The initial schema defines `v_guardrails_transitional` with a dependency on the legacy table, increment 2a drops that view, and its rollback recreates it. **Reason:** The audit followed both the forward migrations and the retained rollback.

## Audit

### A1 — Route, settings authority and known consumers

The server startup registers the API in `server/index.ts:561`. Legacy GET requires authentication, accepts exactly paper or live mode, and returns a flat V2 row or a missing-row error (`server/routes.ts:1333–1362`, `server/storage.ts:1031–1036`). The V2 GET returns the row under `data` with sizing fields beside it (`server/routes.ts:1510–1555`). A URL-only substitution would change the old client's response contract. Legacy PUT reaches the throw-only storage method before its tuning-policy writes (`server/routes.ts:1366,1434–1468`, `server/storage.ts:1020–1028`). The V2 write uses the audited storage path (`server/routes.ts:1743`, `server/storage.ts:1098–1100)). Preserve its separate kill-switch write boundary.

| Class | Evidence and provisional disposition |
|---|---|
| Current mounted-path control | `client/src/main.tsx:1–2,17` renders App. `client/src/App.tsx:30,246` loads and mounts Goals Engine, whose paper tab mounts `CoreFourGuardrails` at `client/src/pages/goals-engine.tsx:5,68–74`. Its query and mutation use the V2 envelope (`core-four-guardrails.tsx:180–216`). Keep that path. |
| Legacy component | `target-daily-goals.tsx:129–138` contains a GET and a long-lived cache. The older mount and import reproduce at `222b5ebd80db5446b0e6480e5e6aa9244d267ef0^`, `goals-engine-tab.tsx:13,245–246`. The current literal and typed reads return the retained definition/export and internal references. The production browser bundle check below excludes this component from the configured build. Alternate or previously installed bundles and other HTTP callers remain separate questions. |
| Cache triggers | `use-override-state.tsx:19–46,64–83` can invalidate the legacy key with all matching queries refetched, and has a separate mode-scoped V2 invalidation. It was absent from the configured production browser bundle. `ai-transparency.tsx:242–256` was included and invalidates the legacy key after successful application. Inventory its actual mutations and the consumers matched by the key before deciding whether a V2 refresh is owed. An invalidator alone gives no proof of an executed GET. |
| Operational probes | `scripts/runtime_mode_audit.mjs:29–74,97–105` checks the legacy GET and the old risk field. The script also has a later trading-start call and was inspected as source. `test_behavioral.mjs:63–69,94–155` reads the route and attempts an old paper write. `docs/ui_override_behavior.md:312–325` documents historical compatibility and planned deprecation. Confirm each script's operator, invocation, current support requirement and replacement or retirement before removing the legacy API. The scripts were left unexecuted. |
| #400 server work | The reasoning comparison reads the V2 table directly by mode (`server/services/reasoning-orchestrator.ts:496–503`, delivered in B8.2). The intent-executor deletion was recorded by B-SIZING-DEC-RESTORE 2e at `06fa8ba0457104375ac1d411d549cc242de6cc11`. Keep both dispositions and verify the removal record under the final census. |

**Production browser bundle control.** The configured Vite client entry is `client/index.html:22` under `vite.config.ts:9–19`. Ran the installed Vite `build({ build: { write: false, reportCompressedSize: false }, logLevel: 'error' })` through `node --input-type=module`. Checked the union of normalized source IDs from every output chunk's `modules` keys. Verified the reviewed topic had no changes relative to the audit ref in the client, shared source, assets, package/lock and build configuration paths. Across all 43 emitted JS chunks and their 831 distinct module IDs, the controls `main.tsx`, App, Goals Engine, CoreFourGuardrails and AI Transparency were present. TargetDailyGoals and `use-override-state.tsx` were absent from that same set. This checks the configured local production build. Serving asset identity, historical browser copies, externally supplied clients, and host-level request attribution are separate evidence.

`REVIEWER: claim-only · Which objects can establish reachable TargetDailyGoals in the pinned app, and what other states fit those objects? · identified build-vs-serving and cache-vs-request distinctions and the retained compatibility documentation · re-derived y`.

### A2 — Target-goal verdict and save

`target-daily-goals.tsx:140–172` reads old currency fields and can retain the previous verdict when required data is absent. Its save handler blocks only an explicit BLOCK verdict, and its separate audit is conditional and best-effort (`target-daily-goals.tsx:174–236`). The generic goal-save handler's explicit feasibility branch matches the exact name `Target per Trade ($)`, then the handler saves mode-specific goals (`server/routes.ts:16878–16959`). The goal audit records the verdict supplied to it (`server/routes.ts:17040–17063`). Preserve the generic endpoints, which have other clients including `goals-table.tsx:99` and `performance-tracking-metrics.tsx:155`. Follow their mounted paths and downstream readers of the verdict before drawing broader conclusions.

The #633 ledger includes a retained staging response at `RUNNING_ISSUES.md:2106–2120`. It establishes the old mismatch for that sample. The current population, mount, and threshold policy still need evidence. The introducing save and audit commits (`091830800a7eeed158283cac84c16ff0986f78ec`, `41789a363a2784cfb3b44bf2fb702a1353dc61ec`) and cache commits (`5c4e9075004b2cb86c4b015891712fb7ea74940b`, `d1d9faf6201b90aaf3c969b5fa9196b380500874`) are pinned and quoted in the approved scope.

### A3 — Table identity, migration and rollback

The legacy table is `public.guardrails` (`shared/schema.ts:365`; retained database map `tbls/public.guardrails.md:1–42`). The map gives separate objects for `public.guardrails_v2` and `dawntrader_v2.guardrails_v2`. Confirm the actual deployed migration history and table dependencies before interpreting the map as a current catalog read. The initial schema introduces `v_guardrails_transitional` with the legacy join (initial migration lines 7286–7315). The manifested increment 2a drops that view before its V2 column change (lines 12–16,40–46). Its rollback recreates the join (lines 96–125). `scripts/db-migrate.ts:101–124` excludes rollback files from normal forward application. A guardrails table drop would need a recovery order that preserves any still-approved rollback requiring the old table. Record the oldest supported rollback, restore prerequisites and forward/reverse order explicitly before designing a migration.

### Sources and limits

Read the pinned code, the System Impact Map for the B6.8 surface, V2 consumers and preserved execution paths (lines 94,843–869,1469–1471), and the System Manual for the per-mode authority (Chapter 4 §§1–2,5) and the API entries (Chapter 8). The API table still lists `/api/guardrails-v2/config` at lines 8939–8940. Reconcile it against the root V2 route in A1 when preparing the document update. Read the B6.8 and B8.2 completion evidence, `BATCH_CATALOG`, the deletion log and #400/#436/#633. Read the canonical Current State Reference §15, Architecture §§13.1–13.2, and Invariants §§1.7 and 3.4 for historical mode isolation and single authority. Retained B6.8 and #633 evidence is historical. Each fresh staging database, log, route-traffic, job and UI observation requires its own approved access and timing.

## AUDIT AIDS RUN

Evidence ref for the working-tree runs was `5bafd41f06c2cbde7df708d3d1fa4ed826ade16b`, with tracked paths clean.

| Command | Printed identity and how it is being used |
|---|---|
| `node scripts/crew-tooling/code-refs.mjs guardrails --file shared/schema.ts` | `code-refs.mjs`, v1.0, symbol `guardrails`, TypeScript 5.6.3, 1,459 program files. The definition and two schema uses are at lines 365,2703,3079. The storage import at line 12 needs reconciliation with the throw-only path in A1. |
| `node scripts/crew-tooling/census.mjs --table guardrails` | `CENSUS guardrails / guardrails at 5bafd41f0 (working tree)`. Storage and schema are reachable. The text leg found 196 matching lines in 1,202 scanned files. Its displayed keyword hits include comments, hashes of a settings object and the throw message. The full classification remains open. Forward and rollback SQL in A3 came from a separate tracked-file search. |
| `node scripts/crew-tooling/code-refs.mjs TargetDailyGoals --file client/src/components/goals/target-daily-goals.tsx` | `code-refs.mjs`, v1.0, symbol `TargetDailyGoals`, TypeScript 5.6.3, 1,459 program files. The typed results point to its definition and memo export at lines 49 and 421. |
| `node scripts/crew-tooling/census.mjs --path client/src/components/goals/target-daily-goals.tsx` | `CENSUS target-daily-goals at 5bafd41f0 (working tree)`. It used `server/index.ts` as its sole starting file and returned no resolvable path. This run cannot settle browser mounts. Current browser and historical mount controls are in A1. |
| `node scripts/crew-tooling/history.mjs client/src/components/goals/target-daily-goals.tsx --ref 5bafd41f06c2cbde7df708d3d1fa4ed826ade16b` and the same command for `server/storage.ts` | `HISTORY client/src/components/goals/target-daily-goals.tsx at 5bafd41f06c2cbde7df708d3d1fa4ed826ade16b`; `HISTORY server/storage.ts at 5bafd41f06c2cbde7df708d3d1fa4ed826ade16b`. The first points to #633 and the introducing history in A2. The second names B6.8, B8.2 and B-SIZING-DEC-RESTORE; those records are followed in A1 and A3. Capture the full storage history output when reconciling changed files. |

Tool limits affecting this pass include “string-keyed access (obj[name], route strings, config keys, JSON)”, “dynamic import() with a computed path, require() of a computed path”, “routes reached by HTTP string (an API path is reach by request, not by import)” and “systemd units and cron on a host but not in this repo”. The TypeScript search excludes standalone JavaScript, shell, Python, systemd and TypeScript outside its two configured programs, including scripts. History reports “issues citing the component by prose name, not file name” and “ledger rows are matched by BASENAME” among its limits. Complete the tool-specific limits and account for the full hit sets before dispatch.

- Type vs DB enum: the routes' paper/live mode checks were read. Verify the mode enum and restored rows with the catalog and migration rehearsal.
- Literal lists and sets: the legacy PUT whitelist, V2 write mapping and rollback lists need comparison before drafting removals.
- Properties and fields: A2 compares the legacy goal fields with the V2 percent field. Trace every verdict reader.
- Sibling producers: A1 distinguishes the legacy route, V2 route, diagnostic comparison and cache events. Complete per-hop write, read, mutation, deletion and scheduling enumeration.
- Meaning of a hit: classify a cache key, HTTP request, SQL dependency, archived example and running caller separately.
- Error paths: A1 separates missing mode rows, writer refusal and persistence. A2 records the legacy save with missing verdict. Rehearse all selected cases offline before any placement.
- Library behavior: verify which query-key matches the actual refresh operation and whether the client retains earlier data on query failure before choosing a change.
- Outside the TS program: bound the standalone probes, bootstrap/rollback SQL and installed operational readers separately.

## Implementation plan — pending audit

1. **A1 consumer disposition:** Settle the two operational probes, import and bundle reachability, and each cache trigger. Preserve the legacy read while any supported caller depends on the flat response. Give each supported caller a reviewed migration or retained compatibility contract. Reconcile the legacy PUT and throw-only method together after settling callers.
2. **A2 #633:** If the mount and consumer census establishes the component is disconnected, propose archiving its wiring under rule 18 / §15. If it finds a supported path, demonstrate a mode-specific V2 verdict, unavailable data refusal and the intended save/audit behavior with synthetic paper and live settings. Keep the existing generic goal APIs. A new threshold policy requires separate review.
3. **A3 storage:** Verify real dependencies, supported rollback and retained data, and rehearse a forward and reverse order on disposable upgraded and fresh databases before proposing the table migration.

**Next offline action:** Trace each probe's retained ownership and entry, resolve both cache invalidators' producers and consumers, then verify the retained goal-widget replacement and verdict readers. Build the controlled catalog and request-evidence checklist before proposing any staging window.

The legacy settings are separate from Guardrails V2. This first pass found ways old tooling can still call the compatibility read and a rollback that would need the old table. Keep both retirement decisions open until their callers and recovery requirements are known.
