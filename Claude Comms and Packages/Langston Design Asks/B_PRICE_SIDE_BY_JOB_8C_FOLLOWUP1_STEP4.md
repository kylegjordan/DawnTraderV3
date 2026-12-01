# B-PRICE-SIDE-BY-JOB 8c follow-up 1 — Step 4 dispatch (code review)

**Ask, one gate:** rule on the diff of the code commit directly below the one that adds this file (title "deciding age and width on the VTS xStock hourly refusal line"; its sha is in the Discord pointer) on `origin/migration/aws-supabase`. Nothing else is asked here.

## Header

| # | field | value |
|---|---|---|
| i | Declared change-class | `sub_batch` — the 8c OFF-removal scope's class, verbatim. This item rides that sub-batch; it is not a new slot. |
| ii | Doc set | As the 8c change list states it (`Change Lists/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_CHANGE_LIST.md` lines 5-18): scope present, pre-audit present, completion report absent (Step 11), Batch Catalog / Phase History / System Manual / System Impact Map due at Step 10, Changes and Fixes N/A, Running Issues check at Step 10, Deleted Components Log present in A, Adjustment Framework N/A, Phase 19 Plan N/A. **This item adds one Step-10 obligation: the System Impact Map entry for the VTS xStock instrument gains the four new fields on the hourly symbol line.** |
| iii | Step 2 | **NO STEP 2 for this item — it was folded by your own follow-up ruling (Discord `1577343692203884759`, item 1; disposition (2) recorded at `c0ce4fe58`). The parent's Step 2 (`Scope Files/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_PRE_AUDIT.md` at `7c65050f5`) does not audit it.** The census below stands in for it; rule on whether that is enough. |

## What it does

The hourly `[8a-P4c][VTS_XS_SYM]` line counted `too_old` and `too_wide` exit refusals but carried neither the age ceiling nor the computed width of the refused look. It now appends, per (lane, hour, session, symbol), four fields over the looks the **live** guard refused:

`tooOldAgeMs=… tooOldCeilMs=… tooWideWidth=… tooWideCeil=…`, each `n:min/p50/max` (`n:0` when none).

**Telemetry only.** The selector's `price`, `reason`, `ceilingMs` and `arrivedAtMs` are unchanged; no trading decision reads the new fields.

## Census (stands in for Step 2)

- **Where the quantities come from:** `guardXstockQuote` (`vts-xs-guard.ts:38-49`) already returns `ageMs` and `spread` on every arm (`spread` null before the width test, i.e. on `too_old`). Nothing is re-derived in the instrument (your BLOCKER-2 precedent).
- **Who calls the exit selector and feeds the instrument:** exactly two sites, `vts-runner.ts:3982-3983` (real lane, `_xsExit`) and `:4809-4810` (shadow, `_sx`). Both pass the selector's whole return object as the judgement, so the new fields arrive with no runner edit. The pin at inc3-guard lines ~393-394 still matches both.
- **Who calls `selectVtsXstockSide`:** the exit wrapper and the entry wrapper. The entry wrapper's return is unchanged (it does not pass the new fields on), so the evaluator's entry path is byte-identical.
- **Where the line lands:** `console.warn` ⇒ `error.log` (unchanged).

## Diff, load-bearing hunks

`vts-xs-select.ts` — the guarded arm (AFTER):
```ts
  const g = guardXstockQuote(row, nowMs, { maxAgeMs: ceiling.ceilingMs, maxSpreadFraction: maxSpread });
  const price = g.sides ? g.sides[side] : null;
  return { price, arrivedAtMs: price !== null && Number.isFinite(row.atMs) ? row.atMs : null, ceilingMs: ceiling.ceilingMs, reason: g.reason,
    ageMs: g.ageMs, spread: g.spread, spreadCeiling: maxSpread };
```
Fail-closed arms: `knobs_unavailable` ⇒ all three null; `no_row` ⇒ `ageMs: null, spread: null, spreadCeiling: maxSpread`.

`vts-xs-instrument.ts` — `recordLook` (NEW):
```ts
    if (live !== null && live.reason === 'too_old') {
      if (finite(live.ageMs)) s.tooOldAgeMs.push(live.ageMs);
      if (finite(live.ceilingMs)) s.tooOldCeilMs.push(live.ceilingMs);
    } else if (live !== null && live.reason === 'too_wide') {
      if (finite(live.spread)) s.tooWideWidth.push(live.spread);
      if (finite(live.spreadCeiling)) s.tooWideCeil.push(live.spreadCeiling);
    }
```
and the summary (NEW):
```ts
export function spreadOf(values: number[], dp: number): string {
  if (values.length === 0) return 'n:0';
  const v = [...values].sort((a, b) => a - b);
  const f = (x: number) => x.toFixed(dp);
  return `n:${v.length}:${f(v[0])}/${f(v[Math.floor((v.length - 1) / 2)])}/${f(v[v.length - 1])}`;
}
```

## Tests

Inc3-guard: the two pinned selector literals updated; the guarded-arm passthrough pinned; two new SYM tests — a populated hour (three `too_old`, two measured `too_wide`, one `too_wide` judgement carrying no quantities, one accepted look) asserting `live=[1,0,0,3,0,3,0]`, `tooWideWidth=n:2:…` (the unmeasured refusal shows as 3 vs 2) and that the accepted look stays out; and an empty hour reading `n:0` on all four. Selector passthrough asserted on `too_wide` (spread 0.02, ceiling 0.0107, age 5 s) and `too_old` (age 400 s, applied ceiling 15 s — the floor, no σ seeded). Three affected files 78/78; type-check baseline gate 314 = 314.

## Judgement calls to attack

1. **p50 is the lower middle on an even count** — an observed value, never an interpolation. Wrong choice for a tuning read?
2. **The new judgement fields are optional**, so a caller that omits them compiles and shows as an `n` gap against `live=[…]` rather than failing type-check. Should they be required on the exit path instead?
3. **Raw values are held per symbol for the hour, unbounded.** One value per refused look per pass; at the current pass cadence and open-trade count that is small, but there is no cap. Cap it, or is the hourly flush enough?
4. **`spreadCeiling` is the live knob read at the look**, so a mid-hour knob change shows as min ≠ max on `tooWideCeil`. Intended — confirm.

`NOT RE-READ`: the census's "exactly two call sites" claim was not routed to a fresh reader (one grep at the working tree, both lines quoted above; re-derive at the ref).
