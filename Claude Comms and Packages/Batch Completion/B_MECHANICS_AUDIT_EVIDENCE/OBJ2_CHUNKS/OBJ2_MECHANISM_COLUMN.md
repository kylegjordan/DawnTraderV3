# OBJ-2 mechanism column: the handler each scored row rests on

Pin `8c8b46bf6`. Sources: `OBJ2_Q01_SETTLED.md` to `OBJ2_Q17_SETTLED.md`, `inputs/Q01.tsv` to `Q17.tsv`, code read at the pin.

**Counts found: 108 scored rows: 102 settled for B, 5 settled for A (A059, A098, A109, A204, A205), 1 neither (A115).** This matches the expected 108 = 102 / 5 / 1. Excluded: A218-A220 (dominated); agree, wildcard-only and marker-only rows. A083 and A085 are included.

Handler convention: the line is the `catch` line, or the guard / comparison / fallback expression that decides the outcome. Where a row has arms on two handlers, the one used is listed in section 5. Source: CITED = the settle file names the handler, directly or by "same as" another row.

## 2. Per row

| id | settled for | verdict | mark | handler | description | source |
|---|---|---|---|---|---|---|
| A004 | B | NOT-FAIL-CLOSED | - | `server/asset_classes/xstock_spot/book-state-tracker.ts:682` | book-state reader catch, returns knobs_missing; entry depth gate then passes | CITED |
| A011 | B | RECLASS-C | logged | `server/services/market-indicators.ts:380` | global-friction compute catch, warns and returns the stored score | CITED |
| A012 | B | RECLASS-C | logged | `server/services/market-indicators.ts:380` | global-friction compute catch, warns and returns the stored score | CITED |
| A013 | B | RECLASS-C | logged | `server/services/market-indicators.ts:380` | global-friction compute catch, warns and returns the stored score | CITED |
| A015 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A016 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A017 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A018 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A019 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A021 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A022 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A023 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A024 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A025 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A026 | B | NOT-FAIL-CLOSED | - | `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | CITED |
| A059 | A | RECLASS-C | logged | `server/services/active-execution-engine.ts:9365` | AMR posture-read catch, warns, overlay stays null | CITED |
| A063 | B | RECLASS-C | logged | `server/services/market-indicators.ts:380` | global-friction compute catch, warns and returns the stored score | CITED |
| A064 | B | RECLASS-C | logged | `server/services/market-indicators.ts:380` | global-friction compute catch, warns and returns the stored score | CITED |
| A066 | B | RECLASS-C | logged | `server/services/market-indicators.ts:544` | global-DBS catch, warns, earlier cached DBS keeps serving | CITED |
| A067 | B | RECLASS-C | logged | `server/asset_classes/xstock_spot/scanner.ts:1156` | xStock scan-cycle catch, logs; previous DBS snapshot stays | CITED |
| A082 | B | RECLASS-C | logged | `server/core/rtb/ready_to_buy_service.ts:1241` | RTB at-ask re-price catch, logs; stored economics used | CITED |
| A083 | B | NOT-FAIL-CLOSED | - | `server/core/rtb/plan-age-limit.ts:19` | plan-age guard, undefined limit returns 'off' | CITED |
| A084 | B | NOT-FAIL-CLOSED | - | `server/core/rtb/ready_to_buy_service.ts:1928` | price-age guard, undefined limit logs once and skips the gate | CITED |
| A085 | B | NOT-FAIL-CLOSED | - | `server/core/rtb/ready_to_buy_service.ts:2211` | promotion-setting guard, undefined skipped, returns 'off' | CITED |
| A087 | B | NOT-FAIL-CLOSED | - | `server/core/rtb/ready_to_buy_service.ts:2899` | re-entry cooldown guard, false on absent value (throw: catch :2946) | CITED |
| A098 | A | RECLASS-C | silent | `server/services/active-execution-engine.ts:4961` | max-hold switch catch, returns literal false | CITED |
| A102 | B | RECLASS-C | logged | `server/services/amr-equity-feed.ts:264` | allSettled rejection branch, warns; previous cross-check verdict kept | CITED |
| A105 | B | RECLASS-C | logged | `server/services/amr-weather-report.ts:584` | AMR weather per-class cycle catch, warns; held posture served | CITED |
| A106 | B | RECLASS-C | logged | `server/services/amr-weather-report.ts:584` | AMR weather per-class cycle catch, warns; held posture served | CITED |
| A109 | A | A-CONFIRMED | - | `server/services/execution/exploration-lane.ts:173` | exploration switch guard, refuses admission with a reason | CITED |
| A115 | neither | RECLASS-C | logged | `server/services/external-macro-feed.ts:403` | Binance fetch catch, warns and returns {} | CITED |
| A116 | B | RECLASS-C | logged | `server/core/rtb/ready_to_buy_service.ts:1241` | RTB at-ask re-price catch, logs; stored economics used | CITED |
| A117 | B | RECLASS-C | logged | `server/core/rtb/ready_to_buy_service.ts:1241` | RTB at-ask re-price catch, logs; stored economics used | CITED |
| A118 | B | RECLASS-C | logged | `server/core/rtb/ready_to_buy_service.ts:1241` | RTB at-ask re-price catch, logs; stored economics used | CITED |
| A119 | B | RECLASS-C | logged | `server/core/rtb/ready_to_buy_service.ts:1241` | RTB at-ask re-price catch, logs; stored economics used | CITED |
| A120 | B | RECLASS-C | logged | `server/core/rtb/ready_to_buy_service.ts:1241` | RTB at-ask re-price catch, logs; stored economics used | CITED |
| A125 | B | RECLASS-C | logged | `server/core/rtb/ready_to_buy_service.ts:894` | RTB maker/taker re-decide catch, warns; generation-time snapshot kept | CITED |
| A130 | B | RECLASS-C | logged | `server/core/rtb/ready_to_buy_service.ts:894` | RTB maker/taker re-decide catch, warns; generation-time snapshot kept | CITED |
| A131 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A132 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A133 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A134 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A135 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A136 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A137 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A138 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A139 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A140 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A141 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A142 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A143 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A144 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A145 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A146 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A150 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A151 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A152 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A153 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A154 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A155 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A156 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A157 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A158 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A159 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A160 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A161 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A162 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A163 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A164 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A165 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A166 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A167 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A168 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A169 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A170 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A171 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A172 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A173 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A174 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A175 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A176 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A177 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A178 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A179 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A180 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A181 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A182 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A183 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A184 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A185 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A186 | B | RECLASS-C | logged | `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | CITED |
| A191 | B | NOT-FAIL-CLOSED | - | `server/services/passive-archive/recorder-connection.ts:498` | recorder-watch config catch, alerts; silence check inert | CITED |
| A192 | B | NOT-FAIL-CLOSED | - | `server/services/passive-archive/recorder-connection.ts:498` | recorder-watch config catch, alerts; silence check inert | CITED |
| A193 | B | NOT-FAIL-CLOSED | - | `server/services/passive-archive/recorder-connection.ts:498` | recorder-watch config catch, alerts; silence check inert | CITED |
| A194 | B | NOT-FAIL-CLOSED | - | `server/services/passive-archive/recorder-connection.ts:498` | recorder-watch config catch, alerts; silence check inert | CITED |
| A195 | B | NOT-FAIL-CLOSED | - | `server/services/passive-archive/recorder-connection.ts:498` | recorder-watch config catch, alerts; silence check inert | CITED |
| A202 | B | RECLASS-C | logged | `server/services/passive-archive/universe-loader.ts:715` | absent-membership guard, recomputes the universe and logs | CITED |
| A204 | A | NOT-FAIL-CLOSED | - | `server/services/passive-archive/universe-loader.ts:729` | classified-sets guard, else branch leaves refuse path unarmed | CITED |
| A205 | A | NOT-FAIL-CLOSED | - | `server/services/passive-archive/universe-loader.ts:729` | classified-sets guard, else branch leaves refuse path unarmed | CITED |
| A212 | B | RECLASS-C | (not given) | `server/services/signal-orchestrator.ts:432` | constructor || override; DB read never runs, literal interval used | CITED |
| A222 | B | NOT-FAIL-CLOSED | - | `server/services/strategy-engine.ts:172` | partial-map comparison, counter-trend exclusion skipped on undefined | CITED |
| A228 | B | NOT-FAIL-CLOSED | - | `server/services/strategy-engine.ts:629` | partial-map comparison, breakout min-history guard skipped | CITED |
| A232 | B | NOT-FAIL-CLOSED | - | `server/services/strategy-engine.ts:948` | partial-map comparison, vwap-bounce min-history guard skipped | CITED |
| A235 | B | A-CONFIRMED | - | `server/services/strategy-engine.ts:1273` | partial-map pass condition, false on undefined (fails closed; also :1275) | CITED |
| A279 | B | NOT-FAIL-CLOSED | - | `server/strategies/inside-bar-reversal.ts:119` | partial-map exclusion, compression guard skipped (volume guard :152) | CITED |
| A280 | B | NOT-FAIL-CLOSED | - | `server/strategies/morning-star.ts:133` | partial-map exclusion, pattern-strength guard skipped | CITED |
| A282 | B | RECLASS-C | logged | `server/strategies/orb.ts:187` | ORB enabled-flag catch, sets undefined; strategy stays dormant | CITED |
| A284 | B | NOT-FAIL-CLOSED | - | `server/strategies/pivot-shift.ts:117` | partial-map exclusion, RSI band skipped | CITED |

## 3. Grouped by handler

| handler | description | rows | ids | verdict mix [settled for] |
|---|---|---|---|---|
| `server/services/market-context-engine.ts:412` | MCE per-group refresh catch, logs and keeps the prior cached value | 53 | A131-A146, A150-A186 | 53 RECLASS-C logged [B] |
| `server/services/rtb-retirement-ask.ts:88` | retirement-ask catch, returns ok:false; SQE then skips EntryWindow | 11 | A015-A019, A021-A026 | 11 NOT-FAIL-CLOSED [B] |
| `server/core/rtb/ready_to_buy_service.ts:1241` | RTB at-ask re-price catch, logs; stored economics used | 6 | A082, A116-A120 | 6 RECLASS-C logged [B] |
| `server/services/market-indicators.ts:380` | global-friction compute catch, warns and returns the stored score | 5 | A011-A013, A063-A064 | 5 RECLASS-C logged [B] |
| `server/services/passive-archive/recorder-connection.ts:498` | recorder-watch config catch, alerts; silence check inert | 5 | A191-A195 | 5 NOT-FAIL-CLOSED [B] |
| `server/services/amr-weather-report.ts:584` | AMR weather per-class cycle catch, warns; held posture served | 2 | A105-A106 | 2 RECLASS-C logged [B] |
| `server/core/rtb/ready_to_buy_service.ts:894` | RTB maker/taker re-decide catch, warns; generation-time snapshot kept | 2 | A125, A130 | 2 RECLASS-C logged [B] |
| `server/services/passive-archive/universe-loader.ts:729` | classified-sets guard, else branch leaves refuse path unarmed | 2 | A204-A205 | 2 NOT-FAIL-CLOSED [A] |
| `server/asset_classes/xstock_spot/book-state-tracker.ts:682` | book-state reader catch, returns knobs_missing; entry depth gate then passes | 1 | A004 | 1 NOT-FAIL-CLOSED [B] |
| `server/services/active-execution-engine.ts:9365` | AMR posture-read catch, warns, overlay stays null | 1 | A059 | 1 RECLASS-C logged [A] |
| `server/services/market-indicators.ts:544` | global-DBS catch, warns, earlier cached DBS keeps serving | 1 | A066 | 1 RECLASS-C logged [B] |
| `server/asset_classes/xstock_spot/scanner.ts:1156` | xStock scan-cycle catch, logs; previous DBS snapshot stays | 1 | A067 | 1 RECLASS-C logged [B] |
| `server/core/rtb/plan-age-limit.ts:19` | plan-age guard, undefined limit returns 'off' | 1 | A083 | 1 NOT-FAIL-CLOSED [B] |
| `server/core/rtb/ready_to_buy_service.ts:1928` | price-age guard, undefined limit logs once and skips the gate | 1 | A084 | 1 NOT-FAIL-CLOSED [B] |
| `server/core/rtb/ready_to_buy_service.ts:2211` | promotion-setting guard, undefined skipped, returns 'off' | 1 | A085 | 1 NOT-FAIL-CLOSED [B] |
| `server/core/rtb/ready_to_buy_service.ts:2899` | re-entry cooldown guard, false on absent value (throw: catch :2946) | 1 | A087 | 1 NOT-FAIL-CLOSED [B] |
| `server/services/active-execution-engine.ts:4961` | max-hold switch catch, returns literal false | 1 | A098 | 1 RECLASS-C silent [A] |
| `server/services/amr-equity-feed.ts:264` | allSettled rejection branch, warns; previous cross-check verdict kept | 1 | A102 | 1 RECLASS-C logged [B] |
| `server/services/execution/exploration-lane.ts:173` | exploration switch guard, refuses admission with a reason | 1 | A109 | 1 A-CONFIRMED [A] |
| `server/services/external-macro-feed.ts:403` | Binance fetch catch, warns and returns {} | 1 | A115 | 1 RECLASS-C logged [neither] |
| `server/services/passive-archive/universe-loader.ts:715` | absent-membership guard, recomputes the universe and logs | 1 | A202 | 1 RECLASS-C logged [B] |
| `server/services/signal-orchestrator.ts:432` | constructor || override; DB read never runs, literal interval used | 1 | A212 | 1 RECLASS-C (not given) [B] |
| `server/services/strategy-engine.ts:172` | partial-map comparison, counter-trend exclusion skipped on undefined | 1 | A222 | 1 NOT-FAIL-CLOSED [B] |
| `server/services/strategy-engine.ts:629` | partial-map comparison, breakout min-history guard skipped | 1 | A228 | 1 NOT-FAIL-CLOSED [B] |
| `server/services/strategy-engine.ts:948` | partial-map comparison, vwap-bounce min-history guard skipped | 1 | A232 | 1 NOT-FAIL-CLOSED [B] |
| `server/services/strategy-engine.ts:1273` | partial-map pass condition, false on undefined (fails closed; also :1275) | 1 | A235 | 1 A-CONFIRMED [B] |
| `server/strategies/inside-bar-reversal.ts:119` | partial-map exclusion, compression guard skipped (volume guard :152) | 1 | A279 | 1 NOT-FAIL-CLOSED [B] |
| `server/strategies/morning-star.ts:133` | partial-map exclusion, pattern-strength guard skipped | 1 | A280 | 1 NOT-FAIL-CLOSED [B] |
| `server/strategies/orb.ts:187` | ORB enabled-flag catch, sets undefined; strategy stays dormant | 1 | A282 | 1 RECLASS-C logged [B] |
| `server/strategies/pivot-shift.ts:117` | partial-map exclusion, RSI band skipped | 1 | A284 | 1 NOT-FAIL-CLOSED [B] |

### The MCE per-group refresh catch

**53 rows, all settled for B, all RECLASS-C logged:** A131-A146, A150-A186 (by chunk: Q08 11, Q09 15, Q10 18, Q11 9). Handler `server/services/market-context-engine.ts:412`. The text at the pin, `server/services/market-context-engine.ts:409-418`:

```ts
    await Promise.all(groups.map(async (g) => {
      try {
        await g.fn();
      } catch (err) {
        console.error(
          `[B67/B68][MCE] refresh group "${g.name}" failed; keeping prior cached value:`,
          err instanceof Error ? err.message : err,
        );
      }
    }));
```

The nine group entries it serves are at `:399-407`, inside the `:398-408` declaration. The first refresh is handled separately, by the catch at `:389`.

## 4. Totals

| settled for | rows | distinct handlers | NOT-FAIL-CLOSED rows / handlers | RECLASS-C rows / handlers | A-CONFIRMED rows / handlers |
|---|---|---|---|---|---|
| B | 102 | 25 | 27 / 13 | 74 / 11 | 1 / 1 |
| A | 5 | 4 | 2 / 1 | 2 / 2 | 1 / 1 |
| neither | 1 | 1 | 0 / 0 | 1 / 1 | 0 / 0 |
| all | 108 | 30 | | | |

## 5. Mismatches and doubts

**MISMATCH rows: 0. DERIVED rows: 0.** Every cited handler line I opened holds a catch, guard, comparison or fallback expression.

1. **The MCE count is 53, not 55.** `OBJ2_Q11_SETTLED.md` says "now 55 rows on that handler" and `OBJ2_Q10_SETTLED.md` says Q08-Q10 put 46 rows on it. The settled rows give 11 + 15 + 18 = 44 for Q08-Q10, and 53 with Q11's 9. The overstatement of 2 is already present at Q10. Hypothesis: it counted rows that are not scored. A147 and A187 are class-agree rows that sit on MCE paths and are excluded here.
2. **A235 is settled for B with verdict A-CONFIRMED** (`OBJ2_Q14_SETTLED.md`), so "for B" rows are not all RECLASS-C or NOT-FAIL-CLOSED. It has its own column in section 4.
3. **A212** has no settled log mark ("Marker not tallied").
4. **Rows with arms on more than one handler** (one is used; choosing the other would change the grouping):
   - A066: crypto `market-indicators.ts:544` used; xStock arm is `asset_classes/xstock_spot/scanner.ts:1156`, the handler of A067.
   - A125 and A130: `ready_to_buy_service.ts:894` used; both also reach the catch at `:1241`.
   - A063, A064: `market-indicators.ts:380` used; the settle text for A063 also names `ready_to_buy_service.ts:894-895`.
   - A087: absent-row guard `:2899` used; the throw arm is the catch at `:2946`.
   - A279: compression guard `:119` used; volume guard `:152` is skipped too. A235: `:1273` used, `:1275` likewise.
5. **A059:** the settle file writes the posture-read catch as `active-execution-engine.ts:9366`. The `catch` keyword is at `:9365` and `:9366` is its warn line. Same block, so not counted as a mismatch.
6. **A083, A084, A085, A087 and A102** rest on a guard or rejection branch rather than a `catch`.
7. **The handler count depends on the grouping rule (same file and line).** A222, A228, A232, A235, A279, A280 and A284 are 7 rows on 7 lines, but the settle files call them one mechanism (partial-map read, comparison with a missing key). Counted as one, the B handler total drops by 6. Likewise, `market-indicators.ts` and `ready_to_buy_service.ts` each hold more than one handler line.
8. **Scope of my check:** I opened the handler lines. I did not re-walk each row's call path from its site to that handler; the reach is as the settle files state it.
9. **Outside the 17 chunks:** `OBJ2_Q18_SETTLED.md` to `Q20` exist; they report no disagreements, so add no scored rows. Q18's running total (101 for B, 107 scored) is older than Q19 and Q20 (102, 108).
