// B-XSTOCK-SCAN-STALLS freeze repair, design B r2 §10 pre-deploy item 1 and §11 items 3-4 (Langston
// 1587092229812650071, 1587100024188440597): the 1,692-write + one-compaction replay against a LIVE-SIZE COPY of the
// alerts file, importing the SHIPPED write path (server/services/system-alerts.ts), not a reimplementation.
//
// Run on staging, from a checkout of the graded ref (never the deployed tree), against a copy taken at replay time:
//   D=$(mktemp -d); cp /var/log/dawntrader/system-alerts.jsonl "$D/"
//   SYSTEM_ALERTS_FILE="$D/system-alerts.jsonl" nice -n 19 ionice -c3 npx tsx scripts/alert-store-replay.ts; rm -rf "$D"
//
// THE FLOOR REFUSES (§11 item 3): a copy smaller than 12,773,859 B or 6,723 rows aborts before anything is timed —
// a small copy would read as a pass. `--fixture` runs below the floor for a self-check ONLY: every result line then
// carries FIXTURE and the run is not evidence.
//
// THE MIX (§11 item 4): 1,692 write calls, sequential, in Dec 24's measured shape — 531 new alerts, 354 acks, 353
// resolves, 50 dispatcher promotions (Dec 24's 454 fired_at stamps fell on 50 distinct instants), and 404 deduped
// re-adds (the full-cost no-op hold: lock, parse the whole file, write nothing). 1,692 is ≈1.8× Dec 24's ≈937
// visible-axis writes: deliberate headroom for what the file cannot count. Then ONE compaction.
//
// GATES: hold p99 < 50 ms, hold max < 250 ms (from the module's own timing lines), compaction locked phase < 1,000 ms.
// LIMITS, printed on the result: a quiet separate process, sequential calls. It bounds the write; it is not the
// engine's hold, which adds the engine's garbage collection and whatever is queued on its event loop (§7(iii)).
import fs from 'fs';
import path from 'path';

const LIVE = '/var/log/dawntrader/system-alerts.jsonl';
const FLOOR_BYTES = 12_773_859;
const FLOOR_ROWS = 6_723;
const MIX = { add: 531, ack: 354, resolve: 353, fireDue: 50, dedupedAdd: 404 } as const;
const TOTAL = Object.values(MIX).reduce((a, b) => a + b, 0); // 1,692

function pct(xs: number[], q: number): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil(q * s.length) - 1))];
}

async function main(): Promise<number> {
  const fixture = process.argv.includes('--fixture');
  const tag = fixture ? 'FIXTURE (not evidence) ' : '';
  const file = process.env.SYSTEM_ALERTS_FILE;
  if (!file) { console.error('REFUSED: set SYSTEM_ALERTS_FILE to a COPY of the alerts file'); return 2; }
  const real = (p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } }; // a symlink is the live file too
  if (real(file) === real(LIVE)) { console.error('REFUSED: SYSTEM_ALERTS_FILE is the live file; replay a copy'); return 2; }
  const bytes = fs.statSync(file).size;
  const rows = fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).length;
  if (!fixture && (bytes < FLOOR_BYTES || rows < FLOOR_ROWS)) {
    console.error(`REFUSED: copy is ${bytes} B / ${rows} rows, below the floor ${FLOOR_BYTES} B / ${FLOOR_ROWS} rows`);
    return 2;
  }
  // The module reads SYSTEM_ALERTS_FILE when it loads, so it is imported only after the checks above.
  const sa = await import('../server/services/system-alerts');
  const timing = sa.ALERT_TIMING_FILE;
  const timingStart = fs.existsSync(timing) ? fs.statSync(timing).size : 0;
  console.log(`${tag}COPY ${bytes} B / ${rows} rows · mix ${JSON.stringify(MIX)} = ${TOTAL} calls`);

  const call: number[] = [];
  let ok = 0; let threw = 0; const errs: string[] = [];
  const timed = async (fn: () => Promise<unknown>) => {
    const t = performance.now();
    try { await fn(); ok++; } catch (e) { threw++; errs.push(String((e as Error)?.message ?? e)); }
    call.push(performance.now() - t);
  };
  const run = `replay-${process.pid}`;
  const ids: string[] = [];
  const now = () => new Date(Date.now() - 1000).toISOString();
  // Interleave the kinds in proportion, so the file grows and changes the way a day does rather than in blocks.
  const plan: (keyof typeof MIX)[] = [];
  const left = { ...MIX } as Record<keyof typeof MIX, number>;
  for (let i = 0; i < TOTAL; i++) {
    const k = (Object.keys(left) as (keyof typeof MIX)[]).filter((x) => left[x] > 0)
      .sort((a, b) => left[b] / MIX[b] - left[a] / MIX[a])[0];
    plan.push(k); left[k]--;
  }
  let acked = 0; let resolved = 0;
  for (const k of plan) {
    if (k === 'add') {
      await timed(async () => {
        const a = await sa.addAlert({ triggers_at: now(), category: 'reminder', severity: 'info', title: `${run} ${ids.length}`,
          body: 'alert-store replay row', dedupe_key: `${run}-${ids.length}` });
        ids.push(a.id);
      });
    } else if (k === 'dedupedAdd') {
      const n = ids.length ? ids.length - 1 : 0;
      await timed(() => sa.addAlert({ triggers_at: now(), category: 'reminder', severity: 'info', title: `${run} ${n}`,
        body: 'alert-store replay row', dedupe_key: `${run}-${n}` }));
    } else if (k === 'fireDue') {
      await timed(() => sa.fireDue());
    } else if (k === 'ack') {
      const id = ids[acked % Math.max(1, ids.length)]; acked++;
      await timed(() => sa.ackAlert(id, 'cc-c'));
    } else {
      const id = ids[ids.length - 1 - (resolved % Math.max(1, ids.length))]; resolved++;
      await timed(() => sa.resolveAlert(id, 'cc-c', '#1074 alert-store replay row', 'cli'));
    }
  }

  // The module's own timing lines for this run (the shipped instrument), not the call wrapper's elapsed.
  const lines = fs.readFileSync(timing, 'utf8').slice(timingStart).split('\n').filter((l) => l.trim())
    .map((l) => JSON.parse(l) as { outcome: string; wrote: boolean; hold_ms: number; wait_ms: number });
  const held = lines.filter((l) => l.outcome === 'held');
  const holds = held.map((l) => l.hold_ms);
  const refused = lines.filter((l) => l.outcome === 'refused');
  const c = await sa.compactAlertStore({});

  const gates = {
    p99: (pct(holds, 0.99) ?? Infinity) < 50,
    max: (holds.length ? Math.max(...holds) : Infinity) < 250,
    locked: c.lockedMs < 1000,
  };
  console.log(`${tag}CALLS n=${call.length} ok=${ok} threw=${threw} elapsed p50=${pct(call, 0.5)?.toFixed(1)} p99=${pct(call, 0.99)?.toFixed(1)} max=${Math.max(...call).toFixed(1)} ms`);
  console.log(`${tag}HOLDS (timing file) acquisitions=${lines.length} held=${held.length} wrote=${held.filter((l) => l.wrote).length} held_wrote_false=${held.filter((l) => !l.wrote).length} refused=${refused.length}`);
  console.log(`${tag}HOLD_MS p50=${pct(holds, 0.5)} p90=${pct(holds, 0.9)} p99=${pct(holds, 0.99)} max=${holds.length ? Math.max(...holds) : null}`);
  for (const r of refused) console.log(`${tag}REFUSED wait_ms=${r.wait_ms}`);
  console.log(`${tag}COMPACTION moved=${c.moved} pinned=${c.pinned} live=${c.liveRows} rows/${c.liveBytes} B archive=${c.archiveBytes} B outside=${c.outsideMs} ms locked=${c.lockedMs} ms`);
  console.log(`${tag}GATES p99<50 ${gates.p99 ? 'PASS' : 'FAIL'} · max<250 ${gates.max ? 'PASS' : 'FAIL'} · locked<1000 ${gates.locked ? 'PASS' : 'FAIL'}`);
  if (errs.length) console.log(`${tag}ERRORS ${errs.slice(0, 3).join(' | ')}`);
  console.log(`${tag}LIMITS a quiet separate process, sequential calls: bounds the write, not the engine's hold (design B r2 §7(iii)).`);
  return gates.p99 && gates.max && gates.locked && threw === 0 ? 0 : 1;
}

main().then((code) => process.exit(code), (e) => { console.error('REPLAY FAILED', e); process.exit(3); });
