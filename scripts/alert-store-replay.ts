// B-XSTOCK-SCAN-STALLS freeze repair, design B r2 §10 pre-deploy item 1 and §11 items 3-4 (Langston
// 1587092229812650071, 1587100024188440597): the 1,692-write + one-compaction replay against a LIVE-SIZE COPY of the
// alerts file, importing the SHIPPED write path (server/services/system-alerts.ts), not a reimplementation.
//
// Run on staging, from a checkout of the graded ref (never the deployed tree), against a copy taken at replay time.
// The checkout (Gate D condition 3, Langston 1587212647894487204): the deployed clone may not hold the graded sha yet
// (deploy drift), so FETCH before the checkout, and pass the sha: the script refuses unless HEAD equals it.
//   T=$(mktemp -d); git clone -q --shared /home/deploy/dawntrader "$T/r"; git -C "$T/r" fetch -q origin migration/aws-supabase
//   git -C "$T/r" checkout -q <graded sha>; then node_modules: a symlink to the deployed one only if package-lock.json
//   is byte-identical (cmp -s), else `npm ci` in "$T/r". D=$(mktemp -d); cp /var/log/dawntrader/system-alerts.jsonl "$D/"
//   cd "$T/r" && SYSTEM_ALERTS_FILE="$D/system-alerts.jsonl" nice -n 19 ionice -c3 npx tsx scripts/alert-store-replay.ts --graded <graded sha>
//   rm -rf "$D" "$T"
//
// THE FLOOR REFUSES (§11 item 3): a copy smaller than 12,773,859 B or 6,723 rows aborts before anything is timed —
// a small copy would read as a pass. `--fixture` runs below the floor for a self-check ONLY: every result line then
// carries FIXTURE and the run is not evidence, and --graded is optional.
//
// THE ORDER follows the deploy (change list §3d: the watchdog's first compaction runs within one 5-minute timer period
// of the deploy), Gate D condition 4: (0) a 50-call baseline on the live-size file, UNGATED — the writes the engine
// makes before that first compaction; (1) ONE compaction of the live-size file, gated; (2) the 1,692-call mix on the
// compacted file, gated. The hold gates are B's post-compaction shape (design B r1 §2: 14.9 / 22.8 / 25.7 ms), so they
// grade phase 2; graded against phase 0 they would fail by construction.
//
// THE MIX (§11 item 4): 1,692 write calls, sequential, in Dec 24's measured shape — 531 new alerts, 354 acks, 353
// resolves, 50 dispatcher promotions (Dec 24's 454 fired_at stamps fell on 50 distinct instants), and 404 deduped
// re-adds (the full-cost no-op hold: lock, parse the whole file, write nothing). 1,692 is ≈1.8× Dec 24's ≈937
// visible-axis writes: deliberate headroom for what the file cannot count. The phase-0 baseline is the same mix scaled to 50.
//
// GATES: compaction locked phase < 1,000 ms; phase-2 hold p99 < 50 ms, hold max < 250 ms (the module's own timing lines).
// LIMITS, printed on the result: a quiet separate process, sequential calls. It bounds the write; it is not the
// engine's hold, which adds the engine's garbage collection and whatever is queued on its event loop (§7(iii)).
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const LIVE = '/var/log/dawntrader/system-alerts.jsonl';
const FLOOR_BYTES = 12_773_859;
const FLOOR_ROWS = 6_723;
const MIX = { add: 531, ack: 354, resolve: 353, fireDue: 50, dedupedAdd: 404 } as const;
type Kind = keyof typeof MIX;
const TOTAL = Object.values(MIX).reduce((a, b) => a + b, 0); // 1,692
const PRE: Record<Kind, number> = { add: 16, ack: 10, resolve: 10, fireDue: 2, dedupedAdd: 12 }; // MIX scaled to 50
const PRE_TOTAL = Object.values(PRE).reduce((a, b) => a + b, 0); // 50

// Interleave the kinds in proportion, so the file grows and changes the way a day does rather than in blocks.
function makePlan(mix: Record<Kind, number>): Kind[] {
  const total = Object.values(mix).reduce((a, b) => a + b, 0);
  const plan: Kind[] = [];
  const left = { ...mix };
  for (let i = 0; i < total; i++) {
    const k = (Object.keys(left) as Kind[]).filter((x) => left[x] > 0).sort((a, b) => left[b] / mix[b] - left[a] / mix[a])[0];
    plan.push(k); left[k]--;
  }
  return plan;
}

function pct(xs: number[], q: number): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil(q * s.length) - 1))];
}

async function main(): Promise<number> {
  const fixture = process.argv.includes('--fixture');
  const gi = process.argv.indexOf('--graded');
  const graded = gi >= 0 ? process.argv[gi + 1] : undefined;
  let head = 'unknown';
  try { head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* reported below */ }
  if (!fixture) {
    if (!graded || !/^[0-9a-f]{40}$/.test(graded)) { console.error('REFUSED: pass --graded <the full 40-character graded sha>'); return 2; }
    if (head !== graded) { console.error(`REFUSED: HEAD is ${head}, not the graded ${graded}; fetch, then check it out`); return 2; }
  }
  const tag = `${fixture ? 'FIXTURE (not evidence) ' : ''}@${head.slice(0, 12)} `;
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
  console.log(`${tag}CHECKOUT ${head} · COPY ${bytes} B / ${rows} rows · baseline ${JSON.stringify(PRE)} = ${PRE_TOTAL} · mix ${JSON.stringify(MIX)} = ${TOTAL} calls`);

  const run = `replay-${process.pid}`;
  const ids: string[] = [];
  const now = () => new Date(Date.now() - 1000).toISOString();
  let acked = 0; let resolved = 0;
  const errs: string[] = [];

  // One phase: the planned calls, then the module's own timing lines appended during it.
  const phase = async (mix: Record<Kind, number>) => {
    const timingStart = fs.existsSync(timing) ? fs.statSync(timing).size : 0;
    const c0 = { parses: sa.__alertStoreCounters__.parses, stringifies: sa.__alertStoreCounters__.stringifies };
    const call: number[] = []; let ok = 0; let threw = 0;
    const timed = async (fn: () => Promise<unknown>) => {
      const t = performance.now();
      try { await fn(); ok++; } catch (e) { threw++; errs.push(String((e as Error)?.message ?? e)); }
      call.push(performance.now() - t);
    };
    for (const k of makePlan(mix)) {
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
    // Slice the BYTES at the byte offset, then decode (Langston Gate D nit: a string sliced by a byte offset shifts on
    // the first non-ASCII byte).
    const lines = fs.readFileSync(timing).subarray(timingStart).toString('utf8').split('\n').filter((l) => l.trim())
      .map((l) => JSON.parse(l) as { outcome: string; wrote: boolean; hold_ms: number; wait_ms: number });
    const held = lines.filter((l) => l.outcome === 'held');
    const parses = sa.__alertStoreCounters__.parses - c0.parses;
    const stringifies = sa.__alertStoreCounters__.stringifies - c0.stringifies;
    return { call, ok, threw, lines, held, holds: held.map((l) => l.hold_ms), refused: lines.filter((l) => l.outcome === 'refused'), parses, stringifies };
  };
  const report = (name: string, r: Awaited<ReturnType<typeof phase>>) => {
    console.log(`${tag}${name} CALLS n=${r.call.length} ok=${r.ok} threw=${r.threw} elapsed p50=${pct(r.call, 0.5)?.toFixed(1)} p99=${pct(r.call, 0.99)?.toFixed(1)} max=${Math.max(...r.call).toFixed(1)} ms`);
    console.log(`${tag}${name} HOLDS (timing file) acquisitions=${r.lines.length} held=${r.held.length} wrote=${r.held.filter((l) => l.wrote).length} held_wrote_false=${r.held.filter((l) => !l.wrote).length} refused=${r.refused.length}`);
    console.log(`${tag}${name} HOLD_MS p50=${pct(r.holds, 0.5)} p90=${pct(r.holds, 0.9)} p99=${pct(r.holds, 0.99)} max=${r.holds.length ? Math.max(...r.holds) : null}`);
    // The replay is the only writer of its copy, so the parse cache is never invalidated by another process; the live
    // engine's is, by every watchdog and CLI write. These counters make the resulting floor measured (Gate D addition 1).
    console.log(`${tag}${name} CACHE parses=${r.parses} stringifies=${r.stringifies} (sole writer: the holds are a FLOOR on the engine's)`);
    for (const x of r.refused) console.log(`${tag}${name} REFUSED wait_ms=${x.wait_ms}`);
  };

  const pre = await phase(PRE);   // (0) before the first compaction: ungated
  const c = await sa.compactAlertStore({}); // (1) the first compaction, of the live-size file
  const main2 = await phase(MIX); // (2) the day's mix on the compacted file

  const gates = {
    locked: c.lockedMs < 1000,
    p99: (pct(main2.holds, 0.99) ?? Infinity) < 50,
    max: (main2.holds.length ? Math.max(...main2.holds) : Infinity) < 250,
  };
  report('PHASE0-BASELINE (ungated, before compaction)', pre);
  const preMax = pre.holds.length ? Math.max(...pre.holds) : 0;
  if (preMax >= 1000) console.log(`${tag}PHASE0 HOLD ${preMax} ms >= 1,000 ms: BLOCKS until explained at the code (Gate D addition 2; the lock gives up at 5,000 ms)`);
  console.log(`${tag}PHASE1-COMPACTION moved=${c.moved} pinned=${c.pinned} live=${c.liveRows} rows/${c.liveBytes} B archive=${c.archiveBytes} B outside=${c.outsideMs} ms locked=${c.lockedMs} ms`);
  report('PHASE2-MIX', main2);
  console.log(`${tag}GATES locked<1000 ${gates.locked ? 'PASS' : 'FAIL'} · phase-2 p99<50 ${gates.p99 ? 'PASS' : 'FAIL'} · phase-2 max<250 ${gates.max ? 'PASS' : 'FAIL'}`);
  if (errs.length) console.log(`${tag}ERRORS ${errs.slice(0, 3).join(' | ')}`);
  console.log(`${tag}LIMITS a quiet separate process, sequential calls: bounds the write, not the engine's hold (design B r2 §7(iii)).`);
  return gates.p99 && gates.max && gates.locked && pre.threw === 0 && main2.threw === 0 && preMax < 1000 ? 0 : 1;
}

main().then((code) => process.exit(code), (e) => { console.error('REPLAY FAILED', e); process.exit(3); });
