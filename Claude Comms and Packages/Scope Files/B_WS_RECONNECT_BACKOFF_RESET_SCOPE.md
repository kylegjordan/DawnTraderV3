# B-WS-RECONNECT-BACKOFF-RESET — Step 1 scope

change-class: architecture

**Owner:** NEW Codex (CC-B)  
**Placement:** Sprint to Live row 3a2, issue #1209, CC-B item 5b during the Plan Price Basis wait  
**Evidence base:** `5bafd41f06c2cbde7df708d3d1fa4ed826ade16b`  
**Review:** Coltrane, Step 1  
**Delivery Board:** `PVTI_lAHODmulEM4BfQP4zhTp4JQ`

## What remains

The Kraken WebSocket already resets its heartbeat retry delay when a connection opens. This batch carries forward that shipped proof and moves the Feed Integrity Monitor's warning and critical reconnect thresholds into the asset-class settings already used for feed health. It preserves the current 3 and 5 reconnect cutoffs for the measured crypto connection.

| Previously stated | Now | Reason |
|---|---|---|
| Row 3a2 and the October 17 #1209 filing call for a reset of the heartbeat-timeout backoff. | The reset is existing behavior. Reuse its proof and reconcile the issue and row at close. | #1220 added the reset in `cdf74ab5d`; `725a7f3f5` contains that commit and has the reset in the deployed adapter source. The current source still has it. |
| The reconnect thresholds were described as environment-only when #1209 was filed. | Row 3a's November 6 close transferred the thresholds into this batch for a move to class-scoped `feed_health` settings. | The close recorded the variables absent in the staging read then and the deployed defaults of 3 warning and 5 critical. Current source still reads these variables with those defaults. |

**Predecessor.** Sprint row 3a closed November 6 under Langston's Step 11 confirmation `1568107431391657995`. It supplied the monotonic completed-reconnect counter and the rolling grading basis. `B_FEED_HEALTH_GRADE_ARM_COMPLETION_REPORT.md` §0 and §1(b) item 3 record the threshold handoff. No Entry Gate, A14, or #1226 evidence is needed to prepare this scope. Delivery and staging still follow their existing sequence.

## Objectives and evidence

1. **Reconcile the existing heartbeat-backoff reset with #1209.** Preserve how the adapter retries in a single failed episode and how it starts a later episode after an accepted open. Preserve the separate monotonic completed-reconnect counter.  
   **Proof.** The October 20 deploy receipt identifies `725a7f3f53bbc1758dfbf73090d2e6681147c015` and CI run `39503085325` (all four jobs passed). The deployed adapter and the evidence base both contain the reset. On December 21 the existing checksum-breaker fixture `24. a completed open resets BOTH reconnect counters` passed (1 selected test out of 39 in the file), with both counters seeded nonzero before the open. The unrelated ContextBridge log write reported local PostgreSQL connection refused after the modeled event. Step 2 checks whether the existing fixture also proves first-delay restoration and records any gap. PASS when the shipped source and replay establish the reset with its limits. FAIL if the authoritative path lost the reset or the evidence can only find a similarly named counter. The #1220 first staging proof recorded no reconnect, so the existing deploy receipt establishes inclusion and the fixture establishes behavior. A natural event is required for a live timing claim.

2. **Move the two reconnect severity cutoffs to governed `feed_health` settings.** Preserve the 3/5 thresholds for the crypto spot completed-open series. Use the same class-scoped values for severity and report text. Use the existing rolling-window count once ready and the existing interval count during warm-up. The current completed-open source is the crypto spot adapter. Step 2 must show how the class-scoped settings are resolved and consumed. Any xStock reconnect grading requires a separate xStock source and proof. This scope leaves xStock freshness and crypto recorder liveness on their existing sources.  
   **Proof.** Show that below-warning, at-warning, at-critical and changing the resolved class values produce the intended status and report text on both bases. Include separate controls for initial open, failed attempts, counted successful reconnect, a conflicting other-class setting, and a missing, invalid or misordered threshold pair. The monitor must explicitly identify an ungraded reconnect term when its pair is unusable, and must preserve valid liveness verdicts. Step 2 must define how that state affects clearing existing alerts before implementation. PASS when a stored pair governs exactly its source, preserves the seeded cutoffs, and has consistent status and evidence with no absent-config fall-through to the old environment variables. FAIL on silent fallback, cross-class reuse, source or denominator drift, or false evidence of recovery. The staged read, when separately cleared, must verify the exact deployed configuration and reported status. An unexercised natural firing stays unproved.

## Architecture and provenance

- **Kraken WebSocket Adapter and reconnect state.** `SYSTEM_IMPACT_MAP.md` §2.1 identifies this as the primary crypto spot price feed for Price Cache, MicroExecutionService and the frontend. The xStock feed is separate. `kraken-websocket-adapter.ts` at the evidence base increments the heartbeat retry counter in `reconnectWithBackoff` around lines 3915–3941, clears it at line 827 in `handleOpen` and independently increments `reconnectsCompleted` at line 813 for an accepted reconnect. The introduction `30b753e5bc12298f8b18c00a84b2d5d360424b06` says:

  > Improve system stability by managing WebSocket connections and API rate limits
  >
  > Introduce tiered sentinels for WebSocket health monitoring, implement a global REST rate limiter, and refine reconnect logic in the Kraken WebSocket adapter.

  The #1220 commit `cdf74ab5d74ac22d786dffbe27371c83d06421fd` records the reset in its message:

  > Plan 1 - one socket: connect() refuses while this.ws is CONNECTING or OPEN
  > (CLOSING still proceeds); otherwise it detaches (removeAllListeners + a no-op
  > error listener) THEN terminates the old socket. handshakeTimeout 15 s bounds
  > CONNECTING. Every handler's first statement is the closure identity guard,
  > above the two liveness-clock writes. reconnectRetries resets in handleOpen.
  > The isConnecting zeroing in reconnectWithBackoff/softResubscribeAll is gone.

  **Disposition (1), still relevant and correct.** The adapter, socket lifecycle, subscriptions, Price Feed Coverage recorder, and trade guards are read-only sources for this scope.

- **Feed Integrity Monitor reconnect threshold authority.** `SYSTEM_IMPACT_MAP.md` §2.1.1 and state S21 connect the boot-started alarm to the primary adapter and AlertsService. `SYSTEM_MANUAL.md` §16 distinguishes the operator alarm's severity from the Go-Live readiness gate's ring read, xStock freshness and the recorder grade. The introducing commit `b4ca15d6367d60e6e35372f7cd03562d3fdbcccc` says:

  > Enhance data feed monitoring and AI transparency features
  >
  > Implement comprehensive data feed integrity monitoring with reconnect tracking, uptime calculations, and configurable thresholds. Add reconnect count and other metrics to the AI Transparency page. Update AI analysis logs and system telemetry.

  The `feed_health` threshold authority was introduced in `d0a40fabc`, whose subject reads:

  > P19-B6.7 Step-3 (5/N): re-point feed-integrity alarm at primary adapter (per-class freshest-age + xStock market-open gate + warmup grace + DB feed_health config) + DELETE vestigial 2nd-WS subsystem (§15: archive+log, tsc zero-dangling proven) + #396 scanner short-universe telemetry (OBJ-4)

  The row 3a record `a2cf48fff` says:

  > B-FEED-HEALTH-GRADE-ARM Step-9 r4 APPROVED (Langston): count at handleOpen when wasReconnect; four in-commit conditions recorded; #1209 B-WS-RECONNECT-BACKOFF-RESET filed and placed at row 3a2 (row 3a)

  `feed-integrity-monitor.ts` at the evidence base reads severity cutoffs at lines 205 and 208, shares the completed count through lines 302–310 and 505, and consumes the cutoffs in both status and issue text at lines 463–466 and 571–575. The exact November 6 close (row 3a completion report, §1(b) item 3) supplies the decision to migrate those inputs. **Disposition (2), relevant and needs updating.** The data authority changes. The ring mathematics, letter grades, alert cooldown, readiness calibration and healthy-episode follow-through are existing consumers or adjacent behavior. The pre-audit must inventory callers and report consumers before proposing a diff.

- **Existing services, Tier 2.** `b72-warmup.ts` preloads `feed_health` for governed reads. The module-constants reader is the existing class settings source. `feed-health-aggregate.ts` computes the rolling series and separately grades liveness. `feed-integrity-auto-check.ts` schedules the monitor and `AlertsService` owns its operator alerts. Their original roles are retained under disposition (1). Step 2 will pin the exact seed, resolving precedence, read surface and rollback. Architecture is declared because the source of truth for an operational alarm changes.

**Existing work check.** Reviewed the current adapter and monitor, both former and current adapter paths in Git history, the Sprint plan, Running Issues #1209, the Batch Catalog, the #1123 and #1220 completion reports, and the System Impact Map and System Manual named above. The reset is present, and the monitor's old threshold reads and both consumers still exist. The code at this base provides one completed-open source. Unverified environment overrides, production values and actual alarm firing remain open for their later gates.

The `code-refs.mjs` reads of `getFeedIntegrityMonitor` and `krakenWebSocketAdapter` at the evidence base locate the cron, routes and readiness gate and show wider adapter reach. The audit aid searches TypeScript declarations and references. It cannot settle private-member references from a top-level symbol query, configuration keys, SQL, shell or computed dispatch. The scope reads those methods directly and makes no exhaustiveness claim for the callers.

**Sequence.** This is offline scope only. Step 1 ends at Coltrane's ruling. Plan Price Basis Step 2 resumes on the exact A14 decision-linked evidence and separate collection authority. Keep #1226 behind Plan Price Basis for delivery and retain Entry Gate D, Price Feed Coverage and the row 99a and 103 staging returns.
