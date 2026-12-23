# P-4 sample: OBJ-5 double-read (r4 method), third reader over the assembled table

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Population: `OBJ5_ASSEMBLED_INDEX.md`, 173 sites in 9 chunks, every site settled (AGREE 50 · RULED 123 · UNSETTLED 0; `obj5_assemble.py` run over chunks 1-9). Sampler: `obj5_sample.py`, seeded, stratified AGREE / RULED.

## Draws
| draw | seed | AGREE | RULED | forced |
|---|---|---|---|---|
| first | 20261223 | 10 | 10 | X4.3, X4.9 (the two rows that rest on one reader, `OBJ5_C08_SETTLED.md` rows 4 and 11) |
| widening (RULED only, after 1 error) | 202612232 | — | 10 more, from the 111 not yet drawn | — |

Reader: a fresh helper given the method brief and the site list only; Phase 1 blind (it was barred from `OBJ5_CHUNKS/` and the index), Phase 2 compared against the record. Files: `OBJ5_THIRD_READER_SAMPLE.md`, `OBJ5_THIRD_READER_SAMPLE_WIDEN.md`.

## Result by stratum
| stratum | drawn | record errors (re-read by OLD at the pin) | rule (pre-audit §3.2) | outcome |
|---|---|---|---|---|
| AGREE | 10 | 0 | 0 → stands | **stands** |
| RULED | 10 + 2 forced | 1 (X1.5) | 1 → patch, widen to 20 | widened |
| RULED, widened | 10 more | 2 (C4.8, C9.1) | any further error at the widened size → re-run in full by another method | **RE-RUN IN FULL** |

The three errors, each confirmed at the code and patched into the record:
- **X1.5** (`OBJ5_C06_SETTLED.md` row 18): omitted T arm. The ticker read that produces the entry quote has no local catch; a throw abandons the whole xStock scan cycle (`asset_classes/xstock_spot/scanner.ts:643`, try :488, catch :1156, `diag.errorCount` :1160).
- **C4.8** (`OBJ5_C03_SETTLED.md` row D-P1): wrong sink on one path. "Signal not queued" is false for a throw after the RTB row is written: `rtb:3106` and `rtb:3112` are awaited outside any try, so a throw there is counted as a queue drop for a committed row (orch:1793).
- **C9.1** (`OBJ5_C05_SETTLED.md` row P1): omitted effects. The outage cycle also skips the per-position P/L write (`aee:4434`) and everything after the exit check (`aee:4504`).

**What the three share:** each is an effect carried PAST the first place both readers looked — a throw from an upstream read, later throwers in the same unguarded stretch, later reads of the outage flag. Both readers missed each one, so a disagreement-driven settle could not catch it. That is a shared blind spot of free reading, not a settle error.

## The third reader's own misses (description, not an error rate)
In Phase 2 the third reader marked `I WAS WRONG` on 13 of its 32 rows: the record was right and its own blind read had missed or misread something. MATCH 16, RECORD WRONG 3. A single free reader misses often; this is why the sample measures the record and never replaces it.

## Disposition
- **AGREE (50): stands.**
- **RULED (123): re-run in full by a method other than free reading** — proposed to Langston for a ruling before it starts (the "different method" clause is his to rule, as at r4). OBJ-5's counts may not be quoted until then.
- The hop-table function list built from the current record (`HOP_FUNCTIONS_OBJ5.md`, 75 functions) is unaffected: a re-run changes arms and sinks, not which function a site sits in. It is rebuilt if the re-run moves a site.

REVIEWER: claim-only third reader, one pass per draw · "what does the code do at this site, then: does the record say the same?" · 3 RECORD WRONG · re-derived y (all three, at the pin).
