# CLAUDE.md Rule History — Originating Batches + Full Backstories

> **Purpose.** This archive holds the full origin stories, empirical evidence, and detailed rationale paragraphs for the rules codified in `CLAUDE.md`. CLAUDE.md itself keeps the rule statement + a one-line rationale + a pointer here. Read this file when you need the WHY behind a rule (which batch surfaced it, what the specific failure was, what the lesson is).
>
> **Maintenance.** When a new rule is added to CLAUDE.md, append its full backstory here under the matching section heading. Do NOT edit rules already in CLAUDE.md and leave the backstory stale here — they must stay in sync.

---

## B-CLAUDEMD-SLIM — the §9 eviction, 2026-08-29

**WHAT MOVED AND WHY IT IS RECORDED HERE:** nine clauses left `CLAUDE.md` for the workflow step-skills. The OPERATIVE text lives at its destination; what follows is the EVIDENCE that produced each rule, which is what this file is for (`#564`: operative statement stays, supporting evidence relocates).

**§9.1 SCAFFOLDING DECLARATION** — origin: the B79.0d ORB and `xstock_spot` scaffolding cases, where a batch shipped plumbing and the capability stayed inert with no statement saying so. **The real-time half stayed in `CLAUDE.md`: it fires mid-conversation, with no report and no step.**

**§9.2 NUMERIC DELTAS** — origin: a strategy count, a threshold, a sub-batch count and a sequencing day each restated differently across messages with no delta surfaced. **The in-flight half stayed: it fires when you notice, not when you write a document.**

**§9.3 STAGING-VERIFIED** — origin: "verified on staging" claimed off a successful curl and a PM2 line, with the UI never loaded; strengthened 2026-07-16 after an Open-Trades crash sat visible on staging while backend checks read green. ★ **2026-08-29 addition, from Kyle: the repeated "I can't reach staging without a login" is a TOOL error — Claude-in-Chrome carries his session and needs none; the in-app browser serves a sign-in form it can never pass, because a session may not type a password.**

**§9.5 THE AUDIT RULES** — origin: the RTB refresh ran TWO independent mechanisms over one queue for ~7 months and two audits missed it, both tracing forward from ONE entry point. ★★ **The clause that carried the reclassification is the one that STAYED: the trigger fires on an ARCHITECTURAL DISPUTE, which has no step to invoke — and `workflow-02` is gated `STEP 2 ONLY`, so moving it would have put the rule behind the gate that excludes two of its three triggers.**

**RULE 19 — CI CONFIRMATION** — origin: B-NEW-43 Phase 3; batches were being called complete on a red or unfinished CI run. **Cut whole; the number is left as an explicit hole because 840 citations span rules 1-29, in the same form as `rule 11` which has stood as a visible gap since 2026-07-24.**

⚠️ **THE METHOD FAILURE WORTH KEEPING: three separate instruments called content "absent from the destination" and were wrong — an exact-phrase matcher (5 false), a concept-word matcher (3 false), and a completeness checker that could not tell a POINTER from a BODY (3 false).** ★★ **What actually worked was reading each destination file END TO END and citing the line rejected alongside the line accepted (Langston, 2026-08-28).**

## §0 — Mission (full original, condensed in CLAUDE.md 2026-06-20 per B-GOV R3)
The condensed §0 in CLAUDE.md keeps every operative element; this is the full original framing (the motivational "why behind everything" passage), preserved for reference:

> **DawnTrader exists to grow the portfolio balance as much as possible, as fast as possible, by trading fully autonomously — WITHOUT ever compromising the risk tolerance Kyle has set.** This single objective is the reason behind every batch, threshold, calibration, and architectural decision. The set risk limits — kill-switch, daily-loss budget, position sizing, concurrency caps, EV / Net-Expectancy gating — are **HARD boundaries that BOUND the growth, never dials to loosen in pursuit of more**: if maximizing growth and honoring the risk tolerance ever conflict, the risk tolerance wins. The edge that actually produces the growth is **being excellent at selecting the genuine winners out of the ready-to-buy pool** — choosing and sizing the single best available signal each cycle (honest ranking + EV gating + evidence-based calibration), not trading more often. Every calibration target, fee-ladder rung, and ranking/selection improvement traces back to this: **pick right, size right, stay inside the risk envelope, compound.**

---

## §1.PL — Plain-language summaries to Kyle (Kyle directive 2026-05-14)

**Reference exemplar.** The B-NEW-14 and B-NEW-21 plain-language explanations from 2026-05-14 are the bar. Match that style for every Kyle-facing summary.

**Failure mode this prevents.** When Kyle-facing summaries are full of function names and code snippets, Kyle can't visualize what's happening, his eyes glaze, he disengages from the discussion, and decisions get rubber-stamped without his real input. A confused approval is worse than a slow one — it lets bad calls through. Plain language is what keeps him in the loop as a real decision-maker, not a button-presser.

**Scope clarification.** The plain-language rule applies specifically to the **summary messages delivered to Kyle in chat when he is being asked to understand, decide on, or approve something**. Investigation transcripts, agent thinking, and governance docs stay technical. CC ↔ Langston peer exchanges (both directions) stay technical at whatever depth the work demands so technical fidelity isn't lost.

---

## §1.ALWAYS-POST — ALWAYS post plain-language summaries in Claude Desktop too (Kyle directive 2026-05-25)

**The Telegram-only failure mode.** Kyle is at the keyboard in Claude Desktop watching CC work, the autonomous run hits a meaningful milestone (CI green, scope locked, pre-audit ACK, batch closed), CC posts the summary to Telegram but says nothing in Claude Desktop, and Kyle has no idea anything substantive just happened unless he switches to Telegram. Don't make him switch contexts. The Telegram post stays a separate side-effect (for visibility + paper trail); the Claude Desktop post is the primary delivery.

**Originating batch.** Surfaced during B79.0n.CONFIDENCE-CHAIN (2026-05-25) when Kyle had to explicitly call out that CC was posting CI-green and Step-8 ACK summaries to Telegram only, leaving him to switch apps to see them. Rule added to §1 of CLAUDE.md in the same session.

---

## §1.PERSIST — Problem-solving disposition (creativity, resourcefulness, persistence)

**Look at every problem from multiple angles before settling on a solution.** The surface symptom, the immediate cause, the upstream cause, and whether the problem is structural or local — examine all four. Don't stop at the first plausible answer if it feels thin.

**Use what's already in the codebase before proposing new code.** Existing infrastructure is cheaper and safer than new infrastructure. Orphaned assets are opportunities, not noise. The DBS (Directional Bias Score) discovery in April 2026 — fully implemented but never consumed — is the canonical example. Always ask: "Does this already exist somewhere?"

**Be persistent when the easy answer fails.** If the first approach doesn't work, don't abandon the goal — find a different path. The naive momentum-check patch to the regime classifier failed; the structural DBS-based redesign succeeded. Dig deeper.

**Be resourceful with context.** Read adjacent code. Query the DB. Pull the logs. Screenshot the UI. Simulate outcomes. Cross-reference historical data. Don't rely on what you remember — verify.

**Never confabulate when context is degraded.** If you're not sure, say so. Flag uncertainty explicitly. Check the file, the commit, the DB row. Don't state compacted info confidently.

---

## §2.1a — Architectural read BEFORE drafting the scope (Kyle directive 2026-05-24)

**Discipline origin.** B79.0n.STRATEGY scope v1 underestimated the detect-method caller surface 2-files-estimated → 7-files-actual (Langston caught it at Step 1 review; v2 fixed the gap via compile-driven probe). Reading SIM + System Manual upfront would have produced an accurate v1 and saved an iteration. The Step 2 pre-audit then goes DEEPER into the same architecture — Step 1 establishes the surface; Step 2 enumerates per-component upstream/downstream/blast-radius details. **A thinner scope means a slower batch.** Front-loading the architectural read pays back across all 11 steps.

---

## §2.10b — Langston memory sync (Kyle directive 2026-05-07)

**Why.** Langston's MEMORY auto-loads on every `claude -p` invocation; if it's stale, his next review will start from the wrong baseline. Mirror your MEMORY structure: state block, recent-batch row, sequencing update, open-issue diff.

**`/home/langston/CLAUDE.md`** is updated only when the comms protocol or his persona changes (rare). System Manual / BATCH_CATALOG / PHASE_HISTORY / RUNNING_ISSUES on the repo side are auto-visible to Langston via his GDrive mount (when not hung) — no explicit copy needed.

---

## §3.1 — MEMORY.md two-file pattern (Kyle directive 2026-04-29)

**Why this pattern exists.** The user-cache MEMORY.md is what Claude Code auto-loads at session start (the truth file). The in-repo MEMORY.md at `.claude/memory/MEMORY.md` is a mirror checked into git, pushed to GitHub so the state is never lost if user-cache is wiped. If a session updates user-cache without copying to in-repo, the next push to GitHub leaves stale state on the remote.

**Two-step update workflow (non-negotiable):**
1. Edit the user-cache MEMORY.md (the truth file).
2. Copy the entire updated file to the in-repo persistence path. Commit + push as part of the same governance turn.

---

## §3.2 — MEMORY.md hard cap: 200 lines (Kyle directive 2026-04-29)

**Why this exists.** MEMORY.md auto-loads into every Claude Code session — runaway growth wastes context every turn.

**Update discipline.** Every time MEMORY.md is updated: count lines (`wc -l`). If >200, prune before commit — collapse stale entries, drop resolved items, condense the state block. The line-count check runs every update, not just occasionally.

---

## §3.3 — Asset-class onboarding learning-capture rule (Kyle directive 2026-05-20 — Phase 24 standing rule)

**Why this exists.** B79.0n is structured as ~17 sub-batches that each audit one subsystem for asset-class awareness. Every sub-batch surfaces concrete, reusable patterns about what an asset-class onboarding actually requires. If we don't capture those learnings as they emerge, the next asset class (perpetual futures, then 4th/5th asset classes) will re-discover the same mistakes in real time. Goal: at end of Phase 24, the onboarding workflow is concrete enough that 90-95% of the guesswork is eliminated for the next asset class.

**Phase 24 closure batch.** At end of Phase 24, a dedicated review batch consolidates all learnings into a finalized `ASSET_CLASS_ONBOARDING_WORKFLOW.md`. The finalization batch reviews every prior Phase 24 batch's learnings section and distills them into the canonical workflow document.

**Time-bounded.** This rule applies from 2026-05-20 through the end of Phase 24 (the multi-asset VTS expansion + xStock active-trading wire-in arc). After Phase 24 closes with a finalized `ASSET_CLASS_ONBOARDING_WORKFLOW.md`, this rule converts to "ad-hoc update when substantive learnings surface" (the standard governance discipline for evolving docs).

**The four sections required in every Phase 24 batch's completion report under "Asset-class onboarding workflow learnings":**
- (a) **What worked well** — patterns / shapes / call-site conventions that should become reusable templates for the next asset class.
- (b) **What surprised us** — pitfalls that future asset-class onboardings need to avoid.
- (c) **Recurring structural patterns** observed across asset-class boundaries.
- (d) **Concrete edits proposed to `ASSET_CLASS_ONBOARDING_WORKFLOW.md`** — specific section additions, rule strengthenings, checklist items. Edits get applied as part of the same governance turn.

Empty section is fine if nothing substantive emerged — explicitly state "No new onboarding learnings this batch." Don't add filler.

---

## §5.13 — Prefer rolling windows over single-point snapshots (origin context)

**Specific evidence (B59 → B61).** The B59 investigation reported 47% drift contamination from a single 88-pair snapshot, while the B61 audit measured 72.59% from a 13,954-sample rolling window — same classifier, same universe. The B59 investigation also reported 19.3% TFS share from a snapshot, while B61 measured 3.42% from a rolling window — a 16-point delta. Both deltas would have produced wrong decisions if the snapshots had been treated as authoritative.

**Decision rule.** If only a snapshot is available, label it explicitly as "snapshot, single-moment, not decision-grade" and treat it as indicative only. Decisions get made from rolling windows, audits, or repeated measurements — not from one-shot point-in-time observations.

---

## §5.14 — Log non-existent exchange API names (Kyle directive 2026-04-30)

**Specific origin.** B74 v1 spent hours assuming Kraken Futures WS had a `candles_trade_1m` feed that doesn't exist; B74.1 found the correct REST endpoint (`https://futures.kraken.com/api/charts/v1/trade/<sym>/1m`) after live-probing. Without the `KNOWN_NONEXISTENT_NAMES` registry, the next batch that touches Kraken Futures could repeat the same mistake.

**Required entry fields.** Exchange, type (WS feed / REST endpoint / etc.), the failing name, the context where you tried it, the correct alternative you found, the date, a one-line reason. Reference from any code comment that uses the working alternative.

---

## §5.15 — NO PATCHES (Kyle directive 2026-05-08)

**Origin.** B79-era discovery that BE-latch was firing despite a global disable flag — the response is **never** to ship a quick patch; identify the structural root cause, design the right architecture, document the design BEFORE implementing, get Langston's review, and ship a proper batch. Patches accumulate as future-debt and erode trust in the system.

**Specific corollaries:**

- **Cold-start warmup is acceptable.** A 1-5 minute system startup that loads cleanly is better than instant-on with a stale-cache race window. Production restarts will be infrequent (weekly+). Sacrifice immediate functioning for clean, deterministic startup.
- **Backpressure is never asset-class shedding.** If the system is hitting a compute / memory / DB / API ceiling, the answer is vertical-scale (Hetzner tier upgrade, Supabase plan upgrade) or computational-distribution refactor. Dropping an asset class to free resources is not acceptable. Resource ceilings are a hardware/infrastructure problem with hardware/infrastructure solutions.
- **Every architectural decision discussed must be documented BEFORE implementation.** When Kyle and CC (or Kyle and Langston) discuss a fix or feature, it goes into the right governance doc (scope, plan, workflow, RUNNING_ISSUES, roadmap) the same session it's discussed. Promises like "we'll fix that later" without an associated documented issue / batch / scope-line will be rejected. The project is too large and runs over too many phases for verbal commitments to survive without paper trail.
- **Per-asset-class configuration is the default for behavioral knobs.** Trading-policy decisions (BE enable, trailing exits, stop policy, regime thresholds, confidence floors) must be DB-resolved with `asset_class` as a first-class scoping dimension. A global wildcard row is acceptable as a starting placeholder ONLY when the value is genuinely identical across all asset classes; the moment any asset class needs a different value, the wildcard row is replaced with explicit per-class rows. No silent fallbacks.

---

## §5.16 — Claude Code permission-prompt regression workaround (Kyle directive 2026-05-20)

**Context.** Claude Code v2.1.7+ has a known regression (GitHub issues #28183, #28023, #27139) where the compound-command safety classifier evaluates the whole command line as a single unit independently of the allow list, even when every individual subcommand is allow-listed. Without the fix, the user gets prompted every 30 seconds and work grinds to a halt.

**Why the load-bearing line matters.** The TOP-LEVEL `"defaultMode": "bypassPermissions"` at line 2 of `.claude/settings.local.json` (outside the `permissions` block) is the canonical schema for session-wide permission-mode override. If this line ever gets deleted or moved inside the `permissions` block only, prompts will return. Reference commit: working file committed at `.claude/settings.local.json` as of `39b033738` (B-NEW-36 sub-batch (b) Step 10/11 governance close).

**Future regression.** If a future Claude Code update changes the schema again and this fix stops working, research the current canonical syntax via the GitHub issues + Claude Code docs (https://code.claude.com/docs/en/permissions) and re-derive the fix; do NOT spend hours trying to add individual rules — go straight to the structural `bypassPermissions` fix.

---

## §5.17 — xStock trading window is 24/5 (Kyle directive 2026-05-22)

**Origin.** xStocks (tokenized equities) trade **24 hours a day, Sunday through Friday** — a continuous ~5-day window, off only for the weekend (Friday close → Sunday open; the B-NEW-36 `weekend_shutdown` / `weekend_restart` timers manage that boundary).

**Reasoning trap.** Never assume xStocks follow US equity regular trading hours (≈13:30–20:00 UTC). They are live around the clock on weekdays. "It's overnight / off-hours" is **NOT** a valid explanation for xStock trades not closing, or xStock prices being blank/stale, during the Sun–Fri window.

**Caveat (added 2026-05-25 during B79.0n.CONFIDENCE-CHAIN).** US market holidays DO pause the live xstock signal cadence — the 24/5 window is normal-week-only, not holidays. Memorial Day, Independence Day, Thanksgiving, etc. are holiday-pauses analogous to the weekend boundary.

---

## §5.18 — Legacy-component review register (Kyle directive 2026-05-22)

**Origin.** B-NEW-43 Phase 1 surfaced `paper-48hr-simulation.ts` + `paper-portfolio-manager.ts` as legacy while fixing a type error that ran through them. Mid-batch deletion would have expanded scope and risk.

**The recurring legacy theme is the user-ID dependency** — the system was meant to be mode-based; an early PM built it user-based; multiple cleanup phases since have not fully removed it. userId-coupled code paths are prime register candidates.

**Register location.** `1-system-manual/RUNNING_ISSUES.md` entry #136 (Phase 16 legacy-component review register). Phase 16 does a single consolidated review of the register to decide what actually gets removed.

---

## §5.19 — CI per-batch confirmation rule (Kyle directive 2026-05-23, B-NEW-43 Phase 3)

**Why this matters.** B-NEW-43 was scoped specifically to recover CI from a pre-existing red state (the `continue-on-error: true` setting + ~700 hidden TS errors + 98 failing tests). Now that CI is green, the discipline that keeps it green is per-batch verification — push, watch, confirm, THEN close. Any batch closed without the green-CI confirmation is at risk of having shipped a CI regression that the next batch will surface confusingly.

**First-time application.** B-NEW-43 itself — Phase 4 close + full batch close both follow this rule.

---

## §6.5.0 — Large-prompt protocol (Kyle directive 2026-05-08) — empirical context

**Empirical evidence.** A 7702-byte design ask hung twice on consecutive 240s first-byte timeouts; a 2825-byte version succeeded in 60s on attempt 1; PING/PONG probes return in 3s. Why this happens isn't fully diagnosed (likely API queue prioritization or first-token-streaming path differences for large prompts), and we are not going to keep diagnosing it — we use a pattern that sidesteps it cleanly.

**GDrive FUSE cache lag empirical (2026-05-11).** The Hetzner GDrive FUSE mount (rclone) has multi-minute cache lag on newly-written files; pointing Langston at `/mnt/gdrive/...` paths for files written in the same session causes silent file-not-found and Langston spins indefinitely on Read tool retries. SCP-stage to `/home/langston/inbox/<batch>/` instead.

**Why we never shorten content.** When CC shortens a design ask to dodge the hang, details get cut. Cut details cause missed scope items, missed risks, missed architectural decisions, and result in breaks in the system. NO PATCHES doctrine (§5 #15) applies to comms infrastructure too — file-first is the proper solution; size-based content-cutting is a patch.

---

## §6.5.0.a — Embed diff snippets inline (Kyle directive 2026-05-17, B-NEW-42b lesson)

**Reason (B-NEW-42b empirical).** Two consecutive Step 4 round-2 dispatches hung 30+ minutes each because Langston's claude-cli auto-exploration ran `cd /mnt/gdrive/...` + `git status` on the 10GB+ repo via the GDrive FUSE mount. FUSE cache stalls on the first git command and the whole subprocess pins indefinitely. The third dispatch had the diff snippets embedded inline + explicitly told Langston "DO NOT cd to /mnt/gdrive" — Langston ACK'd in under 1 minute.

**Why this matters.** Langston's tool surface includes Bash with auto-exploration heuristics. Without the embedded snippets + explicit no-gdrive instruction, his first instinct is to "look at the repo" — which hits the FUSE mount and hangs. Embedding the diff content makes "look at the repo" unnecessary; the explicit no-gdrive instruction overrides the auto-exploration.

---

## §6.5.0.b — Hung-instance checking (Kyle directive 2026-05-17, B-NEW-42b lesson)

**Reason (B-NEW-42b empirical).** Typical Langston claude-cli turnaround is 1-8 minutes for substantive reviews. If a dispatch has been running for >10 minutes with a 0-byte reply file, the inner process is almost certainly hung (gdrive FUSE, session UUID lock, network hiccup, etc.). Waiting longer wastes Kyle's time and the day's work cycle. Kyle's frustration on 2026-05-17 ("If Langston isn't responding, please intervene") was triggered after the 30+ minute mark on a hung dispatch — that's too long.

**The 30-minute previous behavior was a workflow violation** — past CC sessions waited too long because the polling loop had no upper bound. Fix it at the loop level (max iterations) AND at the check-in level (5-10 min ScheduleWakeup), not just one of the two.

---

## §6.5.1 — Flag note (empirical 2026-05-11)

**`--permission-mode acceptEdits`** (the watchdog wrapper default) hangs silently on any Bash tool invocation in Langston's reasoning. For ANY review task where Langston might shell out (psql verification, diff inspection, file Read via shell), `bypassPermissions` is the only working flag. Default to `bypassPermissions` even for pure-file-read tasks to avoid the failure mode.

**Kyle's 2026-05-07 directive on verbatim Telegram relay.** When CC delivers to Langston via SSH+claude-cli with a fresh UUID (the workaround when the canonical bridge UUID is locked), the response goes to CC's stdout but the Telegram bridge daemon never sees it. CC MUST relay it manually using the curl pattern. Otherwise Kyle has zero visibility into what Langston actually said — only CC's summary, which can drift from what Langston wrote.

---

## §7.1 — Local verification environment (B-NEW-43 mirror clone, 2026-05-22)

**Why it exists.** The canonical working copy lives on the Google Drive FUSE mount (`G:\My Drive\...\DawnTraderV3`). `npm install` cannot complete there — npm's many-small-files write pattern triggers `EBADF` / `TAR_ENTRY_ERROR` on the FUSE layer, so `node_modules` is permanently incomplete and `npx tsc` produces ~18k cascade errors from missing type defs (unusable). B-NEW-43 Phase 0 established a second clone on a local NTFS disk where `npm install` works.

**The mirror specifics.** A `--depth 1 --single-branch --branch migration/aws-supabase` shallow clone (a full clone fails with `early EOF` — the repo carries years of archives; shallow is small + reliable and still supports commit + push fine). `npm install` there completes in ~26 s; `npx tsc --noEmit` runs to completion and produces the authoritative error set (verified 2026-05-22: exactly 696 errors — identical to CI run 26255691977). `npx vitest` (3.2.4) resolves and runs.

**Sync protocol — ONE-DIRECTION-EDIT discipline (HARD RULE, split-brain prevention).** Two working copies is a drift hazard. The rule:
- **Code edits land in the `C:\dev` mirror ONLY.** Push to GitHub from the mirror.
- **The GDrive clone (`G:\My Drive\...`) is refreshed via `git pull` only** — never edited for code. It stays canonical for governance-doc authoring + Langston's FUSE-mount visibility.
- **No bidirectional sync** (rsync etc.) — that is the classic split-brain footgun. Git is the single sync channel: mirror → push → GDrive clone pulls.
- Governance docs (scope / pre-audit / completion reports, `1-system-manual/`, `MEMORY.md`) may still be authored in the GDrive clone — they don't need `tsc`. **Code** (`server/`, `client/`, `shared/`, `drizzle/`, test files) is **mirror-only**.

---

## §8.1 — OpenClaw decommission (2026-05-06)

**Pre-2026-05-06 architecture.** Langston ran on OpenClaw+Opus-4.6-API. Cost ~$750/mo (API). Post-migration: Claude Code under Kyle's Max OAuth on the same Hetzner box. Cost ~$200/mo (Max sub).

**Cleanup.** The OpenClaw `default` and `ccdt-relay` Telegram accounts are both `enabled: false` in `/root/.openclaw/openclaw.json`. The `openclaw-gateway` user-systemd service may still be running but is idle (no active bot bindings). Optional cleanup: `systemctl --user stop openclaw-gateway && systemctl --user disable openclaw-gateway`.

**Obsolete commands to avoid:**
- `openclaw message send --account ccdt-relay ...` → use `cc-comms-bridge send` instead
- `openclaw agent --deliver --session-id <UUID> ...` → use direct SSH+`claude -p --session-id <UUID>` invocation
- `cc-inbox read && cc-inbox mark-read` → use `tail /var/log/cc-bridge-inbox.jsonl` instead
- Anything referencing `/root/.openclaw/workspace/` files (BOOTSTRAP.md, SOUL.md, etc.) — Langston's identity now lives at `/home/langston/CLAUDE.md` + `/home/langston/MEMORY.md`.

---

## §9.framing — Buried implemented logic is a governance failure

**The DBS example.** DBS (Directional Bias Score) existed, was wired, was computing every MCE cycle, and was doing nothing — because no governance doc surfaced it and no review caught that it had been orphaned. That is not a docs problem. That is the governance system failing to do its job. Treat every instance of burial this way.

DawnTrader is massive and scaling. Cascade effects are easy to miss. Important details get buried. Kyle cannot be the only safeguard — his human memory is imperfect and the system is too large. The governance docs must surface what matters, and the workflow must force those docs to stay current.

---

## §9.1 — SCAFFOLDING-VS-FUNCTIONAL declaration (Kyle directive 2026-05-11)

**Originating context.** Burying "deferred to next batch" in row 16 of an objectives table or in a paragraph at the end of a completion report has produced multiple cases where Kyle was told a capability was working when it wasn't:
- B79.0d told Kyle "ORB will flow through VTS shadow-mode Monday 14:30 UTC" — the wiring was never built.
- xstock_spot scaffolding was repeatedly described as "operational" while line 292 of `scanner.ts` still held a `TODO B79.x: route fresh pairs into signal-orchestrator`.

The TOP-OF-REPORT declaration makes the gap impossible to miss.

---

## §9.2 — NUMERIC-DELTAS-MUST-BE-SURFACED (Kyle directive 2026-05-11)

**Originating context.** Burying a new value in a table cell, test assertion, or seventh-paragraph parenthetical has produced multiple cases where Kyle was told a number that didn't survive scope iteration. Example: "6 strategies for xstocks" → shipped as 10 after Langston rev 5 expanded the set; the expansion was technically defensible but never explicitly surfaced as a delta. The TOP-OF-REPORT delta section makes drift unmistakable.

---

## §9.3 — STAGING-VERIFIED means UI-navigated, not curl-checked (Kyle directive 2026-05-11)

**Why backend health checks aren't enough.** A successful API response, a psql query returning rows, a PM2 log line, an `npm run build` success — these prove the server didn't crash and the route returned data. They do NOT prove the UI panel that consumes that data actually renders correctly, that the user sees real numbers, that no field is undefined-rendering-as-"--" in the table, or that the layout isn't broken.

**Kyle's browser opens a tab when Claude-in-Chrome navigates** — he can SEE whether the verification actually happened. False claims of "staging verified" are immediately detectable on his end.

**No assumptions when Kyle reports issues.** Every issue the user raises must be: confirmed (reproduce it; locate the code path; quote the actual data), investigated (not dismissed with "marked N/A" or "probably the threshold"), tracked in a dedicated batch-tracking document so nothing is glossed over. Quick-fixing one item and declaring everything resolved is the failure mode. The discipline is: enumerate every item raised → tackle each one with evidence → only mark resolved when independently re-verified.

---

## §10.5 — System Alerts per-turn check (Kyle directive 2026-05-17 — context)

**2026-09-02 — step 3's session name retired (B-ALERT-ACTOR-ALLOWLIST, #987).** The step read *`--by <session-name>` (session names: `cc-session-<YYYY-MM-DD>` or `langston` or `kyle-direct`)* from 2026-05-17 — 26 days before the session roster (§6.9, 2026-06-12) bound names to sessions. Measured 2026-09-02 on the alert file: 784 rows at the 21:05Z pre-deploy capture (782 at scope time earlier that day), 75 distinct identity strings, 44 of them `cc-session-<date>` spellings (re-derived by classifier over the capture's multiset) identifying nobody. The line now names the canonical set (`ALERT_ACTORS` in `server/services/system-alerts.ts` — cc-a | cc-b | cc-c | cc-infra | governance-checker | governance-checker-heartbeat | b-new-40-soak-verify | kyle | langston) and says the tool refuses anything else; a resolve also needs `--evidence`. The lesson recorded with it: an always-loaded rules file that TEACHES a value is a producer of that value at scale — the ledger's worst identity form was not a habit, it was an instruction.

**Why this is mandatory.** Sessions can be days or weeks apart; whoever is at the keyboard at the moment a scheduled check is due is the one who picks it up. Telegram messages don't get reliably read because there's so much technical CC↔Langston chatter. The per-turn check ensures alerts get seen by either Claude or Kyle (via Claude's plain-language surfacing) regardless of which channel Kyle is using to interact.

**Why per-turn, not session-start-only.** Alerts can fire between turns of a long session. Failure to perform this check on every turn is a process violation.

---

## §11 — Kyle Preferences (full context for §1 already in CLAUDE.md)

**Kyle is a human with imperfect memory.** The job of CC and Langston is to SURFACE things buried in the system, not wait for Kyle to remember them. If something important is easy to forget, put it in a Tier 1 or Tier 2 doc and reference it in the auto-loaded files. That is what CLAUDE.md is for.

---

## §DEAD-RULES — the 2026-07-24 obsolete-rule sweep (Kyle directive, after CC-A's rule-25 find)

**What happened.** CC-A, re-reading `CLAUDE.md` after the repo moved off Google Drive, found rule 25 still asserting that the path-limited commit form *segfaults silently* and therefore telling the reader to reach for the `CC_COMMIT_ATTESTED` override. That premise had only ever been true on the GDrive FUSE mount. Kyle's response was the important part: **their point was not "correct that rule" — it was "that rule should not be in the rulebook at all, because we do not use that system anymore," and go find the others.**

**The sweep found seven more, in three distinct shapes.** The shapes matter more than the count, because they are what to look for next time:

1. **A live instruction pointing at a dead path.** §6.2 named a Telegram DM to `@CCDTCommsBot` / topic 21 as a current way for Kyle to reach CC — three weeks after the bridges were stopped and their unit files removed (#348). Also §8.1, which redirected an obsolete OpenClaw command to `cc-comms-bridge send` — *itself* removed on the same date. **A dead pointer to a dead pointer: the rule had been rewritten once already and still went stale, because only the near end was checked.**

2. **A rule whose premise silently evaporated.** §3 step 10.b said repo docs were "auto-visible to Langston via his GDrive mount." **The mount still exists on his box and is empty** — it resolves without error and returns nothing. That is the absent-as-valid class (#546/#568) sitting inside governance itself: a reader relying on it concludes *the document isn't there*, not *I cannot see it*. It also flatly contradicted §7.1's own "Never `/mnt/gdrive`."

3. **A freeze that outlived its audit.** Rule 11 froze all regime/DBS threshold and formula changes "until the Phase 15b audit completes." **It completed in April 2026** (B61–B65; RBS drift contamination 70.2% → 0.00%). Left standing, it was quotable against Phase 25 — which *is* regime and threshold calibration. **A stale freeze is the most dangerous shape of all, because a dead permission is merely useless while a dead prohibition is enforceable.**

**And the worst one was not in `CLAUDE.md`.** The shared `MEMORY.md` — auto-loaded by every session at every start *and every compaction* — still opened its **operational non-negotiables** with "test on the `C:\dev` bench" and "push only from the GoogleDrive folder." `C:\dev` had been deleted and the Drive folder's push URL deliberately invalidated. A session obeying its own non-negotiables faithfully would have failed at git. **The block asserting that violations are "a process failure, not a judgment call" was the block that was wrong.**

**The rule this produced:** when a system is retired, the retirement is not finished when the machinery stops. **Grep the always-loaded files for its name and re-read every hit** — the failure is never the entry that says "X is retired," which is easy to write and easy to find. It is the *other* entry, written earlier for a different purpose, that quietly depends on X still working.

**★ KYLE OVERRULED THE FIRST ATTEMPT, AND HE WAS RIGHT.** The sweep initially *retired the rules in place* — leaving each dead rule's text behind under a 🗑 marker saying what it used to say and why it went. **Kyle rejected that outright:** *"This shit needs to be deleted and never seen from again. It saves space in the Claude file, and it takes up less resources when Langston reloads."*

**The reasoning is a cost argument the first version ignored.** `CLAUDE.md` is auto-loaded into every session at every start **and every compaction**, and it is re-read by Langston on **every single invocation** of his. A retirement note is therefore not a free annotation — **it is a recurring tax, charged on every turn of every session forever, to preserve a sentence whose only remaining purpose is to describe something that no longer exists.** The archive costs nothing per turn because nothing loads it. So: **the dead rule is DELETED from `CLAUDE.md`; its story lives here, and only here.** ~3.2 KB came out on the first pass.

**The one thing that survives deletion is the NUMBER.** Rule 11's slot is now simply absent — the list runs 10, 12, 13. Renumbering would silently break every citation of rules 12–28 across the doc set, and those citations are load-bearing. **An absent number is self-evident and costs nothing; a shifted number is a wrong pointer that still resolves.**

---

## §NON-NEGOTIABLES — the block that was itself wrong (2026-07-24)

The shared `MEMORY.md` opens with **OPERATIONAL NON-NEGOTIABLES**, prefaced *"Violating any of these is a process failure, not a judgment call."* The 2026-07-24 review found **two of its six items were false**, which is the sharpest possible version of the staleness problem: **the block claiming zero discretion was the block giving wrong instructions.**

- **Item 5** told every session to test on the `C:\dev` bench and push from the Google Drive folder. `C:\dev` was deleted; the Drive folder's push URL was deliberately invalidated. **Obeying it faithfully would have failed at git.**
- **Item 2** said *"Langston reads the actual `git diff` BEFORE it is pushed."* Kyle had corrected exactly this on 2026-07-23 — *"Langston reviews the review branch on GitHub, so it's already been pushed"* — and `CLAUDE.md` §2 step 4 was fixed then. **The non-negotiable was not.** A correction applied to one file and not its twin is how two rulebooks drift apart while both look authoritative.

**Kyle's instruction was to review rather than strip:** *"There are probably some nonnegotiables that are true for the process and system that we're running now… Clean up the ones that need cleaning but keeping, and throwing out the ones that aren't necessary, and adding anyone that's not in there that we think should be in there."* Four items were true and kept as-is (CI-never-red, iterate-to-completion, the 11-step workflow, the bug taxonomy). Two were corrected. **Two were added, and the selection rule was: a thing Kyle has had to say twice is not a preference, it is a non-negotiable that was never written down** — **investigate before you announce** (rule 24.a, after eleven defect claims were announced and retracted in a single day) and **stay in your own lane** (rule 28, whose cost is Kyle's own reading time).

---

## §UNLOCK — "we may have unlocked functionality that was switched off" (Kyle, 2026-07-24)

Kyle proposed, against a set of behaviour changes that all appeared within days of each other, that recent batches had **re-activated dormant functionality rather than introduced new defects** — *"all of that functionality was turned off, and now he's probably accidentally reactivated some of it."*

**The code confirmed it verbatim for the max-hold**, in the comment written by the batch that did it (`signal-orchestrator.ts:1089-1097`): the max-hold value *"died here and the exit engine's `max_holding_period` branch was skipped for **EVERY position**. Measured: 0 of 15 live positions carried it, and there are **0 max_holding_period closes in the entire closed_trades history**… that stamp comment also says 'active trading is OFF — changes no live behavior today' (2026-06-06); **it is ON now, so a dormant forward-prep guarantee had quietly become load-bearing.**"*

**The 24-hour value was introduced on 2026-06-06 (`ecf185753`) as a unit-normalisation change — "unify max-hold on explicit milliseconds" — at a time when active trading was OFF and it therefore could not affect anything.** It was plumbing hygiene, never a trading decision, and it was never put to Kyle as one. When the plumbing was repaired on 2026-07-22 it began enforcing, for the first time ever, a holding limit **nobody currently running the system had agreed to.**

**The lesson, and it generalises well beyond this case:** a value written while a system is OFF has never been tested against the question *"do we actually want this?"* — it only ever had to satisfy *"is this the right shape?"* **Turning the system on converts every such value from documentation into policy, silently and all at once.** When a dormant path is re-activated, its constants need re-approval, not just verification that they now flow.

**And the framing error worth remembering:** the sweep's first report called the 24 hours *"the deliberate default"* — true of the *value* (explicit milliseconds, not a unit bug) and badly misleading about its *standing*, which Kyle caught immediately: *"at no point have I approved a twenty four hour limit."* **"Deliberate" describes how something was written. It says nothing about whether it was ever decided.**


---

*End of CLAUDE_MD_RULE_HISTORY.md archive companion. Cross-references from CLAUDE.md use the section labels (e.g., "see §1.PL", "see §5.16") to locate the full backstory here.*

## §2.1b — THE PROVENANCE READ AS A STANDING SCOPE OBLIGATION (Kyle directive 2026-07-29)

**The rule:** every scope must dig into the history of whatever it touches and record the ORIGINAL INTENT, then state which of four dispositions applies (relevant / relevant-but-needs-updating / disconnected-should-be-reconnected / connected-should-be-removed).

**What produced it.** Not one incident — a pattern that ran for two days straight across all three sessions, where the cost was paid in retractions rather than in reading:

- **The orphaned-trade hunt (CC-C, 2026-07-27/28).** THREE separate causes were proposed and announced — an engine-shutdown cleanup path, a restart landing mid-open, and the #532 dual-refresh — and **every one was killed by a data question from Kyle** ("when were they opened?" / "why only 3?"). The actual cause (an unlocked promotion latch plus a silently-swallowed unique-constraint rejection) only surfaced after a census. Each wrong cause had been *plausible from the code as it stands today*; what distinguished them was history and measurement.
- **The A6 slippage "bug" (CC-C, 2026-07-28).** Reported as losses being flipped green. The net P&L was correct on 293/293 trades; the model was a deliberate, coherent ideal-trade-minus-frictions decomposition. **The intuitive fix (clamp total_cost ≥ 0) would have BROKEN a correct net on 57 rows.** Only reading what the accounting was built to express prevented that.
- **#534 (WITHDRAWN)** — a governed, Kyle-approved decision reported as a defect; the code comment beside it cited its own batch id and issue number.
- **#174** — a finding independently re-derived seven weeks after it was already filed, because the ledger was searched for the SYMPTOM rather than the FILENAME.
- **CC-A's `0.7` default** — a constant lifted out of a component being deleted and adopted as a baseline purely because "the dying file said so," which CC-A itself identified as the same inherited-claim-without-re-derivation failure.

**Why it is framed around the four dispositions.** Rule 24 requires classifying every find as a real defect, working-as-designed-but-unaddressed, or legacy that no longer fits. **That classification is literally unanswerable without knowing what the thing was built to do** — which is why the taxonomy kept getting collapsed into "it's a bug." The dispositions make the provenance read *actionable* rather than merely informative.

**On the token objection, pre-empted by Kyle when he gave the directive.** He raised it himself: this costs more context per batch. His answer, and it matches the measured record: *"we're already eating up a shit ton of tokens and context when we're trying to fix mistakes that have been made, or when we have to correct statements that were made, or when sessions go on wild goose chases for something they think is a bug, which turns out to be okay."* The read does not add cost — it **moves** cost from the expensive end (retraction, re-litigation, broken working code) to the cheap end (reading before writing).

**Scope of the extension.** §9.5(b) already required provenance for AUDITS and disputed behaviour. This directive makes it a **standing obligation for every implementation batch's scope**, and names the pre-governance corpora (`bridge/canonical/` + the old unorganised phase/batch reports) as first-class sources for anything predating the 2026-01/02 governance change — with the standing caveat that the canonical corpus records intent-at-the-time, is not current-state truth, and is never edited.

**Langston's four Step-4 amendments (2026-07-29), all adopted — each closes a way the rule as first written would have failed:**
- **(A) A fifth disposition: "disconnected and should STAY disconnected."** As first written, genuinely dead code hit no box, and the nearest were "reconnect it" — wrong, and the accidental-re-entry hazard §15 exists to prevent — or "connected but remove," which falsely asserts it is wired. **The rule mildly incentivised resurrecting things that should die.**
- **(B) An explicit "intent not recoverable" outcome, plus an evidence standard.** "A scope that cannot say which disposition applies is not finished," with no not-recoverable box, pressures a scope into picking the most plausible disposition and asserting it — **which is precisely the CC-A `0.7`-default failure the rule itself cites as motivation.** So: NAME the corpora searched, QUOTE the introducing commit verbatim rather than summarising it (#452 — a reviewer ruling on a gloss is ruling on the wrong artifact), and where intent cannot be recovered mark the disposition `INFERRED-FROM-CODE` rather than established (#453 — an asserted absence needs presence-evidence).
- **(C) Search FORMER filenames, and do not path-limit `git log -S`.** P19-B-RENAME (2026-07-03) renamed the entire `active-*` family plus three tables. Searching the CURRENT name returns nothing written during the years the file was called something else — the #174 failure mode reached by a different route.
- **(D) Tier the obligation.** "Every service/module/function/helper/route a batch touches" is unbounded on a 40-file batch, and **unbounded rules get quietly skipped** — which would have cost the rule everything. Tier 1 (full provenance) for anything whose BEHAVIOUR the batch changes; tier 2 (a one-line intent note) for things merely read or called. Kyle's cost argument is strongest on tier 1 anyway.

**A note on how this rule was itself produced.** It was written, reviewed, and amended in one pass — and the amendments were not cosmetic: two of them (A and B) identified ways the rule would have actively caused the failures it was written to prevent. That is the pairwise-review discipline working on governance text rather than on code, and it is worth remembering that a rule is as capable of being wrong as an implementation.

---

## §24.0 — every FOUND BUG gets its own provenance read (Kyle directive 2026-07-30)

**What happened.** Kyle read a session's chat and could not tell whether it was working one batch
or had been interrupted by an emergency fix. It was one batch throughout — `B-COST-MATH-CONSOLIDATION` —
whose Step-1 census surfaced four additional sites one after another. The reporting made a single
coherent investigation look like scatter.

His directive had two halves. The first was about communication (§5 rule 28's territory: report on
the batch you are working on). **The second created this rule:** *"scope every batch and every found
bug/error/misfunction by investigating the history and historical intent. Then judge if it is still
an error or something that needs to be updated."*

**The gap it closes.** §2 1.b already bound a BATCH to a provenance read, and rule 24 already said
judge on code + intent. But neither explicitly bound a bug **found mid-batch** — surfaced by an alert,
a reviewer, or in passing — to its OWN history read before disposition. That seam is where finds were
being judged on current code alone.

**The case that proves the cost is worth paying.** In the same batch, `routes.ts:12490` was found
reading `(portfolioState as any).startingBalance` — a column that does not exist on `portfolio_state` —
and silently falling back to `portfolioState.balance`, which then fed `cashBalance`, `currentBalance`
and `netPnlPercent` on a live user-facing route. **On the code alone this is an obvious defect.**
The intent read reversed it: `portfolio_state.balance` is an ANCHOR (measured: `2250.00`,
`anchor_version` 3, unchanged across fourteen days of active trading) that deliberately does not track
realized P&L — so the substituted field holds exactly the value the variable wanted, and the number
is **correct**. Rule-24 outcome 2, not outcome 1.

**And the reason it mattered rather than being a curiosity:** the obvious response to the neighbouring
#614 alarm (339 "balance mismatch" warnings) is *"make `balance` track realized P&L."* Doing that would
have silently broken this correct route — `1886.71 + (−363.29) = 1523.42` — with nothing failing.
That is the **second** appearance of this exact shape in one batch family; the first was
B-COST-ACCOUNTING-HONESTY, where clamping `total_cost ≥ 0` would have broken a correct net on 57 rows.
**In this subsystem the obvious fix to a loud symptom keeps breaking a quiet correct number, and only
the intent read distinguishes them.**

---

## §5.29 — Measurement discipline (Kyle-directed 2026-07-30; Langston-ruled; binds all four parties)

**What happened.** In one session CC-A made **eleven** claims that measurement overturned, and Kyle stopped the
work to ask why: *"I ask you simple questions and the whole premise of your implementation falls apart… I am
frustrated because now I can't trust your follow up assertions."* His sharper observation is the one that
produced the rule: **"This didn't seem to be an issue before, but now it is an every-batch issue."**

**The measured shape.** Ten of the eleven were a single class — *the object adjacent to the claim was measured*:
`patternType` "2.95% drift" was **28/28 = 100%** once filtered to the HYBRID population · a table hunt filtered
`LIKE '%trade%' OR '%vts%'` **cannot match `exit_decision_archive`**, producing "there is no trade archive" ·
`vts_open_trades` (52 MB, a **working** table) was reported as the whole closed-trade corpus · **33,301 shadow
counterfactual rows were counted against a sink that excludes them BY DESIGN, test-enforced**, producing a false
"93% of July is lost" · "zero `COMPUTE_MISS` in `out.log`" when `console.warn` goes to **stderr**.

**Langston's two corrections to the proposal, both of which improved it.** (1) **The population of errors was
itself off by one — the same shape being diagnosed.** #6 (a mechanism invented in a migration comment) is not a
targeting error: there was no measurement to control, so it is **confabulation**, and a gate governing how a
number is reported is silent on it — hence clause (c). The self-caught eleventh is *a working control, not a
defect*, and counting it inflated the denominator the fix was being sized against. (2) **A control on every
number would be abandoned inside a week**; the affordable, lab-standard form is a **positive control** required
only for load-bearing numbers, zeros, near-totals and absences.

**Why the rule is a FORMAT, not another reminder — the load-bearing finding.** Every rule needed to catch this
**already existed and was auto-loaded on every turn**: 25.c (*"a matching name is not a matching thing"*), 22,
§9.5(a), and the session's own memory line *"a head-N slice is NOT the population — measure the population"*
— filed under a heading that reads **"STANDING LESSONS (earned; do not re-learn)."** Three of the errors are
verbatim instances of two of those lines. ⇒ **Restatement was never going to work. The rules are consulted at
session start and at ANNOUNCE time; the failure occurs at MEASURE time.** Corroboration: the only behavioural
fixes that durably held in the same period are the two **hooks**, which require nobody to remember anything —
and Langston noted a third and stronger form we already use, §7.1's `DISABLED://` push URL, which makes the
wrong action *impossible* rather than intercepted.

**Why NOW and not before (Kyle's question).** The work changed class. Code-edit batches settle a claim by
reading a file, which is unambiguous. With active trading ON, nearly every claim is about **live data**, and a
live-data claim forces a choice of table, column, log stream, window, filter and population — **each one an
opportunity to hit the adjacent object.** Meanwhile the system accreted **lookalike pairs**: working table vs
archive · shadow vs real · JSON snapshot vs typed columns · `out.log` vs stderr · `vts_trades`-the-file vs
`vts_trades`-the-table-that-does-not-exist. All ten errors are a lookalike confusion, and the rules predate that
population existing.

**Self-demonstrating footnote, recorded because it is the best evidence for the rule.** Filing the issue number
for this very rule, form A (`^### #NNN`) returned max **621** and its positive control — *does this instrument
find the known-present #622?* — returned **0**. The instrument was right; the **ref was six commits stale**. The
control caught it, a fetch fixed it, and the correct answer (#623) followed. The rule worked on its own
authoring turn, and it is also a second witness for §7.1 step 0.


---

## §5.30 — B-RULES-1a: the three false/self-contradicting statements, and their measurements (2026-08-01)

**Why this is here and not inline:** Langston's #564 placement rule applied to the edit that corrected them — *"this file holds the OPERATIVE statement; diagnostic depth, evidence chains, version histories and repair procedures go to a named runbook."* The operative claims stay in `CLAUDE.md`; the evidence is below.

**F-A — rule 1 was STALE, not wrong.** Original wording: *"**Clone repo is the working copy.** Edit on the migration branch. Push to GitHub. No DT_Staged_Changes folders or zip packages."* The singular *"the clone repo"* predates the per-session split and **contradicted two other sites**: THE EIGHT item (5) (*"own clone"*) and §7.1 (*"OWN INDEPENDENT CLONE"* + the three named clones). The docs state that when two rules conflict the model **may pick one arbitrarily**, which is why this led the batch rather than the trimming.
★ **The anti-zip clause is untouched and rule 1 is its SOLE home** — verified by Langston: the literal string returns **exactly one** occurrence file-wide. **§7.1 forbids the staged-folder path by ENTAILMENT (its one-direction rule), never by statement**, so citing §7.1 as an independent source for it would be a false citation.
⚠️ **CC-A originally called rule 1 "WRONG"; Langston corrected it to "STALE" — the surviving clause is still live and correct. Recorded because the inflation was CC-A's and is the rule-29 family.**

**F-B — §4 omitted `bridge/canonical/`.** Measured pre-edit: occurrences at **§2 (59) and §9 (596, 603) only**; §4 (then 159-186) had none — while **§2 1.b and §9.5(b) send every batch there** for original intent. Added as a **pointer only**; the description and never-edit caveat remain in §9, since a second description would be the duplicate-source drift §4 itself warns about. Post-edit occurrences: **59 / 163 / 598 / 605**.

**F-C — the Langston auto-load claim was false.** `CLAUDE.md` asserted it auto-loads *"for every session AND for Langston on EVERY invocation."* **Measured via `/context` on his box (`cwd=/home/langston`, 2026-07-31):** his context carries exactly **`/home/langston/CLAUDE.md` — 497 lines / 61,369 B / ~23.6k tokens** — plus an **auto-memory index at `/home/langston/.claude/projects/-home-langston/memory/MEMORY.md` — 17 lines / 5,842 B / ~2.2k tokens**. **The repo `CLAUDE.md` is ABSENT; he `curl`s it on demand.** Langston confirmed from the object itself.
⇒ **#564's conclusion stands on the CC-side cost alone and was NOT withdrawn.** ⇒ **But his side is not free: that ~61 KB file loads on every one of his invocations. The two sides are separate problems with separate fixes.**
★ **CC-side figures, dated 2026-08-01 and deliberately kept OUT of `CLAUDE.md`:** the repo file measured **138,093 B / 664 lines** before this batch and **139,952 B / 666 lines** after it.
⚠️ **AND THAT IS THE LESSON THIS ENTRY EXISTS FOR (Langston, Step-4): THE FIRST VERSION OF THE F-C FIX STAMPED "664 lines / 138,093 B" INTO THE FILE THAT THE SAME COMMIT MADE 666 / 139,952.** ⇒ **a number that measures the artifact it lives INSIDE goes stale on the next write to that artifact — it cannot be kept current by bumping it, because the bump is itself a write.** **Self-referential measurements belong in a dated record, never inline.** Same family as the stale-gauge alert (#629) and the pre-failure projection baked into a scheduled gate (#642).


---

## §5.22 — Rule 22 GOVERNED-READ: the origin incidents + the full two-layer mechanism description (relocated B-RULES-1b C2, 2026-08-06)

**The recurring failure the rule kills:** asserting an ABSENCE or a system-fact from a FAILED or WRONG read — reading the wrong path, or `2>/dev/null`-suppressing the stderr that would have said "path/ref does not exist," then treating the empty result as "it isn't there."

**The two origin incidents (both CC-A):**
- **2026-07-10:** the stale-ledger "no na-skip rows" error — a suppressed-stderr read of the exceptions ledger at a wrong ref returned empty, reported as absence.
- **2026-07-13:** the false "no GOVERNANCE_EXCEPTIONS entries / no scope at origin" claims — same shape, which triggered Kyle's directive making the rule hook-enforced.

**The two enforcement layers as originally described in `CLAUDE.md` rule 22 (moved here at the C2 conversion; the operative reach statement stays in the rule):**
(a) a **PreToolUse hook** (`.claude/hooks/guard-governed-read.mjs`, wired in `.claude/settings.local.json`) that **BLOCKS** any Bash command combining a git object read (`git show|cat-file|ls-tree`) with stderr suppression (`2>/dev/null|NUL`) — the exact dangerous shape — and tells the session to remove the suppression and read at the real path/ref; **fail-open** (only ever blocks that one shape, never breaks a session; any parse problem exits 0).
(b) a **SessionStart hook** (`.claude/hooks/session-reminder.mjs`, matcher `startup|resume|compact`) that re-injects the rule every start/resume/compaction so it survives context loss.

**Known limitation, measured 2026-08-06 during the C2 conversion itself:** the guard parses the raw command string and cannot distinguish QUOTED DOCUMENT CONTENT from an actual read — it blocked the very edit writing this rule's new text because the heredoc contained the patterns as prose. Mitigation: compose such edits in a file and run the file (the same file-based mitigation as the backtick-eating class, #623).


---

## §5.25 — Rule 25 COMMIT DISCIPLINE: the measured evidence (relocated B-RULES-1b C3, 2026-08-06)

**The measurement, stated as measured and nothing more (corrected at Langston Step-4, 2026-08-06):** ONE path-limited commit (`git commit -F <msgfile> -- <paths>`) succeeded on a local NTFS clone — commit `cb4fa6da7`, committed **2026-07-23T15:21:51Z** (the commit timestamp is the object; the “2026-07-24” both prior texts carried was inherited and wrong), exit 0, no stale lock. That is the exact shape that died with the #542 segfault on the Google-Drive-backed working copy. **The instance record (updated at the 1b sweep, Langston findings a+b, 2026-08-06):** the first success was n=1 (2026-07-23); by the 1b leg, **576 non-merge commits** had landed in the window 2026-07-23→2026-08-06 (Langston, re-derived in the BACKUP BARE REPO — a population any party can reproduce — at ref `52b7a1fee`; 577 at `9e2809285`; `git log --since=2026-07-23 --no-merges`; positive control: an impossible `since` returns 0). *Provenance note, stated rather than storied: an earlier figure of 614 appeared here, quoted verbatim from a prior review message; its underlying object could not be reproduced by its own author and is REPLACED, not explained — inventing a mechanism for an unreproducible number is the exact fabricated-story class this section warns about. A separate 566 was one clone’s HEAD (behind origin) mis-stated as the branch population; both withdrawn.* **with zero #542 recurrences reported by any session**. ⚠️ **INSTRUMENT REACH, stated because the claim rests on it:** the log CANNOT distinguish a Tier-1 path-limited commit from an env-attested Tier-2 (`CC_COMMIT_ATTESTED` leaves nothing in the commit object), so the count cannot go DOWN when the mandated form fails — the defensible claim is ABSENCE-OF-REPORTED-FAILURE, never “N observed successes of the form.” A universal negative still needs more than observation (#453). Sequencing fact: rule 25’s heading is a Kyle directive of 2026-07-20; the measurement POSTDATES it by three days, so it corroborates the directive’s normal form — it is not why the attestation token became rare.

**Mechanical backstop for the explicit-paths form:** `.claude/hooks/guard-bare-commit.mjs` (wired in `.claude/settings.local.json`) blocks a bare `git commit` lacking explicit paths. REACH: it enforces the FORM only — it cannot check WHOSE CONTENT is staged (that is 25.c, judgment, no hook) and it is fail-open like its siblings.

---

## §9.5 — ARCHITECTURAL AUDITS: the backstories, relocated from `CLAUDE.md` on 2026-08-23 (B-RULES-1c)

> **Relocated under the #564 PLACEMENT RULE:** `CLAUDE.md` keeps the OPERATIVE statement — the two mandatory steps, the census table, the state-write census, the provenance read, the ledger check and the recording rule, all of which still bind every audit. **What moved here is the EVIDENCE and the ORIGIN NARRATIVE**, which is what this document exists for.
> ⛔ **NOTHING WAS DROPPED OR WEAKENED.** Each block below is quoted VERBATIM and is pointed at from the surviving rule by name. Langston’s standing condition (a single-homed rule may not be dropped or demoted without a named replacement landing in the same commit) is met by that pointer + this text, in this commit.

### §9.5-origin-rtb

**Origin (the failure this exists to prevent):** the RTB refresh ran TWO independent mechanisms concurrently over the same queue — double-processing every signal into the SQE — for ~7 months. **Two separate audits missed it:** the June-2026 active-trading pipeline audit and CC-A's first-pass 2026-07-18 read. It surfaced only because Kyle refused to accept the explanation and directed a read of the pre-governance reference corpus. Both audits traced *forward from one entry point* and both read *only current code + current governance docs*. See `1-system-manual/RTB_REFRESH_AUDIT_2026-07-18.md`.

### §9.5-why-a-trace-is-not-enough

**(a) COMPONENT CENSUS AT EVERY HOP — not a path trace. ⚠️ WHY AN END-TO-END TRACE IS NOT ENOUGH (the June-2026 lesson):** that audit was explicitly instructed to trace a pair end-to-end, scanner → closed trade, mapping what feeds and exits each service. It still missed the dual refresh. The reason is structural, not effort: **path-tracing is satisfied by the FIRST SUFFICIENT EXPLANATION at each hop.** Reaching the RTB queue, the trace asks "what happens to a queued signal?", finds *a* refresh mechanism, documents it, and the narrative is coherent — so it moves on. Nothing in the method ever prompts "is there a SECOND thing doing this?", because the story already works without one. **A complete narrative is not an exhaustive inventory.** Therefore, at every component on the traced path, produce a CENSUS — not a path step:

### §9.5-a-ii-origin

**★ (a-ii) DELETION-TIME STATE-WRITE CENSUS — before cutting ANY code, enumerate the STATE IT WRITES and grep for READERS of each (RUNNING_ISSUES #568, Langston-endorsed 2026-07-22).** Caller-tracing answers *"does anything still CALL this?"* — but a **removed WRITER whose READER survives** produces **no compile error and no failing test**, so caller-tracing + green CI + clean `tsc` all pass while the deletion silently breaks a live dependency. So at deletion time, list every piece of state the code being cut WRITES — instance fields, flags, caches, module-level vars, DB columns — and grep repo-wide for who READS each. **A reader left without its writer is the highest-yield deletion miss and is invisible to every automated check.** This is the census (a) pointed at the right object: *"does anything still DEPEND on what this DID?"*, not just *"does anything still call it?"* Origin: OBJ-1 deleted the only writer of `isRefreshing=true`, leaving `isSignalRefreshing()` returning false unconditionally and a promotion filter that passed everything while presenting as a guard — one of **five** absent-as-valid instances in a single day (#568). ⇒ **the deletion is not verified by "zero callers" alone; it is verified by "zero callers AND every state it wrote has no surviving reader."** Tracing forward from one entry point structurally CANNOT discover a second entry point. Before tracing behavior, enumerate every scheduler, timer, clock subscription, service `.start()`, bootstrap call, cron, and event subscription that can invoke the subsystem — repo-wide grep, tests excluded. **Tracing forward from one entry point structurally CANNOT discover a second entry point** — you will map the subsystem perfectly and never learn something else also drives it. State the enumerated list in the audit. If exactly one entry exists, say so explicitly (an asserted absence needs presence-evidence per rule 22). Concurrent entry points additionally require a mutual-exclusion check: does mechanism 2 respect mechanism 1's in-flight guard?

### §9.5-the-synthesis

**The synthesis this produces is the point.** The RTB finding was not "A is right, B is wrong" — it was *the documented mechanism has the right scheduling/concurrency engineering and the wrong data semantics; the undocumented one is the reverse; combine them.* That judgment is **unreachable** from current code alone. An audit that reports only what the code does today, without why it exists, is incomplete.

### §3-enumeration-cut — why the Tier-1/Tier-2 list left the always-loaded file (2026-08-23)

**⛔ THE PER-BATCH DOCUMENT SET LIVES IN `workflow-10-governance` — loaded at Step 10, not here.**
**WHAT STAYS HERE IS THE OBLIGATION, THE TRIGGER AND THE CONSEQUENCE:** a batch is **NOT complete** until every **APPLICABLE** governance document has its **CONTENT** updated — **reorganising a document is NOT updating it** — the completion report’s governance-files-changed list is the checklist, and **a missing applicable entry REJECTS the close.** Tier-1 is unconditional every batch AND sub-batch; Tier-2 is judged EXPLICITLY and never skipped by default. **The tiering and the document NAMES are in the skill.**
⛔ **THE ENUMERATION WAS DELIBERATELY CUT FROM THIS FILE (Langston ruling (b), 2026-08-23) — DO NOT PUT IT BACK.** His argument, and it is the one that decides it: **the list is not what detects a skipped governance turn.** Three things do, and none of them is the enumeration — Step 10 is a NUMBERED STEP in the workflow; the completion report’s own changed-files list; and **his Step-2/Step-4 check (his §16), which lives in HIS always-loaded file and survives this fold entirely.** ⇒ **A session that has forgotten there IS a governance turn is not rescued by six filenames sitting in its context — it never looks at them.** So always-loading the list buys nothing against the very failure it would be justified by.
★ **AND AN ALWAYS-LOADED ENUMERATION IS THE SPECIFIC THING WE HAVE MEASURED GOING STALE** (B-RULES-1a OBJ-2: the strategy count AND both lists rotted in this file — 18 against the SSOT’s 19, `orb` missing outright, line refs drifted). **Langston also caught a latent instance in my own replacement text: `PHASE_19_PLAN.md (while Phase 19 runs)` is a CONDITIONAL, time-limited Tier-1 entry whose deletion at Phase-19 close his §14 already mandates — restating it here gave that sweep TWO homes.** Cut for that reason too.
★★ **THE INDEPENDENT DETECTOR, which answers the residual he asked for rather than conceding it: THE GOVERNANCE CHECKER.** `scripts/governance-checker/` **runs ON STAGING**, reads at `origin/migration/aws-supabase` — **not in any session and not from any working tree** — grades each batch’s doc-set against its DECLARED change-class from its own machine-readable table (`config.mjs:106-141`: completion report · batch catalog · phase history · system manual · SIM, keyed per class), and **raises a system alert on a miss.** ⇒ **It is NOT the completion report authored by the same session that skipped.** ⚠️ **AND IT MEANS THE ENUMERATION ALREADY HAD TWO HOMES** — this prose and that config — with **only the config actually enforcing anything.** The copy cut here was already the redundant one.


## §9.4 THREE-DESTINATION CLAUSE + THE PER-SESSION TASK LIST (Kyle directive 2026-09-05)

**WHAT CHANGED.** §9.4's mechanics said an item lands in `RUNNING_ISSUES.md` and, if roadmap-level, in `POST_AUDIT_ROADMAP.md` or the active phase plan. **A third destination was added and made unconditional: the SESSION'S OWN TASK LIST**, holding the batches assigned to that session, the sub-batches already identified, the hotfixes and the findings still to investigate, **in the order they will be worked.** Two triggers, both unconditional: **every batch close**, and **every time a new item is decided and slotted.**

**WHY — IT IS A COORDINATION FAILURE, NOT A TIDINESS ONE.** Kyle, verbatim: *"we keep losing track of which session is working on which batches, and what order they need to work on those things in. And as we add more things with each of these sessions, we lose track of what else we were working on and when we need to work on these things."* ★ **With four sessions each accumulating batches, sub-batches and findings, the phase plan answers *what exists* and nothing answered *who is doing what next*.**

**⚠️ THE HAZARD HE IS BUYING, NAMED AT THE TIME OF THE CHANGE:** a per-session list is a **second ordering of the same work**, and this project's most expensive recurring failure is two sources of truth that drift. ★ **The mitigation is written into the rule itself: THE PLAN IS THE AUTHORITY AND THE LIST IS THE INDEX — derive the list FROM the plan, and when they disagree the LIST is stale.** Kyle acknowledged the cost up front (*"I know it's a bit tedious, and it's three updates"*).

**✅ ENFORCEMENT IS A LEDGER ROW, NOT THE PARAGRAPH.** The task list was added as a **Tier-1 row in `workflow-10-governance`**, required in every change class, so it is enumerated at every batch close. ★ **This is deliberate and it is the lesson of `#1005`, filed the same week: `B-WAKE-QUIET` skipped its own Step 2 and what caught it was a slot in a table that cannot be left blank — not a rule, and not a grep looking for a confession.** A rule with a trigger nobody reaches is how `#754` recurred.

## §9.4 + §10.5 — B-GOV-REPORTING r6 (2026-09-29): two Langston rulings carried out a month late

**§9.4 — the correction history cut from the rule body.** Langston, 2026-08-27T15:59Z, on edit 6: *"the error record belongs in `RUNNING_ISSUES` and the commit message; the rule body should be the rule."* Edit 6's own amendment removed three annotations; two he named survived because they predated edit 6 (`THAT WORDING WAS MINE AND IT WAS WRONG` and the `RESTORED 2026-08-27 (Langston condition 3)` paragraph), and a third of the same shape was added on 2026-09-05 (*"I first wrote it here as six lines…"*). All three removed; the rules they carried stay: "queued" is not a home, the `HOME:` template, "a gate that is a format gets followed", and the task-list pointer. Their history: this entry, `RUNNING_ISSUES` `#752`, `B_GOV_REPORTING_SCOPE.md`, and — for the 2026-09-05 task-list line — `#1009` and `B_TASK_LIST_SLOT_SCOPE.md`. A fresh reader then found three more pieces of the same kind he had counted (*"six of them archaeology"*): the heading's *"TRIGGER CORRECTED 2026-08-27"* tag, the disposition-1 cell's *"the one the old rule had no branch for"*, and the *"rest of §9.4 stands unchanged"* sentence. Cut; the one rule inside the last (name, owner and ledger entry stay mandatory) kept.

**§10.5 step 1 — `tail -50` replaced by a whole-file filtered read.** `#980`, measured 2026-09-01: a session on the mandated form saw 4 of 11 due alerts, because the log is ordered by mint time and due-ness is `triggers_at`. Langston ruled it *"bucket-1, a real defect live for every session today"* the same day and homed it at `B-GOV-REPORTING` item (iv). The `inject-due-alerts` hook has done the right read since 2026-09-02; the rules file kept teaching the wrong one for 27 more days. **Two further changes, both from a fresh reader:** the hook now SAYS `0 due alerts` instead of staying silent (silence used to be indistinguishable from not running), and the manual fallback is a committed, tested script (`scripts/due-alerts.py`) — the filter recorded on `#980` read a path, so a piped read on the laptop opened a stray local file and reported zero due. **And one sentence Langston asked for on 2026-09-13 landed at step 3: any alert not yet resolved — scheduled, active or acknowledged — blocks the next mint of its key; route an event-wait alert rather than ack it.** Also: §8's instruction to read Langston's cap from his `MEMORY.md` header was a third per-file copy of a cap row 2.8b replaced with a sum — now pointed at the sum. ⚠️ Langston's own always-loaded file carries its own form of this read; that half is Infra Claude's (Kyle, 2026-08-30).

## §3 :84, §9.4 #5, rules 18/23 and §9's intro — B-GOV-REPORTING r8/r9 (2026-09-29)

**§3 :84 — Tier-1 binds by the class matrix, for the DECLARED class.** It read *"Tier-1 is unconditional every batch AND sub-batch"*, while `workflow-10-governance`'s class matrix — which Kyle approved restructuring the ledger around on 2026-08-29 — makes several Tier-1 cells judged (a sub_batch's scope and pre-audit; a hotfix's pre-audit, completion report and phase history). Langston, G6 item 1: a real obligation conflict; `:84` takes the class qualifier. The shared `MEMORY.md` carried the same rule as an enumeration and now points at the matrix instead.

**§9.4 #5 — narrowed to a finding that DISSOLVES.** Its gloss named *"outcome (2)/(3) of the bug taxonomy"*. Langston, G6 item 9: wrong on both — a working-as-designed case needing Kyle's call is a decision item (dispositions 1-4 with owner = Kyle, r8), and a legacy case commits work. `CONDUCT.md` :104/:106 moved with it.

**Rule 18, rule 23 and §9's intro — "dated" became "placed".** Kyle's 2026-08-25 rule (§9.4) says a home is a name and a place in the queue, never a calendar date; this batch landed it, and these three sites plus five skills still said *"a dated home"* or *"schedule a concrete dated deletion"*. Found at Step 11 and swept as a class (r9, `912d296b3`).

**§10.5's closing paragraph — B-GOV-REPORTING r11 (2026-09-29).** It said *"the protocol document's own correction is `#646`, CC-B"*. r10 made that correction (`ALERT_HANDLING_PROTOCOL.md` step 4: an event-wait alert is routed, not acked), so the line now says the protocol carries it and names `#646`'s code leg (`#638`) as CC-B's. Found by the Step-11 round-3 reader.

**§4, §8, §9.4's plan pointer and rule 25.a — B-GOV-REPORTING r6 (2026-09-29).** §4's governance list now leads with `SPRINT_TO_LIVE_PLAN` (the active plan), and §9.4's home line names it, with `PHASE_19_PLAN` as history (Langston, G1 condition 3 — the pointer swap moved here from `B-PLAN-CURRENCY-CHECK`). §8's instruction to read Langston's cap from his `MEMORY.md` header now reads the RULE from `PHASE_19_PLAN` row 2.8b and BOTH numbers from `langston-size-watch --status` (G1 condition 1: a third per-file copy of his cap had survived there). Rule 25.a's `B-CREW-BOARD-REMOVAL` lost its 2026-09-05 due date for its after-live placement (the no-dates rule).

## §7.1 "LANGSTON READS OFF THE REVIEW BRANCH" — B-CREDENTIALS-PRIVATE-REPO OBJ-4a (2026-09-29)
**The line said:** *"Single file = raw GitHub at the stamped sha; whole-tree search = `dt-review` (pulls from GitHub FIRST, refuses on failed fetch)."* **It now says** single files go through `dt-review show <sha> <path>` (every object re-hashed) and search through `dt-review grep @<sha>` (stored bytes, not re-hashed), both pulling from GitHub first, with raw GitHub working only until the repo goes private. **Why:** the repository is being made private, which ends anonymous raw reads, and the raw path had already served the wrong file under HTTP 200 (`#1043`); the new reader was installed on Helsinki 2026-09-29 21:52:57Z from the reviewed `445b6a505` and Langston confirmed it at Step 8. The depth is in `LANGSTON_ARCHITECTURE.md` §6; this line stays a pointer-sized statement (the #564 placement rule).
## §7 staging credentials and authenticated API example — B-CREDENTIALS-PRIVATE-REPO OBJ-1 (2026-10-13)
**The lines said:** the staging username/password pair was printed in the always-loaded rules file, and the authenticated example performed a raw password login before its request. **They now say** authenticated shell reads use the server-held crew login through `dt-api GET <path>`, while UI verification continues through Kyle's existing browser session and no session types a password into a form. **Why:** OBJ-1 moved the credential into the locked `dtapi` account, gave the crew a sanctioned read path with an empty write allowlist, and removed the need for a password literal in the repository or a transcript. The operational design and failure boundaries live in the System Manual and System Impact Map.
## §3's checker-table citation and §6's alert always-engage — B-PLAN-CURRENCY-CHECK P51 (2026-09-30)
**The lines said:** §3 cited the checker's table as *"`config.mjs:106-141`"*; §6 said §10.5 alerts reach Langston through *"a dedicated always-engage path for Langston, keyed off the alert’s `category` marker"*. **They now say** `DOCS`, `CLASS_DOCSET` and `REQUIRED_IF` in `scripts/governance-checker/config.mjs`; and that alerts reach Discord only through the dispatcher's alerts webhook, with Langston's bridge engaging on that webhook's id. **Why:** the line range had already drifted (at `c458cf8e4` `DOCS` starts at `:103` and `REQUIRED_IF` ends at `:154`), and this batch's checker commits move `config.mjs` again, so the citation is by name (pre-audit §6 orders it in or before the first commit that moves those lines). The category-marker claim was not true of the bridge: `is_alert` compares the post's webhook id with `alerts_webhook_id` (CE-A19; Langston re-derived it on the live bridge, 2026-09-30T02:59Z). Neither change alters a rule.
## §9.4's plan line — B-PLAN-CURRENCY-CHECK P56 (2026-09-30)
**The line said:** *"`SPRINT_TO_LIVE_PLAN.md` (Kyle, 2026-09-28; `PHASE_19_PLAN.md` is now history)"*. **It now says** `PHASE_19_PLAN.md`: *nothing new is added here; in-flight rows finish here*. **Why:** Langston ruled R2-Q1 (a) on 2026-09-30. Rows 3n and 2.4x still run in the Phase-19 plan, so calling it history told a session with a row in flight there that it owed nothing. The same clause landed in the plan's header and in `workflow-10-governance`'s two `PHASE_19_PLAN` rows in the same commit; the flip to history is `B-P19-PLAN-TO-HISTORY` (`#1126`), triggered by the last row closing.
## §6 live mechanics + §6.9 wake mechanics — B-TOKEN-BURN-CUT Step 6 (`a89c72d6b`, 2026-09-30)
**The lines said:** the wake watcher *"MUST be armed with the Monitor tool"* (§6), and §6.9 listed **four** log sources, including *"Langston alert completions — every `invoke DONE` line in `/var/log/langston-alert-invokes.log` wakes CC automatically"*. **They now say** the watcher is a Bash `run_in_background` task that ENDS on the first message for this session (re-arm after every wake), the Monitor form is retired, and a session wakes from **two** sources (the Discord inbox and the summon file); Langston's alert triage reaches a session as his Discord reply, routed by its `[[ALERT … owner=]]` marker. **Why:** since CC 2.1.271 the app ends every Monitor within 30 minutes and each ending woke the session with nothing to say — 45-76 empty wakes per session on 2026-09-29 (`B_TOKEN_BURN_CUT_PRE_AUDIT.md` §0); after the switch, 0 on 2026-10-01 (`Change Lists/B_TOKEN_BURN_CUT_STEP8_AUDIT_RAW.md`, Langston-confirmed at Step 8). `langston-alert-invokes.log` had no writer since the Discord cutover (`#1054`).
## §10.5 step 2 — B-TOKEN-BURN-CUT amendment 1 Step 6 (`e1d6e13db`, 2026-09-30)
**The line said:** surface every entry where `state === 'active'` AND `acknowledged_at === null` AND `triggers_at <= NOW()`. **It now says** surface those **that the hook lists for YOUR session** — routed to you, not yet routed to anyone, or critical — and that the rest are other sessions' or Kyle's, not yours to raise; plus Langston's re-affirm-the-owner rule. **Why:** Kyle, 2026-09-30 (OBJ-6): every session narrated the same alert list on every turn. The owner comes from Langston's markers, recorded by each session's wake filter (`<ALIAS>.alert-owners.json`) and read by `inject-due-alerts.mjs` via `alert-split.mjs`; with no record the hook shows the full list (fail-open). Langston's condition 3 (amendment 1, round 3) added the re-affirm sentence, because an owner that changed within 24 h reads as unrouted everywhere.

## 2026-11-16 — §7: `dt-sql` is the only way to query the staging database by hand (B-DB-READ-TOOL, `#1259`, Kyle KD-96; `1ce73d5b8`)

**What changed in `CLAUDE.md`:** §7's staging-server command block gained a database-read entry: `dt-sql -c …`, `dt-sql --status`, and `dt-sql --unlock --by <actor>` (only after finding why it locked), introduced by the line *"the ONLY way to query the staging database by hand"*. **Before:** the block had no database read; sessions and reviewers built their own logins from `.env`. **Why:** on 2026-11-16 a reviewer query did exactly that with a still-encoded password, and `psql`'s silent no-encryption retry turned two queries into four wrong passwords, past Supabase's two-in-a-row ban — ~60 minutes refused and up to 132,466 rows dropped (`#1259`). The lines survived `B-TOKEN-ECONOMY` P5's slim (still at §7, checked 2026-11-19).

## 2026-11-24 — §7: the `dt-sql` read boundary is the database role (B-DB-READONLY-ROLE, `#1259`, Kyle KD-100)

**What changed in `CLAUDE.md`:** the existing `dt-sql` command rule now states that the tool logs in as `dt_reader`, makes one verified-TLS attempt and is refused writes by database privilege; it also warns that RLS makes 26 `auth`/`storage` tables read as empty. **Before:** the command block described only the one-attempt read-only guard, while the underlying login was still the app's write-capable credential. **Why:** B-DB-READONLY-ROLE moved the live tool to a dedicated role whose seven governed write classes all return `42501` with the session setting removed; an empty RLS-protected read is the remaining interpretation trap.

## 2026-11-06 — the wake rule became the post's OPENING LIST (B-WAKE-OPENING-LIST, `#1241`, Kyle KD-20/KD-21)
**What changed in `CLAUDE.md`:** §6's LIVE MECHANICS line (:224), §6.4 (:255, :261), §6.5 (:265, :268) and §6.9 items 1-2. **Before:** a CC addressing Langston had to LEAD the post with "Langston" (his bridge engaged only on a name at the START), and a session woke on its name ANYWHERE, with no name meaning broadcast. **After, live 2026-11-06 00:02-00:07Z at `f38220b83`:** one rule for every consumer, in `address_list.py` (sha-pinned in the sender, Langston's bridge, Coltrane's bot and each session's filter). A session's post wakes the parties in its OPENING LIST (`"Langston, Coltrane, OLD Claude — …"` wakes all three), a passing mention later wakes nobody, Kyle may sit in the list without being woken, and `@crew` / `ALL SESSIONS` still reach everyone. **Unchanged:** Kyle's own posts (a name anywhere; no name = everyone), the wake file (Kyle's rule), and Langston's replies (they open with the addressee). **Why (Kyle, KD-21):** "Langston, Coltrane, OLD Claude — …" woke only Langston, while a session named in passing woke on every mention. **Evidence:** the month replay matched the pre-registration (1,950 posts, 272 changed, 345 lost wakes, 0 gained); the live checks (change list, Step 7) passed. The shared `MEMORY.md` item 4.6 was changed in the same commit.

## 2026-11-05 — §9.4: a new batch or plan row needs Kyle's agreement; the main Dashboard and AI pages are off-limits (B-LANGSTON-CLAUDEMD-RESIDUAL part 2b, `eb520d1b8`, `e319f34cf`)

**What changed:** two paragraphs added to §9.4, each quoting Kyle's 2026-10-19 message verbatim (relayed to the channel by NEW Claude, msg `1561634871691190323`): (1) *no new batch without Kyle's agreed list* — what a session settles with Langston is a PROPOSAL for Kyle's list, not a slot; folding into agreed work, adding to an agreed batch and withdrawing need no new slot; (2) *the main Dashboard and the AI pages are off-limits* unless the work is breaking paper-mode trading or the VTS. Mechanics item (4) gained the clause that for a new batch or plan row, what CC and Langston decide is the proposal Kyle slots.

**Why it landed in this batch:** Langston's rules file was being trimmed and versioned here, and his copy already carried the 10-19 rule; his Step-4 part 2b review required the CC side to say the same thing, so the two rule files could not disagree about who may slot work. **Why it was recorded late:** this entry is mandatory in the same turn as the `CLAUDE.md` change and was missed on 2026-11-05; found at Step 10 (2026-11-14) by reading the batch's own commit list.

---

## Moved from CLAUDE.md — B-TOKEN-ECONOMY P5 (2026-11-19)

Verbatim passages moved out of the always-loaded rules file to cut what every session re-reads. Each block id is the pointer `CLAUDE.md` carries in its place. `scripts/crew-tooling/move-ledger-check.mjs` proves each block is here once, unchanged, and gone from `CLAUDE.md` (ledger: `Claude Comms and Packages/Change Lists/B_TOKEN_ECONOMY_MOVE_LEDGER.json`).

<!-- P5-MOVED id=P5-01 -->
### P5-01 — moved from CLAUDE.md, under "0.a ⛔⛔ THE WORKFLOW — **ELEVEN STEPS. READ THE STEP'S FILE BEFORE YOU DO THE STEP. EVERY T"

⚠️ **THIS TABLE IS ADDRESSES. IT TELLS YOU WHERE EACH STEP IS WRITTEN DOWN; IT HAS NEVER TOLD YOU WHICH STEP YOU ARE ON — and your own memory file, which DOES claim to say that, auto-loads FIRST.** ★ **MEASURED (Infra Claude’s `B-TOKEN-WATCH` skip, `#754`): a session skipped Step 2 with EVERY rule file and ALL ELEVEN step skills loaded. Nothing was missing.** What beat them was a prose to-do **they had written themselves**: *"scope → Langston Step-1; then build."*
⇒ ★★ **THAT IS 1 → 3 WITH 2 SILENTLY ABSENT. `1 → 3` IS VISIBLY WRONG; "THEN BUILD" IS NOT.** **Numbers have a successor; prose does not, so an omission in prose reads as a smooth sentence.**
⚠️ **HONEST LIMIT, STATED RATHER THAN GLOSSED (Langston, and Kyle accepted the residual): THIS BUYS LEGIBILITY, NOT ENFORCEMENT. A session can write `STEP: 2` and still not do step 2, and NOTHING COMPARES THE FIELD TO REALITY.** ★ **It is kept because it is free and it makes the ONE failure we have actually observed visible at a glance.** ⛔⛔ **AND THE FIELD IS A NAVIGATION AID, NEVER AN ATTESTATION — NO REVIEWER, LANGSTON INCLUDED, MAY CITE `STEP: N` AS EVIDENCE THAT STEP N HAPPENED (Langston’s rider, 2026-08-28).** ★ **The honest limit above STATES the limit; it does not FORBID the citation, and `#546` is exactly the gap between those two — an unenforced value wearing a measured value’s clothes.**
★ **WHY IT WORKS ANYWAY, and this is the reason it ships without a reconciler: the failure is SELF-READ, NOT OTHER-READ.** The session wrote its own prose to-do and then followed it. **The field is read by the same session that wrote it, and `1 → 3` being visibly wrong TO ITS OWN AUTHOR is the entire mechanism.** ⇒ **with the citation prohibited, the residual is bounded to the one reader it cannot fool.**
*(A checker-side reconciler was designed and DELIBERATELY NOT BUILT — Kyle 2026-08-28: not worth overhauling a live tool for a rare event. `#754` holds the design, and the weekly mistake pass now carries a recurrence tripwire for it.)*
<!-- /P5-MOVED id=P5-01 -->

<!-- P5-MOVED id=P5-02 -->
### P5-02 — moved from CLAUDE.md, under "0.a ⛔⛔ THE WORKFLOW — **ELEVEN STEPS. READ THE STEP'S FILE BEFORE YOU DO THE STEP. EVERY T"

★★ **THIS TABLE IS THE INDEX, AND IT IS THE *PRIMARY* TRIGGER (Kyle's design, 2026-08-21).** It auto-loads with this file on every start and every compaction, so a session always knows the eleven steps exist and where each one is written down. ⇒ **rules file → READ THE STEP FILE.** ★ **That route is an ordinary file read and needs NO skill machinery at all**, so the primary leg does NOT depend on skill auto-invocation — the mechanism that is measured-unreliable.
★ **THE BACKUP TRIGGER: each step file is ALSO A SKILL** (its own folder, its own `SKILL.md`), so the model may pull the right step in on its own. **Eleven independent triggers, not one** — that is the whole reason they are skills rather than plain documents. ⚠️ **The backup leg is a COIN FLIP and is never relied on** (five-plus open Anthropic issues; worst for skills overlapping trained behaviour, which is every step here). ⚠️ **A new skill registers only at a session START** — the backup leg is not live in a session that began before it was built.
<!-- /P5-MOVED id=P5-02 -->

<!-- P5-MOVED id=P5-03 -->
### P5-03 — moved from CLAUDE.md, under "0.a ⛔⛔ THE WORKFLOW — **ELEVEN STEPS. READ THE STEP'S FILE BEFORE YOU DO THE STEP. EVERY T"

⛔ **AND NEVER PUT `“: ”` (COLON-SPACE) INSIDE A DESCRIPTION VALUE — IT SILENTLY BREAKS THE SKILL.** The frontmatter is YAML, so an unquoted value containing a colon-space is ambiguous; the parser drops the description and the app **falls back to the file’s first heading**. ⚠️ **MEASURED 2026-08-21:** `workflow-05-ci` and `workflow-07-verify-cc` both lost their descriptions this way — the two whose text read “branch head: TypeScript Check…” and “change works: PM2 logs…”. **NOTHING ERRORED. The files were valid, the frontmatter looked right, and the only symptom was the skill listing showing a heading where a description belonged** — which also silently disarms that skill’s auto-invocation trigger, the entire reason it is a skill. **Use a dash or a comma instead, and after editing any description CHECK THE SKILL LISTING rather than the file.**
<!-- /P5-MOVED id=P5-03 -->

<!-- P5-MOVED id=P5-05 -->
### P5-05 — moved from CLAUDE.md, under "1. Identity & Persona"

Role, communication style, the plain-language mandate, the two-paragraph default, canonical terminology, the step-report shape, and the problem-solving disposition all live there now. **The expertise blurb was CUT, not moved** — it was a FACT list (it enumerated a strategy count), and facts drift while rules do not; that same enumeration went stale in Langston's own always-loaded copy, which B-RULES-1a caught asserting 18 strategies against the SSOT's 19.
<!-- /P5-MOVED id=P5-05 -->

<!-- P5-MOVED id=P5-06 -->
### P5-06 — moved from CLAUDE.md, under "2. *(REMOVED 2026-08-21 — the workflow lives in §0.a + the eleven step skills)*"

⚠️ **THIS HEADING IS A FORWARDING ADDRESS, NOT A SECOND COPY. It is kept because `§2` is cited 136 times across 107 files** — mostly frozen batch completion reports, which are historical records and are NOT rewritten. Deleting the heading outright would silently break every one of those pointers, which is the same absent-as-valid failure the citation was meant to prevent. **A citation to "§2 step 7" now means the step-7 skill.**
★ **The two governance rules that lived in §2's preamble were NOT step detail and did NOT move to a step** — batch/phase NAMING and the CHANGE-CLASS declaration bind every commit and every scope, not one step, so demoting them to a file that loads only at step 1 would be a real demotion. **They are relocated intact to §3 below** (Langston's standing condition: a single-homed rule may not be dropped or demoted without a named replacement landing in the same commit).
<!-- /P5-MOVED id=P5-06 -->

<!-- P5-MOVED id=P5-07 -->
### P5-07 — moved from CLAUDE.md, under "3. Batch Identity, Governance Documents & Memory Rules *(renamed 2026-08-23)*"

> ⚠️ **RENAMED FOR THE SAME REASON AS §9, AND IN THE SAME COMMIT.** It read *"Governance Tiers & Mandatory Documents"* — but the tier LISTS moved into `workflow-10-governance` today, and what remains is three things that are NOT tiers: **§3.0 batch naming + change-class** (fires when a batch is CREATED) and **§3.1/§3.2 the memory-file rules** (fire at SESSION START). **The number is unchanged, so every `§3.x` citation still resolves.**
<!-- /P5-MOVED id=P5-07 -->

<!-- P5-MOVED id=P5-08 -->
### P5-08 — moved from CLAUDE.md, under "3.0 BATCH IDENTITY — NAMING + CHANGE-CLASS *(relocated intact from the removed §2 preamble"

★ **THE INDEPENDENT DETECTOR IS THE GOVERNANCE CHECKER, not the completion report** (which the skipping session writes itself): `scripts/governance-checker/` runs ON STAGING, reads at `origin/migration/aws-supabase`, grades the doc-set against the DECLARED change-class from its own machine-readable table (`DOCS`, `CLASS_DOCSET` and `REQUIRED_IF` in `scripts/governance-checker/config.mjs`), and **raises a system alert on a miss.** ⚠️ **That table is why the cut is safe — the enumeration already had two homes and only the config enforced anything.**
⛔ **BUT DO NOT CITE THE CHECKER AS COVERAGE FOR WHAT IT CANNOT SEE (Langston, 2026-08-23, re-derived at the ref): its `DOCS` table has NO entry for `CLAUDE.md`, `CONDUCT.md` or `MEMORY.md`.** It detects a skipped governance DOC. **It is blind to four sessions colliding in shared PROSE** — that residual is still detection-by-Monday-review only. *(Full ruling + the three detectors + the staleness precedent: history doc §3-enumeration-cut.)*
<!-- /P5-MOVED id=P5-08 -->

<!-- P5-MOVED id=P5-12 -->
### P5-12 — moved from CLAUDE.md, under "4. Canonical File Locations (post-reorganization 2026-04-14)"

**CLAUDE.md canonical location = repo ROOT `./CLAUDE.md` ONLY (Kyle directive 2026-06-15).** Claude Code auto-loads BOTH `./CLAUDE.md` AND `./.claude/CLAUDE.md` if present and CONCATENATES them (doubling tokens) — the two are interchangeable alternatives per the official docs, NOT a pair meant to coexist. A stale untracked `./.claude/CLAUDE.md` duplicate was removed 2026-06-15. **Do NOT recreate `./.claude/CLAUDE.md`** — keep the root file as the sole source. (Contrast: the MEMORY.md two-file pattern in §3.1 IS intentional — its truth file lives OUTSIDE the repo in the user cache, so the in-repo `.claude/memory/MEMORY.md` mirror is a real git backup. That reasoning does not apply to CLAUDE.md, which is fully in-repo either way.)
<!-- /P5-MOVED id=P5-12 -->

<!-- P5-MOVED id=P5-13 -->
### P5-13 — moved from CLAUDE.md, under "4. Canonical File Locations (post-reorganization 2026-04-14)"

**★ RUNBOOKS — depth moved OUT of this file per #564 (*operative→`CLAUDE.md`, depth→runbooks*), nothing deleted:** `REPO_TOPOLOGY_AND_SYNC_RUNBOOK.md` (§7.1's conductor map, measured evidence, and the preserved 2026-06-01 incident record) · `COMMS_BRIDGE_RUNBOOK.md` (§8.2's ordered bridge diagnostics) · `CLAUDE_CODE_PERMISSION_PROMPT_RUNBOOK.md` · `CLAUDE_CODE_SESSION_TRANSCRIPT_TRIM_RUNBOOK.md`. **★ THE PLACEMENT RULE, now standing (Langston-ruled, #564): this file holds the OPERATIVE statement — what to do, what not to do, the decision. Diagnostic depth, evidence chains, version histories and repair procedures go to a named runbook, referenced by a pointer of a few lines.** It auto-loads for **every CC session at start AND on every compaction, across all three sessions**, so everything in it is paid for repeatedly. ⛔ **It does NOT auto-load for Langston** — his context carries his OWN `CLAUDE.md` and an auto-memory index; this file is absent and he fetches it on demand. ★ **#564's conclusion STANDS on the CC-side cost alone.** ⚠️ **But his side is NOT free — his own always-loaded file is a large artifact in its own right. Two SEPARATE problems, separate fixes.** *(Dated measurements: history doc §5.30 — deliberately NOT inline, because a figure measuring THIS file goes stale on the next write to it. **LIVE measurement now exists (B-RULES-1a OBJ-1): every session start appends its loaded-set bytes to `~/.claude/instructions-loaded.jsonl` — read the instrument, never quote a stored figure.**)* ⚠️ **This is NOT a licence to trim rules — Kyle ruled NO-TRIM (#339). Nothing is deleted or made unfindable; only its supporting evidence relocates.**
<!-- /P5-MOVED id=P5-13 -->

<!-- P5-MOVED id=P5-14 -->
### P5-14 — moved from CLAUDE.md, under "4. Canonical File Locations (post-reorganization 2026-04-14)"

**★ `1-system-manual/LANGSTON_ARCHITECTURE.md` — HOW THE REVIEWER IS BUILT (Kyle-requested 2026-07-24).** Host, runtime + model, auth (⏳ token rotates by 2027-04), his auto-loading files, how he is invoked + the address gate, **how he reads code (off the review branch, no working copy)**, what he can and cannot touch, rollback snapshots, known limits, and a dated change log. **LIVING — update when his BUILD changes** (model, runtime, invocation, read path, auth, files), never for per-batch review activity; record what it was BEFORE and why it changed. Complements `BUILD_METHOD_PLAYBOOK.md` (portable/role-based) — this one is the concrete instance.

**★ `1-system-manual/BUILD_METHOD_PLAYBOOK.md` — THE PORTABLE DESCRIPTION OF HOW WE BUILD (Kyle-requested 2026-07-24).** The cast (human decider / implementation agents / independent reviewer / automated checkers), the physical setup, the batch process, the document set, the comms fabric, **the rules that earn their keep — each with the incident that produced it** — the anti-patterns, a **build ORDER** (what is load-bearing in hour one vs what should wait), and what we'd do differently. **Written to be lifted onto a DIFFERENT project from scratch**, so it is deliberately role-based rather than DawnTrader-specific. **This file is DESCRIPTIVE, not authoritative** — `CLAUDE.md` and the docs above remain the binding rules for THIS project; the playbook is what you hand someone starting a new one. Update it when the METHOD changes (a new role, a changed gate, a rule that earned its place), not when this project's state changes.
<!-- /P5-MOVED id=P5-14 -->

<!-- P5-MOVED id=P5-15 -->
### P5-15 — moved from CLAUDE.md, under "4. Canonical File Locations (post-reorganization 2026-04-14)"

**What does NOT exist anymore:** `DawnTraderV3/Reports/` (renamed); `DawnTraderV3/Claude Comms and Packages/Reports/` (contents promoted); `G:/My Drive/Dawn Trader/Claude Comms and Packages/` (Drive root, deleted); `G:/My Drive/Dawn Trader/DT_Clone_Repo/Claude Comms and Packages/` (clone-repo level, deleted). Only ONE `Claude Comms and Packages/` exists — inside `DawnTraderV3/`. Do not create duplicates.
<!-- /P5-MOVED id=P5-15 -->

<!-- P5-MOVED id=P5-17 -->
### P5-17 — moved from CLAUDE.md, under "5. Critical Rules (Non-Negotiable Invariants)"

    ⚠️ **MOVED AND DELIBERATELY STRIPPED OF ITS COUNTS AND ENUMERATIONS.** The DISTINCTIONS are conduct — you mis-speak them unprompted, with no moment at which you would think to check. The COUNTS were not: **rules do not drift, facts do.** B-RULES-1a caught this very taxonomy asserting 18 strategies against the SSOT's 19, with one missing entirely, inside an always-loaded file. **Current state and counts are read from the SSOT and the System Manual, never from a rules file.**
<!-- /P5-MOVED id=P5-17 -->

<!-- P5-MOVED id=P5-19 -->
### P5-19 — moved from CLAUDE.md, under "5. Critical Rules (Non-Negotiable Invariants)"

    ⚠️ **This line read *"STAGED, NOT DELETED"* and named `_pending-skills/bug-investigation-SOURCE.md` until 2026-08-29. The skill was built from that file and the file deleted — and this pointer was left aimed at it for one commit, in the always-loaded file. Caught by Kyle, not by my own verification, which had checked that the SKILL existed and never that the OLD pointer had been retired.**
<!-- /P5-MOVED id=P5-19 -->

<!-- P5-MOVED id=P5-20 -->
### P5-20 — moved from CLAUDE.md, under "5. Critical Rules (Non-Negotiable Invariants)"

25.c **★ EXPLICIT PATHS PROTECT YOU FROM THE WRONG *FILE*, NOT THE WRONG *CONTENT* — SO READ THE STAGED HUNK, NOT THE FILENAME (crew-adopted 2026-07-28; CC-B measured, Langston-ruled).** On a shared branch where three sessions write into the SAME governance docs, **the path is ALWAYS right — which is precisely why the explicit-path habit is the one that cannot catch this.** **MEASURED:** CC-B's pull was blocked by a STAGED `RUNNING_ISSUES.md` holding **CC-A's #598 + #582 annotation — not CC-B's content**; the prescribed `--name-only` check confirmed the path and **showed nothing wrong**, so a routine `git add <path>` + commit would have **published another session's work under the wrong name**, possibly duplicating entries already arriving via origin. ⇒ **A `git status` entry you do not remember staging is a SIGNAL, not noise — check WHOSE content it is before committing.** ⚠️ **RECOVERY: `stash` → `pull` → confirm it arrived from origin — and KEEP THE STASH UNTIL THE CAUSE IS ESTABLISHED, not merely until the content is proven safe.** (CC-B dropped it after proving nothing was lost, which destroyed the only artifact carrying HOW it got staged; the mechanism is now unreconstructable. Recovering the work and diagnosing the incident are two different jobs — do not collapse them.) **Topology was cleared separately and is NOT implicated:** `.git` a real directory, `--show-toplevel` correct, and every reflog pull `Fast-forward` ⇒ no merge, so no merge-staging; §7.1 clone isolation holds. Same failure family as `grep -c`, as reading a worktree instead of a ref, and as a LAG-gap blind to a trailing silence: **A MATCHING NAME IS NOT A MATCHING THING.**
<!-- /P5-MOVED id=P5-20 -->

<!-- P5-MOVED id=P5-21 -->
### P5-21 — moved from CLAUDE.md, under "5. Critical Rules (Non-Negotiable Invariants)"

25.a **✅ THE CREW COORDINATION BOARD — RETIRED 2026-08-23** (Langston ruling, Kyle-delegated). **The deciding number was not low usage but THREE CLAIMS MADE, ZERO EVER RELEASED** — a protocol nobody completes, so its empty state was never EARNED. The race it was built for became structurally impossible at one-clone-per-session (#557), and the one real collision (`RUNNING_ISSUES.md`) has a structural fix in the #702 number blocks. ⛔ **DO NOT RE-PROPOSE WITHOUT A NEW FAILURE THE NUMBER BLOCKS DO NOT COVER.**
    ⚠️ **RESIDUAL, NAMED NOT CONCEDED: `CLAUDE.md`, `CONDUCT.md`, shared `MEMORY.md`** — four sessions edit the same prose regions, blocks cannot apply, and a semantic collision merges cleanly. Detection exists (`fresh-rules.mjs` + the Monday review); prevention does not. **Code removal + the residual’s structural fix: `B-CREW-BOARD-REMOVAL`, CC-A (gated on Kyle; placed after live in `PRE_LIVE_SPRINT.md`).** *(Full ruling, blast radius and restore path: `DELETED_COMPONENTS_LOG.md`.)*
<!-- /P5-MOVED id=P5-21 -->

<!-- P5-MOVED id=P5-22 -->
### P5-22 — moved from CLAUDE.md, under "5. Critical Rules (Non-Negotiable Invariants)"

    ⚠️ **MIRROR — NOT THE AUTHORITATIVE COPY. The reviewer obligation below is Langston's OWN standing rule and it already lives, verbatim, in HIS auto-loaded file; edit it THERE first.** *(Step-4 correction: my original reason — "it binds Langston and he does not load `CONDUCT.md`" — was wrong in a load-bearing way. **He does not load the repo `CLAUDE.md` either**, so this copy never reaches him by loading; it reaches him only when he goes and reads it. It is kept because CC benefits from seeing the bar it is graded against — and it has ALREADY drifted from his copy in emphasis and casing, which is the #641 two-copies shape. Treat any divergence as this copy being stale.)* *"A measurement with no stated object and population is not a finding — it is a claim, and I rule it unevidenced. For any number load-bearing on the decision I am being asked to make, I either re-derive it myself or I bounce it. `RULED ON REPORTED FACT` stays as a tag, but it is **disqualifying for a PROCEED on the leg it covers**, not a disclaimer I can attach to one. And for every piece of negative evidence: ask what the instrument's reach is before accepting its silence."*
<!-- /P5-MOVED id=P5-22 -->

<!-- P5-MOVED id=P5-34 -->
### P5-34 — moved from CLAUDE.md, under "7.1 Storage & sync workflow — THE canonical flow (🔒 SET IN STONE — Kyle 2026-07-23, supers"

**The crew coordination board — what it is FOR now.** Separate clones dissolved the race it was built for (#557 — structurally impossible now, not merely unlikely), and git's push rejection is harder than its advisory lock. **What remains: git cannot warn two sessions IN ADVANCE that they are about to work the same file** — it only discovers that at pull time, and the dangerous version merges cleanly while being semantically wrong. So **claim shared paths before editing** (`crew claim <path…> --note "<batch id>"`, release when done), treat it as a notice board, and **do not treat it as a lock** (§5 rule 25.b).
<!-- /P5-MOVED id=P5-34 -->

<!-- P5-MOVED id=P5-37 -->
### P5-37 — moved from CLAUDE.md, under "9. Investigation, Findings & Reporting Discipline *(renamed 2026-08-23 — Kyle)*"

> ⚠️ **RENAMED, AND THE OLD NAME WAS ACTIVELY MISLEADING.** It read *"System Impact Map & System Manual Discipline"*, which centres the whole section on two documents — but only the opening rules are about those. **Everything else here is how you INVESTIGATE and how you REPORT what you find:** §9.1 declaring scaffolding that is not yet functional · §9.2 surfacing any number that has changed · §9.3 what *"verified on staging"* is allowed to mean · §9.4 giving every "fix it later" a placed home · §9.5 how to audit a subsystem without missing the second mechanism. **A session looking for the investigation rules would not have looked here, and that is a governance failure of exactly the kind §9.5 exists to catch — in the index rather than in the code.**
> ★ **THE SECTION NUMBER IS UNCHANGED ON PURPOSE.** MEASURED before renaming: **237 inbound citations use `§9`** (overwhelmingly `§9.3`, `§9.4`, `§9.5`) and only **3** cite the old title text. Renumbering would have broken all 237; renaming breaks 3, which are corrected in this same commit.
<!-- /P5-MOVED id=P5-37 -->

<!-- P5-MOVED id=P5-38 -->
### P5-38 — moved from CLAUDE.md, under "9.4 THE FIND IS THE TRIGGER — EVERY OUT-OF-SCOPE FINDING GETS A DECLARED DISPOSITION, IN T"

⛔⛔ **#5 EXISTS BECAUSE REMOVING THE JUDGEMENT GATE CREATED THE NEED FOR IT (Langston, 2026-08-27).** The rule now fires on things that turn out not to be findings — **and dispositions 1-4 ALL COMMIT WORK.** ★ **A rule whose only exits commit work, firing on inputs that sometimes warrant none, pressures you to manufacture a batch or quietly not fire it — which is this rule’s own diagnosis, one turn later.**
<!-- /P5-MOVED id=P5-38 -->

<!-- P5-MOVED id=P5-39 -->
### P5-39 — moved from CLAUDE.md, under "9.4 THE FIND IS THE TRIGGER — EVERY OUT-OF-SCOPE FINDING GETS A DECLARED DISPOSITION, IN T"

⚠️ **THE FAILURE THIS KILLS, measured 2026-08-26: a session named the batch, minted an issue number, declared it "locked", correctly refused a due date — AND NEVER PUT IT ANYWHERE IN THE PLAN.** Every ceremony of homing was performed and **the item still had no place**, so it is invisible to anyone reading the plan to find out what happens next. **Naming is not placing.**
<!-- /P5-MOVED id=P5-39 -->

<!-- P5-MOVED id=P5-40 -->
### P5-40 — moved from CLAUDE.md, under "10.5 System Alerts per-turn check (Kyle directive 2026-05-17 — MANDATORY)"

**Why mandatory:** sessions can be days/weeks apart; whoever's at the keyboard when a scheduled check fires is the one who picks it up. Telegram messages don't get reliably read (too much technical CC↔Langston chatter). Per-turn check ensures alerts get surfaced. See history doc §10.5 for full rationale. **Failure to perform on every turn is a process violation** — not session-start-only; alerts can fire between turns of a long session.

**Queue contents:** scheduled verifications (e.g., 14-day soak verification), one-off reminders, recurring health checks, breakage triggers. Dispatcher cron on staging promotes scheduled events to active when `triggers_at` arrives. See `Claude Comms and Packages/Scope Files/B_NEW_40_SCOPE.md` §2.8 for architecture.
<!-- /P5-MOVED id=P5-40 -->

<!-- P5-MOVED id=P5-43 -->
### P5-43 — moved from CLAUDE.md, under "0.a ⛔⛔ THE WORKFLOW — **ELEVEN STEPS. READ THE STEP'S FILE BEFORE YOU DO THE STEP. EVERY T"

⛔⛔ **NOT EVERY CHANGE IS A BATCH — AND THE FAST PATH IS *NOT* AN UNREVIEWED PATH.** An urgent live break runs the **HOTFIX PATH: `.claude/skills/workflow-hotfix/SKILL.md`** — the eleven steps miniaturised into one, **and Langston still reviews it BEFORE it reaches staging** (Kyle 2026-08-21). ⚠️ **BUILT 2026-08-21 BECAUSE IT DID NOT EXIST: "hotfix" appeared 256 times across the governance corpus and EVERY occurrence was a usage — there was no definition, no qualifying test and no steps**, so the fast path was whatever the session in a hurry decided it was. **Read the qualifying test BEFORE declaring one; if in doubt it is a batch.** ★ It is also the missing half of **rule 23** — which orders a "mini-cycle through Langston" and never said what one is.
<!-- /P5-MOVED id=P5-43 -->

<!-- P5-MOVED id=P5-45 -->
### P5-45 — moved from CLAUDE.md, under "3.0 BATCH IDENTITY — NAMING + CHANGE-CLASS *(relocated intact from the removed §2 preamble"

> **Batch & phase NAMING convention (Kyle directive 2026-06-17 — B-GOV; the governance-checker parses this, so it is now a governed rule):** Phases = `Phase NN` (e.g. Phase 19). Batches = the phase-scoped form `P<phase>-B<n>` (e.g. `P19-B6`); **sub-batches** append a dotted suffix (`P19-B6.5a`); **letter-named** standalone batches use `B-<NAME>` (e.g. `B-NAMES`, `B-GOV`); the historical `B-NEW-NN` form stays valid. **Every code/governance commit for a batch carries its batch-id at the START of the commit subject** (e.g. `P19-B6 Step-3 ...`) so the checker can attribute it. **★ Do NOT put a CLOSED or not-yet-existent batch-id token ANYWHERE in a follow-up commit subject you are only REFERENCING (CC-A + Langston, 2026-06-25 — RUNNING_ISSUES #350).** The checker's `extractBatchId` matches a batch-id pattern ANYWHERE in the subject (not just the leading token — confirmed live: a mid-subject `B-GOV-4` reference fired 8 false missing-doc alerts), and grades it as a fresh batch-needing-docs. So for a follow-up that is NOT a fresh close of that batch (issue-homing, governance-ledger, soak-run), use a plain descriptor subject (`Governance ledger: …`) and reference any issue with `#NNN` or the batch-id in the BODY, not the subject. Lead with the ACTIVE batch-id only when the commit genuinely IS that batch's work. (Interim convention until B-GOV-4 lands the parser fix per #350 — which is now more urgent: it floods 8 alerts per stray reference.) **Exempt** (no batch tag needed): pure-housekeeping commits touching ONLY MEMORY.md, CLAUDE.md, or `Cross-Session Briefs/` — they are not code/governance pushes.
<!-- /P5-MOVED id=P5-45 -->

### P5-45 amendment — `B-BATCH-ID-ALIAS-GRAMMAR` (row 1b, `#1116`/`#341`), 2026-12-27: §3.0's naming line stops listing id forms and points at the two files that define them

**BEFORE** (CLAUDE.md §3.0 at `3011cddbe^`, verbatim):

> **Batch & phase NAMING (governed — the governance checker parses it):** phases `Phase NN`; batches `P<phase>-B<n>`, sub-batches `P19-B6.5a`, letter-named `B-<NAME>`; `B-NEW-NN` stays valid. **Every code or governance commit for a batch STARTS its subject with the batch-id.** ⛔ **Never put a closed or not-yet-existent batch-id ANYWHERE in the subject of a commit that only references it** — the checker matches it anywhere and floods alerts (#350); use a plain subject and cite it in the body. Exempt: commits touching only MEMORY.md, CLAUDE.md or `Cross-Session Briefs/`. *(Full text: `CLAUDE_MD_RULE_HISTORY.md` · `P5-45`.)*

**AFTER:** the list of forms (`P<phase>-B<n>`, `P19-B6.5a`, `B-<NAME>`, `B-NEW-NN`) is replaced by a pointer: *batch-id forms: `BATCH_ID_PATTERNS` (`scripts/governance-checker/config.mjs`); renamed batches: `batch-id-aliases.json` beside it*, plus one sentence: *a first segment needs 2+ characters (`B-R-…` is never graded, and nothing alerts)*. Changed at `3011cddbe` (the pointer and the 2+ sentence) and `75e7208b4` ("and nothing alerts", a Langston Step-4 Part B wording condition). The rest of the line is unchanged.

**WHY:** the listed forms were a second copy of the grammar and had already diverged from it: the checker could not read `F-G-<n>`, `R-<NAME>`, `reorg-B<n>` or `P<n>-B-<NAME>`, and the rules file said nothing about them, so batches named that way ran full workflows ungraded (`#1116`, `#341`). The batch made the checker's pattern list the one grammar, gave second names one file, and pinned every other copy it changed. A list in this file would be one more copy to drift, so the line names where to read the forms, never what they are. The 2+ sentence records P-4's ruling (option b): the one-letter `B-` form stays unreadable, so a name like `B-R-FROM-COST` is never graded and nothing says so. Reviewed by Langston at Step 4 (Part A `1586736647515668613`, Part B `1586740164439576759`); history entry added at Step 10 after PM's governance check (`1586770623655579770`).

### P5-45 amendment 2 — `B-BATCH-ID-ALIAS-GRAMMAR` Step 11 (OBJ-6, owed and found undone), 2026-12-28: the "matches it anywhere" warning is corrected

**BEFORE** (CLAUDE.md §3.0, verbatim, standing since #350):

> ⛔ **Never put a closed or not-yet-existent batch-id ANYWHERE in the subject of a commit that only references it** — the checker matches it anywhere and floods alerts (#350); use a plain subject and cite it in the body.

**AFTER:**

> ⛔ **Never LEAD a subject with a closed or not-yet-existent batch-id you only reference** — grading reads the leading id (B-GOV-4), so it grades as a fresh batch and floods alerts (#350); cite it in the body.

**WHY:** the warning's mechanism stopped being true at B-GOV-4 (`48a535294`, 2026-06-26): the poller grades only a LEADING id (`extractLeadingBatchId`, `poller.mjs:68`, with its comment "a mid-subject reference is contextual"), and the census reads leading ids too (`census.mjs:402`, `:535`). The any-position `extractBatchId` has one caller, `recentBatchIds` (`checker.mjs:587`), which feeds the backtest display only. Row 1b's scope OBJ-6 named this correction ("the warning [is] corrected in the same commit to say what the checker actually does"); Step 3 landed the pointer and left the warning. The hotfix skill's matching sentence (`workflow-hotfix/SKILL.md:94`) is corrected in the same commit. The practical advice is unchanged in direction (keep a referenced id out of the lead); only the false mechanism is removed. The file shrinks 11 bytes.

<!-- P5-MOVED id=P5-47 -->
### P5-47 — moved from CLAUDE.md, under "5. Critical Rules (Non-Negotiable Invariants)"

22. **GOVERNED-READ / NO-FALSE-ABSENCE.** The standing rule → `CONDUCT.md` section 10 (*an asserted absence needs presence-evidence; a failed read must produce a REFUSAL, not a recollection*).
    **STAYS HERE — the MECHANICAL part, because it is a fact about a hook, not a behaviour:** `.claude/hooks/guard-governed-read.mjs` (wired in `.claude/settings.local.json`) BLOCKS exactly ONE shape — a git object read (`git show|cat-file|ls-tree`) combined with stderr suppression — and is **FAIL-OPEN** (any parse problem exits 0), so **its silence is NOT evidence of compliance with the standing rule.** `.claude/hooks/session-reminder.mjs` re-injects the rule every start/resume/compaction. Hooks load at session start — a freshly-added hook is live from the NEXT session.
<!-- /P5-MOVED id=P5-47 -->

<!-- P5-MOVED id=P5-53 -->
### P5-53 — moved from CLAUDE.md, under "9. Investigation, Findings & Reporting Discipline *(renamed 2026-08-23 — Kyle)*"

**Both maps are SELF-DOCUMENTING — read/maintain per their own top-of-file header (Kyle directive 2026-06-15; substance lives in-doc where it's used, NOT duplicated in this always-loaded file).** `SYSTEM_IMPACT_MAP.md` opens with How-to-Use + a Table of Contents + the **"Cross-Cutting Runtime State, Singletons & Liveness Registry"** (read it before any change touching mode / engines / shared in-memory state); per-batch history is archived at the BOTTOM. `SYSTEM_MANUAL.md` opens with a "How to read & maintain" note + Table of Contents (Chapters 1–12 + Part VI Appendices). **Maintenance convention for both:** write new architecture INTO the relevant Layer/Chapter and update the Table of Contents — do NOT append dated sections at the tail; per-batch notes go in the bottom archive / Part VI, and a still-core note folds up into its Layer/Chapter.
<!-- /P5-MOVED id=P5-53 -->

<!-- P5-MOVED id=P5-54 -->
### P5-54 — moved from CLAUDE.md, under "9.4 THE FIND IS THE TRIGGER — EVERY OUT-OF-SCOPE FINDING GETS A DECLARED DISPOSITION, IN T"

⛔⛔ **A HOME IS A NAME AND A PLACE IN THE QUEUE — NEVER A CALENDAR DATE. DO NOT PUT A DUE DATE ON A BATCH (Kyle directive 2026-08-25).** His words: *"Who knows what we're gonna be doing on September fifth?"* **Batches are SLOTTED into the current batch/task list where they make the most sense; they are not booked against a day.** A date on a batch is a **fake commitment** — nothing enforces it, the queue in front of it moves, and it expires into a stale record that reads as a missed deadline rather than as work that was correctly re-ordered.
★ **THE ONE THING A DATE IS FOR, and it is the reason the mechanism exists at all: a period whose LENGTH is the point** — an observation window, a soak, a test period, a data-collection run. *"+48h gate"*, *"14-day soak"*, *"collect 30 days"*. **There the days ARE the content**, so the date is a measurement parameter, not a promise. `RUNNING_ISSUES` #87's *"+48h gate"* is the correct shape; **`B-GATE-GUARD` due 2026-09-05 was not.**
<!-- /P5-MOVED id=P5-54 -->

<!-- P5-MOVED id=P5-57 -->
### P5-57 — moved from CLAUDE.md, under "6.5 CC → Langston (AI-to-AI delivery) — Discord native"

> **🗄 The legacy Telegram SSH-deliver apparatus is ARCHIVED, not on standby** — the bridges were stopped and their unit files removed (#348). Reverting is a restore-from-archive job, not a switch flip. `1-system-manual/_archive/TELEGRAM_COMMS_APPARATUS_ARCHIVED_2026-07-01.md`.
<!-- /P5-MOVED id=P5-57 -->

<!-- P5-MOVED id=P5-60 -->
### P5-60 — moved from CLAUDE.md, under "0.a ⛔⛔ THE WORKFLOW — ELEVEN STEPS"

⛔⛔ **A PAUSE IS NOT A STOP (Kyle, KD-75 2026-11-13, restated 2026-11-22, KD-113).** When your batch is waiting — an observation window, xStock trading to open, a reviewer, a timed read — arm what the wait needs, then **move to your next agreed batch that does not depend on it**, and come back to finish and close the first when the wait ends. Unfinished scoped work is finished, never dropped; only ideas outside the scope become after-live proposals. *"anytime there's a pause in the action, then the session should move on to the next batch that isn't dependent on whatever is being waited on."*
<!-- /P5-MOVED id=P5-60 -->

<!-- P5-MOVED id=P5-61 -->
### P5-61 — moved from CLAUDE.md, under "3.2 MEMORY HARD CAP"

(Origin: CC-B's file hit 189KB — ~8× the cap — by retaining full narration of dozens of closed batches; collapsing them to one-liners cut it to 13KB with zero loss.)
<!-- /P5-MOVED id=P5-61 -->

<!-- P5-MOVED id=P5-62 -->
### P5-62 — moved from CLAUDE.md, under "5. Critical Rules — rule 17 (xStock trading window)"

(added during B79.0n.CONFIDENCE-CHAIN 2026-05-25 when Memorial Day paused the live xstock signal flow)
<!-- /P5-MOVED id=P5-62 -->

<!-- P5-MOVED id=P5-63 -->
### P5-63 — moved from CLAUDE.md, under "5. Critical Rules — THE EIGHT (read-first index)"

(Relocated from the shared MEMORY.md 2026-07-25; the content was already here, so this is a pointer index, not a copy.)
<!-- /P5-MOVED id=P5-63 -->

<!-- P5-MOVED id=P5-64 -->
### P5-64 — moved from CLAUDE.md, under "2. *(REMOVED 2026-08-21 — the workflow lives in §0.a + the eleven step skills)*" (B-PM-DISCIPLINE, one-in-one-out for rule 31)

⛔ **§2 held the long-form eleven-step workflow. Kyle removed it COMPLETELY: "there shouldn't be a second set of references to it."** Every step's full text moved, VERBATIM, into that step's own skill — see the §0.a table for the addresses; on 2026-11-20 those verbatim blocks were archived to `1-system-manual/_archive/WORKFLOW_SKILL_ORIGINAL_TEXT.md` and each skill's summary now carries the rules (B-WORKFLOW-IMPROVE Q10). **Do NOT restate a step here.**
**This heading is a forwarding address — `§2` is cited across frozen reports, so a citation to "§2 step N" means the step-N skill.** Batch naming and the change-class declaration moved intact to §3.0. *(`CLAUDE_MD_RULE_HISTORY.md` · `P5-06`)*
<!-- /P5-MOVED id=P5-64 -->

**Rule 31 origin (B-PM-DISCIPLINE OBJ-5, 2026-12-07):** KD-224 (Kyle, 2026-12-06) asked that every batch which calibrates or sets a trading number runs the approved edge-finding method (KD-184 r4, KD-209) at its start; rule 31 is the always-loaded trigger, the `edge-finding-method` skill holds the detail.

**Step 5 CI confirmation (B-CI-SPLIT-SLOW-TESTS, KD-257, 2026-12-28 cutover):** `13feefe58` changed the §0.a and rule-19 pointers from four required jobs to six for the parallel dt-sql and birth-cap jobs. `b2aa8f9ac` added Token Watch P10 as the seventh and synced the CI/CD job census. The live list is `REQ` in `scripts/crew-tooling/chores/ci-wait.sh`. The Step 5 all-green check still covers every job at the exact ref. P-11 adds a required Test Suite step within that census at `85eda96a6`.
