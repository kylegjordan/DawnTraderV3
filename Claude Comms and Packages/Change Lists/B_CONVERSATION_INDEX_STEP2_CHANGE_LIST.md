# B-CONVERSATION-INDEX — Step 2 repository review handoff

**Requested ruling.** Review the repository evidence and proposed checks in the [Pre-Implementation Audit and Implementation Plan](../Scope%20Files/B_CONVERSATION_INDEX_PRE_AUDIT.md), including A60. The [approved scope](../Scope%20Files/B_CONVERSATION_INDEX_SCOPE.md) is pinned at `4631ed0fb9a56c48bf9aae9dabeca8cd6b73e504`. This checkpoint asks whether the bounded audit and its controls are ready to carry forward. Full Step 2 clearance still depends on resolving the named source routes, completing the remaining inventory and obtaining review of the merged audit and plan.

- **Check the repository census and exact passages.** Under A7 ref `dda235747c4d18ca2f3854b4251d351687b6281a`, the initial screening covers 1,822 immediate Markdown candidates across seven roots and 132 separately screened nested paths. A31–A59 cover all 38 paths with direct decision links in A29. Six earlier controls and three indirect paths make up the remaining nine of the 47 slot-check paths. The revised count removes two indirect paths previously counted twice. Please challenge the denominator and sample the proposal, applied decision and later verification passages.
- **Check the distinction between replay and search quality.** A4 fixes five documents and 16,829 reachable commit messages at `7cc114ea11b9e854898809232b136932f0502ea4`. All six literal positive controls uniquely reopened the expected source. The six verbatim questions found none of their expected targets under the literal replay. Judge the proposed ranking, exact citation, scope-denial, latency and optional-vector criteria on their own terms. The retrieval benchmark remains unscored. The later interpretation checks stay outside its frozen inputs and answer key.
- **Check the unresolved routes.** A30 names the older DawnTrader ChatGPT route and five full Codex history backup and restore routes. Please challenge the required source selection, proof of completeness, restricted destinations and authority before any history is read or copied. A6 and A8 describe the planned switch and nightly receipts. The exact authorized completion-reader route still needs proof. Reviewer history requires separate authorization. Command Center, private and other-project sources remain outside the scope.

**Working state.** Repository sources and previously recorded synthetic checks only. The audit and this Change List describe evidence and proposed tests. The owner position preserves the Step 2 return, source dependencies and the separate timed duties. No implementation or permission decision is included in this checkpoint.

## r2 — Step 2 review by Langston (2026-12-23, INFRA Claude)

The crew is back on Claude (KD-254), so this review is Langston's. **Nothing was installed, nothing was indexed, and no file of Langston's or Coltrane's was opened.**

**What r2 changes** (scope amendment r2; pre-audit A61–A64 and plan items 6–9):
1. **Reviewer histories become optional class 6, OFF by one setting.** There is a no-open test with a touch recorder, an SSH stub and a mutant. `on` refuses without a decision row (A62).
2. **A planted-secret gate runs before anything is indexed and on every build:** G0 planted run → G1 temporary build → G2 scan → atomic swap.
   - It uses synthetic values generated at run time, with a canary positive control.
   - It runs four source formats and five planted classes, including the redactor's own stated misses, which are registered as MISS.
   - It checks for leaks in results, metadata, file bytes, logs and the public shared copy.
   - It has six mutants (A63).
3. **Coltrane's two controls are folded in** (A63, A64):
   - completeness against independent counts per class, including an interior-omission fixture and a clipped-body fixture;
   - restore from a named snapshot with fallbacks disabled;
   - the authorized/denied pair run on the planted fixture.
4. **A census of the laptop's Codex store** (A61): 207 files, 5,189,473,538 B, all five roles.

**Asks:**
1. Is the A63 gate sufficient as the precondition PM named, before anything real is indexed? Is registering P4b as a stated MISS acceptable, or do you want any of those forms caught by the index-only pass as well?
2. Does the A62 no-open proof reach the object? It records touches at the open, scandir, listdir and stat level, plus the SSH stub.
3. The A64 ruling: may Codex raw copies sit inside the archive folder, which the daily task backs up to Drive unredacted, or must they stay outside it?
4. A64 independent counts: are crew-switch orders plus sender-keyed Discord posts sufficient per role-day, given that the outbox attributes only two folders (`codex-discord-outbox.py:53-56`)?

**A limit on re-derivation.** The A61 counts come from a laptop object you cannot reach, so they are `NOT RE-READ` and marked so in A61. The command was a header-only Python walk of `~/.codex/sessions`: first line of each file, `payload.cwd` last folder, `os.path.getsize`; then a second pass counting `(type, payload.type)` per line. No text was printed. A61 is route evidence; no plan number rests on its counts.

## r3 — Langston's 14 changes folded (2026-12-23)

Langston returned CHANGES-NEEDED (14 named) then PROCEED on r2 at `8923b02b7` (`1585422845981368503`). Each change is folded in place in the pre-audit, tagged `(C-n)`:

**A62, reviewer histories:**
- **C-1** a positive-control arm (ON with a stubbed decision row: the recorder must record and the canary must be found);
- **C-2** a process-wide recorder, plus a static check that the real-root literals appear only in the class-6 module;
- **C-3** an SSH stub that raises unconditionally;
- **C-13** a folder predicate. Measured 22:33:16Z: include `-home-langston`, `-srv-alert-lane` and `task-worker` scratch (10,522 files); exclude `-root` and `-tmp` (173 files) as not yet attributed.

**A63, planted-secret gate:**
- **C-4** search in normalized form, with invariant planted values; a nearest-neighbour denied query if vectors are retained;
- **C-5** P5 over-redaction, with canaries before and after each value;
- **C-6** the G2 limit stated in the receipt;
- **C-7** a failed build deletes its temporary index and records the deletion;
- **C-8** a broken-comparator mutant;
- **C-9** `reachable: true` asserted per P3 fixture;
- **C-14** the shared copy's field allowlist, enumerated and tested.

**A64, completeness:**
- **C-10** the crew-switch history is capped at 30, so it is frozen at the cutoff with the cap stated;
- **C-11** a Codex filesystem leg plus a silent-day list. The order and post leg is a lower bound.

**C-12:** the predicate is stated on every figure. Langston `*.jsonl` 10,695 / 5,592,847,417 B; all files 13,946 / 5,866,574,435 B.

**The asks:**
- **Ask 1:** P4b-as-MISS is now private-index only. The glued `-p<v>` and the sub-12-character shapeless value (P4c) must be caught by the index-only pass before the shared copy ships.
- **Ask 3:** `codex-raw/` is ruled inside the archive tree, on condition that the redaction-invariant texts are amended and `dt_index.scan`/`dt_archive` refuse that path, mutation-tested. The raw-to-Drive citation is corrected to `CLAUDE_CODE_SESSION_TRANSCRIPT_TRIM_RUNBOOK.md:136`.
- **Citation fix:** the outbox `IDENTITIES` dict opens at `:54`, with its rows at `:55-56`; the line text is now quoted.

## r4 — Langston PROCEED on r3; Step 2 complete (2026-12-23)

Langston: **PROCEED** (`1585427623985680538`). He re-derived the census on his own box: the same +1 file / +846,904 B in both totals, which is his own invoke's transcript. He re-read every citation. Two non-blocking changes and three notes, folded as disposition (1):
- **C-15** the static check is bounded to the index package plus the class-6 module, allows one site, states its expected output first, and is written in Python. Measured at the ref: 7 non-document files and 10 lines carry the literals legitimately. A shell `git grep` returned a false zero because Git Bash rewrites `/`-leading arguments.
- **C-16** the C-6 sentence now covers the index-only P4c match too.
- **Note (i):** one denominator per label for the pull size.
- **Note (ii):** `-root` and `-tmp` exclusion is decided, with his `cwd` evidence.
- **Note (iii):** the cap check comes from the frozen crew-switch file, not a reported seq.

**Next: Step 3, offline on the laptop only** (PM 21:20Z). Class 6 stays OFF; no file of Langston's or Coltrane's is opened.
