# B-PLAN-WINDOW-EXPIRY (#1120) — Step 4 change list

**READY AT:** `65dc59632` on `migration/aws-supabase` (the code). This file and the pre-audit r4 land in the commit after it; the code is unchanged by that commit.
**Owner:** CC-A (OLD Claude). **Reviewer:** Langston.

## The three dispatch fields

| # | field | value |
|---|---|---|
| i | **declared change-class** | `non_architecture` (scope header) |
| ii | **that class's doc set** | **SCOPE** — present, `Claude Comms and Packages/Scope Files/B_PLAN_WINDOW_EXPIRY_SCOPE.md` · **PRE_AUDIT** — present, `Claude Comms and Packages/Scope Files/B_PLAN_WINDOW_EXPIRY_PRE_AUDIT.md` (r4) · **COMPLETION_REPORT** — absent, written at Step 11 · **BATCH_CATALOG** — absent, Step 10 · **PHASE_HISTORY** — absent, Step 10 · **SYSTEM_MANUAL** — judged N/A: it has 0 lines on the governance checker (pre-audit Part C) · **SYSTEM_IMPACT_MAP** — judged applicable, Step 10 (the Monday-gate table, `SYSTEM_IMPACT_MAP.md:1325`, gains list (w)) · **CHANGES_AND_FIXES** — judged at Step 10 · **RUNNING_ISSUES** — #1120 cited closure at Step 10 · **SPRINT_TO_LIVE_PLAN** — row 1d's line at Step 10 |
| iii | **Step 2 reference** | `Claude Comms and Packages/Scope Files/B_PLAN_WINDOW_EXPIRY_PRE_AUDIT.md`, PROCEED `1586850167645151455` (three P-5 conditions, Part G) and `1586851465023201305` |

## What changed (4 files, +185 / −30)

| file | change |
|---|---|
| `scripts/governance-checker/census.mjs` | `closeDate`, `listW`; `runCensus` takes a required `nowMs`; `counts.w`; `lists.w`; the `(w)` body line, dropped first; comments at the drop order, the #1180 note and the slice warning; dry run `--now` |
| `scripts/governance-checker/poller.mjs` | passes the tick's `nowMs`; box file gains `w` |
| `scripts/governance-checker/census.test.mjs` | W1–W21; 12 of the 13 `runCensus` call sites pin `T_RUN` (W16 omits it on purpose — it tests the refusal; the dispatch's "all 11" was wrong); P45 fixture carries `w`; P45 pinned sha; nines `w` at 291; slice recovery by brace balance |
| `scripts/crew-tooling/mutation-anchor-manifest.json` | the census.test.mjs exception's stale `:141` replaced by the construct's name |

## Load-bearing hunks (at `65dc59632`)

**NEW — `census.mjs:419-436`, closeDate**
```js
const stripParens = (s) => { let o = '', d = 0; for (const ch of s) { if (ch === '(') d++; else if (ch === ')') d = Math.max(0, d - 1); else if (d === 0) o += ch; } return o; };
const ISO_DATE_RE = /\b(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z)?(?!\d)/g;
export function closeDate(cell) {
  const whole = deMark(cell), expr = stripParens(whole);
  let best = null;
  for (const m of expr.matchAll(ISO_DATE_RE)) {
    const iso = m[1] + (m[2] ?? ''), ms = Date.parse(m[2] ? iso : `${m[1]}T23:59:59Z`);
    if (Number.isFinite(ms) && (!best || ms > best.ms)) best = { iso, ms };
  }
  return best && { ...best, otherLeg: /\bor\b/i.test(expr), paused: /\bpaused\b/i.test(whole) };
}
```

**NEW — `census.mjs:440-457`, listW**
```js
export function listW(plan, nowMs) {
  if (!Number.isFinite(nowMs)) throw new Error('census: list (w) needs the run time — refusing');
  const pastEnd = [], undated = [], onS5 = new Set();
  for (const r of plan.s5) {
    const ids = canonIdsIn(r.item);
    for (const id of ids) onS5.add(id);
    const e = { id: ids.length ? ids.join(',') : deMark(r.item).replace(/\s+/g, ' '), owner: firstSession(r.owner), line: r.lineNo };
    if (cellClosed(r.closes)) { pastEnd.push({ ...e, took: 'closed', otherLeg: false, paused: false }); continue; }
    const c = closeDate(r.closes);
    if (!c) undated.push(e);
    else if (c.ms < nowMs) pastEnd.push({ ...e, took: c.iso, otherLeg: c.otherLeg, paused: c.paused });
  }
  const declaredNoLine = [], seen = new Set();
  const add = (id, owner, where) => { if (!onS5.has(id) && !seen.has(id)) { seen.add(id); declaredNoLine.push({ id, owner, where }); } };
  for (const r of plan.s4) if (mapStatus(r.status).state === 'observation') for (const id of canonIdsIn(r.batch)) add(id, firstSession(r.owner), `§4 row ${r.rowNo}`);
  for (const r of plan.s0) if (!r.rowBacked && mapStatus(r.disposition).state === 'observation') for (const id of canonIdsIn(r.inFlight)) add(id, firstSession(r.session), '§0a');
  return { pastEnd, undated, declaredNoLine };
}
```

**MODIFIED — `census.mjs:695-699`, runCensus**
```js
// BEFORE
export function runCensus({ ref, prevRef, readers, prevF = null, historyDepth = 20, openScope = null }) {
  if (!ref) throw new Error('census: no graded ref — refusing');
// AFTER
export function runCensus({ ref, prevRef, readers, nowMs, prevF = null, historyDepth = 20, openScope = null }) {
  if (!ref) throw new Error('census: no graded ref — refusing');
  …
  if (!Number.isFinite(nowMs)) throw new Error('census: no run time (nowMs) — refusing');
```

**MODIFIED — `census.mjs:796` counts, and the lists**
```js
    po: r.b.placedOwnerless.length,
    w: r.w.pastEnd.length + r.w.undated.length + r.w.declaredNoLine.length,   // NEW, before the conditional hv
…
    w: { pastEnd: r.w.pastEnd.map((x) => [x.id, x.took, ...(x.otherLeg ? ['otherLeg'] : []), ...(x.paused ? ['paused'] : [])]),
      undated: r.w.undated.map((x) => x.id), declaredNoLine: r.w.declaredNoLine.map((x) => [x.id, x.where]) },
```

**MODIFIED — `census.mjs:865` and `:882`, the body line and the first rung**
```js
      ...(withW ? [`(w) §5 past stated end ${r.w.pastEnd.length}, undated ${r.w.undated.length}; declared observation, no §5 line ${r.w.declaredNoLine.length} [owner ? ${qCount([...r.w.pastEnd, ...r.w.undated, ...r.w.declaredNoLine], (x) => x.owner)}]`] : []),
…
  { const body = lineFor(3, true, true, true); if (body.length <= CENSUS_BODY_MAX) return { title, body, severity }; }   // NEW first rung
  for (const k of [3, 2, 1, 0]) { const body = lineFor(k); … }                                                          // unchanged
  { const body = lineFor(0, false); … }                                                                                // unchanged
  { const body = lineFor(0, false, false); … }                                                                         // unchanged
```
`withW` defaults to `false`, so every existing rung builds exactly the body it built before.

**MODIFIED — `poller.mjs:1000-1006`**
```js
// BEFORE
    const r = runCensus({ ref, prevRef, readers: d.readers, prevF: state.census?.prevF ?? null });
// AFTER
    const r = runCensus({ ref, prevRef, readers: d.readers, nowMs, prevF: state.census?.prevF ?? null });
…  g: r.g, w: r.w, ownerSources: r.ownerSources });   // box file
```

**MODIFIED — `census.test.mjs`, P45 (Langston's conditions 1 and 2)**
```js
  const PRE_W_P45_SHA256 = '58e3f906b28116eb55a2f3a973365a1a1827fd2910d2fae3026808f8b85fa117';
  ok('P45 the maximum-size body is byte-identical to the pre-(w) builder (pinned sha256 from da0cbe897; (w) dropped first)',
    createHash('sha256').update(t.body).digest('hex') === PRE_W_P45_SHA256 && t.body.length === 992 && !/\n\(w\)/.test(t.body), …);
…
  const countsEnd = meta.indexOf('},"dedupe_key"') + 1;
  ok('P45 counts.w at 9,999 is recovered from the first 300 characters and the counts object ends at 291/300', recovered?.w === 9999 && countsEnd === 291, …);
```
The pin was captured by running the UNCHANGED test file at `da0cbe897` with one print line added (`PINSHA 58e3f906… 992`); the file was then restored byte for byte before any edit. Re-derive: check out `da0cbe897`, hash the P45 body.

**MODIFIED — `census.test.mjs`, the slice recovery**
```js
// BEFORE
  try { recovered = JSON.parse(head.slice(head.indexOf('{"h"'), head.indexOf('},"dedupe_key"') + 1)); } catch { … }
// AFTER
  const objEnd = (s, from) => { let d = 0; for (let i = from; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}' && --d === 0) return i + 1; } return -1; };
  try { const st = head.indexOf('{"h"'), en = objEnd(head, st); if (st !== -1 && en !== -1) recovered = JSON.parse(head.slice(st, en)); } catch { … }
```

## Results

- `node census.test.mjs`: **263 passed, 0 failed** (240 before). `P45 lengths: body 992/1000 · counts object 281 chars, ends at metadata char 291/300`. `FENCE: 6 real results, 18 counts keys, 15 lists keys`.
- `node poller.test.mjs`: 498 / 0 on this Windows clone; **501 / 0 at the graded ref on Linux (Langston, gate B)**. The suite is not changed by this batch; the gap is exactly one win32-skipped block, `poller.test.mjs:1611-1627`, holding 3 `ok()` assertions (501 − 498). The graded figure is 501. `heartbeat-check.test.mjs` 103 / 0. `plan-table.test.mjs` 7 / 0.
- `node scripts/crew-tooling/mutation-anchor-check.mjs`: 58 harnesses, 1,688 arms, **0 findings**.
- **Dry run** `node scripts/governance-checker/census.mjs --ref f4bbb52abd0c567e5d3b405f7bd71c30e93f1ada --now 2026-12-28T09:45:00Z`: `w` = 8 — pastEnd 3 (B-FEED-MISMATCH-FIX took 2026-10-10, other leg unread, paused; B-XSTOCK-FEE-CONTRACT took 2026-10-02T20:09:47Z; B-INSTRUMENTS-OVER-RULES closed), undated 0, declaredNoLine 5 (B-ACCUMULATION-GATE §4 row 125; B-XSTOCK-BAR-AVAILABILITY, B-MEASURE-GATE, B-TOKEN-ECONOMY, B-WORKFLOW-TRIM in §0a). Body 922, `(w)` line dropped (922 + 84 > 1,000) — the pre-audit's figure, and its 3 / 5 / 5 counts (A-2, A-6).

## Judgement calls to attack

1. **The slice recovery changed method.** The old cut needed `},"dedupe_key"` (13 characters past the object) inside the 300; with `w` that runs to 304 while the object ends at 291. I read "recoverable from the post" as "the object is whole in the slice", and pinned the end at exactly 291 so the next key cannot creep in. Is brace balance the right reading, or should a reader of the post need the next key's name too?
2. **`(w)` is tried only at three examples.** A week whose body fits `(w)` at two examples but not three loses `(w)` rather than an example — that is "drop `(w)` first" taken literally. Confirm.
3. **A closed-marker §5 line lists as `pastEnd` with `took: 'closed'`.** The scope's OBJ-1 names it; the alternative is a fourth leg.
4. **`otherLeg` is `/\bor\b/i` on the parenthesis-stripped expression.** It catches "300 taker closes or 2026-10-10" and not "for" or a parenthetical "(or later)" (W8). A close written "either … or …" still flags, correctly.
5. **P-4's "body example" clause is not built.** P-5 (ruled) makes the body line counts-only, so the flags render in `lists.w`, the box file and the dry run. Recorded in the pre-audit r4, P-5.
6. **F-G-1 in the test fixture** ("window closed 2026-09-04 — conversion owed; reopened", which `cellClosed` rejects) lists as `pastEnd` took 2026-09-04: the stated end has passed and the line was reopened, so the owner re-dates it.

## Not done here (Step 10)
SIM Monday-gate table; BATCH_CATALOG; PHASE_HISTORY; #1120 cited closure; row 1d's plan line; my own F-1 / F-3 lines; other owners' lines routed to them.

## Gate A and gate B folds (after `65dc59632`)
- **Gate B PROCEED** (`1586873594561175788`) at `052743e09`; its two nits folded in the next commit: the harness's census clock has its own name and is written into the output as `census.nowMs`, and the poller gap is stated as exactly three assertions. (`d5cb14623...052743e09` is two commits; `ea42f909` from another batch is interleaved.)
- **Gate A** (`1586866738086019399`, PROCEED on source): F-1 comment 6 → 0 of 13 weeks; otherLeg called a hint; F-3 impossible-date round-trip skip (W8b) — commit `d5cb14623`.
- **Gate B** (`1586870394072203355`, CHANGES NEEDED): F-B-1 W19b pins the whole `lists.w` projection on a hand-built `w` with both flags; F-B-2 W21 now reads 2 / 3 / 4 / 5 so no number on the `(w)` line can be a constant; F-B-3 `p9_dryrun.mjs` passes the ref's commit time as `nowMs` (run on this tree at the branch head: census returns, `counts.w` 8); F-B-4 the fence's headroom note 282 → 291 (about one element); F-B-5 restated above; the `:887` comment now says P45 pins byte-identity and W20/W21 pin the order. Mutants re-run: the four F-B-1 and three F-B-2 survivors are all killed. census 265 / 0.
