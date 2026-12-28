# B-WS-STATUS-PAYLOAD-COMPLETE — SCOPE (Step 1, r2 — APPROVED by Langston `1587241487765209161`; C-2..C-6 carried to Step 2)

change-class: non_architecture

- **Row:** `SPRINT_TO_LIVE_PLAN.md` row 2a0i · issues `#1164` (primary) and `#214` (the health broadcast's engine block, folded into this row 2026-10-08) · owner CC-B (NEW Claude).
- **Authority:** MASTER_PLAN §2 item 5h names 2a0i as the next eligible after the bar fix, and item 5i places build-stamp ahead of it. PM check 22:31Z Dec 28: "B-WS-STATUS-PAYLOAD-COMPLETE (2a0i), after any quick paperwork on the build stamp."
- **Terms:** offline, the same as rows 2a0j and 5i. Code, review and CI only. No staging read, no database read, no deploy. The batch parks before Step 6.
- **Refs:** every `path:line` below is at `ad9e047cf` (origin/migration/aws-supabase).
- **Kyle's off-limits rule (2026-10-19):** checked; this batch is allowed. The running/stopped state it fixes is read by `mode-banner.tsx:10-12`, which renders on the paper and live trading pages (`mode-trading.tsx:99`), on `goals-engine.tsx:14` and on the main Dashboard (`dashboard.tsx:94`), and by `paper-trading-controls.tsx:33-34` on the paper trading page. The verdict rests on the trading pages and the paper controls; the main Dashboard is only one of the render sites. *(Corrected r2, Langston C-1: r1 said the banner renders in the top bar of every page. No top bar renders it; `top-bar.tsx` only invalidates two queries and calls `setMode`.)* The main Dashboard's own listener (`dashboard.tsx:58-66`, which patches the portfolio cache) is out of scope and stays untouched.

## 0. The problem, in one paragraph
The dashboard keeps one cached copy of the trading status, and every `trading_state_changed` message **replaces** that copy whole (`client/src/hooks/use-trading.tsx:89`, `setQueryData(['/api/trading/status'], payload)`).

Two of the server's four client-reaching senders put only ONE mode's flag in the message:
- `trading-state-sync.ts:327-328` sets the other mode's flag to `undefined`, and JSON then drops the key.
- `:443` (`setAssetClassActive`) sends no engine flag at all.

So the other mode's flag disappears from the cache, and `isEngineActiveForMode` (`shared/engine-active.ts`) reads it as STOPPED until the 5-second poll restores it. Today that error is safe, because live is stopped. With both engines running it fails the dangerous way: a paper message flips the Live banner to STOPPED while live trades real capital.

## 1. Census — every sender of `trading_state_changed` (git grep at the ref, tests excluded)
| # | site | channel | reaches the client? | engine flags carried |
|---|---|---|---|---|
| S1 | `trading-state-sync.ts:321-336` `setEngineActive` | contextBridge | yes | own mode only; the other mode is `undefined` (dropped) |
| S2 | `trading-state-sync.ts:441-444` `setAssetClassActive` | contextBridge | yes | none; carries only `assetClassGate` |
| S3 | `trading-state-sync.ts:601-611` startup reconciliation (active paper sessions) | contextBridge | yes | both (paper true, live hard-coded false) |
| S4 | `trading-state-sync.ts:708-712` `broadcastUserUpdate` snapshot | contextBridge | yes | both (fields read at :690-704; confirm at Step 2) |
| S5 | `active-engine-service.ts:1741-1752` paper resume after restart | **clusterBus** | **NO** | paper only |

**S5 reaches nobody.** The only `trading_state_changed` listener on the server is `vts-mode-audit.ts:113`, and it listens on **contextBridge**. No `clusterBus.on`/`subscribe` for this topic exists (the full subscriber list is `feed-integrity-auto-check.ts:336`, `cross-domain-reasoning.ts:51`, `learning-coordinator.ts:45`, `trading-state-sync.ts:539,546`; none listen for this topic). So the "engine resumed after server restart" notice has never reached a client. *(Correction to the record: `#1164` cites this sender at `active-engine-service.ts:1441` as a client-reaching partial payload. It has since moved to `:1741`, and it sends on the in-memory cluster bus, not the WebSocket.)*

**Readers on the client** (git grep `trading_state_changed`, client/src):
- `use-trading.tsx:81-95`: the wholesale replace (the defect).
- `top-bar.tsx:103-108`: reads the event.
- `trading-mode-context.tsx:44-53`: reads `mode`.
- `filter-health-widget.tsx:52`: an invalidation trigger.
- `paper-open-trades-tab.tsx:296`: an invalidation trigger.
- `dashboard.tsx:58-66`: patches the portfolio cache; out of scope.

Per-mode readers: `isEngineActiveForMode` at `use-trading.tsx:312-313` and `filter-health-widget.tsx:36`.

**Server reader:** `vts-mode-audit.ts:113-125` subscribes with `contextBridge.on('trading_state_changed', …)` and reads `active || isEngineActive`, `passiveLearning` and `mode`. **OBSERVATION, NOT YET A FINDING (rule 24):** `server/services/context-bridge.ts` at the ref contains no `emit` call at all (the count is 0; the same search finds the `emit` calls in `cluster-bus.ts`, so the search can see them), and no `contextBridge.emit` exists anywhere in `server/`. `broadcast()` (`:143-`) writes to WebSocket clients. So this listener looks like it can never fire. The System Impact Map lists this listener as liveness reader 4 (*"sticks if a bus event drops"*). **Step 2 reads its history and intent** (M5A) before judging it: a dead listener to delete or reconnect, or a known decision. If it is live through a path I have not found, S2's missing `active` would set it to "trading off" on every asset-class flip. **DISPOSITION: folded into this batch's Step-2 census;** the fix is decided there, with its provenance.

**A second client reader with a side effect:** `trading-mode-context.tsx:44-60` switches the user's displayed mode to the message's `mode` and invalidates every query. So any per-mode message (S1, S2) moves a user who is looking at the other mode. Step 2 decides whether that is intended (an engine start in mode X should bring the UI to X) or part of this defect.

**#214:** `health-monitor.ts:442-472` `checkEngineHealth` scans the legacy `global.tradingEngines` and reports `isRunning:false` for a paper engine that is actively trading. That site is one of `#297`'s seven `global.tradingEngines` readers, so this batch names `#297` in its census and updates that issue's reader list when it changes the site (Langston 2026-10-08).

## 2. Provenance (tier 1 for every site whose behaviour changes)
- **The client replace:** introduced at `46768653b` (2025-10-30, Replit era). Its message, verbatim: *"Refactors the WebSocket message handling for 'trading_state_changed' to directly hydrate the cache using `setQueryData` for immediate UI updates"*. The intent was instant UI. It predates the per-mode flags, so a replace was harmless while every payload was a full snapshot. Disposition (2): relevant, needs updating to today's per-mode payloads.
- **S1 per-mode flags:** `B-LIVE-BANNER-ACTIVE-HOTFIX` (#1160, 2026-10-07) made the banner read the per-mode flag. Langston's Step-4 FINDING-1 on that hotfix is `#1164`. Disposition (2).
- **S2:** P19-B6.5a (the per-class active gate). It broadcasts a lightweight "re-read" signal and was never meant to be a status snapshot (its comment: *"fan out a lightweight state-change so derived readers re-read"*). Disposition (1) for the sender; the client must stop treating it as a snapshot.
- **S5:** `R9.3.HF-4.FIX` (the paper engine resume after a server restart). Disposition (3) or (5), decided at Step 2: route it through the same complete-payload path, or delete it, because S4's snapshot may already cover the resume. History read owed at Step 2: `git log -S "Engine resumed after server restart"`.
- **#214:** `health-monitor.ts` reads a legacy per-user live registry (the #213 sibling). Disposition (2): read the authoritative engine state.
- **System Impact Map read:** "Trading liveness model — FIVE readers" (the database flag is the single source of truth; `setEngineActive` writes first, then broadcasts, since P19-B4b D5). This batch keeps that order: OBJ-1 reads both flags from the same truth after the write commits. **System Manual read:** the event table "Message Types Consumed by Frontend" (§5) lists `trading_state_changed` consumers as TradingModeContext and TopBar only. It omits `use-trading.tsx` (the defect site), `filter-health-widget.tsx`, `paper-open-trades-tab.tsx` and `dashboard.tsx`. **That silence is a governance gap; Step 10 updates the table.** `bridge/canonical/`: no file mentions `trading_state_changed` (grep across `bridge/canonical/*.md`), so there is no recorded original intent for the event contract.
- **Corpora searched so far:** RUNNING_ISSUES (#1164, #214, #297), SPRINT_TO_LIVE_PLAN row 2a0i, the 2a0j scope and pre-audit (the only shared file is `trading-state-sync.ts`, and 2a0j KEEPS `setAssetClassActive`, its P-6), and git history of `use-trading.tsx`. **Owed at Step 2:** `history.mjs` per changed file, S5's history, and the M5A history of `vts-mode-audit.ts`.

## 3. Objectives
| # | objective | verification |
|---|---|---|
| OBJ-1 | **Every client-reaching message that carries engine state carries BOTH per-mode flags**, read from the same authoritative source `/api/trading/status` uses. Never `undefined`, never hard-coded. Covers S1 and S3 (S3's hard-coded `isEngineActiveLive:false`). | Unit tests on each sender's payload: both keys present and boolean, for each mode and state. A source fence: no `undefined` per-mode flag in any sender. |
| OBJ-2 | **The client MERGES each message into the cached status instead of replacing it**, so a message without engine fields (S2's `assetClassGate`) cannot remove them. Both halves, deliberately: OBJ-1 makes every message right, and OBJ-2 stops the next partial sender from reopening the hole. | A client test: a cache holding `{isEngineActiveLive:true, isEngineActivePaper:true}`, then a paper-only message, then an `assetClassGate` message ⇒ both flags still true. A mutation check: revert to the replace and the test fails. |
| OBJ-3 | **S5, the dead resume notice:** route it through the complete-payload path, or delete it. Decided at Step 2 from its history, the restart order and S4's coverage, never left as a silent no-op. | Either a test that the resume reaches the contextBridge with both flags, or a `DELETED_COMPONENTS_LOG.md` entry with its blast-radius check. |
| OBJ-4 | **#214:** the health broadcast's engine block reads the authoritative per-mode engine state, not `global.tradingEngines`; the `#297` reader list is updated. | A unit test: paper engine running ⇒ `paper.engine.isRunning:true`. `#297` amended. |
| OBJ-5 | **Step 7 (after a release carries it; OPEN AT CLOSE, with a placed home written at Step 2, Langston process note ii):** on staging in Claude-in-Chrome, the top-bar banner and the paper controls stay RUNNING across a paper start, an asset-class gate change and the 5-second poll, with no STOPPED flicker. The live flag cannot be exercised running on staging (live is stopped); that leg is proved by the OBJ-2 test and stated as UNEXERCISED live. | UI navigation evidence, plus the browser console `[SYNC]` lines showing both flags. |

## 4. Out of scope
- The main Dashboard's portfolio patch (Kyle 2026-10-19).
- Whether the Phase 17-22 bus layer should exist (`#1163`, row 2a0e).
- The other six `global.tradingEngines` readers (`#297`'s own home); this batch changes only the `#214` site and updates the list.

## 5. Dependencies
- **Row 2a0j:** shares `trading-state-sync.ts`. 2a0j makes `setEngineActive` and `setAssetClassActive` throw on a missing row (its P-6 keeps `setAssetClassActive`). The order is queue order only. Whichever lands second rebases; Step 2 names the exact hunks.
- **Row 5i (build-stamp):** no shared file.

## 6. Open for Step 2
- What S4 reads, and whether S3 and S4 together already give the client a full snapshot at boot.
- The `vts-mode-audit.ts:113` field reads.
- S5's history and the restart order.
- System Impact Map and System Manual reads.
- The audit-aids run.
