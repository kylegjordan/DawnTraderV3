// B-BALANCE-CORRECTNESS-PROOF (row 87a, #614) OBJ-1, invariants I3 and the within-epoch half of I4 — read-only.
//
// Turns two staging text sources into ONE SQL query that dt-sql runs against the paper ledger:
//   --money-held  the [B-BALANCE-SESSION-PAIRING][MONEY_HELD] lines from the app's out stream (console.log, so out.log and
//                 its archives, never error.log). Each line is prefixed by PM2's log_date_format (ecosystem.config.cjs).
//   --alerts      the staging alert queue (system-alerts.jsonl). Only "Balance re-anchored" rows are read: the figure
//                 reanchorToLive quoted when it announced each mirror re-anchor (portfolio-anchor-service.ts).
// Usage (from the repo root; nothing here writes anywhere but stdout):
//   ssh root@188.245.193.8 "zgrep -hF '[MONEY_HELD]' /var/log/dawntrader/out.log /var/log/dawntrader/out__*.log*" > mh.txt
//   ssh root@188.245.193.8 "cat /var/log/dawntrader/system-alerts.jsonl" > alerts.jsonl
//   node scripts/analysis/balance_proof/money_held_log_check.mjs --money-held mh.txt --alerts alerts.jsonl > i3.sql
//   ssh root@188.245.193.8 "dt-sql --csv" < i3.sql
// REACH: only lines still on disk. The out stream rotates and its reach is far shorter than the error stream's; read the
// oldest archive's first line before calling a gap in the logged instants an absence.
//
// The output prints one row per clause (invariant, clause, verdict, checked, failures, detail), like the proof file.
// Lines are collapsed to their distinct readings (identical values between two closes), keeping first and last instant.
// The generated SQL holds no backslash (dt-sql refuses one): every value is validated as a number, an ISO instant or
// a [a-z_] word before it is written, and an input line that fails validation is counted, never written.

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MH_TAG = '[B-BALANCE-SESSION-PAIRING][MONEY_HELD]';
const PM2_STAMP = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2}:\d{2}):\s/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?Z$/;
const WORD = /^[a-z_]{1,40}$/;
const NUM = /^-?\d+(\.\d+)?$/;
const FIELDS = ['mode', 'anchorVersion', 'reason', 'anchorAt', 'anchor', 'straddlers', 'straddleEntryCost', 'realizedPnl', 'closes', 'moneyHeld'];

const EXCLUDE = "(c.close_reason is null or c.close_reason not in ('hard_reset', 'never_filled'))";

/** Parse one MONEY_HELD line; null with a reason when it cannot be trusted. */
export function parseMoneyHeldLine(line) {
  const at = line.indexOf(MH_TAG);
  if (at < 0) return { skip: 'no tag' };
  const stamp = PM2_STAMP.exec(line);
  if (!stamp) return { skip: 'no PM2 timestamp prefix' };
  const kv = {};
  for (const token of line.slice(at + MH_TAG.length).trim().split(/\s+/)) {
    const eq = token.indexOf('=');
    if (eq > 0) kv[token.slice(0, eq)] = token.slice(eq + 1);
  }
  for (const f of FIELDS) if (kv[f] === undefined) return { skip: `missing ${f}` };
  if (kv.mode !== 'paper') return { skip: 'not paper' };
  if (!WORD.test(kv.reason) || !ISO.test(kv.anchorAt)) return { skip: 'bad reason or anchorAt' };
  for (const f of ['anchorVersion', 'anchor', 'straddlers', 'straddleEntryCost', 'realizedPnl', 'closes', 'moneyHeld']) {
    if (!NUM.test(kv[f])) return { skip: `non-numeric ${f}` };
  }
  return {
    loggedAt: `${stamp[1]} ${stamp[2]}${stamp[3]}`,
    v: Number(kv.anchorVersion), reason: kv.reason, anchorAt: kv.anchorAt, anchor: kv.anchor,
    straddlers: Number(kv.straddlers), straddleCost: kv.straddleEntryCost, realized: kv.realizedPnl,
    closes: Number(kv.closes), moneyHeld: kv.moneyHeld,
  };
}

/** The re-anchor alerts for paper, one per anchor version (the queue appends state changes, so ids repeat). */
export function parseReanchorAlerts(text) {
  const byVersion = new Map();
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    let row;
    try { row = JSON.parse(line); } catch { skipped++; continue; }
    const meta = row?.metadata;
    if (typeof row?.title !== 'string' || !row.title.startsWith('Balance re-anchored')) continue;
    if (meta?.mode !== 'paper') continue;
    const v = Number(meta.anchorVersion);
    const nb = Number(meta.newBalance);
    if (!Number.isInteger(v) || !Number.isFinite(nb)) { skipped++; continue; }
    if (!byVersion.has(v)) byVersion.set(v, nb);
    else if (byVersion.get(v) !== nb) byVersion.set(v, Number.NaN); // two different figures for one version
  }
  return { byVersion, skipped };
}

function collapse(readings) {
  const groups = new Map();
  for (const r of readings) {
    const key = [r.v, r.anchorAt, r.anchor, r.straddlers, r.straddleCost, r.realized, r.closes, r.moneyHeld].join('|');
    const g = groups.get(key);
    if (!g) groups.set(key, { ...r, first: r.loggedAt, last: r.loggedAt, n: 1 });
    else { g.n++; if (r.loggedAt < g.first) g.first = r.loggedAt; if (r.loggedAt > g.last) g.last = r.loggedAt; }
  }
  return [...groups.values()];
}

/** Build the check query. Pure: text in, SQL out. */
export function buildLogCheckSql({ moneyHeldText, alertsText = '' }) {
  const readings = [];
  const skips = new Map();
  for (const line of moneyHeldText.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (line.includes(String.fromCharCode(92))) { skips.set('backslash in line', (skips.get('backslash in line') ?? 0) + 1); continue; }
    const p = parseMoneyHeldLine(line);
    if (p.skip) { skips.set(p.skip, (skips.get(p.skip) ?? 0) + 1); continue; }
    readings.push(p);
  }
  const tuples = collapse(readings);
  const alerts = parseReanchorAlerts(alertsText);

  const loggedRows = [
    '(null::timestamptz, null::timestamptz, null::int, null::int, null::text, null::timestamptz, null::numeric, null::int, null::numeric, null::numeric, null::int, null::numeric)',
    ...tuples.map((t) => `(timestamptz '${t.first}', timestamptz '${t.last}', ${t.n}, ${t.v}, '${t.reason}', timestamptz '${t.anchorAt}', ${t.anchor}, ${t.straddlers}, ${t.straddleCost}, ${t.realized}, ${t.closes}, ${t.moneyHeld})`),
  ];
  const alertRows = [
    '(null::int, null::numeric)',
    ...[...alerts.byVersion].map(([v, nb]) => `(${v}, ${Number.isFinite(nb) ? nb : 'null'})`),
  ];
  const logged = `logged(first_seen, last_seen, n_lines, v, reason, anchor_at, anchor, straddlers, straddle_cost, realized, closes, money_held) as (
  select * from (values
  ${loggedRows.join(',\n  ')}
  ) x(a, b, c, d, e, f, g, h, i, j, k, l) where x.d is not null
)`;
  const skipNote = [...skips].map(([why, n]) => `-- skipped ${n} line(s): ${why}`).join('\n');

  return `-- B-BALANCE-CORRECTNESS-PROOF OBJ-1, I3 and I4 within-epoch, generated by money_held_log_check.mjs. Read-only.
-- ${readings.length} paper MONEY_HELD line(s) collapsed to ${tuples.length} distinct reading(s); ${alerts.byVersion.size} paper re-anchor alert version(s), ${alerts.skipped} alert line(s) unreadable.
${skipNote}

with ${logged},
-- The app reads the anchor instant as a JS Date (millisecond precision) and passes THAT to both the straddler and the
-- realized query (guardrail-settings.ts computeMoneyHeld), and the log prints it the same way: truncate to match.
ev as (select anchor_version v, new_balance n, date_trunc('milliseconds', occurred_at) t from portfolio_anchor_events where mode = 'paper'),
k as (
  select l.*, ev.n led_anchor, ev.t led_at,
    (select count(*) from closed_trades c where c.mode = 'paper' and c.opened_at < ev.t
       and (c.closed_at is null or c.closed_at > ev.t) and ${EXCLUDE}) r_straddlers,
    (select coalesce(sum(c.quantity * c.entry_price), 0) from closed_trades c where c.mode = 'paper' and c.opened_at < ev.t
       and (c.closed_at is null or c.closed_at > ev.t) and ${EXCLUDE}) r_straddle,
    (select coalesce(sum(f.h), 0) from (
       select coalesce(c.reconstructed_net_pnl, c.pnl) h, row_number() over (order by c.closed_at, c.id) rn
       from closed_trades c where c.mode = 'paper' and c.closed_at is not null and c.closed_at >= ev.t and ${EXCLUDE}) f
     where f.rn <= l.closes) r_realized,
    (select count(*) from closed_trades c where c.mode = 'paper' and c.closed_at is not null and c.closed_at >= ev.t
       and c.closed_at <= l.last_seen + interval '2 seconds' and ${EXCLUDE}) n_by_last,
    (select count(*) from closed_trades c where c.mode = 'paper' and c.closed_at is not null and c.closed_at >= ev.t
       and c.closed_at < l.first_seen - interval '2 seconds' and ${EXCLUDE}) n_before_first
  from logged l left join ev on ev.v = l.v
),
chk as (
  select *,
    -- coalesce(..., false): a reading whose version has no ledger row computes NULL here, and NULL must fail, not vanish.
    coalesce(led_anchor is not null and abs(anchor - led_anchor) <= 0.005 and anchor_at = led_at, false) ok_anchor,
    coalesce(straddlers = r_straddlers and abs(straddle_cost - r_straddle) <= 0.01, false) ok_straddle,
    coalesce(abs(realized - r_realized) <= 0.01, false) ok_realized,
    coalesce(n_before_first <= closes and closes <= n_by_last, false) ok_window,
    coalesce(abs(money_held - (led_anchor + r_straddle + r_realized)) <= 0.01, false) ok_money
  from k
),
grp as (
  select v, count(distinct (anchor, straddlers, straddle_cost)) terms from logged group by v
),
jump as (
  select v, closes, count(distinct money_held) mh, count(distinct realized) rz from logged group by v, closes
),
alerts(v, new_balance) as (
  select * from (values
  ${alertRows.join(',\n  ')}
  ) y(a, b) where y.a is not null
),
mirror as (
  select e.anchor_version v, e.new_balance n, al.new_balance alert_n, al.v alert_v,
         to_jsonb(e) -> 'mirror_snapshot' ->> 'mirrorBalanceUsd' snap
  from portfolio_anchor_events e left join alerts al on al.v = e.anchor_version
  where e.mode = 'paper' and e.reason in ('start_new', 'auto_divergence', 'launch_snap')
),
c as (
  select 'I3' invariant, 'a. logged anchor and anchorAt = the ledger row of that version' clause, count(*) checked,
         count(*) filter (where not ok_anchor) failures, 0::bigint partials,
         string_agg(case when not ok_anchor then 'v' || v || ' logged ' || anchor || ' ledger ' || coalesce(led_anchor::text, 'none') end, ' ') detail
  from chk
  union all
  select 'I3', 'b. logged straddlers and straddler entry cost = reconstruction at the anchor', count(*),
         count(*) filter (where not ok_straddle), 0,
         string_agg(case when not ok_straddle then 'v' || v || ' logged ' || straddlers || '/' || straddle_cost || ' rebuilt ' || r_straddlers || '/' || round(r_straddle, 2) end, ' ')
  from chk
  union all
  select 'I3', 'c. logged realized P/L = the first N closes since the anchor (N = logged closes)', count(*),
         count(*) filter (where not ok_realized), 0,
         string_agg(case when not ok_realized then 'v' || v || ' closes=' || closes || ' logged ' || realized || ' rebuilt ' || round(r_realized, 2) end, ' ')
  from chk
  union all
  select 'I3', 'd. logged closes fits the closes on record around its instants (2 s either side)', count(*),
         count(*) filter (where not ok_window), 0,
         string_agg(case when not ok_window then 'v' || v || ' closes=' || closes || ' on record ' || n_before_first || '..' || n_by_last end, ' ')
  from chk
  union all
  select 'I3', 'e. logged money held = rebuilt anchor + straddlers + realized, to 0.01', count(*),
         count(*) filter (where not ok_money), 0,
         string_agg(case when not ok_money then 'v' || v || ' closes=' || closes || ' logged ' || money_held || ' rebuilt ' || round(led_anchor + r_straddle + r_realized, 2) end, ' ')
  from chk
  union all
  select 'I4', 'd. within one anchor, the anchor and straddler terms never move', count(*),
         count(*) filter (where terms <> 1), 0,
         string_agg(case when terms <> 1 then 'v' || v || ' has ' || terms || ' distinct anchor/straddler readings' end, ' ')
  from grp
  union all
  select 'I4', 'e. money held moves only with a close (one reading per anchor and close count)', count(*),
         count(*) filter (where mh <> 1 or rz <> 1), 0,
         string_agg(case when mh <> 1 or rz <> 1 then 'v' || v || ' closes=' || closes || ' has ' || mh || ' money-held readings' end, ' ')
  from jump
  union all
  select 'I4', 'f. each mirror re-anchor: stored snapshot or alert figure = new_balance (i); none = weak negative (iii)', count(*),
         count(*) filter (where (snap is not null and round(snap::numeric, 2) <> n) or (alert_v is not null and (alert_n is null or round(alert_n, 2) <> n))),
         count(*) filter (where snap is null and alert_v is null),
         string_agg(case when snap is null and alert_v is null then 'v' || v || ' no snapshot, no alert'
                         when alert_v is not null and (alert_n is null or round(alert_n, 2) <> n) then 'v' || v || ' alert ' || coalesce(alert_n::text, 'two figures') || ' ledger ' || n
                         when snap is not null and round(snap::numeric, 2) <> n then 'v' || v || ' snapshot ' || snap || ' ledger ' || n end, ' ')
  from mirror
)
select invariant, clause,
       case when checked = 0 then 'NO DATA' when failures > 0 then 'FAIL' when partials > 0 then 'PARTIAL' else 'PASS' end verdict,
       checked, failures, coalesce(detail, '') detail
from c;
`;
}

async function main() {
  const args = process.argv.slice(2);
  const get = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
  const mhPath = get('--money-held');
  if (!mhPath) {
    console.error('usage: node money_held_log_check.mjs --money-held <file> [--alerts <system-alerts.jsonl>]');
    process.exit(2);
  }
  const moneyHeldText = await readFile(mhPath, 'utf8');
  const alertsPath = get('--alerts');
  const alertsText = alertsPath ? await readFile(alertsPath, 'utf8') : '';
  const sql = buildLogCheckSql({ moneyHeldText, alertsText });
  if (sql.includes(String.fromCharCode(92))) {
    console.error('refusing: the generated SQL holds a backslash, which dt-sql refuses');
    process.exit(1);
  }
  process.stdout.write(sql);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => { console.error(err); process.exit(1); });
}
