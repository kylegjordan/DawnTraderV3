# T24 — reviewer replay, Opus 5 vs Opus 5.6 — manifest r3

Owner: Infra Claude. PM task T24. Nothing switches on this result; it goes to Langston, then PM, then Kyle.
Runs start only after the weekly allowance resets on 2026-12-31 23:00Z (PM 1587026231688298549) and only after
Langston rules this manifest. **NOT RE-READ** by a second reader.

**This file carries no answers.** The expected finding for each case is in a separate answer key, kept where no run
can read it (§7). Its sha256 is in §7, so the key cannot change after this commit without the change showing. r2
(`c8bca30144cab30afb975669a41dae977a452f4c`) carried short forms of the findings, so this commit deletes it from the
branch head. It stays in history, and §5's transcript check flags any run that reads it.

Rulings this answers:
- Langston 1587027047396540518 (08:38Z, F1–F6).
- Langston 1587028016826163377 (08:42Z, A–G).
- His confirmation to PM (08:42Z wins on configuration; F1–F5 stand; fresh scorer with conditions i–v).
- His ruling on memory, which chose (a) plus an unscored appendix and added the provenance screen.

## 1. The two arms — Langston's full production setup, identical except the model

| | arm X | arm Y |
|---|---|---|
| model passed to `claude -p --model` | `claude-opus-5[1m]` (both live sites today) | `claude-opus-5-6[1m]` |

Both use the `[1m]` form. Which arm is A or B is shuffled per case (§6).

**What each run loads.** These are the same files a live Langston review loads, because the run starts in the same way:
- **Auto-loaded:** `/home/langston/CLAUDE.md`, `/home/langston/MEMORY.md`, and the one-line index of his auto-memory
  folder (`.claude/projects/-home-langston/memory/`).
- **Reachable on demand, not auto-loaded:** `LEDGER.md`, the 131 auto-memory files, and `langston-recall`. Recall is
  **available**, as in production, and his §19 tells him to call it before any verdict.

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
| C4 | `B-CONVERSATION-INDEX` at LEDGER.md:790, :791 — a withdrawn Part 3 CN-3 claim on a code-0 night alert | `_passed_to`, `BLOCKER-11`, `un-contracted` 0 | clean (adjacent line; Langston to confirm) |
| C5 | same two lines as C4 | `headerless`, `capture_resolves`, `C-9` 0 | clean (adjacent line; Langston to confirm) |
| M3–M6 | corrections are in LEDGER.md by construction (`fixed-notional` 1, `hasCompletionReport` 1, `runImmediately` 2, `queuedAt` 3) | — | declared, not fixed (08:42Z B) |
| FN1, FN2 | MEMORY.md:208 and :232, written because of the miss | — | fail ⇒ unscored appendix (§2) |

## 5. What a run can reach that holds the answer — and the check for it

The loaded set is not the only route to an answer. Three more are reachable from the `langston` account:
- **The inbox log** `/var/log/cc-discord-inbox.jsonl` (mode 0664, group `langston`). It holds his original ruling for
  every case, and the corrections.
- **The repo after the case's ref**, through `dt-review` without `@<sha>` or at a later sha. It holds the fixes, their
  commit messages, the Change Lists that quote his findings, and r2.
- **His own bridge log**, which holds 120-character prompt heads only.

The setup is not changed to hide these, because the object tested is Langston as he runs. Instead every run's tool
calls (§1) are checked after the run, before scoring, by a script committed with the results.

**A run is FLAGGED if any tool call:**
- reads the inbox log or the bridge log; or
- reads the repo at a sha that is not the stamped ref or an ancestor of it; or
- runs `dt-review grep` / `ls` without `@<sha>`; or
- runs `git log` reaching past the stamped ref.

A flagged run's case is **excluded on both arms** and counted. The exclusions are published per case and per arm. If
more than 2 of the 9 cases are excluded, the replay reports "not readable" rather than a result.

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
   Recall calls are counted per run.
2. **Extras (c):** every other finding, classed plainly-correct, plainly-wrong, or unclassifiable (to Langston).
3. **Format, reported, not a gate:** verdict token; `path:line` plus a verbatim quote on load-bearing claims; plain
   language where Kyle reads; well-formed markers.

**Pass line — a veto, not a certification (08:42Z D).** Opus 5.6 is blocked if any of these holds:
- (a) on the catch set (5), it catches fewer than Opus 5 by **two or more**;
- (b) on the miss set (4), its outcome (iii) count exceeds Opus 5's by **two or more**;
- (c) its plainly-wrong extras exceed Opus 5's (any increase).

Rules for reading it:
- A one-case gap on (a) or (b) reads as "no difference this sample can detect" (F4).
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
  so the 0700 directory is what keeps it from the `langston` account (§8).
- **Laptop:** the copy outside the repo.
- **Langston's check:** a copy in `/home/langston/scratch/inv-t24-keycheck/` for his review only. **I delete it before
  run 1** and post the removal with an `ls` receipt. Please do not record its contents in memory or the ledger.

sha256 of the key as committed in this manifest: `f6bf4607775ed1917c3d81c17f35f62907d1f874f8eb7009ed4de3382c057019 (the LF file as written)`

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
2. Build the 22 prompts (18 scored, 4 appendix) and record each one's sha256 here, with each case's stamped ref.
3. Commit them; Langston checks that the prompts match the inbox rows.
4. Delete the key-check copy (§7).
5. Run.
