# B-ENTRY-GATE (`#1224`) — PROGRESS REPORT

## OPEN — three increments shipped; Step 11 observation dispositions pending

**Step 11 close gate (2026-11-25):** Conversion remains pending. CC-B owns the P6 queue-size investigation and P8 conservation investigation on B-ENTRY-GATE (CC-B list item 2, #1224). Coltrane's 10:00:06Z disposition at `674967db8` requires the registered evidence below or an explicit governed amendment. The approved P7 seed remains in service. Its overnight comparison stays OPEN on #1224, with dated alert `79f63a28-da7f-44fa-ba6e-57e686f962d4` for December 1 at 12:00Z.

**Owner:** CC-B (NEW Codex on the current increment-C verification)
**Change-class:** `architecture`
**Plan home:** CC-B pre-sprint list item 2
**Parent state:** OPEN (board column Governance) — increment A live and verified (Coltrane `56509024d`); increment B live since 2026-11-13 and verified on its 24 h read (Langston Step-8 PROCEED, Review = Approved, 2026-11-14); the xStock week read led to increment C. Increment C's 2026-11-23 first-session backend read is captured in `Change Lists/B_ENTRY_GATE_INC_C_STEP7_2026-11-23.md`: 0/21 judged xStock birth-phase outcomes refused, with 40 xStock unpriced promotion-refusal events. The 2026-11-24 Chrome-only staging smoke-check rendered Ready to Buy and both Filter Diagnostics views with populated data and no blank/error state. Coltrane independently reproduced all substantive evidence legs and PROCEEDED the corrected exact ref `65c5926e8`; the parent objective audit passed 263/263 tests and Step 10 reconciled the final governance set. Step 11 is next.

## 1. What the batch is for

`B-ENTRY-GATE` makes an entry remain faithful to the plan from birth through refresh, promotion and fill. It removes fabricated targets, refuses prices and economics that no longer support the plan, records watch-only boundaries before they are promoted, and restores the diagnostics needed to explain each decision.

The parent was split deliberately:

- **Increment A — fill-time contract:** live and verified.
- **Increment B — SQE, refresh and promotion contract:** live since `77f6fd598` (2026-11-13T21:03:55Z) and verified on its 24 h read; its xStock-only arms are read in the week to 2026-11-20.
- **Increment C — per-class birth switch and xStock promotion-age seed:** live since `6a9b6802f` (2026-11-20T23:26:05Z); backend first-session read captured 2026-11-23 and staging UI smoke-check passed 2026-11-24; Coltrane Step-8 PROCEED on corrected exact ref `65c5926e8`; parent Step 9 and Step 10 complete, Step 11 next.

## 2. Increment A — what shipped

Deployed correction ref: `957b13fde2fdb9b9c12791699b8fabeaa3a9afed`, 2026-11-10T07:48:04Z.

| item | shipped state |
|---|---|
| Worse-side entry window | Active takers refuse when `(fill − planned entry) / (planned entry − stop) > entry_window_worse_side_frac`; exact live value is 0.25 for each class. A cheaper fill never refuses on this rule. |
| Cheaper-side floor | `remainingRiskFrac` is recorded against exact live value 0.40 per class; watch-only, never an admission decision. |
| Resting maker | Would-cancel state is recorded against the same plan window and resolved at fill/drop; watch-only, never cancels the rest. |
| VTS parity | Crypto VTS, its taker twin and xStock VTS use the same entry-window primitive. |
| Fill economics | The realised maker/taker arm is evaluated at the price paid with its actual friction; a non-exploration row requires `netEvAtFill > 0`. |
| Snapshot disposition | Paper retains the old snapshot rejection as a drift alarm; live retains its block pending `#522`; the unreachable missing-snapshot arm is deleted. |
| Friction coverage | A dedicated carrier records probability-free net reward, complete round-trip friction, their ratio and watch-only `k=1` result before later exits can erase the population. |
| Missing targets | Three `entry × 1.02` substitutions are deleted; target-less rows rank last, skip the shadow simulation, or refuse at promoted open. The SQE `InvalidTarget` rule remains increment B. |
| Diagnostics | RTB transition and SQE-rejection writers use ESM imports and surface failed writes. |
| Dead constant | `ENTRY_PREMIUM_BPS` is deleted; it had no runtime reader. |

The live `module_constants` population was re-read on 2026-11-10 before governance: exactly six `entry_gate` rows, one of each constant per class, with `entry_window_worse_side_frac=0.25`, `entry_cheaper_side_floor_frac=0.40`, and `entry_friction_coverage_k=1.0` for both `crypto_spot` and `xstock_spot`.

## 3. Workflow evidence through increment A

| step | evidence |
|---|---|
| 1 — scope | `Scope Files/B_ENTRY_GATE_SCOPE.md`, architecture class; Langston Step-1 PROCEED after revision. |
| 2 — pre-audit | `Scope Files/B_ENTRY_GATE_PRE_AUDIT.md`; plan separates fill-time increment A from SQE/refresh increment B and pre-registers per-class magnitudes. |
| 3 — implementation | Increment-A code and migrations landed before the correction; the friction-coverage correction begins at `fce00c474` and is preserved at deployed ref `957b13fde`. |
| 4 — code review | Langston PROCEED on increment A after the r3 conditions; Coltrane later returned CHANGES on the first session because the promised friction carrier was absent, then the correction was independently reviewed and deployed. |
| 5 — CI | Correction CI `42740349578`: TypeScript Check, Test Suite, Build and Docker Build each succeeded. |
| 6 — deploy | `957b13fde` deployed 2026-11-10T07:48:04Z; exact class rows installed and process identity verified. |
| 7 — verify | Frozen first-full-session window 2026-11-10T14:30:00Z–21:00:00Z: 11/11 complete carriers, 11/11 terminal matches 145–254 ms later, 0/11 below `k=1`; no restart or ref movement. |
| 8 — second pass | Coltrane CONFIRMED exact evidence ref `56509024d`; a 100 ms mutation found 0/11 terminal matches and proved the registered join turns red. |
| 9 — objectives | 8/8 targeted files and 130/130 tests passed; governed runtime/test files were byte-identical to deployed `957b13fde`; three target fallbacks stayed absent with unrelated positive controls. |
| 10 — governance | This progress report and the filled Tier ledger below record the open parent state. |

## 4. First-full-session result against the registered criterion

The registered carrier gate required complete finite fields, exact class settings, no archive-failure line, a same-symbol/same-arm carrier within the preceding 60 seconds for every terminal fill-economics row, and no restart or code movement inside the window. Zero carriers would have been unavailable, not a pass.

**Outcome: PASS for increment A's carrier gate.** The frozen window contained 11 dedicated carriers and 11 terminal admitted rows. All carriers were complete; all terminals matched 145–254 ms earlier; no carrier fell below watch-only `k=1`; both settings rows remained exact; `ARCHIVE_FAILED=0` with log-stream controls; and staging HEAD, liveness ref and process start stayed fixed. Coltrane independently reproduced the result and the 100 ms red mutation.

| asset class | arm | carriers / complete | below `k=1` | ratio range |
|---|---:|---:|---:|---:|
| crypto | maker | 1 / 1 | 0 / 1 | 5.000233 |
| crypto | taker | 0 / 0 | unavailable — no population | unavailable |
| xStock | maker | 5 / 5 | 0 / 5 | 16.979228–31.646783 |
| xStock | taker | 5 / 5 | 0 / 5 | 2.723994–16.727528 |

The `ev_reject` drift-event cell is **UNVERIFIED**, not zero or pass. The session had no exact-path live event, and adjacent `maker_taker` / `sqe_shadow` sink rows do not prove the active-engine-to-`ev_reject` producer path.

## 5. Calibration impact

Increment A changes which fills enter the paper/VTS outcome populations, so it has a named calibration impact. No calibration epoch was bumped: this is an explicit entry-policy boundary, not a retuning of a learned estimator, and every evidence window is split at the deploy. Increment B receives a new post-deploy session of its own; no pre/post population is blended across either boundary.

## 6. Increment B — what shipped and what its first 24 h showed

**Shipped** (landed `9d903ea9c` after Langston's Step-4 r5 re-review of the rebase; CI `43467219963` 4/4 on the candidate branch; deployed in OLD Claude's joint deploy `77f6fd598` 2026-11-13T21:03:55Z, restart 698, CI `43505196746` 4/4 at that sha): the SQE plan gates `InvalidTarget` and `EntryWindow` (shadow at birth, enforced on the refresh, judged only for a taker-chosen plan) and `NetEVMissing`; refresh re-pricing of the fixed plan at the live ask (`repriceAtAsk`); `last_priced_at` + `consecutive_unpriced_passes` and the promotion freshness gate (at this increment-B boundary, crypto 300000 ms and xStock unseeded; increment C later seeded xStock); the stale-plan limit's reader (no row ⇒ off); the reward-to-risk/target gate moved ahead of the queue write (`#1051`); three ESM `require()` defects fixed (the TCL event trace writes again). Migration objects verified on staging after the restart.

**Step 7 — the 24 h read** (2026-11-13T21:03:55Z → 11-14T21:04:00Z; object `/root/b-entry-gate-incb-step7-interim-20261114/window-24h.txt`, 355 lines, sha256 `a920643a…5b87`; record `Change Lists/B_ENTRY_GATE_STEP4_INC_B_CHANGE_LIST.md`, commits `7d1ab3919`, `d59215892`, `0c4a50402`), against the change list's pre-registered list:
| registered measurement | result |
|---|---|
| P6 eviction stream (refresh deletions failing only `NetEV ` at the ask, vs A-4's 41 RegimeWeight deletions) | **0** on 325 priced passes (0 unpriced); refresh deletions of any kind 1 (RegimeWeight). On crypto the ask has no decision authority by configuration (below). |
| P2 EntryWindow with full denominator | birth crypto 553 outcomes, 0 judged; birth xStock 5, 1 judged (pass); refresh crypto 325, 0 judged. No refusal in the whole window; "judged 0" on crypto holds by entailment. |
| P2 InvalidTarget | refresh 0; birth 0 failures in 558 checks (carrier control: 180 all-retention rows, both classes). |
| P7 crypto unpriced refusals | 42 on 20 newborn rows, each lasting ≤ 60 s until its first refresh priced it; the 300 s ceiling never bound. |
| P7 xStock week | owed — alert `7de9caf9`, 2026-11-20. |
| P9 TCL trace | `logs/tcl_event_trace_<date>.log` exists and grows (4,642 B by 20:54Z on 11-14); OLD Claude told. |

**Window integrity:** one build across five processes (four deploys in the window, none touching an increment-B file); hour lines print lazily, so hours with no line were empty, and the tallies lost at restarts are named in the record. A sixth deploy (`7c5b45c67`, 21:15Z) fell after the window and changes no increment-B file.

**Step 8:** Langston re-derived the read, sent back four record edits (all folded), and gave PROCEED on the increment (msg 1571289502301814885); Review = Approved on the board.

**What this window does not establish:**
- ⚠️ **Crypto runs `maker_taker.entry_fill_policy = maker_only`, so EntryWindow's judged arm and P6's at-ask taker test cannot be reached on crypto at all.** Both are xStock-only today. Whether crypto stays `maker_only` is Kyle's decision; Langston proposes it for his list (not placed).
- The xStock promotion ceiling is unseeded; its value is decided by the week's record against the prediction filed before it.
- **Increment A carry:** the three inc-A resting-maker watch-only lines in the window (`MAKER_WOULD_CANCEL`, all `outcome=fill`) include UAI at `max_adverse_r = 0.9763` — a fill nearly a full planned risk adverse — recorded for the parent's close.

## 6a. Increment C — first full xStock session

Increment C made the birth EntryWindow switch class-specific (`xstock_spot=true`, `crypto_spot=false`) and seeded xStock promotion-price freshness at 300,000 ms. The authoritative deploy-window amendment registered one full session, 2026-11-23 01:00Z–21:00Z; the alert title's older 11-22 start is superseded by that amendment.

The complete recorded backend population ran on one build, `c21c1502a`, with no app-process or paper-engine restart. The xStock birth tally judged **21 birth-phase outcomes**: **21 passed and 0 refused (0.0%)**, below the >25% INVESTIGATE line. No refusal means no cost cohort: the promised later-open test is N/A, not zero. Crypto remained shadowed and emitted zero live refusal lines. C-4 recorded **40** xStock unpriced promotion-refusal events over **19** distinct RTB rows: **37 events / 17 rows** before 14:30Z and **3 events / 2 rows** during the regular session; all 40 carrier lines paired to their separate unpriced-claim line.

The detailed evidence, controls, rotation census, Chrome-only UI smoke-check and Step-8 recipe are in `Change Lists/B_ENTRY_GATE_INC_C_STEP7_2026-11-23.md`. Coltrane independently reproduced the single-build/no-restart boundary, settings consumption, 0/21 birth result with empty/N/A cost cohort, 40-event promotion result, and the narrowed UI rendering claim. He sent back only the mutable deploy-record provenance, then PROCEEDED corrected exact ref `65c5926e81f2fa10f89afbc368caba0d40bce4a3` at 2026-11-24T15:15:47Z after that file was explicitly excluded from the reproduction recipe. Exact-ref CI `45419902706` was 4/4 green. Steps 8–10 are complete; Step 11 is next.

## 6b. Parent Step 9 — all-objectives audit (2026-11-24)

**Implementation audit:** The affected tests and setting reads below establish their stated results. The separate registered P6/P8 observation legs remain open for the parent close gate (§7). Crypto birth EntryWindow remains `shadow_off` because its taker-judged arm is unexercised, the stale-plan value remains deliberately unseeded/off because age did not separate outcomes, and the exact live `ev_reject` drift-alarm carrier remains unobserved.

The implementation-commit census from all three Step-4 records produced **47 unique `server/` or `drizzle/` paths**. Against deployed ref `e3a96a8126f0280a9568bb1823b9210783f0afe0`, **46/47 were byte-identical at this audit head**; the positive control was the one changed path, `drizzle/migrations/MANIFEST.txt`, whose only delta was two unrelated later migration names. All five B-ENTRY-GATE forward migrations remain in the manifest. The complete affected-test population was **18 files / 263 tests**: the 12 core B-ENTRY-GATE and wiring files passed **166/166**, and the six dependency/interaction files passed **97/97**.

The live `dt-sql --csv` setting read ran as `dt_reader` and returned exactly **10 `entry_gate` wildcard-key rows**: two each for worse-side `0.25`, cheaper-side `0.40`, friction coverage `1.0`, birth-live (`crypto=false`, `xstock=true`), and promotion age `300000`. The same readable population is the positive control for the deliberate absence of `rtb_plan_max_age_ms`; its reviewed limit remains off. A source census found `ENTRY_PREMIUM_BPS` absent from `server/` after an `InvalidTarget` control hit, while the complete `1.02` census still found the two unrelated route stop mocks plus test/analysis fixtures. The governed ranker/shadow/open target-fallback fence passed.

| reviewed objective | object re-checked | Step-9 result |
|---|---|---|
| 1 / 1b — worse-side window and cheaper-side shadow | boundary/kernel/engine tests, live class settings, increment-A session | exact edge and one-tick-over behavior pass; cheaper-side stays watch-only |
| 2 — SQE plan gates at birth/refresh | SQE and orchestrator tests, increment-B and increment-C live carriers | refresh enforcement remains live; xStock birth is live and non-vacuously judged; crypto remains safely shadowed pending its own reachable arm |
| 3 — fill and resting/VTS boundary | engine, lifecycle and VTS tests plus increment-A carriers | taker and VTS checks remain deciding; resting maker remains the reviewer-approved watch-only record from pre-audit A-5 |
| 4 — actual-price economics and friction coverage | pure kernel, both engine arms, exploration exception, durable carrier join | actual arm/paid price decides the economics in paper mode; the live snapshot block remains subject to #522. All 11 terminal rows retained complete preceding carriers; coverage remains watch-only |
| 5 — valid targets / no fabricated 2% targets | source fence, `InvalidTarget` tests, complete `1.02` census | three governed fallbacks remain absent; invalid targets refuse or stay out of the queue as designed |
| 6 — fixed plan, re-priced refresh | refresh/reprice tests and increment-B 24 h read | priced passes recompute at the ask; unpriced passes make no decision and change only their counters |
| 7 — priced-pass record and promotion age | priced-pass tests, live rows, increment-C 40-event carrier | new/re-issued rows cannot inherit a stamp; both classes use 300000 ms; unpriced rows remain queued rather than deleted |
| 8 — RR/target gate before queue write | orchestrator wiring tests | below-floor/invalid plans are refused before the queue writer is called. These tests establish call order; the registered live admission-conservation comparison remains open |
| 9 — refresh diagnostics write under ESM | writer tests and the already-observed dated staging trace files | transition trace and SQE rejection writers remain connected; failures remain visible |
| 10 — checkpoint-specific freshness | source/wiring tests and diagnostics carriers | each affected checkpoint retains its own age and source; promotion alone uses the new ceiling |
| 11 — stale-plan reader | reader tests, live ten-row setting population | reader and named refusal path are present; no value is seeded, so the reviewed age-since-restatement limit remains explicitly off |
| 12 — exploration-lane contract | async/sync SQE and lane tests | existing `NetEV ` prefixes remain pinned; `NetEVMissing`, `EntryWindow` and `InvalidTarget` cannot become exploration bypasses |
| 13 — registered magnitudes | increment-A session, increment-B 24 h/week reads, increment-C full session and Step-8 re-derivation | every available magnitude is reported over its named population; empty/unreachable cells remain N/A, shadowed or unverified rather than zero |

The board object was re-read after the Step-10 move: `Status=Governance`, `Owner=Claude New`, `Review=Approved`, `Blocked on=Nothing`.

## 7. Pre-registered parent close criterion

The parent may convert this file to `B_ENTRY_GATE_COMPLETION_REPORT.md` only after all of these are true:

1. increment B is landed byte-identically from its reviewed ref or re-reviewed after any difference;
2. fresh CI has TypeScript Check, Test Suite, Build and Docker Build individually green;
3. the landed ref is deployed and its identity/restart boundary is recorded;
4. the first full eligible session is read against the pre-audit's class-separated criteria, including P2's `≤25%` birth-shadow live-switch gate, P6 refresh deletion/queue-size investigation lines, priced-pass/promotion freshness, P8 pre-write conservation, and any `InvalidTarget` occurrence;
5. a failure is acted on, not renamed as delay: fix/re-run, keep a shadow off, or record the governed decision the registered criterion calls for;
6. Coltrane independently confirms the evidence at an exact pushed ref;
7. Step 9 rechecks the whole parent objective set, Step 10 reconciles governance again, and Step 11 records both the increment-B data and the action/decision taken on it.

**Status against this criterion, 2026-11-25:** (1) increment B landed after re-review. (2) Candidate and deployed CI were each 4/4, and serving build CI `44847250518` was 4/4. (3) Increment C deployed at `6a9b6802f`, with the registered session served by `c21c1502a`, restart 714. (4) The xStock week, C first-session, and Chrome rendering reads are captured. P6's exact queue-size leg and P8 live conservation remain open. (5) Increment C returned 0 birth refusals in 21 judged outcomes. Two earlier INVESTIGATE triggers fired and have the dispositions below. (6) Coltrane PROCEEDED corrected increment-C evidence ref `65c5926e8`. (7) The parent implementation audit and Tier ledger are recorded. Step 11 sign-off remains open.

- **Increment A open-rate investigation:** Equal sessions showed 18 → 3 xStock opens while the paper upstream admission count rose 246 → 324. The original Step 7 record attributed 648 of 650 failed promotion attempts to the existing maximum-total-portfolio-exposure guardrail. The missing friction carrier was corrected and Coltrane confirmed the replacement window at `56509024d`.
- **Increment B P6 investigation:** The week had 22 NetEV versus 13 RegimeWeight refresh deletions across classes. Langston accepted the NetEV deletions as the designed fresh-ask eviction stream. The separate paper ranking-pool read used only nonempty cycles. The xStock median rose 4 → 8. The crypto median fell 2 → 1, which meets the halving threshold on that proxy. Coltrane requires either the actual RTB queue median per class across all eligible cycles, including zeros, over fixed before/after populations, or a governed change to the ranking-pool measure that includes empty cycles and states whether crypto is in scope. The refresh `CYCLE_START` log counts the current bucket's class members across both modes. The live `getQueueDepth` reader counts the whole `active`/`reconfirmed` queue by class and mode. The bucket and ranking samples leave the historical whole-queue comparison open.
- **Increment B P8 conservation — INVESTIGATE:** The pre-audit registered 3,358 drops in ~14.4 days (~233/day), then investigated a larger admission fall or any strategy going to zero. The oldest retained stderr archive starts after that baseline. As a separate matched-duration diagnostic, read the four 14:30–21:00Z sessions on Nov 10–13 (prior to the 21:03:55Z Nov 13 B deploy) and Nov 16–19 (after). Each date's two adjacent stderr archives covered the session. Count exact `[reorg-B2][TARGET_GATE][active] drop` by strategy/reason and daily RTB trace records with `mode=paper, trigger=insertion, oldStatus=none, newStatus=active` by strategy. Session totals in date order: prior insertion attempts 438/399/307/334, drops 169/131/78/116, after attempts 212/93/139/230, drops 411/120/111/504. Over 26 h per side, attempts fell 1,478 → 674 (804), compared with 494 prior drops and 1,146 after drops. Two strategies went to zero post-window attempts: `inside_bar_reversal` (60 → 0) and `reverse_impulse` (29 → 0). Both also had zero post-window target drops. Other strategies supplied positive attempt controls on both sides. `strong_bull_trend` alone supplied 1,009 of 1,146 post-window drops versus 0 of 494 before. The trace excludes reissues and is emitted before the durable upsert. The warning stream does not stamp mode or class. Window duration matches, with candidate mix, deploys and opportunity populations uncontrolled. The wiring tests establish pre-write ordering.
  - **Coltrane disposition and archive cross-check:** The fall in overall attempts is smaller than the 1,146 post-window drops. Each of the two strategies going to zero still warrants investigation. Separate read of `signal_eval_archive` across the same eight 14:30–21:00Z windows, `mode=paper_sim`, for the two strategies and the known-active `strong_bull_trend`: `signal-orchestrator/admitted` recorded 60 `inside_bar_reversal` and 29 `reverse_impulse` before (both `crypto_spot`, all on November 10), and zero rows of either strategy at any archived stage after. Pre-window `rtb-refresh` also recorded 16 and 5 price-shadow events for the two strategies. The control had 828 `signal-orchestrator/admitted` records before and 290 after, with records on every sampled day. At the November 13 deploy ref `77f6fd598`, the orchestrator submits the queue write asynchronously and independently records `admitted`. The insertion trace contains time, mode, symbol and strategy and lacks a shared evaluation ID. Candidate opportunities, upstream dispositions and durable queue outcomes joined to the same evaluations still require an instrument or a governed decision accepting that opportunity and deploy mix confound the two zeros.
- **P7 seed and residual:** Langston approved 300,000 ms with overnight items 2–4 unscored. FE (7/13) and A (8/13) leaned against the proposed cost interpretation. A follow-up diagnostic read all 22 hourly xStock price-share buckets across November 23 21:00Z–November 24 08:00Z and November 24 21:00Z–November 25 08:00Z (11 crypto buckets also matched the same instrument). Nine of the 24 named symbols had at least 20 passes: NFLX 329, PLTR 655, COIN 457, MU 78, KMB 328, DUK 327, ROP 329, A 329 and T 328. The other 15 had zero recorded passes (the nine populated names are the positive control). The first overnight crossed the combined deploy and can lose a partial hour, so this read is a coverage check. CC-B will read the fixed November 24 21:00Z–December 1 08:00Z follow-up at `79f63a28-da7f-44fa-ba6e-57e686f962d4`. Keep #1224 open and manually mint the next dated alert if any of the 24 still falls short. Close only once the original predictions 2–4 can be scored unchanged, or Kyle explicitly retires or amends the residual.

  **Dec 1 read checklist.** Coltrane granted **PROCEED** at 2026-11-30 12:14:23 UTC for the Dec 1 12:00 UTC read using exact `b0f698fdf485d2fbb8eeb93aa0b2fabcf935829f`, in response to review dispatch [1576933102142628062](https://discord.com/channels/1517593423589282044/1517593423589282044/1576933102142628062). [Exact CI 46371833298](https://github.com/kylegjordan/DawnTraderV3/actions/runs/46371833298) passed all four jobs.

  1. **Freeze and prove coverage.** Keep the fixed half-open span, Nov 24 21:00 UTC through Dec 1 08:00 UTC, and its 77 eligible embedded hour labels, 21:00 through 07:00 across seven nights. At the Dec 1 12:00 UTC capture, enumerate the actual stdout rotations, including sub-day and compressed archives and the current stream. Retain timestamp ranges, gaps, per-file controls and a hash of the exact extract. Keep later emissions of eligible embedded hours. Check serving builds, process boundaries and restarts through the noon capture, including 08:00 to capture, and record any changed pricing path by segment. The recorded refs `e3a96a812`, `5ecd7ee24` and `8f97c294e` have the same RTB writer, refresh-service and retirement-ask blobs. Check the potentially partial or lost Nov 26 and 28 02:00 buckets against restarts 716 and 717. The reviewer reproduced an 08:01 restart erasing the buffered 07:00 bucket before a later tally.
  2. **Reconcile before grading.** Run `python scripts/analysis/b-entry-gate-p7-follow-up.py < frozen-priced-share-lines.txt` on the exact extract. Use the separate xStock and crypto missing-hour lists and same-marker class control. For every missing xStock hour, reconcile source reach, process history and late flushes. For every repeated class-hour, use file offsets and process boundaries to distinguish repeated capture of the same record from distinct partial counts before tabulating. Document each disposition and explain any remaining loss. Coltrane's one-bucket fixture cleared every symbol's raw floor with only 1 of 77 xStock buckets, so the floor alone cannot establish coverage.
  3. **Reconcile the adjacent records.** In a separate sensitivity calculation, add one priced pass and one total pass per proved xStock `RETIRE` by symbol and UTC event hour. The prior breach can already be in the tally, so the event's cumulative `passes` field does not supply the increment. Show the sensitivity beside the raw counts and flag any result sensitive to it. Capture `REFRESH_REJECT` from stderr with its own rotation coverage and positive control. That path exits before pricing. Also report any xStock `ask_expired` in adjacent `[B-RTB-REFRESH-LIVE-PRICE][PASS]` summaries. Expiry can appear as unpriced there while the same ask counts as priced in the hourly tally. The hourly log groups by class and symbol.

  4. **Apply the registered disposition.** If coverage is unresolved or any of the 24 symbols has fewer than 20 raw total passes, leave P7 unscored under #1224 and arm the next dated check. Otherwise score only predictions 2–4 across the fixed hours using raw priced passes divided by raw total passes. Group 2's thresholds are at least 50% per symbol, group 3's are at most 20%, and group 2's median must exceed group 3's by at least 20 percentage points. If covered evidence contradicts a prediction, record it and route it for reviewer disposition. Keep the 300,000 ms seed in force pending that disposition.

  `REVIEWER: claim-only · what can change a P7 bucket's inclusion or verdict? · HIT: delayed flush, rotation and restart gaps, and priced retirements omitted from hourly tally · re-derived y from the exact RTB writer, retained-log configuration, prediction and prior week read`

  **Dec 1 read result — P7 UNSCORED; residual stays open under #1224 (CC-B, 2026-12-01).** Registered disposition (checklist item 4, as written): *"If coverage is unresolved or any of the 24 symbols has fewer than 20 raw total passes, leave P7 unscored under #1224 and arm the next dated check."* Outcome: **7 of the 24 named symbols had zero raw passes** — COST, PPL, DUK, FE, CBOE, PPLT and EWQ. P7 is unscored, predictions 2–4 are untouched, and the 300,000 ms seed stays in force.
  - **Capture (item 1).** Taken on staging at 2026-12-01 12:00:56–12:03:50 UTC, read-only, by `scripts/analysis/b-entry-gate-p7-capture.sh` (sha256 `715b25c2…cd1e8d4`). Population: 37 files — every stdout and stderr rotation whose span touches the window, plain and compressed, plus the live `out.log` and `error.log` frozen at their byte size at capture; 4,339,678,324 bytes read. Census with a per-file sha256 of the exact bytes read: `census.tsv` sha256 `21ef3dc6…0d4b882ce3463`. Merged extract sha256 `4a9914af…0fca7621`; the 262 frozen `PRICED_SHARE_HOUR` lines sha256 `0f1d087e…bd266f28e`. Artifacts kept at `/root/b-entry-gate-p7-dec1/capture-1200/` on staging.
  - **Log reach (item 1).** All 77 eligible hours have 60 of 60 minutes populated in stdout and in stderr (per-minute census). No hour is missing from either stream, and no rotation gap falls inside the window.
  - **Serving builds and restarts (item 1).** Two boot markers in the span: restart 716 at 2026-11-26 02:32:13 UTC and restart 717 at 2026-11-28 02:35:32 UTC. pm2 still reported restart 717 and uptime from 2026-11-28 02:35:24 UTC at capture, so there was none between 08:00 and the capture. The three recorded refs (`e3a96a812`, `5ecd7ee24`, `8f97c294e`) carry identical blobs for the RTB service, the retirement-ask module, the SQE and the priced-pass test, so the pricing path did not change across segments.
  - **Bucket coverage (item 2).** Analysis by `scripts/analysis/b-entry-gate-p7-follow-up.py` at blob `ea9c563d` (the reviewed `b0f698fdf` copy). xStock buckets appear in 56 of 77 hours. The 21 without a bucket are Nov 28 02–07Z, Nov 28 21Z through Nov 29 07Z, and Nov 29 21Z through Nov 30 00Z. That is the xStock weekend: the Nov 28 01Z bucket was already thinning (≤3 passes per symbol), and buckets resume at Nov 30 01Z. Restart 717 falls inside it. The crypto class control has buckets in 65 of 77 hours (missing Nov 24 21Z through Nov 25 07Z and Nov 30 02Z), including the weekend hours where xStock has none, so the marker was being written. The crypto gaps were not reconciled further because they do not bear on the xStock verdict. No class-hour repeats (the script raises on one). The Nov 26 02Z xStock bucket is partial, because restart 716 erased the 02:00–02:32 tally.
  - **Is the floor failure sensitive to any loss? No.** Across **all 123 xStock buckets in the capture, every hour from Nov 24 10Z to Dec 1 11Z**, COST and EWQ appear in none. PPL, FE, CBOE and PPLT appear only in daytime hours (Nov 25 15–19Z, Dec 1 11Z). DUK's 7 buckets are all daytime (Nov 24 10–17Z, Nov 27 15Z). None of the seven appears in any overnight bucket, including those next to either restart. **Retirement sensitivity (item 3):** 378 xStock `RETIRE` lines in total. Those inside eligible hours name none of the seven, so adding one priced and one total pass per retirement leaves every zero at zero. **`REFRESH_REJECT` (item 3):** 3,333 stderr lines, all `ANSS/USD` (regime weight unavailable), from Nov 24 18:54:57Z to Nov 27 07:19:49Z; 1,716 fall in eligible hours. They form the positive control for the stderr capture, and none names a P7 symbol. **`ask_expired` (item 3):** 51 events in 51 `PASS` summaries in eligible hours. Those summaries are class-level, with no symbol, and the hourly tally already counts an expired ask as priced, so they cannot add passes.
  - **Raw tallies (priced / total passes)** for symbols meeting the floor: AMZN 399/399, MSFT 74/240, META 203/599, AVGO 113/114, NFLX 865/1300, PLTR 269/976, MSTR 202/202, COIN 173/256, MU 550/633; KMB 39/1853, EXC 0/121, ESS 7/761, BALL 13/1523, ROP 15/1090, KDP 9/643, A 35/691, T 77/763. Not scored, because the registered gate failed first.
  - **Observation, routed to the reviewer and not dispositioned here:** the shortfall set is not stable week to week. In the Nov 23–25 diagnostic, 15 of the 24 had zero passes; here 7 do. DUK went from 327 to 0 and KMB from 328 to 1,853. Overnight passes for a named symbol exist only while one of its signals sits in the RTB queue, which this read does not control. So repeating the same week may or may not meet the all-24 floor. Whether to keep re-minting weekly or ask Kyle to amend or retire the residual goes to Langston as a question.
  - **Successor:** `f054bf64-fd04-4643-9769-05d1fc70a471`, scheduled 2026-12-08T12:00:00Z, dedupe key `b-entry-gate-p7-1224-read-2026-12-08`, for the fixed half-open span Dec 1 21:00Z through Dec 8 08:00Z (77 eligible hours), the same 24 symbols, floor and predictions. `79f63a28-da7f-44fa-ba6e-57e686f962d4` is resolved against the commit that carries this record, as the documented successor.
  - **Shared-overnight reconciliation with the Nov 23–25 diagnostic (Langston's blocking condition, 2026-12-01, msg `1577296872895291477`).** Nov 24 21Z–Nov 25 07Z lies in both reads. In this capture's 11 xStock buckets for those hours, only five named symbols appear: NFLX 329, KMB 328, ROP 329 and A 329 (in all 11 hours) and MU 6 (21Z, 22Z). Every other named symbol, DUK, T, PLTR and COIN included, has no pass in those hours. The prior diagnostic's two-overnight totals for NFLX, KMB, ROP and A are **329, 328, 329 and 329, the same to the unit**, so for those four both instruments place every pass in the shared night and none in Nov 23 21Z–Nov 24 07Z. The prior totals for DUK 327, T 328, PLTR 655, COIN 457 and the remaining 72 of MU 78 therefore have to lie in Nov 23 21Z–Nov 24 07Z. That is consistent with this capture's first buckets, where DUK is still being passed at Nov 24 10–13Z (0/30 each hour). No DUK or KMB pass in the shared hours contradicts the prior read. **Limit:** the prior read's per-hour split cannot be re-derived. The oldest retained stdout starts at 2026-11-24 10:01:06Z (`out__2026-11-24_16-01-03.log.gz`), and no per-hour extract of that read is in the repo or under `/root` on staging. So the Nov 23 night side is inferred from the totals, not re-read.
  - **Covered evidence on predictions 2–4 (checklist item 4: *"If covered evidence contradicts a prediction, record it and route it for reviewer disposition"*).** The tallies above are the prediction's own object: the follow-up script counts only labels inside the fixed span whose hour is 21–07Z (`b-entry-gate-p7-follow-up.py:27-28,:39`). They are not the 123-bucket all-hours population used for the sensitivity check. Groups as registered in `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:20-21`. **Group 3 (≤20%):** all 8 covered members hold — KMB 2.1%, EXC 0.0%, ESS 0.9%, BALL 0.9%, ROP 1.4%, KDP 1.4%, A 5.1%, T 10.1% — median 1.4%. **Group 2 (≥50%):** 6 of 9 covered members hold — AMZN 100%, AVGO 99.1%, MSTR 100%, MU 86.9%, COIN 67.6%, NFLX 66.5% — and **3 contradict it: PLTR 27.6% (269/976), MSFT 30.8% (74/240) and META 33.9% (203/599)**. Median 67.6%. **Separation (≥20 pp):** 66.2 pp. The one partial bucket (Nov 26 02Z) holds at most 32 minutes of passes and cannot close any of those three gaps. Uncovered: COST (group 2), and PPL, DUK, FE, CBOE, PPLT and EWQ (group 3). This is recorded, not scored. The registered gate failed first, the 300,000 ms seed stays in force, and the reviewer disposes of the prediction-2 contradiction.
  - **The registered prediction already had a per-symbol rule.** `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:24` reads: *"(Symbols with fewer than 20 overnight passes in the week are reported UNDERPOWERED, not scored.)"* The Dec 1 checklist's all-24 gate (item 4) is stricter than that. Langston's ruling: ask Kyle to **amend, not retire**. Keep the ≥20 raw-pass minimum per symbol, score the symbols that clear it, name the uncovered set, and set a stated minimum covered count per group for the separation leg. The amend sits on open `#1224` under the KD-125 rule (*"Kyle must explicitly amend or retire a historical criterion…"*). No new plan row is needed. The wording is drafted by CC-B and confirmed by Langston, then PM carries it to Kyle. `f054bf64` stays armed as the third sample.
  - **Reviewer disposition of the prediction-2 contradiction (Langston, 2026-12-01T12:27:58Z, msg `1577300206498746470`, re-derived at `902b98951`):** bug-taxonomy **outcome (2), working as designed but unaddressed — a scope decision, not a fix.** The seed stays at 300,000 ms; no row rewrite. Prediction 4's *"the symbol story is wrong"* fork is **not** triggered (separation 66.2 pp, group 3 holding 8 of 8, group 2 median 67.6%); three memberships were wrong, not the direction. He re-derived all 17 shares from the counts above. **The seed's expected-cost statement — "the overnight refusals land on thin names" — may not be written yet and stays a HYPOTHESIS**, because the instrument cannot say why a symbol went unpriced: the hourly tally keeps symbol without reason (`ready_to_buy_service.ts:1365-1383`) and the outcome counter keeps reason without symbol (`:1385-1388`), while the reason is in hand at the call site (`_rpAsk.reason`, `:1079-1080`). `#1222` B-PRICE-FEED-COVERAGE increment 0 does not already record it (searched: the six `B_PRICE_FEED_COVERAGE_*` scope files and `RUNNING_ISSUES.md` at the ref; the reasons appear in server code only where `rtb-retirement-ask.ts` produces them). So the Kyle-facing amend carries **two asks** — amend the criterion, and add the per-symbol refusal reason — and the second is a proposal for Kyle's list, not a placed slot. Draft r2 (`Langston Design Asks/B_ENTRY_GATE_P7_KYLE_AMEND_DRAFT.md`) also shows the Nov 23–25 coverage draw (group 2 4 of 10, group 3 5 of 14, both below the proposed minimums) beside Dec 1's (9 of 10 and 8 of 14, group 3 clearing by one), and adds a terminal exit: after three further reads in which predictions 2 and 3 score and 4 is UNDERPOWERED, 4 is reported UNDERPOWERED-TERMINAL and the residual closes on 2 + 3 plus the class-level hour shape.
  - **Amend wording confirmed (Langston, msg `1577303255560622121`, at `665dc03ed`):** no further round. r3 folds his four items: the seed's agreed replacement under `#1222` OBJ-6 (`B_PRICE_FEED_COVERAGE_SCOPE.md:46`) as a second terminal exit; the counter cite corrected to `ready_to_buy_service.ts:1385-1388`; the successor row `f054bf64` body is not the governing text once Kyle rules; the three-read exit stalls on coverage-unresolved reads. Handed to PM to carry to Kyle before Dec 1 21:00Z, two asks, (B) a proposal for Kyle's list.
  - **KD-143 rework, r4 → r5 (CC-B, 2026-12-01).** Kyle sent the amend back via PM: grade every xStock that reaches the RTB pool, not a fixed list. r4 (`b962b8a98`) retired the 24-symbol lists. It scores every xStock with ≥20 overnight passes, sorted by a daytime activity key published before the week starts, with the thresholds unchanged. Langston re-derived r4's TSV himself (msg `1577362936660238398`) and returned five fixes, none architectural. r5 (`bf3ad30e6`) lands them. The key is now per real US session-hour, giving a cut of 323/81 with zero group changes. An unclassified rule covers symbols short of every hour-label or of moves ≥ session-hours (KRAQ/USD by name). The different-instruments argument is in, with corrected citations and the 4000 ms throttle and its source. Ask B now carries the full refusal-label table with sides. Two carriers are minted: `a4d958c9` (binding key table, Dec 8 09:00Z) and `7170a7d9` (first scorable verdict, Dec 15 12:00Z). The r5-new numbers are labelled NOT RE-READ; the TSV carries the columns to recompute them. Handed to PM (msg `1577366366506455253`) in Langston's words *"retire the lists, keep the floor and the thresholds"*. Ruling before Dec 8 21:00Z or the first scorable week slips. `f054bf64` stays armed; the Dec 8 read runs under the old text.
  - **Kyle's ruling — KD-144 and KD-145 (Kyle in the Desktop chat, ~20:00Z 2026-12-01, "Yes to both"; relayed by PM msg `1577416004974415914`; recorded at `064c13313` in `1-system-manual/pm/DECISIONS.md`; CC-B ACK msg `1577416100650418309`).** **KD-144:** P7 amend r6 (`31ac48b14`) is approved as written. The overnight price-age check is graded on every xStock with at least 20 overnight passes, split busy/thin by the frozen daytime key, with at least 10 per group; thresholds unchanged. The Dec 8 read (`f054bf64`, Dec 8 12:00Z) is the third read under the old text. The binding key table (sessions Dec 1, 2, 3, 4 and 7; 32.5 session-hours, 35 hour-labels, 33-move minimum) is published before Dec 8 21:00Z (carrier `a4d958c9`, Dec 8 09:00Z); that commit also corrects `CURRENT_SETTINGS_REGISTRY.md:301` (1000 → 4000, the live snapshot throttle). The first scorable r6 read is Dec 8 21:00Z → Dec 15 08:00Z (verdict carrier `7170a7d9`, Dec 15 12:00Z). **KD-145:** Ask B (the per-xStock refusal-reason record) is not folded into B-ENTRY-GATE; it is on the after-live list as `B-XSTOCK-REFUSAL-REASON-RECORD`, owner CC-B (`Scope Files/PRE_LIVE_SPRINT.md`, Other). The binding-table builder reproduced the committed provisional table exactly from the saved per-hour reads (469 of 469 symbols, same groups); its live-query control runs after the Dec 1 session.
  - **Binding key table published late, 2026-12-10 (CC-B).** The 12-07 usage stop (PM, KD-106) outlasted the table's deadline (carrier `a4d958c9`, Dec 8 09:00Z), so it was built at the resume, 2026-12-10 ~23:10Z, **before any Dec 8-15 overnight span data was read.** It is a deterministic function of inputs fixed beforehand: the builder frozen at `62f88dc33` (2026-12-01T21:07Z, unchanged since) and the five sessions KD-144 names. Result: 469 symbols — busy 73, thin 103, dead band 292, unclassified 1 (KRAQ/USD, as r5 named). Every session returned all seven hour-labels (3,280-3,283 rows each). Control: a second full run wrote a byte-identical table. Committed as `Langston Design Asks/B_ENTRY_GATE_P7_KEY_BINDING_TABLE.tsv`; the same commit corrects `CURRENT_SETTINGS_REGISTRY.md` (snapshot throttle 1000 → 4000, read live from `module_constants` 2026-12-10) and refreshes the `GOVERNANCE_EXCEPTIONS` row. Whether the Dec 8 21:00Z → Dec 15 08:00Z span stays the first scorable r6 read, or moves one week, is put to Langston.
  - **Langston's ruling on the late table — an explicit OVERRIDE of a failed pre-registered condition, not a pass (msg `1580726285414572142`, 2026-12-10).** The condition *"graded only if the binding key table was committed before the span opened"* FAILED: `ef6f311b2` was committed 2026-12-10T23:17:03Z, **2 d 2 h 17 m after the span opened** (Dec 8 21:00Z). He overrode it, keeping Dec 8 21:00Z → Dec 15 08:00Z as the first scorable r6 span and `7170a7d9` at Dec 15 12:00Z, on three legs he re-derived himself at `fd51700ce`: (1) the builder is byte-identical at `62f88dc33` and head and carries the cut points (`:16`, 323/81), committed 2026-12-01T21:07:10Z; (2) the builder reads only 14:30→21:00Z (`:17-18`, `:24`) on the KD-144 dates, so it **cannot** read a row inside the overnight span — structural, not discipline; (3) the committed table is the builder's output: header and all 469 rows re-derived, 0 group and 0 rate mismatches, nearest-to-cut busy 326.25 and thin 79.69. The condition text in `7170a7d9` stands unedited; his override cites it. `a4d958c9` resolved against `ef6f311b2` (2026-12-10T23:25:25Z). **Successor test owed before close:** a non-author session re-runs the frozen builder with `--compare` against the committed table (asked of ANALYST Claude, msg `1580727280852799519`). Deadline is the snapshot table's retention: `data_lifecycle` `xstock_spot_ticker_snap.hot_retention_days` = 30 (set 2026-06-01, `b-new-47-restore`; swept by `server/scripts/b75-retention-sweep.ts:190`); oldest hot row measured 2026-11-10 00:00:00Z on 2026-12-10, so Dec 1 rows leave the hot table around Dec 31 (present at 2026-12-10: 272,893 rows in Dec 1 14:30-15:30Z alone).

**Step 11 disposition — Coltrane, 2026-11-25T10:49:15Z, exact `944ced995`:** P7 has a surviving home and remains open under `#1224`. Historical P6 and P8 remain unproved. **B-ENTRY-GATE increment D**, owned by CC-B in the same pre-sprint item 2 and `#1224`, is the home for additional prospective evidence. Step 1 scopes observation only. Any instrumentation proceeds through reviewed scope and pre-audit, implementation, code review, CI, deploy, a fixed Step 7 window and independent Step 8 reproduction. Kyle must explicitly amend or retire a historical criterion before data is collected under a prospective criterion intended to replace it.

- **P6 prospective plan to register:** Fix class, mode, whole-queue definition, window and all eligible cycles including zeros. Fix the denominator and the responses to insufficient coverage and failure. Dropping zero-cycle observations must fail verification.
- **P8 prospective plan to register:** Use one evaluation ID across opportunity, gate decision, queue-write call and durable success or failure. Require a terminal outcome for every eligible `inside_bar_reversal`, `reverse_impulse` and positive-control evaluation. Fix the window and the response to insufficient opportunities before collection. Suppressing or misordering a write must fail verification.

**KD-125, 2026-11-27 — prospective evidence approved.** Kyle approved increment D's prospective P6/P8 evidence for parent sign-off. The historical P6 whole-queue comparison and P8 opportunity-to-write conservation stay unproved. P7 remains open on #1224, with the independent December 1 12:00 UTC read and its existing continuation rule. The decision is recorded at `06f1e278c6529d457317acb394083ccb26d14be3` in `1-system-manual/pm/DECISIONS.md`.

The next eligible preparation is the governed registration for the four proposed Dec 7–10 sessions, using `B_ENTRY_GATE_INC_D_PRE_AUDIT.md` §Registration and retention and the reviewed Step 4 change list at `c24ca16fa`. Before collection, freeze the eligible ticks and scan intervals, the P6 per-class/mode whole-queue denominator with explicit zeroes and snapshot-lag limit, and the P8 watched and control strategy populations, terminal cutoff, and insufficient or failed outcomes. The proposed dates and any register write remain behind their existing clearance. Deployment remains at increment D Step 6 pending OLD's explicit release, ANALYST's governed Phase B handoff and the fresh serving-to-candidate and observation-window checks. Coltrane must reproduce the resulting evidence before Step 11 can sign off.

The declared-open governance exception remains `open` from its original timestamp. Both governance alerts remain active until actual Step-11 close. The next unrelated agreed work remains eligible while the P7 clock runs.

`REVIEWER: pushed progress report + registered parent close criteria and cited evidence · what other states are consistent with the proposed close? · HIT: registered P6 investigation/size proxy, live P8 conservation gap, P7 residual, and paper/live distinction · re-derived y`

`REVIEWER: claim-only · P8 retained-archive and RTB-write coverage · HIT: insertion trace precedes the upsert, and admitted archive emission is independent · re-derived y`

## 8. Governance files changed so far

Increment A (2026-11-10, landed on `migration/aws-supabase` 2026-11-14 at `1bb10641b`): scope, pre-audit, increment-A change list and Step-7 evidence, this progress report, BATCH_CATALOG.md, PHASE_HISTORY.md, SPRINT_TO_LIVE_PLAN.md, CC_B_SESSION_TASK_LIST.md, SYSTEM_MANUAL.md, SYSTEM_IMPACT_MAP.md, RUNNING_ISSUES.md, CHANGES_AND_FIXES.md, ADJUSTMENT_FRAMEWORK.md, ASSET_CLASS_ONBOARDING_WORKFLOW.md, DELETED_COMPONENTS_LOG.md, GOVERNANCE_EXCEPTIONS.md, Langston's MEMORY.md (its MEMORY.md and MEMORY_CC_B.md edits were not carried: stale by landing time).
Increment B (2026-11-14): increment-B change list, `Langston Design Asks/B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md` (items 6-7), this progress report, BATCH_CATALOG.md, PHASE_HISTORY.md, SPRINT_TO_LIVE_PLAN.md, CC_B_SESSION_TASK_LIST.md, SYSTEM_MANUAL.md, SYSTEM_IMPACT_MAP.md, RUNNING_ISSUES.md, CHANGES_AND_FIXES.md, ADJUSTMENT_FRAMEWORK.md, GOVERNANCE_EXCEPTIONS.md, MEMORY_CC_B.md, Langston's MEMORY.md. Ledger: §10.
Parent Step 10 (2026-11-24): this progress report, BATCH_CATALOG.md, PHASE_HISTORY.md, SPRINT_TO_LIVE_PLAN.md, CC_B_SESSION_TASK_LIST.md, SYSTEM_MANUAL.md, SYSTEM_IMPACT_MAP.md, RUNNING_ISSUES.md, CHANGES_AND_FIXES.md, ADJUSTMENT_FRAMEWORK.md, GOVERNANCE_EXCEPTIONS.md, shared MEMORY.md, MEMORY_CC_B.md and Coltrane's memory reference. Ledger: §11.

## 9. Tier ledger — increment A (2026-11-10)

CHANGE-CLASS: architecture

| # | document | verdict | one-line result |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | Added the open parent with increment-A delivery, evidence and increment-B remainder. |
| T1 | `PHASE_HISTORY.md` | ✅ | Added the plain-language increment-A result while naming the open parent. |
| T1 | active plan `SPRINT_TO_LIVE_PLAN.md` | ✅ | Updated both B-ENTRY-GATE plan representations to verified increment A and unlanded increment B. |
| T1 | `PHASE_19_PLAN.md` | N/A | B-ENTRY-GATE has no row in PHASE_19_PLAN; its authority is the active sprint plan. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_B.md` | ✅ | Recorded verified increment A, the UNVERIFIED drift cell and the Step-11/open-parent handoff. |
| T1 | batch `SCOPE` | ✅ | Existing architecture scope defines the two-increment parent and the fill-to-refresh contract. |
| T1 | batch `PRE_AUDIT` | ✅ | Existing pre-audit defines P1–P12, the split and registered session criteria. |
| T1 | `COMPLETION_REPORT` | ✅ | Created this progress report because the parent cannot truthfully close before increment B. |
| T1 | Observation column | ✅ | Increment A's full-session window is decided; increment B still owes its separately registered first-full-session read. |
| T1 | four session task lists | ✅ mine / N/A ×3 | Updated CC_B_SESSION_TASK_LIST.md; CC_A, CC_C and CC_INFRA lists are not mine. |
| T1 | Langston `/home/langston/MEMORY.md` | ✅ | Replaced the closed Formula Health mechanics line with increment-A state; loaded set fell 143108→143038 bytes. |
| T2 | `SYSTEM_MANUAL.md` | ✅ | Added the fill-time entry-window, paid-price economics, target and carrier contract. |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | Added the entry-gate components, consumers, class-row coupling and critical blast radius. |
| T2 | `RUNNING_ISSUES.md` | ✅ | Annotated `#1224` with verified increment A and the exact increment-B remainder. |
| T2 | `CHANGES_AND_FIXES.md` | ✅ | Registered the unbounded fill, stale economics, fabricated targets and restored diagnostics fix. |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | This batch changes no phase-level order; its existing sprint-plan row remains the authority. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | ✅ | Registered the three per-class entry-gate levers and their live/watch-only promotion rules. |
| T2 | `AUTHORITY_BASELINE.md` | N/A | Increment A changes trading admission, not constitutional authority or operator powers. |
| T2 | `STORAGE_POLICY.md` | N/A | The carrier uses existing signal_eval_archive storage and changes no retention or tier. |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | Reviewed the temporary 15-minute working list; this batch changes entry parity, not its calibration/reset assumptions. |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | ✅ | Added the learning that coupled required rows remain mandatory even when some consumers are watch-only. |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | No role, workflow gate or reusable build method changed. |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | Coltrane reviewed this shift, but no reviewer runtime, model, auth or read path changed. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | No stable crew or conduct rule changed. |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | No CLAUDE.md rule was added or materially changed. |
| T2 | `DELETED_COMPONENTS_LOG.md` | ✅ | The batch already records the three target fallbacks, dead premium and unreachable snapshot removals. |
| T2 | `MISTAKE_PATTERNS.md` | N/A | No MISTAKE trailer was written and the weekly pass did not run. |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | Updated the declared-open row from Step 7 to verified increment A and the parent-close condition. |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | No ack, resolve, routing or alert-lifecycle process changed. |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | No board field, column or ownership rule changed. |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | The daily model/feature check did not run in this governance turn. |

## 10. Tier ledger — increment B (2026-11-14)

CHANGE-CLASS: architecture

| # | document | verdict | one-line result |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | Added what increment B shipped and verified, and re-stated why the parent is open. |
| T1 | `PHASE_HISTORY.md` | ✅ | Added the plain-language increment-B entry. |
| T1 | active plan `SPRINT_TO_LIVE_PLAN.md` | ✅ | Row 2 of the CC-B list now names increment B live and the 11-20 read. |
| T1 | `PHASE_19_PLAN.md` | N/A | B-ENTRY-GATE has no row in PHASE_19_PLAN; the sprint plan is its authority. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_B.md` | ✅ | Updated my position block; the shared file sits 32 B under its 24,576 B cap, so no line was added there. |
| T1 | batch `SCOPE` | ✅ | Unchanged; objectives 2, 5-8, 11-12 are increment B's and are graded in §6. |
| T1 | batch `PRE_AUDIT` | ✅ | Unchanged; its increment-B addendum (r10-r13) defines P2, P6-P11. |
| T1 | `COMPLETION_REPORT` | ✅ | This progress report updated in place: §6 rewritten, §7 status, §8, §10. |
| T1 | four session task lists | ✅ mine / N/A ×3 | Updated CC_B_SESSION_TASK_LIST.md; CC_A, CC_C and CC_INFRA lists are not mine. |
| T1 | Langston `/home/langston/MEMORY.md` | ✅ | Replaced the increment-A line with one covering both increments; loaded set 143,407 → 143,394 B (ceiling 143,856). |
| T2 | `SYSTEM_MANUAL.md` | ✅ | Added the increment-B section and three SQE gate rows (InvalidTarget, EntryWindow, NetEVMissing). |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | Added increment-B bullets to the orchestrator, SQE and RTB entries (new columns, readers, couplings). |
| T2 | `RUNNING_ISSUES.md` | ✅ | Annotated `#1224` with increment B live, the 24 h result and the 11-20 home. |
| T2 | `CHANGES_AND_FIXES.md` | ✅ | Registered FIX-2026-11-13-A (gate after queue write, no live-price re-check, dead fail-open, ESM requires). |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | No phase-level order changed. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | ✅ | Registered `promotion_price_max_age_ms` and `rtb_plan_max_age_ms` and their absent-row-means-off rule. |
| T2 | `AUTHORITY_BASELINE.md` | N/A | Admission gating only; no constitutional authority or operator power changed. |
| T2 | `STORAGE_POLICY.md` | N/A | Two new columns on an existing queue table; no retention or tier changed. |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | Reviewed the 15-minute working list; increment B touches no VTS path. |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A | No new onboarding learning; the per-class promotion row follows increment A's coupled-row learning. |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | No role or gate changed. |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | No reviewer runtime, model, auth or read path changed. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | No stable rule changed. |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | No CLAUDE.md rule changed. |
| T2 | `DELETED_COMPONENTS_LOG.md` | N/A | Increment B removes no module, function, route or type: the SQE's fail-open branch was replaced in place by the `NetEVMissing` refusal (`d37269559`), and the three `require()` calls became imports. |
| T2 | `MISTAKE_PATTERNS.md` | N/A | Three `MISTAKE: wrong-object` trailers written (`7d1ab3919`, `d59215892`, `0c4a50402`) for CC-A's weekly pass; wrong-object is already §13 item 1. |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | Re-justified the open row for the 11-20 read and recorded that this report was stranded on a side branch until `1bb10641b`. |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | No alert process changed. |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | No board field or rule changed. |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | The daily check did not run in this turn. |

## 11. Tier ledger — parent Step 10 (2026-11-24, corrected 2026-11-25)

CHANGE-CLASS: architecture

| # | document | verdict | one-line result |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | Reconciled all three increments, the final evidence, and the Step-11-only remainder. |
| T1 | `PHASE_HISTORY.md` | ✅ | Added the parent verification result and preserved Step 11 as the remaining close gate. |
| T1 | active plan `SPRINT_TO_LIVE_PLAN.md` | ✅ | Records the deployed increments, open Step-11 evidence gates and increment D's place under the existing slot. |
| T1 | `PHASE_19_PLAN.md` | N/A | B-ENTRY-GATE has no row in PHASE_19_PLAN; its authority is the active sprint plan. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_B.md` | ✅ | Added the settled entry contract to shared memory and advanced NEW's position to Step 11. |
| T1 | batch `SCOPE` | ✅ | The existing architecture scope still defines the parent objectives graded in §6b. |
| T1 | batch `PRE_AUDIT` | ✅ | The existing pre-audit still defines the split, registered observations, and reviewed safe dispositions. |
| T1 | `COMPLETION_REPORT` | ✅ | Updated this progress report in place; Step 11 owns its required rename and final completion gate. |
| T1 | Observation column | ✅ | P6/P8 historical criteria remain unproved, increment D is placed for prospective evidence, and P7 is armed for December 1. See §7. |
| T1 | four session task lists | ✅ mine / N/A ×3 | Updated CC_B_SESSION_TASK_LIST.md with Step-11 disposition and increment D; CC_A, CC_C and CC_INFRA lists are not mine. |
| T1 | Coltrane memory store (reviewer-shift substitute for Langston `MEMORY.md`) | ✅ | Recorded the exact verified contract and the completion record a future review should use. |
| T2 | `SYSTEM_MANUAL.md` | ✅ | Added increment C's class-specific birth enforcement, final promotion-age values, and verified boundary. |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | Added increment C's resolver, per-class setting coupling, promotion ceiling, and final report pointer. |
| T2 | `RUNNING_ISSUES.md` | ✅ | Updated open #1224 with the three deployed increments, the P7 check, and increment D's placed P6/P8 evidence work. |
| T2 | `CHANGES_AND_FIXES.md` | ✅ | Added the class-coupling risk and increment-C fix that prevented an unread crypto arm from being switched live. |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | The batch changes no phase-level order; its Kyle-locked sprint-plan position is unchanged. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | ✅ | Updated the live birth-switch and promotion-age levers for both classes from the ten-row live population. |
| T2 | `AUTHORITY_BASELINE.md` | N/A | The batch changes trading admission and settings, not constitutional authority or operator powers. |
| T2 | `STORAGE_POLICY.md` | N/A | The batch changes existing settings and queue fields but no retention period or storage tier. |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | The temporary 15-minute working list was reviewed; increment C changes no VTS path or calibration assumption. |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A | No new onboarding learning emerged beyond increment A's already-recorded coupled-row rule. |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | No role, workflow gate, or reusable build method changed. |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | Coltrane reviewed this shift, but no reviewer model, runtime, authorization, or read path changed. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | No stable crew or conduct rule changed. |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | No CLAUDE.md rule was added or materially changed. |
| T2 | `DELETED_COMPONENTS_LOG.md` | ✅ | Re-read the existing increment-A removal record; increments B and C remove no further component. |
| T2 | `MISTAKE_PATTERNS.md` | N/A | No MISTAKE trailer was written and the weekly pass did not run in this governance turn. |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | Restored the declared-open row at its original open-since time. Retire at Step-11 close and resolve both governance alerts with evidence. |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | Alert state changes follow the existing resolve-after-evidence contract and change no process. |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | The card moved to an existing Governance column; no board field, column, or ownership rule changed. |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | The daily model and feature check did not run in this governance turn. |
