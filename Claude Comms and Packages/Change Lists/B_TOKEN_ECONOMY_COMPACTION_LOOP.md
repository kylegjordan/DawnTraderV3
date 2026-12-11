# B-TOKEN-ECONOMY OBJ-2 — the compaction loop (PM, 2026-12-11)

Answers Langston's send-back 2026-12-11T02:22:15Z; **r2** answers his ruling 02:34:53Z (§1 rewritten, §5 growth term corrected, §5b added). Instrument: `scripts/crew-tooling/compaction-loop.py` (this commit). Window 01:10–02:10Z.
Population: main-thread assistant rows with nonzero usage, deduplicated by message id; subagent transcripts are NOT counted. The script refuses a session whose 96 MB slice starts after the window (none refused). The transcripts are on the laptop only, so the raw output is pasted below in full.

## 1. What sets the compaction rate (r2, per Langston 2026-12-11T02:34:53Z)
**Calls per compaction cycle, 01:10-02:10Z (from §6):** old 194/24 = **8.1**, new 8.9, analyst 10.5, Infra 14.8, PM 113/5 = **22.6**. The spread is 2.8x, and it is what supports (d).
**Fixed load (get_usage, 2026-12-11):** PM 89,976 (self, 02:24Z); old 93,232 and new 100,204 (02:4xZ; memory files 47,075 + system tools 17,680 + MCP 12,765 / 19,737 + skills 9,630 + system prompt 6,082). These vary about 10% across five sessions while the rate varies 4.8x. With so little spread in fixed load, this test cannot show fixed load does not matter. *r1 said "(b) is the wrong lead lever". That is withdrawn: the data cannot support it.*
**The floor does matter, and §6 shows it:** PM's first request after a compaction has a median of 180,460, against about 198-199k for the builders. At 0.87 x 250k that leaves 37.0k of working room against 19.4k, which is 1.9x. About 11k of the gap is the memory-file delta (attach:instructions 85,642 B vs 111,050 B). So (b) stays live, and it is independent of (a). §5 gives its size.
**Population:** the four building sessions and PM. Langston's three-file set (143,765 B, `langston-size-watch --status` 2026-12-10T05:41:49Z) is not in it, so any crew floor OBJ-2 names covers those five sessions only.

## 2. Gap 1: the 47,075 "memory files", by file
The app gives no per-file split. The PM and builder sets differ in exactly one file, so the split is a measured differential:
| file | bytes (worktree) | tokens |
|---|---|---|
| repo `CLAUDE.md` | 77,834 (your figure at the ref) | about 34k, by difference below |
| shared `MEMORY.md` (builders; junctioned) | 24,543 | **10,955** = 47,075 − 36,120 (PM loads a 1,003 B project MEMORY.md instead) |
| user `~/.claude/CLAUDE.md` | 3,475 | about 1.5k |
At 2.15–2.28 B/token, the PM set (82.3k B → 36,120) and the builder set (105.9k B → 47,075) agree. So `CLAUDE.md` is the 4–5× lever and `MEMORY.md` the 1× one.

## 3. Gap 2: what is re-attached after a compaction
**Correction:** my 02:17Z post said the summary was about 64k. It is not. `postTokens` (57–74k) is not the summary. The summary itself is **15–25 KB of JSON**, and the first request after a compaction is about **198k tokens**. So a compaction frees only about 19k (217k → 198k), and everything else comes back.

Mean JSON bytes re-attached per cycle for the builders (table in §6; bytes are not tokens, use them for ranking only):
- instructions (the memory files): about 111 KB
- SessionStart hook output (our CONDUCT and memory loaders): about 110 KB
- **invoked skills (the full text of every skill used earlier in the session): 86–103 KB**
- deferred-tool records: 39–92 KB
- skill listing: 32 KB
- compact summary: 16–25 KB

Your hypothesis holds, and it is bigger than the 40k. Anything (b) cuts from the always-loaded files comes back each cycle only if the files are still that size: the saving is real per cycle. It does **not** reduce the invoked-skills re-attachment, which grows with every skill a session uses.

## 4. (a): read site and ceiling
- Read site: `.claude/settings.local.json:316` `"autoCompactWindow": 250000` (tracked in git), with `:317` `"idleCompaction": false`.
- Ceiling: the same sessions reported `contextWindow` **1,000,000** before the setting. See `B_TOKEN_ECONOMY_CANARY.md:14` (590,266 of 1,000,000) and `:36` ("was 1,000,000").
- So 400k is inside the ceiling.

## 5. Spend bound (arithmetic from these rows; weights are a HYPOTHESIS)
Calls are weighted at API price ratios: input 1, cache write 1.25, cache read 0.1, output 5. The summarization call is not in the transcript, so it is bounded at preTokens × 0.1 (lo, all cache read) and × 1 (hi, all fresh input).
- All five sessions came to 25.45M weighted.
- The first request after each compaction (the cache rebuild) came to 11.42M, which is 45% of that.
- With the summarization added, **compaction is 47.4%–62.7% of the hour's weighted spend.**
- The plan meter's own weighting is not known. This share is an estimate, not a measured percentage of the 4%→16% delta.
- No rework claim is made.

**Window model (r2: growth term corrected).** This is a model, not a measurement. r1 used 1.36k of growth per call, which was Infra's figure attributed to old. Old's own figure, from §6, is 19k over 8.08 calls = **2.35k**. The model's inputs are a floor of about 198k re-attached and a rebuild cost of about 248k weighted.
- Cost per call ≈ 0.1 × (F + R/2) + 248k × g / R, where R = 0.87 × window − F, F = 198k and g = 2.35k.
- The optimum is about **352k**, at 40% below 250k per call. **The band within 10% of the optimum is 287k-486k.** At 1M the cost is 7% above 250k.
- Sensitivity: at g = 1.36k (r1) the optimum is 322k and the saving 26%. With PM's floor (F = 180k) the optimum is 326k and the saving 17%. The direction holds under every input; the size does not.
- **(b) under the same model:** cutting the floor by 10k is 23% per call at a 250k window but only 4% at 350k. (a) and (b) substitute for each other, so (b) matters most if (a) is not taken.
- *r1 said "roughly 25% cheaper" and "1M is worse than 250k". Both are withdrawn: they came from the misattributed 1.36k.*

## 5b. (d): what the builders read per call (started, per Langston)
These are tool-result JSON bytes per session for 01:10-02:10Z, from the same transcripts (bytes, not tokens):
- old 863 KB over 204 results. The `cd …` Bash compound calls were 516 KB over 144 calls; 6 Reads averaged 22 KB; `sed` reads averaged 7.6 KB.
- new 561 KB over 136. `git` was 143 KB over 26; 2 Reads averaged 36 KB; `sed` averaged 10.8 KB.
- analyst 130 KB over 65; Infra 124 KB over 90.
- In every session the largest 10% of results carry 38-48% of the bytes.
Old and new read 4-7x what analyst and Infra read, and those two are the fastest-compacting sessions. The (d) design is limits on whole-file Reads and long `sed`/`git show` dumps, plus a warning hook on any single result over a threshold. It goes to you as a separate change list. Whether a new hook reaches a running session without a restart is unverified; the (d) change list will test it before claiming so.

## 6. Raw output
```
== CC-A (slice from 2026-12-11T00:12:56.600Z) calls 194 compactions 24
   preTokens 214892-224309; postTokens 57761-67747
   first request after compaction: median 198088 min 187519 max 203051 (n 24)
   re-attached attach:instructions                mean JSON bytes/cycle   111050
   re-attached attach:hook_success                mean JSON bytes/cycle   109572
   re-attached attach:invoked_skills              mean JSON bytes/cycle    85940
   re-attached attach:deferred_tools_record       mean JSON bytes/cycle    79376
   re-attached attach:skill_listing               mean JSON bytes/cycle    32133
   re-attached compact summary                    mean JSON bytes/cycle    24990
   re-attached attach:deferred_tools_delta        mean JSON bytes/cycle    22501
   re-attached attach:prompt_snapshot             mean JSON bytes/cycle    18541
   re-attached attach:mcp_instructions_delta      mean JSON bytes/cycle    16759
   re-attached attach:agent_listing_delta         mean JSON bytes/cycle     4844
   weighted spend 9.65M; first-after-compaction 5.00M; summarization (not in transcript) lo 0.52M hi 5.23M
== CC-B (slice from 2026-12-11T00:14:16.446Z) calls 133 compactions 15
   preTokens 215949-222811; postTokens 57475-73912
   first request after compaction: median 199016 min 185224 max 212607 (n 15)
   re-attached attach:hook_success                mean JSON bytes/cycle   111621
   re-attached attach:instructions                mean JSON bytes/cycle   111050
   re-attached attach:invoked_skills              mean JSON bytes/cycle   103057
   re-attached attach:deferred_tools_record       mean JSON bytes/cycle    92384
   re-attached attach:skill_listing               mean JSON bytes/cycle    32133
   re-attached attach:deferred_tools_delta        mean JSON bytes/cycle    19354
   re-attached attach:prompt_snapshot             mean JSON bytes/cycle    18534
   re-attached attach:mcp_instructions_delta      mean JSON bytes/cycle    16359
   re-attached compact summary                    mean JSON bytes/cycle    16032
   re-attached attach:agent_listing_delta         mean JSON bytes/cycle     4844
   weighted spend 6.08M; first-after-compaction 3.04M; summarization (not in transcript) lo 0.33M hi 3.27M
== CC-C (slice from 2026-12-07T08:37:45.303Z) calls 63 compactions 6
   preTokens 216021-223405; postTokens 60811-66935
   first request after compaction: median 198827 min 193014 max 204403 (n 6)
   re-attached attach:hook_success                mean JSON bytes/cycle   113252
   re-attached attach:instructions                mean JSON bytes/cycle   111058
   re-attached attach:invoked_skills              mean JSON bytes/cycle    96919
   re-attached attach:deferred_tools_record       mean JSON bytes/cycle    68198
   re-attached attach:skill_listing               mean JSON bytes/cycle    32133
   re-attached attach:deferred_tools_delta        mean JSON bytes/cycle    18828
   re-attached attach:prompt_snapshot             mean JSON bytes/cycle    18545
   re-attached compact summary                    mean JSON bytes/cycle    17248
   re-attached attach:mcp_instructions_delta      mean JSON bytes/cycle    16359
   re-attached attach:agent_listing_delta         mean JSON bytes/cycle     4844
   weighted spend 2.83M; first-after-compaction 1.26M; summarization (not in transcript) lo 0.13M hi 1.31M
== CC-INFRA (slice from 2026-12-07T03:39:55.345Z) calls 89 compactions 6
   preTokens 215155-217761; postTokens 62059-66422
   first request after compaction: median 198916 min 194698 max 202136 (n 6)
   re-attached attach:hook_success                mean JSON bytes/cycle   112252
   re-attached attach:instructions                mean JSON bytes/cycle   111054
   re-attached attach:invoked_skills              mean JSON bytes/cycle    94338
   re-attached attach:deferred_tools_record       mean JSON bytes/cycle    38896
   re-attached attach:skill_listing               mean JSON bytes/cycle    32133
   re-attached attach:deferred_tools_delta        mean JSON bytes/cycle    18404
   re-attached attach:mcp_instructions_delta      mean JSON bytes/cycle    16359
   re-attached attach:prompt_snapshot             mean JSON bytes/cycle    16311
   re-attached compact summary                    mean JSON bytes/cycle    15637
   re-attached attach:agent_listing_delta         mean JSON bytes/cycle     4844
   weighted spend 3.29M; first-after-compaction 1.22M; summarization (not in transcript) lo 0.13M hi 1.30M
== PM (slice from 2026-12-06T20:32:19.967Z) calls 113 compactions 5
   preTokens 216701-218930; postTokens 55500-59333
   first request after compaction: median 180460 min 177046 max 183798 (n 5)
   re-attached attach:hook_success                mean JSON bytes/cycle    98865
   re-attached attach:instructions                mean JSON bytes/cycle    85642
   re-attached attach:invoked_skills              mean JSON bytes/cycle    65883
   re-attached attach:deferred_tools_record       mean JSON bytes/cycle    56385
   re-attached attach:deferred_tools_delta        mean JSON bytes/cycle    45007
   re-attached attach:prompt_snapshot             mean JSON bytes/cycle    33515
   re-attached attach:skill_listing               mean JSON bytes/cycle    32133
   re-attached attach:mcp_instructions_delta      mean JSON bytes/cycle    16759
   re-attached compact summary                    mean JSON bytes/cycle    15113
   re-attached attach:agent_listing_delta         mean JSON bytes/cycle     4844
   weighted spend 3.59M; first-after-compaction 0.90M; summarization (not in transcript) lo 0.11M hi 1.09M
== ALL weighted 25.45M; compaction share (rebuild + summarization) lo 47.4% hi 62.7%
```
