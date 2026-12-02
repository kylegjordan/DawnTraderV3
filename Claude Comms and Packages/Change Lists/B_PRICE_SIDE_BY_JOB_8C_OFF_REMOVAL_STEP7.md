# B-PRICE-SIDE-BY-JOB 8c-OFF-REMOVAL Phase B (+ follow-up 1) — Step 7 first-pass verification

STEP: 7 of 11 · NEXT STEP: 8 of 11 (Langston second pass)
Owner: ANALYST Claude (CC-C) · written 2026-12-02 ~12:05Z

## Identity
- Deployed ref: `dffd30c0e0eb353124ae86500eae5c25c61075d6` via `dt-deploy … --by cc-c`, 11:44:40Z; migrate 11:44:56Z; pm2 restart_time 719, up 11:45:00.067Z.
- Carrier commit `61ba486eb`. Langston post-hoc deploy confirm: Discord `1577652734214279220`.
- ⛔ That confirm was RULED ON REPORTED FACT only on the OLD predicate PASS (`8d8d9c4d0`) and R2prime. The predicate PASS is **not** cited anywhere below as "no-side population unchanged".

## Objective evidence (objects, populations, commands)

| # | claim | object · population | result |
|---|---|---|---|
| P8-a | `level_basis/crypto_spot` holds 3 rows, values unchanged | `module_constants` where module_name=`level_basis` and asset_class=`crypto_spot` | 3 rows: `level_build_drift_ref_60s`=0.00429, `level_build_max_age_ms`=60000, `level_build_max_spread_fraction`=0.50; each `updated_at` 2026-11-08 01:31:28.656556, `updated_by` b-price-side-8c (re-read 12:06Z) |
| P8-b | retired switch is gone | `module_constants` rows with constant_name `crypto_birth_sided_enabled` | 0 rows (re-read 12:05Z) |
| P8-c | migration applied once | `_migrations` row for the batch migration | 1 row, 11:44:56.834Z |
| P8-d | running code = reviewed code | `dist/BUILD_SHA` vs deployed HEAD | both `dffd30c0e` |
| P8-e | strict-contract boot verified knobs | the `[8c][warmup]` line after 11:45:00 — now in the rotated `out__2026-12-02_12-00-04.log` (out.log rotated at 12:00:04) | `11:45:03 [8c][warmup] level_basis knobs verified … (maxAgeMs=60000 maxSpread=0.5 driftRef60s=0.00429)` |
| P8-f | funnel advanced under the NEW build | last line of `/var/log/dawntrader/level-basis-funnel.jsonl` | `snapshotAt` 12:00:08.798Z; `lifetime` = pmRestartCount 719, buildSha `dffd30c0e…`, processStartedAt 11:45:00.071Z |
| P8-g | active crypto level build — book rung | funnel row `active:crypto_spot:active_level_build:book`, this process's lifetime | attempted 252 · accepted 20 · refused 232 (all `no_book`) |
| P8-h | active crypto level build — ladder rung | funnel row `active:crypto_spot:active_level_build:ladder` | attempted 252 · accepted 245 · refused 7 (all `stale_ticker`) |
| P8-i | **positive control on the refusal log** — each ladder refusal leaves a warn line | `error.log` lines `[8c][LEVEL_BUILD_REFUSED]` at or after 11:45:00 | **7** lines (NEAR/USD 11:51:06; XMR/USD, XMR/USDT, SOL/USDC, SOL/USDT 11:52:06; XMR/USDT, XMR/USD 11:56:07), all `reason=no_transactable_basis` — equals the funnel's 7. Both out files (`out__2026-12-02_12-00-04.log` + `out.log`) same window: 0 (warn goes to error.log; control: `EQUITY_MARK` = 1,605 lines in error.log same window) |
| P8-j | a successful crypto build can only stamp `sided` | code at the ref: `crypto-birth-levels.ts:126-127` and `:194-195`; `levelGeometryStampOf` `:39-43` | by construction — the `mid` branch no longer exists on the active crypto path |
| P8-k | stamp on a natural DB row | `active_open_positions` + `closed_trades`, `opened_at >= 11:45:10Z`, read 12:02:37Z | **0 rows** — no active crypto open since deploy ⇒ the stamp on a real row is **NOT NATURALLY EXERCISED**. Corrected at Step 8 (the earlier "58 on 8 symbols" was a wrong-object count; Langston 1577658914516901961 re-counted 476). Out stream (`out__2026-12-02_12-00-04.log` + `out.log`), 11:45:10Z up to 12:02:37Z exclusive, `maker_not_positive`: **476 lines = 266 active-lane `[B-CLASS-LEG-FILL-MODE][POLICY_REJECT]` on 16 crypto symbols + 210 VTS-lane `[VTS_POLICY_REJECT]`**; the active lane is the population for this row. Today's active lane (all four out files from 00:00Z): 10,025 lines before the 11:44:40Z deploy, 421 after (read 12:18Z), so the decline is downstream of level build and predates the deploy. Positive control that the stamp is readable on real rows: crypto `sided` stands on 3 active and 103 closed rows historically (Langston) |
| §12 control | VTS stays unstamped across the deploy | `vts_open_trades.context->>'levelGeometry'`, by class | after 11:45:10 (read 12:02:37Z): crypto 14 `<none>`, xStock 8 `<none>`. Before (09:00:40-11:44:40): crypto 11, xStock 172, all `<none>` ⇒ unchanged |
| fu1 | VTS xStock per-symbol line carries the new fields | `error.log` `[8a-P4c][VTS_XS_SYM]` at 12:00:04 (it is a warn line) (hour=11Z; in-memory, so covers 11:45-12:00 only) | HPQ: refusedLive=27 = tooOld n=12 + tooWide n=15, with `tooOldAgeMs`, `tooOldCeilMs`, `tooWideWidth`, `tooWideCeil` populated. LLY: refusedLive=2 = tooOld n=2 + tooWide n=0. Fields consistent with the counts. |
| UI | staging pages serve | Claude-in-Chrome, Paper Trading → Crypto Filter Diagnostics, 11:53Z | Paper Trading ACTIVE, 19/20 open trades; Crypto Filter Diagnostics last scan 11:53:39Z |

## Commands to re-derive (staging `root@188.245.193.8`)
```
dt-sql -c "select constant_name,value,updated_at,updated_by from module_constants where module_name='level_basis' and asset_class='crypto_spot' order by constant_name"
dt-sql -c "select count(*) from module_constants where constant_name='crypto_birth_sided_enabled'"
cat /home/deploy/dawntrader/dist/BUILD_SHA; cat /home/deploy/dawntrader-deploy.record
grep -h '\[8c\]\[warmup\]' /var/log/dawntrader/out__2026-12-02_12-00-04.log /var/log/dawntrader/out.log | tail -2
tail -1 /var/log/dawntrader/level-basis-funnel.jsonl   # lifetime + rows active:crypto_spot:active_level_build:{book,ladder}
awk '$0 >= "2026-12-02 11:45:00"' /var/log/dawntrader/error.log | grep '\[8c\]\[LEVEL_BUILD_REFUSED\]'
cat /var/log/dawntrader/out__2026-12-02_12-00-04.log /var/log/dawntrader/out.log | awk '$0 >= "2026-12-02 11:45:00"' | grep -c '\[8c\]\[LEVEL_BUILD_REFUSED\]'
grep '\[8a-P4c\]\[VTS_XS_SYM\].*hour=2026-12-02T11Z' /var/log/dawntrader/error.log | grep -E 'HPQ|LLY'
```
Stamp census (dt-sql, stdin):
```
select 'aop' src, asset_class, coalesce(metadata->>'levelGeometry','<none>') g, count(*), min(opened_at), max(opened_at) from active_open_positions where opened_at >= '2026-12-02 11:45:10+00' group by 1,2,3
union all
select 'closed', asset_class, coalesce(metadata->>'levelGeometry','<none>'), count(*), min(opened_at), max(opened_at) from closed_trades where opened_at >= '2026-12-02 11:45:10+00' group by 1,2,3
union all
select 'vts', asset_class, coalesce(context->>'levelGeometry','<none>'), count(*), min(opened_at), max(opened_at) from vts_open_trades where opened_at >= '2026-12-02 11:45:10+00' group by 1,2,3;
```

## What this step does NOT establish
- A `sided` stamp on a real opened crypto row (P8-k): not naturally exercised; the code path (P8-j) and the 245 accepted ladder builds are the evidence. A later natural open is a re-check, not a gate.
- The no-side population is not claimed unchanged.
- fu1 covers one partial hour (11:45-12:00); a full-hour line follows at 13:00:0xZ.

## Ask for Step 8
Re-derive P8-a … P8-k, the §12 control and fu1 at the objects above, and rule PROCEED / SEND BACK on the 8c Phase B + fu1 deploy.
