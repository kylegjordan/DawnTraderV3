/**
 * B-STALE-BOOK-DEPTH-REFUSAL (#1085) OBJ-1 — attribute every stale_book refusal to a cause.
 *
 * Read-only. Run from the repo root:
 *   npx tsx scripts/analysis/b8b/stale_book_refusals.ts [extract.tsv]
 * Database reads go through dt-sql (database-enforced read-only role). Off staging the default
 * command reaches it over ssh; on staging set DT_SQL_CMD="dt-sql --csv".
 *
 * Input: the frozen extract (pre-audit §14 P-0) — one archived error-stream line per row,
 * prefixed with its source archive name and a tab.
 *
 * Every filter below is REGISTERED: fixed here, printed before any data is read, never tuned
 * on the output (pre-audit §9, §14 P-1).
 *
 * Cells (scope OBJ-1): each stale_book refusal gets exactly one of
 *   - subscription_loss_at_logged_reconnect : a Kraken SPOT adapter reconnect line (crypto-spot
 *       for crypto, equity-spot for xStock) within RECONNECT_WINDOW_MS of the instant the book
 *       stopped updating (refusal time - logged age);
 *   - old_book_feed_alive : otherwise, and >= ALIVE_MIN_OTHER_SYMBOLS other symbols have a
 *       recorder row in the ALIVE_WINDOW_MS before the refusal;
 *   - old_book_feed_dead  : otherwise, the recorder is covering that time (some row from any
 *       symbol within RECORDER_COVERAGE_MS either side) but no other symbol was live;
 *   - unattributed        : the recorder holds nothing within RECORDER_COVERAGE_MS either side,
 *       so this instrument cannot see the feed at that instant.
 * Historical term 3 is a RECORDER PROXY (the ticker snapshot tables), not the adapter's own book
 * stamp (pre-audit §13). Positive control: crypto refusals older than HOURS_OLD_MS before
 * TRAIN_END must number exactly 12, and the crypto <= HOURS_OLD_MS side exactly 13 — otherwise
 * this script exits non-zero (pre-audit §9).
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// ── REGISTERED FILTERS (printed before the run) ───────────────────────────────────────────
const REGISTERED = {
  HOURS_OLD_MS: 30 * 60 * 1000, // scope §3: the hours-old partition is > 30 min
  ALIVE_WINDOW_MS: 10_000, // pre-audit §14 P-1
  ALIVE_MIN_OTHER_SYMBOLS: 1, // pre-audit §14 P-1
  RECONNECT_WINDOW_MS: 120_000, // either side of the freeze instant
  RECORDER_COVERAGE_MS: 600_000, // either side of the refusal; none ⇒ unattributed
  EPISODE_JOIN_MS: 30 * 60 * 1000, // same symbol, refusals at most this far apart …
  EPISODE_SAME_BOOK_SLACK_MS: 1_000, // … and the later book froze no later than the earlier refusal
  CLOSE_NEAR_FREEZE_MS: 600_000, // scope §3 candidate (c): closes within ±10 min of the freeze
  TRAIN_END: '2026-11-20T00:00:00Z', // pre-audit §9 train split
  FIX_DEPLOY: '2026-11-24T00:02:41Z', // the OBJ-5 deploy (b9205dcbb)
  EXPECT_CRYPTO_STALE: 25,
  EXPECT_XSTOCK_STALE: 70,
  EXPECT_HOURS_OLD_TRAIN: 12,
  EXPECT_CRYPTO_SHORT: 13,
} as const;

type Cls = 'crypto_spot' | 'xstock_spot';
interface Refusal {
  idx: number;
  file: string;
  t: number; // ms epoch
  iso: string;
  symbol: string;
  cls: Cls;
  reason: string; // stale_book | no_book | thin_book | hollow_book:* | venue_transition_pause …
  ageMs: number | null;
  limitMs: number | null;
}
interface Reconnect { t: number; lane: 'crypto-spot' | 'equity-spot'; text: string }

const LINE_TS = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) \+00:00: /;
const GATE = /\[DEPTH_GATE_BLOCK:paper\] (\S+) \((crypto_spot|xstock_spot)\) (\S+)(?: age=(\d+)ms>(\d+)ms)?/;
const RECON = /\[B74\]\[(crypto-spot|equity-spot)\](?:\[shard\d+\])?.*(reconnecting in|forcing reconnect)/;

function die(msg: string): never {
  console.error(`FAIL: ${msg}`);
  process.exit(2);
}

function parse(path: string): { refusals: Refusal[]; reconnects: Reconnect[]; lines: number } {
  const raw = readFileSync(path, 'utf8').split(/\r?\n/).filter((l) => l.length > 0);
  const refusals: Refusal[] = [];
  const reconnects: Reconnect[] = [];
  for (const line of raw) {
    const tab = line.indexOf('\t');
    if (tab < 0) die(`extract line without the source-file prefix: ${line.slice(0, 120)}`);
    const file = line.slice(0, tab);
    const body = line.slice(tab + 1);
    const ts = LINE_TS.exec(body);
    if (!ts) continue;
    const t = Date.parse(`${ts[1]}T${ts[2]}Z`);
    const g = GATE.exec(body);
    if (g) {
      refusals.push({
        idx: refusals.length,
        file,
        t,
        iso: new Date(t).toISOString(),
        symbol: g[1],
        cls: g[2] as Cls,
        reason: g[3],
        ageMs: g[4] ? Number(g[4]) : null,
        limitMs: g[5] ? Number(g[5]) : null,
      });
      continue;
    }
    const r = RECON.exec(body);
    if (r) reconnects.push({ t, lane: r[1] as Reconnect['lane'], text: body.slice(0, 160) });
  }
  return { refusals, reconnects, lines: raw.length };
}

function sqlLit(s: string): string {
  if (!/^[A-Za-z0-9/._:-]+$/.test(s)) die(`unexpected characters in value ${JSON.stringify(s)}`);
  return `'${s}'`;
}

function runSql(sql: string): Record<string, string>[] {
  const cmd = process.env.DT_SQL_CMD ?? 'ssh root@188.245.193.8 "dt-sql --csv"';
  const out = execSync(cmd, { input: sql, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const rows = out.trim().split(/\r?\n/);
  const head = rows.shift();
  if (!head) die('dt-sql returned no header — the read did not happen');
  const cols = head.split(',');
  return rows.map((r) => {
    const v = r.split(',');
    const o: Record<string, string> = {};
    cols.forEach((c, i) => (o[c] = v[i] ?? ''));
    return o;
  });
}

function readings(stale: Refusal[]): Map<number, Record<string, string>> {
  const values = stale
    .map((r) => {
      const freeze = r.t - (r.ageMs ?? 0);
      return `(${r.idx}, ${sqlLit(r.symbol)}, ${sqlLit(r.cls)}, to_timestamp(${r.t / 1000}), to_timestamp(${freeze / 1000}))`;
    })
    .join(',\n');
  const tbl = (c: string) => (c === 'crypto' ? 'crypto_spot_ticker_snap' : 'xstock_spot_ticker_snap');
  const sub = (snap: string) => `
    (select count(distinct s.symbol) from ${snap} s
       where s.captured_at > v.t - interval '${REGISTERED.ALIVE_WINDOW_MS} milliseconds'
         and s.captured_at <= v.t and s.symbol <> v.symbol) as other_live,
    (select count(*) from (select 1 from ${snap} s
       where s.captured_at > v.t - interval '${REGISTERED.RECORDER_COVERAGE_MS} milliseconds'
         and s.captured_at <= v.t + interval '${REGISTERED.RECORDER_COVERAGE_MS} milliseconds'
       limit 1) x) as covered,
    (select count(*) from ${snap} s
       where s.symbol = v.symbol and s.captured_at > v.frz and s.captured_at <= v.t) as own_rows_in_gap`;
  const common = `
    (select count(*) from closed_trades c
       where c.symbol = v.symbol and c.asset_class = v.cls and c.mode = 'paper'
         and c.opened_at <= v.t and (c.closed_at is null or c.closed_at > v.t)) as open_positions,
    (select count(*) from closed_trades c
       where c.symbol = v.symbol and c.asset_class = v.cls and c.mode = 'paper' and c.closed_at is not null
         and c.closed_at between v.frz - interval '${REGISTERED.CLOSE_NEAR_FREEZE_MS} milliseconds'
                             and v.frz + interval '${REGISTERED.CLOSE_NEAR_FREEZE_MS} milliseconds') as closes_near_freeze`;
  const sql = `with v(idx, symbol, cls, t, frz) as (values\n${values})
select v.idx, ${sub(tbl('crypto'))}, ${common} from v where v.cls = 'crypto_spot'
union all
select v.idx, ${sub(tbl('xstock'))}, ${common} from v where v.cls = 'xstock_spot'
order by 1;\n`;
  const out = new Map<number, Record<string, string>>();
  for (const row of runSql(sql)) out.set(Number(row.idx), row);
  if (out.size !== stale.length) die(`dt-sql returned ${out.size} rows for ${stale.length} refusals`);
  return out;
}

function episodes(all: Refusal[]): Map<number, number> {
  const ep = new Map<number, number>();
  let next = 0;
  const bySym = new Map<string, Refusal[]>();
  for (const r of all) {
    const k = `${r.cls}|${r.symbol}`;
    if (!bySym.has(k)) bySym.set(k, []);
    bySym.get(k)!.push(r);
  }
  for (const list of bySym.values()) {
    list.sort((a, b) => a.t - b.t);
    let prev: Refusal | null = null;
    for (const r of list) {
      const sameBook =
        prev !== null &&
        r.t - prev.t <= REGISTERED.EPISODE_JOIN_MS &&
        (r.ageMs === null || r.t - r.ageMs <= prev.t + REGISTERED.EPISODE_SAME_BOOK_SLACK_MS);
      ep.set(r.idx, sameBook ? ep.get(prev!.idx)! : next++);
      prev = r;
    }
  }
  return ep;
}

function main(): void {
  const path = process.argv[2] ?? 'scripts/analysis/b8b/population_extract_2026-12-13.tsv';
  let ref = 'unknown';
  try {
    ref = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
  } catch { /* not a git checkout — printed as unknown */ }
  // The HEAD ref names the tree the script ran in; the script's own git blob hash names the script (it may be uncommitted).
  const self = readFileSync(fileURLToPath(import.meta.url)).toString('utf8').replace(/\r\n/g, '\n');
  const blob = createHash('sha1').update(`blob ${Buffer.byteLength(self)}\0${self}`).digest('hex');
  console.log(`# B-STALE-BOOK-DEPTH-REFUSAL OBJ-1 · ref ${ref} · script blob ${blob} · run ${new Date().toISOString()} · extract ${path}`);
  console.log(`# registered ${JSON.stringify(REGISTERED)}`);

  const { refusals, reconnects, lines } = parse(path);
  const stale = refusals.filter((r) => r.reason === 'stale_book');
  if (stale.some((r) => r.ageMs === null)) die('a stale_book line carries no age');
  const nCrypto = stale.filter((r) => r.cls === 'crypto_spot').length;
  const nXstock = stale.filter((r) => r.cls === 'xstock_spot').length;
  console.log(`# extract lines ${lines} · depth-gate refusals ${refusals.length} · stale_book crypto ${nCrypto} xStock ${nXstock} · spot reconnect lines ${reconnects.length}`);
  if (nCrypto !== REGISTERED.EXPECT_CRYPTO_STALE || nXstock !== REGISTERED.EXPECT_XSTOCK_STALE) {
    die(`census mismatch: crypto ${nCrypto}/${REGISTERED.EXPECT_CRYPTO_STALE}, xStock ${nXstock}/${REGISTERED.EXPECT_XSTOCK_STALE}`);
  }

  const trainEnd = Date.parse(REGISTERED.TRAIN_END);
  const fix = Date.parse(REGISTERED.FIX_DEPLOY);
  const cryptoStale = stale.filter((r) => r.cls === 'crypto_spot');
  const hoursOldTrain = cryptoStale.filter((r) => r.ageMs! > REGISTERED.HOURS_OLD_MS && r.t < trainEnd).length;
  const cryptoShort = cryptoStale.filter((r) => r.ageMs! <= REGISTERED.HOURS_OLD_MS).length;
  const hoursOldAfterFix = cryptoStale.filter((r) => r.ageMs! > REGISTERED.HOURS_OLD_MS && r.t > fix).length;
  console.log(`# positive control: crypto > 30 min before ${REGISTERED.TRAIN_END} = ${hoursOldTrain} (expect ${REGISTERED.EXPECT_HOURS_OLD_TRAIN}); crypto <= 30 min = ${cryptoShort} (expect ${REGISTERED.EXPECT_CRYPTO_SHORT})`);
  if (hoursOldTrain !== REGISTERED.EXPECT_HOURS_OLD_TRAIN || cryptoShort !== REGISTERED.EXPECT_CRYPTO_SHORT) {
    die('the positive control did not reproduce 12 / 13 — the filter is wrong');
  }
  console.log(`# measurement (not a credit to the fix): crypto stale_book > 30 min after ${REGISTERED.FIX_DEPLOY} = ${hoursOldAfterFix}`);

  const db = readings(stale);
  const ep = episodes(refusals);
  const cells = new Map<string, number>();
  const header = ['idx', 'refused_at', 'class', 'symbol', 'age_ms', 'freeze_at', 'hours_old', 'split',
    'episode', 'episode_reasons', 'nearest_spot_reconnect_s', 'other_symbols_live_10s', 'recorder_covered',
    'own_recorder_rows_in_gap', 'open_paper_positions', 'closes_near_freeze', 'cell'];
  console.log(header.join('\t'));
  for (const r of stale) {
    const freeze = r.t - r.ageMs!;
    const lane = r.cls === 'crypto_spot' ? 'crypto-spot' : 'equity-spot';
    let nearest: number | null = null;
    for (const c of reconnects) {
      if (c.lane !== lane) continue;
      const d = c.t - freeze;
      if (nearest === null || Math.abs(d) < Math.abs(nearest)) nearest = d;
    }
    const row = db.get(r.idx)!;
    const otherLive = Number(row.other_live);
    const covered = Number(row.covered) > 0;
    let cell: string;
    if (nearest !== null && Math.abs(nearest) <= REGISTERED.RECONNECT_WINDOW_MS) cell = 'subscription_loss_at_logged_reconnect';
    else if (!covered) cell = 'unattributed';
    else if (otherLive >= REGISTERED.ALIVE_MIN_OTHER_SYMBOLS) cell = 'old_book_feed_alive';
    else cell = 'old_book_feed_dead';
    const key = `${r.cls}|${r.ageMs! > REGISTERED.HOURS_OLD_MS ? 'hours_old' : 'short'}|${cell}`;
    cells.set(key, (cells.get(key) ?? 0) + 1);
    const e = ep.get(r.idx)!;
    const reasons = [...new Set(refusals.filter((x) => ep.get(x.idx) === e && x.cls === r.cls && x.symbol === r.symbol).map((x) => x.reason))].join('+');
    const split = r.t < trainEnd ? 'train' : 'validation';
    console.log([r.idx, r.iso, r.cls, r.symbol, r.ageMs, new Date(freeze).toISOString(),
      r.ageMs! > REGISTERED.HOURS_OLD_MS ? 'y' : 'n', split, e, reasons,
      nearest === null ? '' : (nearest / 1000).toFixed(1), otherLive, covered ? 'y' : 'n',
      row.own_rows_in_gap, row.open_positions, row.closes_near_freeze, cell].join('\t'));
  }
  const total = [...cells.values()].reduce((a, b) => a + b, 0);
  if (total !== stale.length) die(`table rows ${total} != census ${stale.length}`);
  const staleEpisodes = new Set(stale.map((r) => ep.get(r.idx))).size;
  console.log(`# cells (class|age side|cell = count), ${total} rows = census ${stale.length}; ${staleEpisodes} episodes`);
  for (const [k, n] of [...cells.entries()].sort()) console.log(`#   ${k} = ${n}`);
}

main();
