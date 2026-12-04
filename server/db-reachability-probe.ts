// ─── B-DB-REACHABILITY-ALERT P-1 — the heartbeat's database read, published (#1217) ─────────────────────────────────
// The health monitor already runs `SELECT 1` against the app pool every 5 s (`checkDBHealth`). This module carries each
// beat's RESULT to whoever subscribes (the `db-unreachable:<label>` family in `db-pool-alerts.ts`), without either side
// importing the other. Import-free on purpose: the health monitor must be able to load it before anything else is up.
// `at` is the BEAT START (taken before the query), so a subscriber can tell a late-arriving older beat from a newer one —
// beats overlap and results arrive in completion order, not start order.
// A subscriber that throws is isolated: it cannot stop the publish to the others, and it is logged once per subscriber.

export type ProbeResult =
  | { ok: true; queryMs: number; at: number }
  | { ok: false; error: unknown; at: number };

type Sub = (r: ProbeResult) => void;

const subs = new Set<Sub>();
let last: ProbeResult | null = null;
const warned = new WeakSet<Sub>();

export function publishProbe(r: ProbeResult): void {
  last = r;
  for (const s of subs) {
    try { s(r); } catch (e) {
      if (!warned.has(s)) {
        warned.add(s);
        console.error(`[B-DB-REACHABILITY-ALERT] a probe subscriber threw: ${(e as Error)?.message ?? e}`);
      }
    }
  }
}

export function subscribeProbe(fn: Sub): () => void {
  subs.add(fn);
  return () => { subs.delete(fn); };
}

export function lastProbe(): ProbeResult | null {
  return last;
}
