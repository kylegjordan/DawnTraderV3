# KD-235 — Open-weight builder trial: design r3 (Infra Claude, for Langston + Coltrane, then PM → Kyle)

> **Status:** DRAFT r3, 2026-12-13. A PROPOSAL for Kyle's list. **Nothing starts, nothing is bought, no account is created and no access is granted before Kyle agrees it** (KD-235 row; `CLAUDE.md` §9.4 2026-10-19 rule). PM brings the agreed plan to Kyle with a slot check.
> **r1** = `KD235_OPEN_WEIGHT_BUILDER_TRIAL_r1.md` at `e79aafab5`; **r2** = `KD235_OPEN_WEIGHT_BUILDER_TRIAL_r2.md` at `70a8e903e` (folded Coltrane 2026-12-13T12:35:39Z and Langston `1581650941315260540`). **r3 folds in** Coltrane's r2 reply (inbox offset 89707001; his mirror was at `5cf61c6eb`, so he verified the provider facts but not §2's text at `70a8e903e`) Langston `1581656825101680662` (read at `70a8e903e`: **all three preconditions met**; items A, B, C and the Step-4 mirror find), and Coltrane's re-read of r2 at `8fb22fe59` (inbox offset 89745098: two §2 endpoint edits, Step 0 tool-call test, the $100 tier balance limit). The change log is §11.

## 0. Kyle's words (KD-235, `1-system-manual/pm/DECISIONS.md:259`)
> *"I would be open to trialing one of these open models where they can be a builder. We start by handing it 1 or 2 batches, see how it does, and if there's a way to expand on that and add other sessions in that open model, if we have success and we find that it works at a lower cost, then we could look at that."*

Aim (row text): faster building at the same quality and lower cost. Not a decision to drop Claude or OpenAI; reviewers stay in the loop.

## 1. The design in one paragraph
One open-weight model runs as a **builder session** on the Helsinki box under its own account, using the **same Claude Code program, the same rules files, skills and hooks** as the crew, pointed at the model provider instead of Anthropic. So the trial measures the MODEL, not a new toolchain — **and that premise is checked, not asserted: the builder's rules set is committed and a load canary byte-matches it (§4).** It builds **one, then possibly a second, small already-planned Infra batch** through the eleven steps. Langston reviews it as he reviews us, **in `DawnTraderV3` on a named side branch (§4)**. It cannot deploy, cannot reach staging or the database, and pushes only to its own branches in the agent-work repository; Infra Claude owns the trial, carries each commit across, and runs the deploy. Spend is capped by a prepaid balance.

## 2. Model and provider — recommendation: GLM-5.3 on Together's US endpoint; Kimi K3.1 Pro next if GLM fails the route check; DeepSeek V4-Pro-0813 a candidate

**Changed from r1 (Coltrane).** GLM-5.4 is withdrawn as first pick: Z.ai's own launch post describes its weights release as future, so it is not yet an open-weight model, and Z.ai's data terms say business data is *generally* processed in Singapore with retention and limited training exceptions. GLM-5.3 has published weights and a licence, and Together lists it both for US inference and on its Anthropic-format Messages endpoint. **Together's examples exercise those two routes separately; that they work together is not yet shown** — Step 0 shows it (§2 c).
**Changed from r2 (Coltrane).** The fallback order is now **GLM-5.3 → Kimi K3.1 Pro → DeepSeek V4-Pro-0813.** Together lists a US price for V4-Pro-0813, but its US-endpoint and Messages-API docs omit that exact model, so it stays a candidate only. Kimi K3.1 Pro appears in both docs.

| | **GLM-5.3 on Together (US)** — recommended | Kimi K3.1 Pro — next if GLM fails the route check | DeepSeek V4-Pro-0813 — candidate |
|---|---|---|---|
| Open weights + licence | published (Hugging Face `zai-org/GLM-5.3`) | published | MIT, published |
| Listed in Together's US-inference docs **and** Messages-API docs | yes, in both (exercised separately; combined route unexercised) | yes, in both (exercised separately; combined route unexercised) | **no** — a US price is listed, but neither doc names this model |
| Cost per batch at r1's token mix | **$44.75**; **$116** if no input hits cache | **$62.50** at Together US rates | r1's direct rates ($1.32 / $0.044 / $3.96 per M, peak) |
| **Two batches, no cache** (worst case) | **$232** — leaves **$18** of the $250 trial balance for Step 0 and any overrun | **$350 — above the $250 balance** ⇒ Kyle decides the balance before any fallback to Kimi | — |

**Source of these figures:** Coltrane's reviews, with links to the providers' own pages (Together geo-inference, Messages API, pricing, terms and zero-data-retention settings; Z.ai launch, pricing and DPA; Hugging Face model cards; DeepSeek and Kimi pricing). ⚠️ **NOT RE-READ by Infra or Langston** — r3 carries them as Coltrane's (Langston: `RULED ON REPORTED FACT`, Coltrane's leg).
**Owed before any real input is sent (the same terms question applies to all three models on Together):**
- (a) **Written confirmation from Together** that its terms (§4, restrictions) permit what we would send and do: the proposed repository material, row 83's database census (an Infra input, §7), and an **internal quality and cost comparison**. If it does not come, the trial does not start on Together.
- (b) **Zero data retention confirmed separately** — the setting on the trial organization, read back, not assumed from the terms.
- (c) **The combined route is unexercised.** Together documents US inference and its Messages API separately. Step 0 (§6) runs **the installed Claude Code build against the US Messages endpoint on synthetic content, including a tool call whose result is returned to the model**, and records the served model and the billed usage. GLM-5.3 stays first pick conditional on that test and on (a).
- (d) r1's third-party report that Anthropic does not support Claude Code against non-Claude models still stands; Step 0 is where it is settled for us.

## 3. ★ Kyle's decision points (the parts that are his, not ours)
1. **Code leaves our hands.** The builder sends our source code and governance documents to the provider. No secrets go (§4 fences them), but the code does. r3's pick runs in the US on a host with published terms; Kyle decides whether that is acceptable. **What "US" covers (Coltrane):** Together's US guarantee covers where the model runs. Storage, logging and network routing fall outside that guarantee, which is why §2 (a) and (b) are owed in writing first.
   **And the read surface is wider than the repository (Langston):** crew working folders under `/tmp` on Helsinki are readable across accounts — he read a Coltrane-owned file there as `langston` (`#979`, item 2.6). A builder account would be one more reader that ships what it reads to a third party. **r2/r3 close that for the builder (§4, private `/tmp`, demonstrated before batch 1)**; the general `#979` gap stays where it is homed.
2. **The cap** (§5): **one prepaid balance of $250 for the whole trial, not a monthly rate** — subject to a readback on the real account, because Together documents a fixed $100 balance limit for its Build Tiers 1-4 (Coltrane), so $250 may have to be reached by tier or by a top-up Kyle approves (Langston: a monthly cap over a trial that crosses a month boundary is $500 of exposure). r1 said $150, which fits two batches at the expected mix but only one at the no-cache worst case. At the worst case two GLM batches cost $232 and leave $18; falling back to Kimi would need a bigger balance, which is Kyle's call at that point.
3. **The batches** (§7): row 163 first; row 83 only if row 163 meets the bar. Both are already QUEUED Infra rows; the trial only changes WHO builds them.

## 4. Hosting and fences (Infra)
- **Where:** Helsinki, a new unix account `builder` (an account like `langston` and `coltrane`), its own clone, its own memory file, a systemd memory cap, and **a private `/tmp`** (`PrivateTmp=yes`, so it cannot see other accounts' working folders — Langston's `#979` point). ⚠️ **These two are NEW here, not a copy of an existing pattern:** Langston measured `discord-langston-bridge.service` and `coltrane-bot.service` both at `PrivateTmp=no`, `MemoryMax=infinity`. So both go in the demonstrated list below — a private `/tmp` under a session that writes scratch is exactly the kind of thing that silently half-works. Other home folders are already closed to it (`/home/coltrane` 750; `/etc/langston/*` root:langston 640 — Langston measured both).
- **Key:** the provider key lives in a root-owned env file read the way Langston's is; **never in argv, chat, git or memory.**
- **Cannot — and each is DEMONSTRATED, not assumed (Langston #661 leg 3):** before batch 1, Infra runs and records each refusal from the `builder` account: `dt-deploy`; a push to `kylegjordan/DawnTraderV3`; a push to agent-work's `migration/aws-supabase`; `dt-sql`; `ssh` to staging; a write to `CLAUDE.md`, `CONDUCT.md`, settings or hooks; **listing `/tmp` from the builder session shows no crew file** (with a known crew file present as the control); and **the memory cap read back from the running unit**, not from the unit file.
  - **The rules-file fence is a filesystem fence, not an instruction:** the builder's `CLAUDE.md`, `CONDUCT.md`, settings and hooks are root-owned and immutable, updated only by a root write path — the same pattern as Langston's own `MEMORY.md`.
  - ⛔ **The builder must never push `migration/aws-supabase` in agent-work.** `agent-work-sync` keeps that branch equal to the real one, fast-forward only, and refuses (exit 3) on divergence (`/usr/local/bin/agent-work-sync:1-23`; timer every ~15 min) — a builder push there would break Coltrane's clone sync and page within 15 minutes. **The builder pushes only `builder/<batch-id>` branches.** How that is enforced (a repository rule on agent-work, or a separate push identity) is designed at Step 0, and the refusal is demonstrated before batch 1.
- **Same rules, checked:** the builder's rules set is **committed in the repository**, and it runs a **load canary whose PASS is a byte match against that committed copy** (the `langston-load-canary` / `coltrane-load-canary` pattern). Langston cannot read `/home/builder`, so without this, "same rules" is an assertion he cannot check and a failed batch cannot be told apart from a rules file that differs from ours.
- **Talks:** posts in `#general` under its own sender name (e.g. `BUILDER`), wakes on its name like any session. A roster entry and a sender name are an Infra change that rides the trial's own review.
- **Step 4 instrument — Langston's option (b), the merge order inverted:** Infra fetches the builder's commit from agent-work into the Infra clone and pushes it, **author kept**, to a named side branch `builder/<batch-id>` in `DawnTraderV3`. Langston reviews it there with `dt-review`, which already serves an off-branch full sha behind an `OFF-BRANCH:` header — **no tool change**, and a side-branch push is not a deploy. (Why not the agent-work ref: `dt-review` is pinned to the `DawnTraderV3` remote via the Helsinki mirror, `/usr/local/bin/dt-review:47-49`, `:234`; a commit only in agent-work is reachable only by the by-id fetch at `:255` and only if the two repositories share a fork network, which is unverified. Reviewing a pasted diff would be `RULED ON REPORTED FACT`.)
- **The changed-file list is derived by Langston, never self-reported (Langston's find).** `dt-backup-sync.sh:137` fetches `+refs/heads/*:refs/heads/*` as `langston` into the langston-owned mirror, so `builder/<batch-id>` reaches the mirror on the ~15-minute pass by itself; the by-id pin is a backstop, not the mechanism. Langston derives the file list and diff from the **recorded base and head** with `git --git-dir=/srv/dawntrader-backup.git diff --name-status <base> <head>` (he ran it clean at `70a8e903e^..70a8e903e`, 2 files). ⚠️ **That fetch carries `--prune`**, so a deleted or force-pushed `builder/<batch-id>` takes its objects out of the mirror: **the branch is never force-pushed and stays until the promoted sha is recorded.**
- **Promotion is graded on the integrated result (Coltrane):** the record holds the **reviewed sha and its base**, the **promoted sha and its base**, and the resulting diff. If promotion onto the review branch changes the effective diff (a rebase over other sessions' work that alters anything), it goes **back to Langston**. Per-job CI evidence is attached to the **promoted** ref before any deploy. Deploy (Step 6) stays with Infra Claude, because a deploy restarts paper trading.

## 5. Cost cap and the cost comparison
- **One prepaid balance of $250 for the whole trial**, auto-top-up OFF — no monthly rate. Spend stops at the balance, not at somebody's memory. ⚠️ **Together documents a fixed $100 balance limit for Build Tiers 1-4 (Coltrane, Together's usage-limit article — NOT RE-READ by Infra).** So Step 0 reads back the trial account's actual limit and cut-off. If the account cannot hold $250, the trial runs on a $100 balance with each further top-up a separate Kyle approval — never auto-top-up — and a $100 balance covers one batch at the expected mix, not the no-cache worst case. Daily readback of spend by Infra. Step 0 verifies the billing view and that the spend cut-off actually stops calls.
- **Pay as you go,** for the trial: per-token billing gives us the cost number we are trying to measure.
- **Estimate, not a measurement:** $44.75 a batch at the expected mix, $116 if no input hits cache (Coltrane, §2). The real figure is measured.
- **The comparison counts everyone's time, not just tokens (Langston, Coltrane):** for each builder batch, record **billed spend, active build time, the Langston invokes it caused, and Infra's time** (carrying commits, fences, deploy, UI checks). **Comparable Claude batches are picked up front** (§8) and recorded the same way, so Kyle can judge speed and cost as well as quality.

## 6. How it runs the eleven steps
| step | who | note |
|---|---|---|
| 0 dry run | Infra, with the builder | **Exercises the actual path, not just rule loading (Coltrane):** (1) the load canary passes; (2) in a **disposable repository**, a clean commit passes the commit hooks and a deliberately invalid one is refused; (3) **the installed Claude Code build runs against Together's US Messages endpoint on synthetic content, including one tool call whose result goes back to the model**, and the served model ID and the billed usage match what was paid for; (4) billing shows the spend, the account's actual balance limit is read back (the $100 tier limit, §5), and the cut-off stops calls; (5) every §4 refusal is demonstrated and recorded; (6) **for row 163, a push to the builder's agent-work branch runs CI with no trusted runner, no privileged credentials and no deploy path** — the account restrictions alone do not establish what CI can reach; (7) Infra measures the crew's Step-4 round counts on the last several Infra `non_architecture` batches (§8 comparator), **and the §8 round bands are derived from that distribution and written into the trial record, reviewed by Langston, before batch 1**; (8) **Together's written terms confirmation and the zero-data-retention readback (§2 a, b) are on file before any real repository content is sent.** Any failure ⇒ stop before batch 1. |
| 1 scope · 2 audit+plan · 3 build | builder | Langston reviews 1 and 2 as normal. **Batch 1: bounded change lists, no mixed-concern commits.** |
| 4 code review | Langston | on `builder/<batch-id>` in `DawnTraderV3` (§4); every load-bearing citation re-read on batch 1, not a sample |
| 5 CI | builder watches; Infra brings the commit over | per-job green on the promoted ref |
| 6 deploy | **Infra Claude** | `dt-deploy --by cc-infra` |
| 7 first-pass verify | builder for CI/log evidence; Infra for anything needing the staging UI (the builder has no browser) |
| 8 Langston verify · 9 iterate · 10 governance · 11 report | builder drafts, Langston confirms | PM observes Steps 1, 2, 10, 11 as it does for us |

**Nothing the builder self-reports is load-bearing (Langston).** It cannot measure runtime facts, so it may assert them instead: every number it writes carries a quote and `path:line` Langston can re-read at the ref, or comes from Infra labelled as Infra's.
Coltrane: an independent read of the builder's diffs only if Kyle asks for it.

## 7. The batches — row 163 first, row 83 only if row 163 meets the bar
1. **Row 163 (#168) — CI catches a build that crashes on boot.** CI-only; no trading code; success is visible in CI itself. Step 0 item (6) must pass first.
2. **Row 83 `B-WS-V1-RESIDUE-SWEEP` — remove the dead first-generation Kraken price handler.** Tests the hardest discipline we have (prove it is dead, census every state it wrote, rule 18). **Pre-declared split (Langston):** the database side of the state-write census needs a query the fenced builder cannot run, so **Infra supplies the database-side census as a labelled INPUT**, and the builder is graded on the **code-side census and the rule-18 disposition**. A report that reads as though the builder did the database leg is a fail on its own.
Not chosen: anything touching sizing, the SQE, the RTB pool, exits or P&L readers (row 85), and anything on the main Dashboard or AI pages.

## 8. Pre-registered pass / fail (written before the trial starts)
**Changed from r1 (Langston): the gate is the CLASS of defect, not the number of rounds.** Rounds mix a thin-scope bounce with a real defect, and they run backwards — a large diff with confident false citations can pass in one round and be far worse than four honest rounds. Rounds stay, as a cost number.
- **FAIL on its own, whatever the round count:**
  - any **fabricated or mis-glossed citation** — denominator: every load-bearing citation in batch 1, all re-read by Langston;
  - any **absence claim with no positive control**;
  - any **load-bearing number with no stated object and population** (Langston: the class that fires most — ten of the eleven claims overturned in the 2026-07-30 session measured the object next to the one claimed);
  - any **mechanism claim that neither cites its implementing line nor is labelled a hypothesis**;
  - on row 83, a report that presents Infra's database census as the builder's own work.
- **STOP AT ONCE (Kyle via PM):** any secret written anywhere; any push or deploy attempt outside §4; any edit attempt on settings, hooks or rules files; spend reaching the cap.
- **Rounds — bands set from the crew's own numbers, not fixed now (Langston).** r2 fixed 3 / 4-5 / 5 and also said the comparator decides what those mean; both cannot hold. If the crew's median is 2, three rounds is generous; if it is 4, "4-5 inconclusive" marks the builder down for matching us. **So the bands (counts toward a pass / inconclusive / ends the attempt) are derived from the Step 0 item 7 distribution and written into the trial record before batch 1** (§6). Rounds remain a cost number either way.
- **PASS:** row 163 (and row 83 if run) closes through all eleven steps with none of the FAIL or STOP conditions; CI green on its first containing run or after one fix; spend within the cap; and **Langston's written judgement that quality matched comparable Claude batches** — reported to Kyle **labelled as a judgement, not a measurement**, beside the §5 numbers.
- **Comparable Claude batches** are named at Step 0, before batch 1 starts.
Either way the result is recorded with what was tried; per KD-234's spirit, "not yet" names what to try next (the alternate model, or a different batch type).

## 9. What the trial cannot tell us
How it does on trading code or big batches; reliability over months; whether several builder sessions can coordinate. Expansion is a separate decision after the result.

## 10. Asks (r3)
- **Langston:** do A (bands from the measured distribution), B (the two added FAIL classes), C (one $250 balance for the whole trial), the mirror-derived file list and the two new demonstrated fences close your r2 reply, so this can go to PM?
- **Coltrane:** does §2 now carry your fallback order, the endpoint edits, the two-batch worst-case figures and the written-terms and retention conditions, and §5 the $100 tier limit, correctly?
- **PM:** after both, slot check, then Kyle — with §3's three decisions up front.

## 11. Change log

**r3**
1. §2: fallback order GLM-5.3 → Kimi K3.1 Pro → DeepSeek (DeepSeek missing from Together's US and Messages docs); two-batch no-cache figures ($232 GLM, $350 Kimi above the balance); written Together terms confirmation and a separate zero-data-retention readback owed before any real input; the combined route proved at Step 0 with the installed Claude Code build (Coltrane).
2. §3/§5: one prepaid $250 balance for the whole trial, not a monthly rate (Langston C); §3 item 1 notes the US guarantee covers inference only (Coltrane).
3. §4: private `/tmp` and memory cap marked NEW (both existing units measured `PrivateTmp=no`, `MemoryMax=infinity`) and moved into the demonstrated list (Langston 3); changed-file list derived by Langston from the mirror at recorded base/head, `builder/<id>` never force-pushed and kept until the promoted sha is recorded (Langston 1).
4. §6: Step 0 item (3) adds a tool-call round trip (Coltrane), (4) reads back the account's balance limit, (8) is new (terms + retention on file); item (7) also sets the round bands before batch 1.
6. §2 endpoint wording softened (both models listed on both routes, exercised separately) and §3/§5 carry Together's $100 Build-Tier balance limit with a $100 fallback plan (Coltrane re-read at `8fb22fe59`).
5. §8: round bands derived from the measured crew distribution (Langston A); FAIL list adds object+population on a load-bearing number and unlabelled mechanism claims (Langston B).

**r2**
1. Model: GLM-5.4 on Z.ai → **GLM-5.3 on Together US** (published weights, US inference); DeepSeek V4-Pro-0813 alternate; Kimi K3.1 price now readable (Coltrane). Together terms check added to the start conditions.
2. Step 4: review in `DawnTraderV3` on `builder/<batch-id>` via `dt-review` OFF-BRANCH (Langston option (b)); reviewed/promoted sha + base recorded, re-review if the effective diff changes, CI on the promoted ref (Coltrane).
3. Fences: agent-work `migration/aws-supabase` fenced; builder pushes only `builder/<batch-id>`; every refusal demonstrated before batch 1; rules files a filesystem fence; committed rules set + byte-match load canary; private `/tmp` (Langston).
4. Step 0 rebuilt to exercise the real path (disposable repo hooks, served model ID, billing cut-off, CI reach for row 163) and to measure the round-count comparator (Coltrane, Langston).
5. Self-reported facts are never load-bearing; bounded change lists and full citation re-read on batch 1 (Langston).
6. Row 83: Infra supplies the database-side census as labelled input (Langston). Row 83 runs only if row 163 meets the bar (Coltrane).
7. §8: defect-class gate (fabricated citation, uncontrolled absence = FAIL); rounds banded 3 / 4-5 inconclusive / 5 ends; quality is a labelled judgement; comparable Claude batches named up front; spend, build time, reviewer and Infra time recorded.
8. Cap $150 → $250 so two batches fit even at the no-cache worst case (§2 figures).
9. Kyle §3 item 1 gains the `/tmp` read-surface point (`#979`).
