---
name: workflow-06-deploy
description: STEP 6 ONLY of the DawnTrader batch workflow - Staging Deploy. Use when releasing a reviewed, CI-green 40-character commit sha to the Hetzner staging server using dt-deploy. NOT for pushing to GitHub, NOT for checking that the deployed change works.
---

# STEP 6 — STAGING DEPLOY

**Ends when:** `dt-deploy` records the sha and asserts ENGINE RESUMED.

## THE ONLY DEPLOY PATH
```
ssh root@188.245.193.8 "su - deploy -c 'dt-deploy <FULL-40-CHAR-SHA> --by <session>'"
```
⛔ **NEVER the raw git-pull/build/restart chain.** `dt-deploy` locks against concurrent deploys, refuses a dirty worktree, runs `db:migrate` in-chain (the System Manual invariant), conditionally `npm ci`s on a lockfile change, and **asserts sha-identity + ENGINE RESUMED before recording.**
⛔ **The sha is the FULL 40 characters of the REVIEWED commit.** `--pre-restart '<npm script>'` for batch-specific steps.
⛔ **OBSERVATION WINDOWS (`B-DEPLOY-WINDOW-GUARD`, `#1249`).** Before touching the tree, `dt-deploy` reads `1-system-manual/DEPLOY_WINDOWS.jsonl` **at the branch head**. Window-check refusals include `register_sha` and `register_blob`:
- **exit 1: the installed parser rejected the call.** Check the reviewed pair and restore matching `dt-obs-windows` and `dt-deploy` under the tool-only procedure (#1004).
- **exit 4: the register is missing or unusable.** Fix it by a commit to the branch; no deploy is needed.
- **exit 5: a required window name is missing or a supplied name is invalid.** Use `--in-window <batch,…>` for every open legacy window and open window with an unresolved dependency or ancestor. Stale rows are optional. The authority to deploy is in `1-system-manual/TEST_PERIOD_STANDARD.md` R8 and R9 (KD-285).
- **exit 9: a DECLARED window's protection is in force and holds this deploy** (`B-DEPLOY-WINDOW-DEPENDENCIES`). An unknown or repeated supplied name exits 5 first. Once supplied names pass validation, **the hold exits 9 before the missing-name check. Only PM-authorized R8 can pass it** (a live break, money or data at risk, or security). Supply `--r8 '<reason>' --r8-ref <PM's Discord message id>`. Missing required names still exit 5 after the override. A `contains` declaration can hold a rollback anywhere in the open window, including before a restart span. A clear declared window with resolved names needs no name. See `workflow-02-audit-and-plan` item 5 for the declaration forms. This example combines a build pin and restart spans.
  ```
  {"type": "open", "batch": "B-EX-ONEBUILD", "owner": "cc-b", "opened_at": "2027-01-07T09:00:00Z", "end": "2027-01-20T00:00:00Z", "review_by": "2027-01-20T12:00:00Z", "disturbs": "every session must run on the one released build, one process per session", "detail": "one named build plus restart spans", "restarts": {"one_process": [{"from": "2027-01-12T14:28:00Z", "to": "2027-01-12T21:17:00Z"}, {"from": "2027-01-13T14:28:00Z", "to": "2027-01-13T21:17:00Z"}]}, "code": {"one_build": "3ceebaf018ae4d653adf3fba35fafb19f5ad27fd", "during": [{"from": "2027-01-08T10:00:00Z", "to": "2027-01-13T21:17:00Z"}]}}
  ```
  → a target other than that sha inside `during`, or any deploy inside a `one_process` interval, exits 9.
- **exit 6: the in-window notice could not be written.** Fix that file (disk or permission). **Never fall back to a hand reset**, which tells nobody.
Before a reset that crosses an observation window, `dt-deploy` must write the notice. It attempts one best-effort alert per open or stale window. A failed alert leaves `notice-only` in the notice and deploy record. The record carries `register_sha`, `register_blob`, `in_window`, `window_notice`, `decisions` and the R8 fields. Successful owner alerts carry each window's decision. The notice percent-encodes the R8 reason. The deploy record and successful alerts carry the reason as entered. The Helsinki START post lists windows, owners and states.

## ⛔ WHAT `dt-deploy` ACTUALLY DOES — SO YOU KNOW WHAT IT HAS AND HAS NOT PROVEN
**The chain, in order, all in one command so no step can be forgotten:** take the lock → fetch → confirm the sha is ON the branch → **fail loud on a dirty worktree** (it refuses; it does not destroy) → reset to the NAMED sha → `npm ci` **only if the lockfile changed** → build (writes `dist/BUILD_SHA`) → `db:migrate` → optional `--pre-restart` → `pm2 restart` → **assert the post-conditions AT THE OBJECTS** → write the record.
★ **THE RECORD IS WRITTEN ONLY AFTER THE ASSERTIONS PASS**, so a record’s existence means the deploy actually took — `/home/deploy/dawntrader-deploy.record`.
★ **IT ASSERTS THE RUNNING CODE’S OWN IDENTITY AND THAT THE ENGINE RESUMED — never a bare "the server responded."** A 200 from a process running last week’s build is not a deploy.

## ⛔ THE LOCK — IT REFUSES, IT NEVER QUEUES
`/home/deploy/dawntrader-deploy.lock`, **deliberately OUTSIDE the repo so the deploy’s own reset cannot destroy the lock protecting it.** A second invocation is **REFUSED**, naming the holder, their sha and how long they have held it. **That refusal is the system working — go and talk to the holder.**
⛔ **A stale lock is broken ONLY under the #540 tier-3 protocol** — reported-blocking AND no live process across several samples AND mtime frozen ≥60s — and **`dt-deploy` will never break its own.** *(Origin: the moment two agents could deploy to one box, a hand-typed chain became a race where the second deploy silently replaced the first mid-verification and the loser was never told.)*

## ⛔ `--by <session>` IS REQUIRED, AND IT IS RECORDED AS A CLAIM
**Every session reaches this box as the SAME unix identity** (root → `su deploy`), so the observed identity **structurally cannot** attribute a deploy to a session. The flag is **refuse-not-guess**: no `--by`, no deploy. It is recorded as **`deployed_by_claimed`** — explicitly a CLAIM — with the observed identity kept alongside as `deployed_via`. ★ **Never dress a claim as proven** (#447/#656).

## ⛔ WHAT IT DELIBERATELY DOES **NOT** DO
- **It never pushes.** Staging is TERMINAL (§7.1) — the script contains no push and never will.
- **It does not `pm2 save`** (#652, homed to P19-B12 — not absorbed here).
- **It does not break its own stale lock.**
⇒ **ROLLBACK IS A DEPLOY, NOT A COMMAND.** There is no rollback flag: you deploy the previous good sha, by the same path, with the same `--by`, and you verify it the same way. **Know that sha BEFORE you deploy** — read the record.

## BEFORE YOU DEPLOY
- **A deploy restarts live trading.** It is deliberate and manual, owned by the session that owns the batch.
- **"This batch needs no deploy" is NOT "this branch needs no deploy."** Another session's runtime change may be sitting on the branch undeployed. Check the compare range, and if it is theirs, **tell them** rather than deploying their work.

## ⛔⛔ A DEPLOY WIPES EVERY IN-MEMORY ROLLING WINDOW — PLAN THE VERIFICATION AROUND IT
**A restart is not neutral.** Anything held in a plain in-process structure — rolling windows, warm-up counters, ring buffers, caches, latches — **is emptied, and the component then reports its COLD behaviour while presenting as normal.**
**MEASURED 2026-08-21, after being invisible for days:** the AMR's EV-gap window is an in-memory `Map` with **no persistence**, against **571 recorded restarts**. From 17–21 August it held **ZERO observations across ~2,878 cycles per day**, so the input-completeness clamp fired on 99.9% of them and the AMR was input-blind through the strongest trading days of the month. **Nothing announced it.** *(Contrast: the macro feed's rolling baseline was DELIBERATELY made restart-durable. Same class of state, opposite treatment — that asymmetry is what made it findable at all.)*
⇒ **BEFORE deploying, ask what warm state this restart destroys and how long it takes to return.**
⇒ **AFTER deploying, a warm-up-dependent reading is NOT verifiable until it re-warms** — and *it reads cold* is not *it is broken*. **State the warm-up window in the verification instead of measuring through it.**


## ☑ THE DELIVERY BOARD — MOVE THE CARD WHEN THE WORK MOVES
The card is already in **`CI + Deploy`** from Step 5. Leave it there until the deploy is verified.
★ **The board rules every step shares — Langston sets `Review`, the session moves the card, nothing automates it, and the card holds status, owner, order and the description only — are in `1-system-manual/WORKFLOW_SHARED_CONTRACT.md` §2 (`WI-B1`).** Board: https://github.com/users/kylegjordan/projects/1 · full protocol: `1-system-manual/DELIVERY_BOARD_PROTOCOL.md`.

---

## THE ORIGINAL RULES-FILE TEXT — ARCHIVED (`WI-A06`)
The word-for-word `CLAUDE.md` §2 text for this step is archived, unchanged, at `1-system-manual/_archive/WORKFLOW_SKILL_ORIGINAL_TEXT.md` (`WI-A06`; B-WORKFLOW-IMPROVE Q10, 2026-11-20). **Every rule in it is carried by the summary above;** the archive keeps the origin cases, dates and issue numbers. Read it when a rule's history matters.
