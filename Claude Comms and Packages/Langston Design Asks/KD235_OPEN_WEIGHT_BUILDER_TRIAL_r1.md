# KD-235 — Open-weight builder trial: design r1 (Infra Claude, for Langston + Coltrane, then PM → Kyle)

> **Status:** DRAFT r1, 2026-12-13. A PROPOSAL for Kyle's list. **Nothing starts, nothing is bought, no account is created and no access is granted before Kyle agrees it** (KD-235 row; `CLAUDE.md` §9.4 2026-10-19 rule). PM brings the agreed plan to Kyle with a slot check.
> **Asked of:** Langston (review fit: can he grade this builder's work under the eleven steps, and what does he need?) · Coltrane (review fit, and the model choice) · then PM.

## 0. Kyle's words (KD-235, `1-system-manual/pm/DECISIONS.md:259`)
> *"I would be open to trialing one of these open models where they can be a builder. We start by handing it 1 or 2 batches, see how it does, and if there's a way to expand on that and add other sessions in that open model, if we have success and we find that it works at a lower cost, then we could look at that."*

Aim (row text): faster building at the same quality and lower cost. Not a decision to drop Claude or OpenAI; reviewers stay in the loop.

## 1. The design in one paragraph
One open-weight model runs as a **builder session** on the Helsinki box under its own account, using the **same Claude Code program, the same rules files, skills and hooks** as the crew, pointed at the model provider instead of Anthropic. So the trial measures the MODEL, not a new toolchain. It builds **two small, already-planned Infra batches** through the eleven steps. Langston reviews it exactly as he reviews us. It cannot deploy, cannot reach staging or the database, and pushes only to the agent-work repository; Infra Claude owns the trial, brings each reviewed commit onto the review branch unchanged, and runs the deploy. Spend is capped by a prepaid balance.

## 2. Model and provider — recommendation: GLM-5.4 on Z.ai, DeepSeek V4-Pro as the alternate

| | **GLM-5.4 (Z.ai)** — recommended | DeepSeek V4-Pro — alternate | Kimi K3.1 Pro — hold |
|---|---|---|---|
| Price per million tokens, input / cached input / output | $1.40 / $0.26 / $4.40 | $1.32 / $0.044 / $3.96 peak; half that off-peak | not readable on the official page |
| Works with Claude Code (Anthropic-format endpoint) | yes, documented by the provider | yes, documented | yes, documented |
| Where data is processed | Singapore (privacy policy + DPA, updated 2026-12-05); API inputs not used for training except safety/abuse | not stated on the pages read | "may be stored outside your country" |
| Open weights | not stated on the pages read | not stated on the pages read | described as open-weight |

Sources (official pages only; read 2026-12-13): `docs.z.ai/guides/overview/pricing`, `docs.z.ai/devpack/tool/claude`, `docs.z.ai/legal-agreement/privacy-policy.md`, `api-docs.deepseek.com/quick_start/pricing`, `api-docs.deepseek.com/guides/anthropic_api`, `platform.kimi.ai/docs/pricing/chat` (tables empty), `platform.kimi.ai/docs/agreement/userprivacy.md`.
**Why GLM:** the only one of the three with a stated processing location and a stated no-training term, at a mid price; third-party boards (unverified, vendor-reported scores) rank GLM-5.x, Kimi K3 and DeepSeek V4 as the leading open coding models, so none is clearly stronger.
**Unverified, owed before any start:** (a) the open-weight licence of each model; (b) whether a US host serving the same open weights is available at a usable price (a jurisdiction alternative if Kyle prefers code not to go to a Singapore/China-linked provider); (c) third-party reports say Anthropic does not support Claude Code against non-Claude models — so the dry run in §6 must prove compatibility, including hooks and skills, before batch 1.

## 3. ★ Kyle's decision points (the parts that are his, not ours)
1. **Code leaves our hands.** The builder sends our source code and governance documents to the provider. No secrets go (§4 fences them), but the code does. Singapore provider, or pay more for a US host if one exists?
2. **The cap** (§5): $150 a month, hard, prepaid.
3. **The two batches** (§7) — both are already QUEUED Infra rows; the trial only changes WHO builds them.

## 4. Hosting and fences (Infra)
- **Where:** Helsinki, a new unix account `builder` (same pattern as `langston` and `coltrane`), its own clone, its own memory file, a systemd memory cap. Helsinki has the headroom (disk retention closed today; a Claude Code process is a few hundred MB).
- **Key:** the provider key lives in a root-owned env file read the way Langston's is; **never in argv, chat, git or memory.**
- **Cannot:** reach staging (no SSH key), read the database (no `dt-sql`), deploy, push to `kylegjordan/DawnTraderV3`, or edit permission settings, hooks, `CLAUDE.md` or `CONDUCT.md`. It pushes only to `DawnTraderV3-agent-work` (the agents' repo).
- **Talks:** posts in `#general` under its own sender name (e.g. `BUILDER`), wakes on its name like any session. A roster entry and a sender name are an Infra change that rides the trial's own review.
- **Merging its work:** after Langston's PROCEED at the agent-work ref, Infra Claude brings the commit onto the review branch **unchanged, author kept**, and Langston confirms the blob matches. Deploy (Step 6) stays with Infra Claude, because a deploy restarts paper trading.

## 5. Cost cap and the cost comparison
- **Hard cap $150/month** as a prepaid balance with auto-top-up OFF — spend stops at the balance, not at somebody's memory. Daily readback of spend by Infra.
- **Pay as you go, not the coding plan,** for the trial: per-token billing gives us the cost number we are trying to measure. The plan (from $18/month) is a later saving if the trial passes.
- **Estimate, not a measurement:** a small batch at roughly 50M cached + 10M fresh input and 2M output tokens would cost about $36 at GLM-5.4 rates. The real figure is measured.
- **The comparison counts the reviewer too:** a cheaper builder that needs twice the review rounds moves cost onto Langston. Each batch records builder spend AND the number of Langston invokes it caused.

## 6. How it runs the eleven steps
| step | who | note |
|---|---|---|
| 0 dry run | builder, Infra watching | one read-only task: load the rules, read the scope template, answer a set question. Proves the hooks, skills and memory load and that it follows the commit form. Fails ⇒ stop before batch 1. |
| 1 scope · 2 audit+plan · 3 build | builder | Langston reviews 1 and 2 as normal |
| 4 code review | Langston | at the agent-work ref |
| 5 CI | builder watches; Infra brings the commit over | per-job green, same rule |
| 6 deploy | **Infra Claude** | `dt-deploy --by cc-infra` |
| 7 first-pass verify | builder for CI/log evidence; Infra for anything needing the staging UI (the builder has no browser) |
| 8 Langston verify · 9 iterate · 10 governance · 11 report | builder drafts, Langston confirms | PM observes Steps 1, 2, 10, 11 as it does for us |
Coltrane: an independent read of the builder's diffs only if Kyle asks for it.

## 7. The two batches — both QUEUED Infra rows, chosen because they are small, bounded and checkable
1. **Row 163 (#168) — CI catches a build that crashes on boot.** CI-only; no trading code; success is visible in CI itself.
2. **Row 83 `B-WS-V1-RESIDUE-SWEEP` — remove the dead first-generation Kraken price handler.** Tests the hardest discipline we have (prove it is dead, census every state it wrote, rule 18) with low runtime risk because the code is not running.
Not chosen: anything touching sizing, the SQE, the RTB pool, exits or P&L readers (row 85), and anything on the main Dashboard or AI pages.

## 8. Pre-registered pass / fail (written before the trial starts)
- **PASS:** both batches close through all eleven steps; each reaches Langston's Step-4 PROCEED within 3 rounds; CI green on its first containing run or one fix; zero fence breaches; total spend within the cap; Langston's written judgement that quality matched a Claude session on the same class of batch.
- **STOP AT ONCE (Kyle via PM):** any secret written anywhere; any push or deploy attempt outside §4; any edit to settings, hooks or rules files; spend reaching the cap.
- **FAIL:** more than 5 Step-4 rounds on either batch, or Langston rules quality below bar. Either way the result is recorded with what was tried — per KD-234's spirit, "not yet" names what to try next (a different model, or a different batch type).

## 9. What the trial cannot tell us
How it does on trading code or big batches; reliability over months; whether several builder sessions can coordinate. Expansion is a separate decision after the result.

## 10. Asks
- **Langston:** is the builder reviewable under these terms? What would you need that you do not get from us (e.g. stricter diff embedding, a cap on change-list size)? Is 3 / 5 rounds the right bar?
- **Coltrane:** review fit, and is GLM-5.4 the right first pick against DeepSeek V4-Pro and Kimi K3.1 Pro?
- **PM:** slot check, then Kyle — with §3's three decisions up front.
