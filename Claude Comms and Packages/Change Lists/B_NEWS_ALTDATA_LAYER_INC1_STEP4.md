# B-NEWS-ALTDATA-LAYER — increment 1 (objective 6) — Step 4 change list

**Code commit:** `5cfbcb37daa1a32dc2446f648b71c64c1577a086` (one commit). Governance in the same push: `DELETED_COMPONENTS_LOG.md` entry, the archived copy, the `GOVERNANCE_EXCEPTIONS` open row, the pre-audit fold of the Step 2 ruling (`1585418197526646875`).

## Dispatch header
- **(i) Declared change-class:** `architecture` (batch scope header).
- **(ii) Doc set for that class, this increment:**
  | document | state |
  |---|---|
  | scope | present — `Scope Files/B_NEWS_ALTDATA_LAYER_SCOPE.md` (r2, approved `1585405867514265754`) |
  | pre-audit | present — `Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md` (PROCEED `1585418197526646875`, folded) |
  | completion report | absent — lands at batch close, with objectives 1-5 |
  | `BATCH_CATALOG` | absent — lands with objectives 1-5 |
  | `PHASE_HISTORY` | absent — lands with objectives 1-5 |
  | System Manual | not due this increment (no architecture touched); lands with objectives 1-5 |
  | System Impact Map | absent — this increment's Step 10 adds the service entry (pre-audit A7) |
  | `DELETED_COMPONENTS_LOG` (conditional, applies) | present — entry + `_archive/deleted-code/feature-enrichment.calculateSentimentScore.20261223-B-NEWS-ALTDATA-LAYER.ts.removed` |
  | `GOVERNANCE_EXCEPTIONS` open row | present — row 28 |
- **(iii) Step 2 reference:** `Claude Comms and Packages/Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md`, increment 1.

## The diff, plan item by plan item
**P1 — `server/services/feature-enrichment.ts` (−8 lines).**
```
BEFORE                                        AFTER
  volumeDelta: number;                          volumeDelta: number;
  sentimentScore: number;                       sectorCorrelation: number;
  sectorCorrelation: number;
...
    const sentimentScore = await this.calculateSentimentScore(symbol);   (removed)
...
      volumeDelta,                              volumeDelta,
      sentimentScore,                           sectorCorrelation,
...
      volumeDelta: 0,                           volumeDelta: 0,
      sentimentScore: 0.5,                      sectorCorrelation: 0,
...
  private async calculateSentimentScore(symbol: string): Promise<number> {   (removed, with the blank line after)
    return 0.5;
  }
```
**P3 — `server/services/formula-audit.ts` (3 lines):** `line: 69 → 67` (RSI), `95 → 97` (SMA slope), `110 → 112` (volume delta). After the cut, line 67 is `private calculateRSI(`, 97 `private calculateSMASlope(`, 112 `private calculateVolumeDelta(`.
**P4 — new `server/tests/unit/b-news-altdata-sentiment-stub-removal.test.ts` (59 lines, 6 tests):** (a) no `sentiment` token in the service source, failure message carries the reason; (c) `getDefaultFeatures` keys equal the seven by name; (b) each of the three `as any` methods is a function, appears in the audit as `(featureService as any).<name>(`, and returns a finite number on a fixed 30-point series; the audit's three line fields point at the three declarations.
**Mutation proof:** re-adding `sentimentScore: 0.5` to the default fails 3 of 6; renaming `calculateSMASlope` fails 2; inserting one line above `calculateRSI` fails 1; restored, 6 of 6 pass.
**P5:** `npx tsc --noEmit` 313 `error TS` lines before (code at HEAD, test removed) and after; same set (the only differences are tsc's truncated union display order in three `routes.ts` messages).

## Judgement calls to attack
1. **The line fields point at the method declaration, not the formula's own line.** The old values (69/95/110) were labelled approximate and matched neither; the declaration is stable to find and the test pins it. Would you rather it point at the expression line?
2. **The fence reads source text for (a)** rather than the type. Intentional: the as-any calls are invisible to tsc, and a token check on the file is what catches a re-added stub that compiles.

## Observation, not this batch's code
`b-formula-health-audit-freshness.test.ts`, test "runFormulaAudit returns the report with reportPath null when the text-file writes throw", runs 3.7-5.0 s against vitest's 5 s default: it timed out once when run in parallel with the new file, and passed 21/21 alone three times, at HEAD and with this change. The audit work it runs is unchanged by this diff. DISPOSITION: decision for you at this step — fold a per-test timeout into this increment, or leave it (owner of that test: row 59g1a).
