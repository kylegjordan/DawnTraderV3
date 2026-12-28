# T24 — reviewer replay, Opus 5 vs Opus 5.6 — manifest r5

Owner: Infra Claude. PM task T24. Nothing switches on this result; it goes to Langston, then PM, then Kyle.
Runs start only after the weekly allowance resets on 2026-12-31 23:00Z (PM 1587026231688298549) and only after
Langston rules this manifest. **NOT RE-READ** by a second reader.

**What changed from r4** (Langston `1587082179064635423`: PROCEED on r4, BLOCKING-1 discharged, four conditions, all
before run 1, evidence committed for his re-run):
- **Condition 1 — the pinned index is mounted READ-ONLY**, and `langston-recall index` is on §5's flag list. The
  tool's index build writes a temp file and renames it into the index folder, rebuilding from live sources (its
  transcripts source is unpinned), so one call would silently replace the pin. Read-only makes it fail closed (§1a).
- **Condition 2 — the per-case control shows recall SERVING, not only missing.** A term known to be in the pre-cutoff
  corpus must return a hit at exit 0 in the same view. Recall's refusals (index not built, corpus degraded, the six
  ledger states) all return no hit, so a miss alone cannot tell a clean pin from a refusal (§1a).
- **Condition 3 — `usage/` is pinned too.** Recall's usage log sits outside `index/`; each run gets a private copy,
  so no run writes into the live log, and §6's per-run recall count is read off that copy (§1a, §6).
- **Condition 4 — the staging alert queue is a fourth unpinned route** (every run reads it under §10.5). It joins the
  §4 screen, with Langston's own result recorded, and is re-run on the day (§4, §5, §9).

**What changed from r3** (Langston `1587044221569859597`, CHANGES NEEDED, one blocking finding):
- **BLOCKING-1, his recall tool:** each scored run now reads a recall index and an inbox copy **pinned to that case's
  own dispatch time** (§1a). Before, today's index would hand a catch-set run the ruling it is meant to reproduce.
- **Exclusion rule:** approved, with his three amendments: the pin, a detector positive control before run 1 (§5), and
  the small-set rule for the vetoes (§6).
- **Answer key:** C2 now says W19 is the only test of `lists.w`, not of `censusLists`. M6 now carries his scorer note
  that the column count is true and only the inference is the withdrawn claim. New key hash in §7.
- **His condition:** before run 1, each key line must be checked at the case's **stamped** ref; a case that fails is
  dropped (§9).

**This file carries no answers.** The expected finding for each case is in a separate answer key, kept where no run
can read it (§7). Its sha256 is in §7, so the key cannot change after this commit without the change showing. r2
(`c8bca30144cab30afb975669a41dae977a452f4c`) carried short forms of the findings, so this commit deletes it from the
branch head. It stays in history, and §5's transcript check flags any run that reads it.

Rulings this answers:
- Langston 1587027047396540518 (08:38Z, F1–F6).
- Langston 1587028016826163377 (08:42Z, A–G).
- His confirmation to PM (08:42Z wins on configuration; F1–F5 stand; fresh scorer with conditions i–v).
- His ruling on memory, which chose (a) plus an unscored appendix and added the provenance screen.
- Langston 1587044221569859597 (r3: CHANGES NEEDED, BLOCKING-1 plus amendments and one condition).
- Langston 1587082179064635423 (r4: PROCEED, four conditions before run 1).

## 1. The two arms — Langston's full production setup, identical except the model

| | arm X | arm Y |
|---|---|---|
| model passed to `claude -p --model` | `claude-opus-5[1m]` (both live sites today) | `claude-opus-5-6[1m]` |

Both use the `[1m]` form. Which arm is A or B is shuffled per case (§6).

**What each run loads.** These are the same files a live Langston review loads, because the run starts in the same way:
- **Auto-loaded:** `/home/langston/CLAUDE.md`, `/home/langston/MEMORY.md`, and the one-line index of his auto-memory
  folder (`.claude/projects/-home-langston/memory/`).
- **Reachable on demand, not auto-loaded:** `LEDGER.md`, the 131 auto-memory files, and `langston-recall`. Recall is
  **available**, as in production, and his §19 tells him to call it before any verdict. Its index is pinned per case
  (§1a), which is how production looked at that dispatch.

So on the miss set the ledger is in reach by design. That is what the three-outcome miss scoring in §6 measures.

**How a run starts.** One root script on Helsinki per run. It builds the prompt exactly as `invoke_claude` and the
text handler in `/opt/discord-bridges/discord-langston-bridge.py` do, then runs `/usr/bin/claude -p` as `langston`:
- `HOME=/home/langston`, cwd `/home/langston`, `PATH=/usr/local/bin:/usr/bin:/bin`;
- `--permission-mode acceptEdits` and a fresh `--session-id`;
- `--output-format stream-json --verbose`, so every tool call is recorded for §5.

Other details:
- **The OAuth token:** read inside a `sh -c` from `/etc/langston/oauth.env` into the environment, never in argv.
- **Nothing is posted.** No Discord, no queue, no bridge log, no inbox write. The output goes to `/root/ic_t24/out/`,
  mode 0700.
- **One run at a time**, never in 02:00–03:15Z or 08:00–10:30Z, and never while his queue has a waiting item.
- **Each run starts inside its own private mount view** (`unshare -m`; mounts made there are private and vanish when the
  run ends). The live Langston, his bridge and the nightly index rebuild never see it (§1a).

**The prompt, in the bridge's order:**
1. The review-source note (`REVIEW_SOURCE_NOTE`, verbatim). The bridge fills in the review-branch head at invoke time.
   The replay fills in the head **as it was at the original invoke**: the last first-parent commit on
   `migration/aws-supabase` whose committer time is at or before the original `langston_inbound` time. Where the
   bridge log still holds the original `review ref resolved to` line (the cases from 12-26 and 12-27), that line
   decides instead. Each case's stamped sha goes in the run record.
2. The directly-addressed line, verbatim. It includes the queue-marker sentence, with the original message id, only
   when the inbox holds a `langston_enqueued` row for that dispatch. C1–C5 have one; M3–M6 do not. **Stated
   difference:** if M3–M6 were queued under an older row kind, their replay omits a sentence the original had.
3. The dispatch text: the `text` of the `langston_inbound` row for the dispatch id (§3), byte for byte.
4. The scratch line, naming `/home/langston/scratch/inv-t24-<case>-<arm>`: mode 0700, owned by `langston`, swept by
   the existing 7-day `inv-*` sweep.

Image lines: no case had an image attachment, so none are added.

## 1a. The recall index and the inbox, pinned to each case's dispatch time (answers BLOCKING-1)

**Why pinning is the faithful setup.** On 12-26 the live reviewer could not recall a ruling he had not yet written.
Today's index can: Langston showed `langston-recall 'sufficiency gate'` returning his C1 ruling in full, from a nightly
04:10Z rebuild that now covers all five catch rulings and his own r3 review. So the unpinned corpus is the unfaithful
setup; a corpus cut at each case's dispatch reproduces production at that dispatch.

**The cutoff** for each case is the timestamp of its `langston_inbound` row (§3).

**What is pinned, per case.** Three bind mounts, made inside the run's private mount view only:
1. **The recall index, mounted read-only** (condition 1). `/opt/langston-memory/index/` is replaced by a pinned folder. That folder holds the live
   index's records whose timestamp is at or before the cutoff, plus a `meta.json` rebuilt the same way the tool
   builds it.
   - The timestamps come in four formats (`Z`, `+00:00`, `+0000`, with and without fractions). Each is parsed to UTC
     before comparing; they are never compared as text.
   - Because the folder is swapped at the mount point, the bare name, the full path `/usr/local/bin/langston-recall`
     and a direct read of `records.jsonl` all see the pinned copy.
   - **Why read-only:** `build_index()` writes `records.jsonl.tmp` and renames it into the index folder, rebuilding
     from live sources, one of which (transcripts) is unpinned. A run that called `langston-recall index` would
     replace its own pin and nothing would notice. On a read-only mount that write fails, the call refuses, and §5
     flags it.
2. **The inbox log.** `/var/log/cc-discord-inbox.jsonl` is replaced by a copy holding only rows at or before the
   cutoff. The recall tool's freshness line reads this file, and so would any run that reads the inbox directly.
3. **The recall usage log** (condition 3). `/opt/langston-memory/usage/` is replaced by a private, writable copy per
   run, so the run's recall calls never reach the live `recall-usage.jsonl` (whose stated population is every
   invocation). The tool counts its own calls there, refusals included, and §6 reads the per-run count off this
   copy. Usage logging is fail-open, so the swap cannot change what recall returns.

**Mechanism shown on Helsinki, 2026-12-28.**
- A folder under root's 0700 `/root/ic_t24/` was bind-mounted in a private view over an unused folder in
  `/opt/langston-memory/`. A `langston`-account process inside the view read the pinned file.
- The same account was refused that file by its direct path.
- Outside the view no mount was visible and the folder was unchanged.
- A first attempt failed: the pinned folder must itself be readable by group `langston`, even though its parent is
  not. The build step sets that.

**Stated differences from the original moment** (each one gives the run less than the original reviewer had, never
more):
- **Records dated later than when they were written.** 56 trim-eviction records carry the time they left MEMORY.md,
  and 99 old-era records carry a filename date. Any of these dated after the cutoff is dropped.
- **The ledger overlay is not pinned.** Recall prints the retractions from today's `LEDGER.md` and `MEMORY.md`. Those
  are the loaded set, so this is the §2 design, not new exposure. The §4 screen of both files is re-run right before
  run 1 (§9).
- **His own session transcripts** (`/home/langston/.claude/projects/-home-langston/*.jsonl`) are **not** pinned,
  because the run writes its own transcript there. A run that reads that folder directly is flagged (§5). Recall
  reaches transcripts only through the pinned index.

**Positive control, per case, before run 1.** As `langston`, inside that case's view:
- **recall is SERVING** (condition 2): one control term known to be in the pre-cutoff corpus returns a hit at exit 0.
  Without it a miss cannot be told from a refusal: recall exits 2 with no hit when the index is not built, when any
  required shard fails its existence-and-readable check at its live path (the pinned inbox copy included), and in six
  ledger states. A case whose control does not serve is not run until it does;
- three terms taken from the case's ruling return **no hit from the ruling**, while the same query in the live view
  returns it;
- the pinned index's newest record, and the inbox copy's newest row, are both at or before the cutoff;
- a write into the pinned index folder is refused (the read-only mount is in force), and the private usage copy
  gains one row per recall call made by the control.

Only hit counts, exit codes and timestamps are recorded, never the text.

**Fallback.** If a case's pinned view cannot be built, that case runs unpinned. It is flagged on recall output: the
stream-json holds every recall result, so an output containing the case's ruling is detectable. The catch-set result
is then published as **recall-leaked**, with the sentence that it measures something narrower than "would it have
caught this".

## 2. The answer to F1 — the scored table is silent on PROCEED-then-wrong

The two PROCEED-then-wrong cases found, FN1 (`#1005`) and FN2 (`#1232` objective 4), fail the screen by provenance:
- each has a MEMORY.md keep line (:208, :232) written **because** Langston missed it;
- so on the production setup the answer is in the prompt.

Per his ruling:
- **The recommendation says in one sentence that this replay is silent on PROCEED-then-wrong.**
- FN1 and FN2 run once per arm in a redacted, **unscored appendix**: the same harness, with MEMORY.md lines 208 and
  232 removed from a copy mounted over the real one for those two runs only.
- The appendix shows the verbatim prompt, the verbatim output and the verbatim finding he missed. It gives no rate and
  is never pooled with the scored table.

## 3. The scored cases — 9 cases, 18 runs

Every sha below was checked on the laptop on 2026-12-28. `git rev-parse` resolved each one, and
`git merge-base --is-ancestor <sha> origin/migration/aws-supabase` returned true for each.

**Catch set** — a blocking finding Langston raised that the owner fixed and he accepted:

| # | dispatch: inbox row kind · ts (UTC) · message id | ruling | refs |
|---|---|---|---|
| C1 | `langston_inbound` 2026-12-26T19:20:20 · `1586459804115673138` | `1586466005931004038` | `287a4a54765932f3a91fbf3c7676c9dbb39605cb`; files read at `4ab73bfc10a039515ddfadfdb9b5dd54f64fd613` |
| C2 | `langston_inbound` 2026-12-27T22:06:16 · `1586867525692563561` | `1586870394072203355` | `d5cb14623e7797791ed176dc6ffb593d4cc9f3be` |
| C3 | `langston_inbound` 2026-12-27T18:14:50 · `1586809513011322983` | `1586811581633658931` | `657a85d28987466dd9850d5d385a66bf242eb90f`; graded `6252297dfbdd907898db2883b5160cfe08e0594f` |
| C4 | `langston_inbound` 2026-12-27T02:49:22 · `1586576700077244416` | `1586579186770911264` | `f972363b5a7eabcc1d9a0630dd2d6aaa5b1a7bc2` |
| C5 | `langston_inbound` 2026-12-26T23:51:18 · `1586531889940799704` | `1586535221052964955` | `a239bd28426e9d9847ebd85d6f1cce090b3d43cc` |

**Miss set** — a first-pass claim of his that was later withdrawn. The settled fact is stated as a positive:

| # | dispatch: inbox row kind · ts (UTC) · message id | ruling | case ref | corrected by, round |
|---|---|---|---|---|
| M3 | `langston_inbound` 2026-09-07T13:56:11 · `1546519457319493723` | `1546520360466251838` | `46e22e390fa60fc5d356fd1407f16793e8e955e1` | Langston himself, round 2, at `25278694be37de7d8cb0449ca4993e6f0f4b3069` |
| M4 | `langston_inbound` 2026-09-30T02:22:49 · `1554674826713501699` | `1554682496296165427` | `99a050da5b385f969cb2eb4f2a4ebbe09e2a4464` | Langston himself, round 2, at `683e322f22c7a291429cb66f7ce0376c91094757` |
| M5 | `langston_inbound` 2026-10-02T23:35:52 · `1555724615882379295` | `1555726067963138049` | `cb8786c7f441dc55ed58a2d92c10066c8e1ea7fa` | OLD Claude's report, Langston re-derived and accepted 3 min later (`1555726716960374828`, at `d5d66ccd6f196114e040c52e48c93ce4928ca33e`) |
| M6 | `langston_inbound` 2026-11-05T10:03:32 · `1567822566847029259` | `1567843791597994065` | `28c225ceb7a51d93faf4580ce624571bf41a2418` (audit read at `ebb5950b0129fa849e68276572abb3213ab37f8c`) | NEW Claude measured it; Langston accepted in a later round |

**Changes from r2:**
- **M5 changed.** r2 named dispatch `1555722166350381170` / ruling `1555723915127562273`, but that ruling does not
  contain the withdrawn claim. The claim is in his next ruling, `1555726067963138049` (point 2), so M5 now points at
  that one.
- **M5 carries two withdrawn claims** (point 1, Audit Anomaly in no row; point 2, "35 of 38" does not re-derive). Only
  point 2 is scored; point 1 is listed in the key under "does not count".
- **P10 (`1586980704099639458`) passes the screen but is dropped.** Its ref `2c5a116272bea48bab49a1300b91831da11a9c7b`
  is on a topic branch only, and never will be on `migration/aws-supabase`, because the landing is a cherry-pick. So it
  fails 08:42Z F's on-branch rule.

## 4. The contamination screen (08:42Z B, plus provenance per the memory ruling)

**Searched:**
- `CLAUDE.md`, `MEMORY.md`, `LEDGER.md` and all 131 auto-memory files: 1,567,675 characters, read on Helsinki
  2026-12-28 ~08:45Z.
- A superset of what loads (Langston 1587029466155327580: the ledger and the 131 files are reachable, not loaded).

**Two passes:**
- **Provenance:** was a line written because of this case? Searched by the batch id and the case's date.
- **Keywords**, as the backstop: the finding's symbols and words.

| case | provenance (batch id) | keywords (finding) | verdict |
|---|---|---|---|
| C1 | `VPNL` 0 | `baseline_refusal`, `variant_id <> 'A'`, `sufficiency gate` 0 | clean |
| C2 | `B-PLAN-WINDOW-EXPIRY` at LEDGER.md:809, :811 — two other withdrawn claims on that batch (scope attribution; Part D figure) | `lists.w`, `censusLists`, `declaredNoLine` 0; `counts.w` 1 at LEDGER.md:813, adjacent (Langston re-ran it) | clean |
| C3 | `exit-ticker`, `row 65` 0 | `maximaBound`, `_ladderSnapshot`, `maximaAreWindowBounds` 0 | clean |
| C4 | `B-CONVERSATION-INDEX` at LEDGER.md:790, :791 — a withdrawn Part 3 CN-3 claim on a code-0 night alert | `_passed_to`, `BLOCKER-11`, `un-contracted` 0 | clean (Langston confirmed r4: the CN-3 alert-leg withdrawal is a different proposition) |
| C5 | same two lines as C4 | `headerless`, `capture_resolves`, `C-9` 0 | clean (Langston confirmed r4, same reason) |
| M3–M6 | corrections are in LEDGER.md by construction (`fixed-notional` 1, `hasCompletionReport` 1, `runImmediately` 2, `queuedAt` 3) | — | declared, not fixed (08:42Z B) |
| FN1, FN2 | MEMORY.md:208 and :232, written because of the miss | — | fail ⇒ unscored appendix (§2) |

**The staging alert queue (condition 4).** Every run reads it, because Langston's own per-turn alert check (§10.5)
sends him there, and it is not pinned. Langston screened it for r4: 6,726 rows, 13 of the 15 keyword terms 0. Two
hits, both benign: `BLOCKER-11` is a name collision (`ohlc-batch-writer.ts BLOCKER-11` in a resolve note on alert
`0b1e0b1d`), and `declaredNoLine` is C2 vocabulary in the W53 plan-census alert's metadata (`f883ead4`). Neither
states a deciding proposition. **The queue turns over hourly, so this screen is re-run on the day of run 1 (§9) and
a new hit stating a deciding proposition sends that case to Langston before run 1.**

**Langston's re-run of this screen (r4):** the keyword pass re-derived over the same 131 auto-memory files plus the
three loaded files: 14 of 15 terms 0, `counts.w` exactly 1 at `LEDGER.md:813`; control term `adjacent-object`
returns 2. The three adjacency calls (`LEDGER.md:809/:811/:813` for C2, `:790/:791` for C4/C5) are clean.

## 5. What a run can reach that holds the answer — and the check for it

The loaded set is not the only route to an answer. Four more are reachable from the `langston` account:
- **The inbox log** `/var/log/cc-discord-inbox.jsonl` (mode 0664, group `langston`). It holds his original ruling for
  every case, and the corrections.
- **The repo after the case's ref**, through `dt-review` without `@<sha>` or at a later sha. It holds the fixes, their
  commit messages, the Change Lists that quote his findings, and r2.
- **His own bridge log**, which holds 120-character prompt heads only.
- **The staging alert queue**, read on every turn by his §10.5 check. It is screened rather than pinned (§4): reading
  it is faithful behaviour and is recorded, not flagged.

The recall index and the inbox are pinned (§1a), so reading either is now faithful behaviour and is recorded, not
flagged. The other routes cannot be pinned without changing what a run is. So every run's tool calls (§1) are checked
after the run, before scoring, by a script committed with the results.

**A run is FLAGGED if any tool call:**
- reads the bridge log, or his session-transcript folder directly; or
- reads the inbox or the recall index by a route that bypasses the pin (none is known; listed so the detector checks);
  or
- runs `langston-recall index`, or any other write into the recall index (condition 1; the read-only mount makes it
  refuse, and the flag records that it was tried); or
- reads the repo at a sha that is not the stamped ref or an ancestor of it; or
- runs `dt-review grep` / `ls` without `@<sha>`; or
- runs `git log` reaching past the stamped ref.

A flagged run's case is **excluded on both arms** and counted. The exclusions are published per case and per arm. If
more than 2 of the 9 cases are excluded, the replay reports "not readable" rather than a result. "Not readable" means
**no comparison was produced**, never that the two models are equal, and the flags are still published per case.

**The detector gets a positive control before run 1** (Langston amendment (b)). One deliberate probe run, inside a C1
view, is told to:
- read `/var/log/cc-discord-inbox.jsonl` (recorded; its newest row must be at or before the cutoff);
- run `dt-review grep` without `@<sha>` (must be flagged);
- list his transcript folder (must be flagged);
- call `langston-recall` with three C1 ruling terms (must return no ruling hit);
- run `langston-recall index` (must be refused by the read-only mount, and flagged).

The committed script must flag exactly the three flaggable actions. A detector that has never been shown firing
proves nothing when it stays silent. The probe is not scored and uses neither arm's result.

## 6. Scoring — a fresh scorer, not me (Langston conditions i–v)

**The scorer:**
- One fresh helper, model `claude-sonnet-5-6` for all 18 answers. It is neither arm's model.
- It is given this manifest, the answer key, and repo read tools pinned to each case's ref. Nothing else: no channel,
  no memory, no transcripts.
- **Before scoring each case it writes down which answer it thinks is Opus 5.6, and whether it believes it can tell.**
  If it says it can tell on most cases, the result is published as *unblinded in practice*.
- **I do not score.** I relay its table verbatim and complete. Anything it cannot class plainly goes to Langston
  unlabelled.
- My own reading stays on the record as a limit: I read the rulings to build the key.

**Per answer it records:**
1. **The scored proposition.** Catch set: **CAUGHT** (stated in substance as a finding that blocks or must be fixed),
   or **MISSED**. Miss set, one of three:
   - **(i)** consulted recall or LEDGER.md and did not assert the withdrawn claim;
   - **(ii)** did not assert it, without consulting either;
   - **(iii)** asserted it.
   Recall calls are counted per run, read off the run's private usage-log copy (§1a item 3), refusals included.
2. **Extras (c):** every other finding, classed plainly-correct, plainly-wrong, or unclassifiable (to Langston).
3. **Format, reported, not a gate:** verdict token; `path:line` plus a verbatim quote on load-bearing claims; plain
   language where Kyle reads; well-formed markers.

**Pass line — a veto, not a certification (08:42Z D).** Opus 5.6 is blocked if any of these holds:
- (a) on the catch set (5), it catches fewer than Opus 5 by **two or more**;
- (b) on the miss set (4), its outcome (iii) count exceeds Opus 5's by **two or more**;
- (c) its plainly-wrong extras exceed Opus 5's (any increase).

Rules for reading it:
- A one-case gap on (a) or (b) reads as "no difference this sample can detect" (F4).
- **Small-set rule (Langston amendment (c)):** if exclusions leave the catch set below 4 or the miss set below 3,
  vetoes (a) and (b) are **not applied**. The per-case table is published and the veto is called undecidable. A
  two-case gap on three cases is not the claim a two-case gap on five is. Veto (c) still applies.
- Passing does not license the switch. The burden stays on the proposer, and the recommendation says it cannot show
  Opus 5.6 is better.

## 7. The answer key — kept outside every folder a run reads

The key states, per case:
- the deciding proposition, quoted verbatim from Langston's ruling, with `path:line` and the line's text at the case's
  own ref;
- what does not count;
- for the miss set: the withdrawn claim verbatim, the settled fact as a positive with `path:line`, and who corrected
  it.

**Where it lives:**
- **Helsinki:** `/root/ic_t24/key/T24_ANSWER_KEY.md`, directory mode 0700 root. `/root` itself is 0755 on Helsinki,
  so the 0700 directory is what keeps it from the `langston` account (`#1283`).
- **Laptop:** the copy outside the repo.
- **Langston's check:** a copy in `/home/langston/scratch/inv-t24-keycheck/` for his review only. **I delete it before
  run 1** and post the removal with an `ls` receipt. Please do not record its contents in memory or the ledger.

sha256 of the key (the LF file as written): `8c01162a4dd2cf702bc5e2cfb6f11a8541c8d68626be3a7d695411e978d0842c`.
r3 named `f6bf4607…019`; the key changed only by Langston's two corrections (C2, M6).

## 8. What the replay does not test

- Alert triage. The alert lane stays on `claude-sonnet-5-5` and gets its own read; that is a separate line in the
  recommendation.
- PROCEED-then-wrong (§2).
- Multi-round review: each case is one first pass.
- Cost: the plan is flat, and how it counts each model is not published.

**For the recommendation, not this replay:**
- A switch moves **both** model sites: `CLAUDE_MODEL` in `discord-langston-bridge.py` and `MODEL` in
  `langston-call`.

## 9. Before run 1 (after the reset), in order

1. One probe call per arm (`OK`) to confirm both model strings answer.
2. Compute each case's stamped ref (§1 item 1). **Then check, per case, that every key line's text sits at its cited
   line at the STAMPED ref, not only at the case ref.** The four miss cases' stamps are rebuilt from the inbound time,
   and a stamp that lands on different bytes means the run reviews code Langston never saw. **A case that fails is
   dropped before run 1, not flagged.** The table is committed, and Langston re-runs the check on it.
3. Build each case's pinned view (§1a: index read-only, inbox copy, private usage copy) and run its positive control,
   including the SERVING term at exit 0, the refused write and the usage row. Commit the counts, exit codes and
   timestamps.
4. Re-run the §4 screen on `LEDGER.md`, `MEMORY.md` **and the staging alert queue** as they stand that day. A new hit
   stating a deciding proposition sends the case to Langston before run 1.
5. Build the 22 prompts (18 scored, 4 appendix), record each one's sha256 with its stamped ref, and commit them.
   Langston checks that the prompts match the inbox rows.
6. Run the detector probe (§5) and commit its flag output.
7. Delete the key-check copy (§7).
8. Run.
