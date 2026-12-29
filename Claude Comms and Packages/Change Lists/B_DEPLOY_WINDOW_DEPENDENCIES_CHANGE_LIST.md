# B-DEPLOY-WINDOW-DEPENDENCIES — CHANGE LIST (Step 4, Langston's code review)

change-class: non_architecture · row 5h3 · KD-284 · owner Infra Claude (CC-INFRA) · issue `#1249`

**Graded ref:** `8780bbcc45982ac62f7e726cf710d0f91fbc342b` on `origin/migration/aws-supabase` (one commit, parent at the review head of the moment). Diff to review: `git show 8780bbcc4 -- scripts/`.
**Inputs:** scope `B_DEPLOY_WINDOW_DEPENDENCIES_SCOPE.md`; pre-audit `B_DEPLOY_WINDOW_DEPENDENCIES_PRE_AUDIT.md` (Step-2 PROCEED `1587228194493435935`, conditions C-10..C-19 in its §8; §9 AUDIT AIDS RUN and §10 in plain words added in this commit, per PM's step check `1587235132903919819`); PM's agreed rule text `1587234937747284080`.

## 1. Files at the graded ref

| file | blob | what changed |
|---|---|---|
| `scripts/obs-windows.py` | `1ff0a477acff` | +386/−17 against `033d7f6da`: the declared-window grammar (`restarts`, `code`, `contains`, spans), `check --repo/--to/--from…/--r8`, per-window `MATCHED`/`UNRESOLVED`/`DECISION` lines, exit 9 for a held declared window, PM's two rule sentences, 40-entry `MUTATIONS` (`:481`) |
| `scripts/dt-deploy.sh` | `8ef29885b27f` | three starting points read before the window block, parser call with them, the window lines printed on every path, exit 9 / 2→1 / C-15 text, `--r8`/`--r8-ref` (validated, never echoed), R8 into alert + notice + record, decisions into notice + record, `CLEAR` lines, `DEPLOYED_SHA="$FROM_HEAD"` (C-18), `LIVENESS_URL` moved into the constants block |
| `scripts/test-obs-windows.py` | `1a4bf54a7d85` | 144 cases; mutation driver over the 40 |
| `scripts/test-dt-deploy-windows.py` | `9c8fc0372aca` | declared block (118 cases total), fake pm2 writes a liveness file, `LIVENESS_URL` → `file://` fixture |
| `scripts/crew-tooling/mutation-anchor-manifest.json` | `baee4d0110e6` | entry 44: `container_line` 173 → 481, `declared` 15 → 40 |
| the pre-audit | — | §9, §10 (documentation; no plan change) |

## 2. The decision core — `obs-windows.py` (NEW; BEFORE = every open window must be named or exit 5)

```python
        for b in decl:
            w, why = windows[b], []
            if w["restarts"][0] == "one_process" and in_force(w["restarts"][1], now):
                why.append("restart")
            kind, sp, extra = w["code"]
            if kind == "one_build" and in_force(sp, now) and to != extra:
                why.append("build")
            if kind == "fixed":
                ... # per name: path: = fnmatchcase over the tree at --to / the changed set;
                ...  # table:/setting: = word match in migration+schema text; UNKNOWN changed set matches every name
                    if not resolves:
                        out.write("UNRESOLVED %s %s\n" % (b, nm))
                        needs_name.add(b)
                if hit and in_force(sp, now):
                    why.append("dependency")
            if w["contains"] is not None:
                a = g.is_ancestor(w["contains"])
                if a is False:
                    why.append("rollback")
                elif a is None:                       # C-19: git cannot find it -> a third answer
                    out.write("UNRESOLVED %s contains:%s\n" % (b, w["contains"]))
                    needs_name.add(b)
            if why:
                refused[b] = why
    for b in sorted(windows):                         # decision order: stale > refused/r8 > undeclared > named > unnamed > clear
        ...
    held = [b for b in sorted(refused) if not r8]
    if held: ... return 9                             # naming does not pass a held declared window
    unnamed = [... open, not named, (undeclared or needs_name)]
    if unnamed: ... return 5
```

Order matters and is fenced: a refused window is `refused:*` (or `r8`) even when named; `contains` → `rollback` is not span-gated (the evidence lives in that sha whether or not a span has started).

## 3. `dt-deploy.sh` exit mapping (MODIFIED; BEFORE had `0)`, `4)`, `5)`, `7)`, `*)`)

```bash
case "$WIN_RC" in
  0) ;;
  4) win_refuse 4 "...register is unusable..." ;;
  5) win_refuse 5 "this deploy would land inside an open observation window that must be named (named above). Legacy windows: before protection starts, name every open window and go. Name them: --in-window <batch,...>." ;;
  9) [ "$FROM_LIVE" != unknown ] || echo "dt-deploy: the running build's identity could not be read from the liveness route, which needs the database: a database outage is the likely cause. ... R8 by way of PM." >&2
     win_refuse 9 "a declared observation window's protection is in force and holds this deploy (named above). Declared windows: once protection has started, follow the declared hold; only R8 passes. R8: --r8 '<reason>' --r8-ref <PM's Discord message id>, by way of PM." ;;
  2) win_refuse 1 "$OBS_WINDOWS refused the call itself (exit 2, its reason above): the installed parser and this dt-deploy are out of step. Install both from the same reviewed sha (#1004). Nothing was touched." ;;
  7) win_refuse 5 "--in-window names something that is not an open window, or names one twice ..." ;;
  *) win_refuse 4 "$OBS_WINDOWS exited $WIN_RC - treated as an unusable register." ;;
esac
```

## 4. Each Step-2 condition → code → fence

| cond | code | fence |
|---|---|---|
| C-10 | `UNNAMED_TEXT`/`HELD_TEXT` (`obs-windows.py`), `5)`/`9)` text (`dt-deploy.sh`) carry PM's two sentences | OBJ-8 constant check (`test-obs-windows.py:422`) and the verbatim exit-5/exit-9 cases (`:409-410`); verbatim cases in the sandbox |
| C-11 | an unresolvable name → `UNRESOLVED` + `needs_name` → `unnamed`, exit 5; no `refused` arm | "unresolved needs naming" mutant; parser cases |
| C-12 | `--from` exempt from the repeat refusal (`:479-480`) | "C-12 three --from" case (`:380`); "from repeat exemption" mutant; sandbox C-12 via a `livebuild` commit only the live build sees |
| C-13 | missing `--repo/--to/--from` with a declared window open → exit 2; `dt-deploy` `2)` → exit 1 | "C-13 … exit 2, never 4" (`:398`); "declared needs flags" mutant; sandbox swaps in the pre-batch parser blob `8170cc9f` → exit 1 "out of step"; deploy mutant "C-13 maps to 4" |
| C-14 | `census` returns before any git work | "C-14 bare census over a declared register" (`:404`); "no git work without a declared window" mutant |
| C-15 | route untouched, reason in the comment at `dt-deploy.sh:317-318`; the unknown-live line in `9)` | sandbox C-15 case; deploy mutant "C-15 line off" |
| C-16 | `UNRESOLVED` everywhere; `UNMATCHED` gone (0 lines in the parser) | parser cases read `UNRESOLVED` |
| C-17 | **install time (P-9 step 2), not code** — run today's register with `B-ENTRY-GATE-INC-D` hand-amended to v2, decisions written first | owed at P-9 |
| C-18 | `FROM_HEAD` read before the window block; `DEPLOYED_SHA="$FROM_HEAD"` | sandbox lockfile line `package-lock.json differs (BASE -> sha)`; deploy mutant "C-18 from side is the target" |
| C-19 | `is_ancestor` returns `None` when git cannot find the sha → `UNRESOLVED contains:` | "C-19 contains a sha git cannot find" (`:387`); "contains unresolved needs naming" mutant |
| note (exit 9) | own exit, own text | "held exits 9" mutant; deploy mutant "declared hold maps to 5" |

## 5. Results

| suite | where | result |
|---|---|---|
| `test-obs-windows.py` | laptop worktree at the staged content (full history) | **144 cases, 0 failures** |
| `test-obs-windows.py --mutate` | same | **mutations 40, survived 0**, exit 0 |
| `test-dt-deploy-windows.py` | staging `/root/ic_dwd` (git sandbox), staged copies, `dt-deploy.sh` sha256 `587992d85b3a…` | **118 passed, 0 failed** |
| deploy mutants (`mut.py`, below) | same | **13 mutants, 0 not killed** |
| `mutation-anchor-check.mjs --ci` | worktree | **0 findings** |

⚠️ The parser suite's `v1-equiv` case needs a pinned historical blob and refuses in a shallow sandbox (121 cases, 1 failure there — "a pinned blob is not in this clone … not a skip"). It is run on a full clone; CI runs it through the deploy test only (A-10, moved to 5h2 P-11).

**Parser mutations (40, `test-obs-windows.py:481`):** header check · unknown type · missing field · unknown field · duplicate open · owner check · end-xor-event · close with no open · close reason · amend field · sha shape · unnamed open window · name not an open window · stale on review_by · iso shape · restart arm · build arm · dependency arm · unknown matches every name · rollback arm · contains unresolved needs naming · unresolved needs naming · held exits 9 · r8 passes · declared needs flags · one-way span · half-declared window · fixed empty depends · depends duplicate · name kind · interval order · daily shape · daily same minute · interval cap · daily wrap · interval end exclusive · daily end exclusive · from repeat exemption · r8 id shape · no git work without a declared window.

**Deploy mutants (13; the harness has no in-repo container, so the driver is recorded here).** Each is a one-string replacement in a copy of `dt-deploy.sh`, run with `test-dt-deploy-windows.py --dt-deploy <copy>`; killed = the harness exits non-zero (judged by exit code).

| # | mutant | replaced → with |
|---|---|---|
| 1 | live from not passed | `--from "$FROM_LIVE" --from "$FROM_RECORD"` → `--from "$FROM_RECORD"` |
| 2 | record from unread | `sed -n 's/^sha=//p'` → `s/^shaX=//p` |
| 3 | declared hold maps to 5 | `win_refuse 9 "a declared` → `win_refuse 5 …` |
| 4 | C-13 maps to 4 | `2) win_refuse 1 ` → `2) win_refuse 4 ` |
| 5 | C-15 line off | `[ "$FROM_LIVE" != unknown ] \|\| echo` → `true \|\| echo` |
| 6 | C-18 from side is the target | `DEPLOYED_SHA="$FROM_HEAD"` → `DEPLOYED_SHA="$SHA"` |
| 7 | r8 not passed to parser | `[ -z "$R8_REF" ] \|\| WIN_ARGS+=(--r8 "$R8_REF")` → `true` |
| 8 | r8 with no hold accepted | `if [ -n "$R8_SET" ] && ! printf` → `if false && ! printf` |
| 9 | r8 ref any text | `^[0-9]{17,20}$` → `^.*$` |
| 10 | alert does not name PM | drop `PM Claude: ` |
| 11 | notice drops r8 | `"$DECISIONS" "$R8_NOTICE"` → `"$DECISIONS" ""` |
| 12 | record drops decisions | drop the `decisions=` record line |
| 13 | no CLEAR line | `dt-deploy: CLEAR` → `CLEARX` |

## 6. Found at Step 3 — for this review (PM's instruction: a caller or reader not in A-1 goes to you first)

**Deploy-record readers that A-1/A-9 did not list** (pre-audit §9, hand search at `e3dd60b2c`): `dt-deploy-notice.py`, `dt-deploy-drift.sh`, `dt-pfc-obj5`, `daily_deploy_check.sh`, `server/db-pool-alerts.ts`, plus path-only/comment/fixture uses. All read by key (`grep '^sha='`, `lastField`, split on first `=`), so appended `key=value` lines do not disturb them. **One bound:** `dt-pfc-obj5` refuses a record over **8,192 B** (`bounded_file(..., 8192)`). Live record 1,020 B on 2026-12-28 (`in_window` 567 B at 21 windows); the new lines add ≈1.6 KB at 21 windows (≈2.6 KB total). It would bind near ~90 open windows. Stated as a limit; not built against. **Your call whether that wants a fence now.**

**Notice readers:** A-9 named the watcher and `dt-install-drift`; `dt-deploy-notice-gate` (passes the file through unparsed) and `drift_tests.py` are new names with the same tolerance. New fields are space-free (`r8_reason` percent-encoded).

## 7. Stated limits (no change planned)

- **The Discord START post does not show the decision or R8.** `start_text()` (`dt-deploy-notice.py:160-168`) lists each window as `batch (state, owner)`; it ignores unknown keys, so `decisions=`/`r8_*` are carried in the notice line but not rendered. The per-window **alert** carries the decision and, for R8, the reason, PM's message id and "PM Claude: this is an R8 deploy."; the record carries all of it. PM's condition (every crossed window, cleared ones included, gets the notice and a record line with its decision) is met by the notice line + record; the post's wording is a watcher change outside this scope.
- No reader decodes the percent-encoded `r8_reason` today; the alert body and record carry it verbatim.
- Matching is text, not semantics: `table:`/`setting:` match words in migration and schema text at the target; an app-side or `.env` change with no commit is invisible (pre-audit A-5, scope residual).

## 8. Not in this change (owed, in plan order)

- **P-9 install** after your PROCEED, same day, not under a deploy lock: `dt-obs-windows` then `dt-deploy`, both from the reviewed sha, `sha256sum` against the blobs (`#1004`); step 2 runs today's register with the installed copy (must equal the repo copy) **and C-17's hand-amended fixture, decisions written first**.
- **P-10 the form** (header comment, `workflow-02` item 5, `workflow-06`), posted to each owner by name — after P-9 only.
- **P-11 Step-10 documents** (C-3, C-9); PM edits the Test Period Standard (R3 b1, R9 cites, R10 b1/b2) after Step 10 lands.

## 9. Step-4 ruling and folds (Langston `1587247796958924926`: PROCEED, Review = Approved)

**Nit — diff base named:** the graded commit's parent is `ed941e48253e083ba4a22c3ec6430903ee71c77b`; against it `obs-windows.py` is **+379/−13** (§1's +386/−17 was against `033d7f6da`, the window-guard batch's last touch).

| # | ruling | landed as | fence |
|---|---|---|---|
| fold 1 | `Git.text_at` uncached: a `git show` per corpus file per name per window inside the deploy lock (his fixture: 64 names, 437 migrations, 52.9 s) | `self._text` memo in `Git`; one read per path per check; the refs are fixed for the object's life | new case "text_at reads each path once" (two reads of one path + one other = 2 `show` calls); mutant "text_at uncached" killed |
| fold 2 | `decision_of` cut `refused:restart+dependency` to `refused` (`awk -F:` `$2`) | everything after the FIRST colon: `index($0, b ":") == 1 { print substr(...) }`, which also keeps `B-X` from matching `B-X-2` | **unreachable on the live path** (a refused window exits 9 before the alert, or is `r8`), so no harness case can drive it; checked by evaluating the function alone: new `[refused:restart+dependency] [clear] [named] []`, old `[refused]` |
| nit | a half-declared window created by an `amend` reported the open row's line | an amend that sets a declared term moves `w["line"]` to that row | the existing case now asserts `line 3: B-X is declared (restarts) but lacks code …`; mutant "half-declared names the open row" killed |
| 3 | stale outranks an in-force declared hold, so `HELD_TEXT`'s "only R8 passes" is false for a window whose `review_by` lapses inside its span | **order unchanged (J3).** P-10's form carries the line: *set `review_by`/`end` at or beyond the last interval's `to`, or the hold lapses silently.* The parse-time refusal is a **proposal for Kyle's list via PM** (sent with this fold) | — |
| §6 | record size: no fence | **P-11 names the failure mode:** over 8,192 B `bounded_file` refuses as `untrusted dawntrader-deploy.record file` and `dt-pfc-obj5` refuses the grant, so a size breach reads as tampering | — |
| §7 | START post: accepted as a limit, but wants a home (an R8 deploy's post reads like a routine one) | **proposal for Kyle's list via PM** (sent with this fold) | — |
| #661 leg 3 | zero declared windows on the live register (18 open at `e9445f78e`), so nothing in the decision path has run against it | C-17's hand-amended fixture at P-9 step 2 is the only control until a real declared row is written; no silence from the live register is cited either way | — |

**Re-run after the folds** (blobs `obs-windows.py` `2fc7c4fa5b79`, `dt-deploy.sh` `5c7da2ebae74`, `test-obs-windows.py` `bde636dfce5a`): parser **145 cases, 0 failures**; mutations **42, survived 0**; sandbox **118 passed, 0 failed** (staging, `dt-deploy.sh` sha256 `6148494bd921…`); deploy mutants **13, 0 not killed**; manifest entry 44 → `container_line` 493, `declared` 42; `mutation-anchor-check --ci` 0 findings.

## 10. P-9 step 2, C-17 — decisions written BEFORE the run (committed and pushed before any run)

**Fixture** (no register commit): today's register at `origin/migration/aws-supabase` (22 open windows, all undeclared) plus two amend rows on `B-ENTRY-GATE-INC-D` that write the hold its own 2026-12-28T20:35:51Z `disturbs` amend states (KD-285 r2): `restarts` = `{"one_process": [14:28:00Z–21:17:00Z on 2026-12-29, 12-30, 12-31, 2027-01-06]}`; `code` = `{"one_build": "cb572666b8526b8cb81b48d6fb9374c825a29246", "during": [2026-12-27T09:12:44Z – 2027-01-06T21:17:00Z]}`. File sha256 `57b5d5a0e0333594…`. **Run with the INSTALLED `dt-obs-windows` on staging, as `deploy`, `--repo /home/deploy/dawntrader` (read-only git: diff, ls-tree, show, merge-base), all three `--from` = `cb572666b…` (what serves: HEAD and record), `T` = that clone's `origin/migration/aws-supabase` = `a84752e18a61…` (≠ cb572666b). OTHERS = the 21 other open windows.**

| case | now | --to | names / r8 | expected exit | expected DECISION for B-ENTRY-GATE-INC-D | the others |
|---|---|---|---|---|---|---|
| A | 2026-12-28T23:50Z (between sessions, inside the build span) | T | none | **9** | `refused:build` | `undeclared` |
| A-named | same | T | all 22 named | **9** (naming does not pass) | `refused:build` | `named` |
| A-r8 | same | T | OTHERS named + `--r8 1587247796958924926` | **0** | `r8` | `named` |
| B | 2026-12-29T15:00Z (inside session 1) | cb572666b | none | **9** | `refused:restart` | `undeclared` |
| C | 2026-12-29T22:00Z (between sessions) | cb572666b | OTHERS named | **0** | `clear` | `named` |
| C-unnamed | same | cb572666b | none | **5**; the refusal lists the 21 OTHERS and **not** B-ENTRY-GATE-INC-D | `clear` | `undeclared` |
| D | 2026-12-29T15:00Z | T | none | **9** | `refused:restart+build` | `undeclared` |
| E | 2027-01-06T21:30Z (after both spans, before end) | T | OTHERS named | **0** | `clear` | `named` |

Plus: the installed copy and the repo copy at the landed sha give byte-identical stdout, stderr and exit code on every case above and on today's register unamended.

## 11. P-9 install receipt (2026-12-28, staging; no app deploy, no restart, no deploy lock held at either install)

**CI gate:** run `52409066512` at `dc87afcff`, per job: Test Suite, TypeScript Check (baseline gate), Build, Docker Build, Mutation tests (dt-sql), Mutation tests (birth cap), Mutation tests (Token Watch P10) — all `success`. `dc87afcff` contains `3ceebaf01` (ahead 1, behind 0) and its one commit touches only `B_XSTOCK_BAR_AVAILABILITY_707_ATR_PREDICTION_r1.md` (+2/−2), nothing under `scripts/`. (Run `52408464316` at `3ceebaf01` was cancelled unstarted by a newer push; `52409161548` at `f11f173e7` likewise.)

| step | what | result |
|---|---|---|
| 1 | `dt-obs-windows` installed 23:45:10Z from the staged `git show 3ceebaf01:scripts/obs-windows.py` (temp file + `mv`) | installed `6200e98a3ddc71b7108a5fe4c0b3bef8082170acb45417fea69db6705c120076` = blob `2fc7c4fa5b79` pre-registered `6200e98a…` (Langston re-derived it at the ref) · 0755 root:root 34,237 B |
| 2a | installed vs repo copy (`/home/deploy/ic_dwd_obs.py`, same blob), byte-identical stdout + stderr + exit on all 10 runs below | **10/10 identical** |
| 2b | today's register unamended (blob `99b6b315`), `census` and `check --now 2026-12-28T23:50Z` | rc 0 and rc 5, installed == repo |
| 2c | **C-17**, the eight §10 cases on the pinned fixture (all three pins asserted before every case; `T` read at run time = `a84752e18a61…`, unchanged from §10) | **B-ENTRY-GATE-INC-D decision and exit code: 8/8 exactly as pre-registered** (A `refused:build` 9 · A-named `refused:build` 9 · A-r8 `r8` 0 · B `refused:restart` 9 · C `clear` 0 · C-unnamed `clear` 5, not in the refusal list · D `refused:restart+build` 9 · E `clear` 0). **The OTHERS column FAILED in 5 of 8 (B, C, C-unnamed, D, E) — a pre-registration error, recorded, not re-cut:** see below |
| 3 | `dt-deploy` installed 23:45:49Z, same method | installed `6148494bd92133d36fe8bbfa71d986695673a86475a5679db3de5d0d15142469` = blob `5c7da2ebae74` pre-registered `6148494b…` · 0755 root:root 52,620 B |
| 4 | `test-dt-deploy-windows.py --dt-deploy /usr/local/bin/dt-deploy --obs-windows /usr/local/bin/dt-obs-windows --expect-sha256 6148494b…` (test file sha256 `0a10d560…`, blob `9c8fc0372aca`) | **118 passed, 0 failed**, run from the full-history sandbox `/root/ic_dwd`. A first run from `/root/ic_dwd_inst` gave 117/1, the one failure being C-13's own precondition (`fatal: not a git repository` reading the pre-batch parser blob), not a decision |
| 5 | sha256 of both installed files = their blobs at `3ceebaf01` | equal (row 1, row 3) |
| 6 | drift record: two override lines appended to `/var/lib/dt-install-drift/installed.sha` (`3ceebaf01… scripts/obs-windows.py`, `… scripts/dt-deploy.sh`; prior file kept as `bak.installed.sha`) | hand run 23:50Z of the installed checker's `run()` (in-process, so no classes file and no alert step; its source clone fetched `3ceebaf01` at 23:49:14Z): **`OK /usr/local/bin/dt-deploy = scripts/dt-deploy.sh at 3ceebaf018ae`**, **`OK /usr/local/bin/dt-obs-windows = scripts/obs-windows.py at 3ceebaf018ae`**, verdict `PASS`, rc 0, 46 lines (branch head `626b2b28384f`). The timer's own 05:24Z run is the scheduled confirmation |

**Rollback** (a deploy-free copy back, no restart): `bak.dt-obs-windows.60cd1c58` (sha256 `60cd1c581ec7e917093e5ae0f0f0022762406d3758dc665575c48ca922165d65` = blob `8170cc9f`, the installed copy before P-9) and `bak.dt-deploy.7edd35d4` (`7edd35d4258ff7b6d3bd69653963e3c6d1398aaa407b93c3ee2a2aa10ceb2a89` = `ed941e48:scripts/dt-deploy.sh`), both in `/root/ic_dwd_inst/`, plus the two removed override lines.

**The C-17 OTHERS miss — what it was.** §10's OTHERS column copied today's decision (`undeclared` / `named`) to every case time. It ignored each window's `review_by`, and a window past its `review_by` decides `stale`, which is the guard's existing rule (a stale window still wakes its owner and is not required in `--in-window`). The windows that go stale before the case times, read from the register at blob `99b6b315`: `B-XSTOCK-BAR-AVAILABILITY` review_by 2026-12-29T08:30Z (stale at cases B, C, C-unnamed, D at 15:00Z/22:00Z) and, by case E (2027-01-06T21:30Z), also `B-TEC-PRIME-BOOT-RACE` (12-30T12:00Z), `B-OUTCOME-CORPUS-CAPTURE` and `B-VTS-CRYPTO-DI-CARRY` (01-05T00:00Z) and `B-XSTOCK-INTAKE-SELF-RECOVERY` (01-05T16:00Z). The run's mismatch counts are exactly these: 1, 1, 1, 1, 5; and C-unnamed's refusal listed 20 windows = the 21 others less the one stale. Positive control for the mechanism: the repo parser at `3ceebaf01`, `check --now` at the two times on the unamended register, prints exactly those `stale` decisions and no others. The decision under test (the declared hold) was right in every case; the expectation for the windows it did not concern was wrong.

MISTAKE: wrong-object [B-DEPLOY-WINDOW-DEPENDENCIES] — C-17's OTHERS column used today's window states at future case times; five windows' review_by falls before them, so they decide stale.

**The C-17 fixture, reproducible from the ref (Langston, pin 2):** the fixture is the bytes of `1-system-manual/DEPLOY_WINDOWS.jsonl` at blob `99b6b315` (sha256 `295eb282…3e96`, ends in a newline) followed by exactly these two lines, each LF-terminated (868 bytes in all); sha256 of the result = `57b5d5a0e0333594f33364c2a1ea990b457158ee9fbfe2e960282576c1425f9d`:

```
{"type": "amend", "batch": "B-ENTRY-GATE-INC-D", "at": "2026-12-28T23:45:00Z", "field": "restarts", "value": {"one_process": [{"from": "2026-12-29T14:28:00Z", "to": "2026-12-29T21:17:00Z"}, {"from": "2026-12-30T14:28:00Z", "to": "2026-12-30T21:17:00Z"}, {"from": "2026-12-31T14:28:00Z", "to": "2026-12-31T21:17:00Z"}, {"from": "2027-01-06T14:28:00Z", "to": "2027-01-06T21:17:00Z"}]}, "reason": "C-17 FIXTURE ONLY (B-DEPLOY-WINDOW-DEPENDENCIES P-9 step 2): the KD-285 r2 hold, one process inside each session"}
{"type": "amend", "batch": "B-ENTRY-GATE-INC-D", "at": "2026-12-28T23:45:00Z", "field": "code", "value": {"one_build": "cb572666b8526b8cb81b48d6fb9374c825a29246", "during": [{"from": "2026-12-27T09:12:44Z", "to": "2027-01-06T21:17:00Z"}]}, "reason": "C-17 FIXTURE ONLY: the KD-285 r2 hold, one named build cb572666b from the KD-273 release to 21:17Z Jan 6"}
```

**What `T` is (Langston, pin 4):** not the branch head. It is the `--to` the deploy would land, standing in for *any build other than the pinned `cb572666b`*; it must be a commit the app clone holds, because the parser reads every changed file at that ref in that clone. It was read from the app clone's `origin/migration/aws-supabase` = `a84752e18a61c65f8b9cd8dbe08d90d759733232`, which is whatever that clone last fetched (I did not establish when or by what; the commit is this batch's scope r2, committed 2026-12-28T21:38:12Z), 33 behind the head; my 23:46Z message meant "read at 23:46Z", not "head at 23:46Z". The cases are read from the pinned fixture file, never from `T`, so the pre-registration's absence at `T` does not touch them. `T` only sets the changed set the code decision is graded on, and for a `one_build` hold any `T` other than `cb572666b` refuses — which is what cases A, A-named and D test.

## 12. Dec 29 S11 Step 8 evidence and C-17 conditions

- **C-17:** The declared decision and exit code matched all eight pre-registered cases. OTHERS matched three cases at one shared instant. Its five other cases remain ungraded because the pre-registration reused the current states at future case times. The direct control is each original `review_by` in register blob `99b6b315` (§11). The repo parser's agreement corroborates that calculation. The fixture and expectations stand under Langston's `1587257837946671237` and `1587258609371193478`.
- **Installed evidence:** At 13:08Z both installed hashes and the two drift overrides matched §11. The natural `dt-install-drift.service` reached `Result=success`, `ExecMainStatus=0` at 05:24:08Z, with both tool comparisons `OK` in its own journal. The drift-alert arm remains unexercised in this read. The 118/0 install harness ran from the full-history `/root/ic_dwd`; the install-only directory yielded 117/1 on C-13's Git-history precondition.
- **Current register boundary:** The offline parser at shared `5e85b0538`, register blob `65fa4f7e3`, counted 21 undeclared open windows (including Entry Gate D, exit 5 without names). C-17 is fixture evidence. The Entry Gate D operational hold remains binding under KD-285 and the S11 handover.
- **Review:** Coltrane passed OBJ-2/6 at 13:14:34Z in response to `1587457555032973547`. C-17 supports the declared case scope above; the first natural declared window was optional. He then passed OBJ-10 and gave Step 8 PROCEED at 13:23:17Z in response to `1587460650010148885`. He re-derived both installed script hashes and the successful service result and accepted the owner journal receipt below.
- **Scheduled drift journal:** Invocation `1ce2c478784b49f28f64760145efde4a`, 2026-12-29 UTC. At 05:24:07.180516 the unit logged `OK /usr/local/bin/dt-deploy = scripts/dt-deploy.sh at 3ceebaf018ae`. At 05:24:07.194694 it logged `OK /usr/local/bin/dt-obs-windows = scripts/obs-windows.py at 3ceebaf018ae`. At 05:24:08.875962 it logged `dt-install-drift dawntrader-staging: PASS`. Service properties were `Result=success` and `ExecMainStatus=0`. OBJ-10 grades the scheduled comparator; this run did not exercise failure alert delivery.
- **Separate fixture coverage:** Topic `ed86de03c` adds named and unnamed stale assertions. The offline parser suite passed 147 cases and killed all 42 mutants. Its CI `52529482735` caught the manifest's mutation-container pointer still at line 493 after the new assertions moved it to 497. The successor scope resets that pointer to 497 with the same 42 mutations. These assertions have a separate code-review gate. Form wording landed at `390baeec3`.

### C-17 supplemental review, Dec 29 14:08:50Z

Coltrane recovered original Discord request `1587470435367264339` after the Helsinki service interruption. He reproduced the pinned `90cf67fda` parser result (147/147 cases, 42/42 registered mutants killed) and returned CHANGES NEEDED on the two new assertions. The original harness accepted a suffixed decision, a contradictory legacy decision followed by the stale decision, an indented landing record and a landing record moved to stderr. The last two forms leave the deploy tool's extraction empty and cause exit 4. Both cases now require exit 0 and the exact ordered list of `DECISION` and `IN_WINDOW` records on stdout. Each of the four controls was applied to both named and unnamed cases. The prior assertions accepted both cases for every control. The revised assertions rejected both cases for all four controls. The unmodified parser passes all 147 cases. The manifest pointer moves to line 503 for the same 42 registered mutations. Runtime files and the window register are unchanged.

### C-17 supplemental r2 review, Dec 29 14:28:41Z

Coltrane returned CHANGES NEEDED on `1587476494014226484` at exact `f9f60cbf1`. He reproduced 147/147 passing cases, 42/42 registered mutation kills and rejection of all eight prior output injections. The Windows rerun also completed at 147/147 and 42/42. He verified manifest entry 44 at line 503 and demonstrated that line 497 no longer points to the mutation table. A bare carriage return in place of the line feed after the stale decision still passed both harness cases. The deploy tool uses LF-delimited records and omitted the landing record in both controls, returning exit 4. The assertions now split on LF to match the deploy tool's record boundary.

### C-17 supplemental Step 4 ruling, Dec 29 14:52:20Z

Coltrane gave PROCEED for both assertions at exact `0fe9f3532fd7b92480b234dcf0e6cce4264f26cc` on `review/infra-s11-dwd-c17-r3`, in response to Discord request `1587482568985546804`. CI `52543257514` passed all seven jobs. He found that the prior bare-CR output passed both tests and returned exit 4 from the wrapper's extraction in both forms. The LF output gave the same landing record in each. R3 rejected all 14 malformed-output injections in his review, with 147 clean cases, 42 registered mutations killed and zero manifest findings across 58 harnesses and 1,744 arms. Entry 44 resolved at 503 and the old 497 anchor failed.

The owner independently checked five faults in both invocation forms and the full registered suite on Windows. Placement carries the exact reviewed test and manifest. The original C-17 receipt still supports eight declared decisions and exits and three other-window comparisons at one instant. The other-window comparisons for the five remaining cases remain ungraded.
