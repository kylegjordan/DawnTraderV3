// Verbatim from pin 8c8b46bf6 server/services/system-alerts.ts:169-172 and :192-204.
const S = ['NO-EVIDENCE-GIVEN', 'provenance-unknown-pre-F3b'];
function ok(s) {
  if (typeof s !== 'string') return false;
  const t = s.trim();
  if (S.includes(t)) return true;
  return (
    /[\w.\/-]*[.\/][\w.\/-]*:\d+/.test(t) ||
    /\b[0-9a-f]{7,40}\b/i.test(t) ||
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i.test(t) ||
    /[§#]\s*[\w.\-]+/.test(t)
  );
}
const U = '3f2b8c1e-9a4d-4e7b-8c21-5d6e7f809a1b', ISO = '2026-12-26T12:34:56.789Z', SHA = '8c8b46bf6ca88ab29d0cc719d508b5a646192ded';
const rows = [
  ['db-pool-alerts.ts:753/754 EVIDENCE', '#1239'],
  ['db-boot-wait.ts:147 EVIDENCE', '#1260'],
  ['kraken-websocket-adapter.ts:4512', `#1220 book-recheck snapshot match AAPLx/USD crc=123456`],
  ['harness :276 runId', U],
  ['verdict-runner :410-411 (older-window clear)', `governed window is now ${ISO}; runner-failure rows of an older window are nobody's to clear`],
  ['verdict-runner :506', `verdict alert ${U} written on xstock-bar-availability-verdict:${ISO}`],
  ['b75-retention-sweep :1561', `b75 sweep run ${U} succeeded for the nightly archive`],
  ['b75-retention-sweep :1666', `b75 sweep run ${U}: older rungs`],
  ['active-execution-engine :1917 PROMOTION_PAUSE_ALERT_EVIDENCE', '#1260'],
  ['active-execution-engine :4910', '#1191'],
  ['cost-environment-writer :297 build.sha (BUILD_SHA_RE /^[0-9a-f]{40}$/)', SHA],
  ['cron-occurrence-runner :1118-1120', `cron occurrence ${U} policy v3 terminal ${ISO}`],
  ['crypto-universe-refresh :382/:408', `crypto_universe_refresh_runs ${U}`],
  ['moved-day-check :86', `moved-day check ${U}: window 2026-12-20..2026-12-26 re-checked at ${ISO}, no moved day inside it`],
  ['paper-no-trigger-clear :110', `POSITION-CLOSED position=${U} server/services/paper-no-trigger-clear.ts:1`],
  ['ohlc-batch-writer :342-344 xstockEpisodeEvidence', `B-XSTOCK-INTAKE-SELF-RECOVERY §10 C-7 server/services/passive-archive/ohlc-batch-writer.ts settleXstockIntakeEpisode episode ${ISO}..${ISO} refused=3 droppedPermanent=0 first=none last=none`],
  ['recorder-connection :609', 'B-UNIVERSE-REFRESH-ACTS #1018: connection retired while silent alert write was in flight'],
  ['recorder-connection :626', '#1232'],
  ['crypto-spot-archiver :383 -> stopAndResolve', 'B-UNIVERSE-REFRESH-ACTS #1018: shard emptied by withdrawn add of BTC/USD'],
  ['crypto-spot-archiver :577 -> stopAndResolve', `B-UNIVERSE-REFRESH-ACTS #1018: shard emptied by crypto universe refresh, occurrence ${U}`],
  ['xstock-bar-availability :584', `certificate repair check ${U}: xstock_bar_revision_event visible_by IS NULL = 0 at ${ISO} (#707)`],
  ['venue-quiet :315 positionClosed', `POSITION-CLOSED position=${U}`],
  ['venue-quiet :315 fallback', 'NO-EVIDENCE-GIVEN'],
  ['venue-quiet :320 pricedAfterMint', `PRICED-AFTER-MINT position=${U}`],
  ['venue-quiet :342 supersededBySessionChange', `SUPERSEDED-BY-SESSION-CHANGE position=${U}`],
  ['venue-quiet :367 first member key (positionId)', U],
  ['venue-quiet :400 supersededByDurationPage', `SUPERSEDED-BY-DURATION-PAGE position=${U}`],
  ['venue-quiet :427 THRESHOLD_SEED_REF', 'drizzle/migrations/2026-07-15-p19-b8-5-venue-only-pricing.sql:13'],
  ['venue-quiet :431 SWEEP_REF', 'server/services/venue-quiet-alerting.ts:1'],
  ['vts-rail-reporting :280 clearEvidence', `TRADE-CLOSED trade=${U} server/core/trading/vts-rail.ts:1`],
  ['vts-rail-reporting :325', 'STANDING-RECORD-EMPTY server/core/trading/vts-rail.ts:1'],
  ['vts-rail-reporting :373', 'SWEEP-CLEAN server/core/trading/vts-rail.ts:1'],
  ['CONTROL fail: bare English', 'all clear now'],
  ['CONTROL fail: ISO only', ISO],
  ['CONTROL pass: path:line', 'server/foo.ts:42'],
];
for (const [k, v] of rows) console.log((ok(v) ? 'PASS' : 'FAIL') + '  ' + k);
