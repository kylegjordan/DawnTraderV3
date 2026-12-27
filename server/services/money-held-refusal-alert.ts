/**
 * B-BALANCE-CORRECTNESS-PROOF OBJ-6 (P8, pre-audit A-7) — a persistent page for repeated money-held refusals.
 *
 * `getMoneyHeld` refuses with `MoneyHeldUnavailable` and never returns 0, and each of its five producers catches the
 * refusal and skips sizing (or nulls one settings field) without counting it. A refusal that keeps happening therefore
 * stops new opens with nothing but warn lines (System Manual *Key Functions*: "repeated producer failure currently has
 * no dedicated persistent page (`#618` follow-up)"). This module counts CONSECUTIVE refusals per mode INSIDE the
 * money-held reader — so every producer reaches it before any audit or RTB carrier exists — raises ONE deduped system
 * alert when the streak reaches the threshold, and resolves it on the next successful read.
 *
 * - Threshold: `module_constants` `money_held` / `refusal_alert_streak` (global row), read from the warmed cache. There is
 *   NO coded default (Kyle 2026-05-01). If the row cannot be read the page fires on the FIRST refusal and says so: an
 *   unreadable threshold makes the page louder, never silent. The value is sized from the batch's §D.8 read.
 * - PAPER ONLY (Langston Gate C C-2, owner's decision 2026-12-27): `computeMoneyHeld` refuses EVERY live call by
 *   construction until live money held is defined (Phase 21), so a live streak would page at once and could never
 *   clear itself — a hand resolve would free the key and the next streak would re-mint it. Live refusals are passed in
 *   (the producer wiring stays mode-agnostic and tested) and ignored here. Re-open when live money held is defined; the
 *   rider is on `#618`.
 * - One alert, `money-held-unavailable-paper`; `addAlert`'s dedupe makes a repeat a no-op.
 * - Clear: the first success after a page (or after process start, when an alert raised before a restart may still be
 *   open) resolves every open row under the key as the machine actor `money-held-monitor`, transport `engine`.
 * - Never changes the money-held result: an alert write or resolve that throws is logged and retried on the next event.
 */

export const MONEY_HELD_ALERT_ACTOR = 'money-held-monitor';
export const MONEY_HELD_THRESHOLD_MODULE = 'money_held';
export const MONEY_HELD_THRESHOLD_CONSTANT = 'refusal_alert_streak';

export type MoneyHeldMode = 'live' | 'paper';

export function moneyHeldAlertKey(mode: MoneyHeldMode): string {
  return `money-held-unavailable-${mode}`;
}

export interface MoneyHeldAlertDeps {
  /** The streak threshold; throws when it cannot be read (cold cache, missing row, wrong type). */
  readThreshold: () => number;
  addAlert: (opts: {
    triggers_at: Date; category: 'breakage'; severity: 'warning'; title: string; body: string;
    metadata: Record<string, unknown>; dedupe_key: string;
  }) => Promise<{ id: string }>;
  resolveByKey: (key: string, by: string, evidence: string, transport: 'engine') => Promise<string[]>;
  now: () => number;
}

interface StreakState {
  count: number;
  startedAt: number | null;
  firstReason: string | null;
  /** A page for the current streak was written (or a write is in flight). */
  paged: boolean;
  /** An open row may exist under the key: true at process start and after every page, false after a clean resolve. */
  openRowPossible: boolean;
}

export interface MoneyHeldRefusalMonitor {
  onRefusal(mode: MoneyHeldMode, reason: string): Promise<void>;
  onSuccess(mode: MoneyHeldMode): Promise<void>;
  /** Test and diagnostics view of one mode's streak. */
  peek(mode: MoneyHeldMode): Readonly<StreakState>;
}

export function createMoneyHeldRefusalMonitor(deps: MoneyHeldAlertDeps): MoneyHeldRefusalMonitor {
  const fresh = (): StreakState => ({ count: 0, startedAt: null, firstReason: null, paged: false, openRowPossible: true });
  const state: Record<MoneyHeldMode, StreakState> = { live: fresh(), paper: fresh() };

  return {
    async onRefusal(mode, reason) {
      if (mode !== 'paper') return; // C-2: live is a definitional refusal with no clear edge (see header)
      const s = state[mode];
      s.count += 1;
      if (s.startedAt === null) { s.startedAt = deps.now(); s.firstReason = reason; }
      if (s.paged) return;

      let threshold: number | null = null;
      let thresholdProblem: string | null = null;
      try {
        const t = deps.readThreshold();
        if (Number.isInteger(t) && t >= 1) threshold = t;
        else thresholdProblem = `not a whole number >= 1 (${t})`;
      } catch (e) {
        thresholdProblem = e instanceof Error ? e.message : String(e);
      }
      if (threshold !== null && s.count < threshold) return;

      // Claimed synchronously, before the await, so concurrent refusals in one cycle write one page.
      s.paged = true;
      const key = moneyHeldAlertKey(mode);
      const startedIso = new Date(s.startedAt).toISOString();
      const thresholdText = threshold !== null
        ? `${threshold} in a row`
        : `the first refusal, because the threshold (${MONEY_HELD_THRESHOLD_MODULE}/${MONEY_HELD_THRESHOLD_CONSTANT}) could not be read: ${thresholdProblem}`;
      try {
        await deps.addAlert({
          triggers_at: new Date(deps.now()),
          category: 'breakage',
          severity: 'warning',
          title: `Money held keeps refusing in ${mode} mode — new opens are not being sized`,
          body: `Money held has refused ${s.count} time(s) in a row in ${mode} mode since ${startedIso}; the page fires at ${thresholdText}. `
            + `While it refuses, both sizers skip the open and the position cap reads unavailable. First reason: ${s.firstReason}. `
            + `Latest reason: ${reason}. Owner CC-C (B-BALANCE-CORRECTNESS-PROOF OBJ-6). This row resolves itself on the next successful money-held read. `
            + `Do NOT acknowledge it: an ack takes it out of every session's alert read while money held is still refusing. `
            + `Resolve it by hand only with the cause fixed (ALERT_HANDLING_PROTOCOL, dedupe-keyed robot rows).`,
          metadata: {
            mode, consecutiveRefusals: s.count, streakStartedAt: startedIso, threshold: threshold ?? 'unreadable',
            thresholdProblem, firstReason: s.firstReason, latestReason: reason, suggested_owner: 'CC-C',
          },
          dedupe_key: key,
        });
        s.openRowPossible = true;
        console.error(`[B-BALANCE-CORRECTNESS-PROOF][MONEY_HELD_PAGE] mode=${mode} key=${key} consecutive=${s.count} threshold=${threshold ?? 'unreadable'}`);
      } catch (e) {
        s.paged = false; // retried on the next refusal
        console.error(`[B-BALANCE-CORRECTNESS-PROOF][MONEY_HELD_PAGE_FAILED] mode=${mode} key=${key}: ${e instanceof Error ? e.message : String(e)}`);
      }
    },

    async onSuccess(mode) {
      if (mode !== 'paper') return;
      const s = state[mode];
      const streak = s.count;
      s.count = 0; s.startedAt = null; s.firstReason = null; s.paged = false;
      if (!s.openRowPossible) return;
      const key = moneyHeldAlertKey(mode);
      try {
        const ids = await deps.resolveByKey(
          key, MONEY_HELD_ALERT_ACTOR,
          `MONEY-HELD-RECOVERED mode=${mode} after ${streak} consecutive refusal(s); server/services/money-held-refusal-alert.ts onSuccess #618`,
          'engine',
        );
        s.openRowPossible = false;
        if (ids.length > 0) console.warn(`[B-BALANCE-CORRECTNESS-PROOF][MONEY_HELD_PAGE_CLEARED] mode=${mode} key=${key} resolved=${ids.join(',')}`);
      } catch (e) {
        console.error(`[B-BALANCE-CORRECTNESS-PROOF][MONEY_HELD_CLEAR_FAILED] mode=${mode} key=${key}: ${e instanceof Error ? e.message : String(e)}`);
      }
    },

    peek(mode) { return { ...state[mode] }; },
  };
}

/** The production monitor: the warmed `module_constants` cache and the staging alert queue, loaded on first use. */
export const moneyHeldRefusalMonitor: MoneyHeldRefusalMonitor = (() => {
  let inner: MoneyHeldRefusalMonitor | null = null;
  // Gate C C-3: memoize the PROMISE, so two concurrent first calls share one monitor (an orphaned second monitor would
  // lose its increment, undercounting exactly in the first refusal burst). A failed load clears it for a retry.
  let initPromise: Promise<MoneyHeldRefusalMonitor> | null = null;
  const get = (): Promise<MoneyHeldRefusalMonitor> => {
    if (!initPromise) {
      initPromise = (async () => {
        const [{ getCachedNumberRequired, GLOBAL_KEY }, alerts] = await Promise.all([
          import('./module-constants-service.js'),
          import('./system-alerts.js'),
        ]);
        inner = createMoneyHeldRefusalMonitor({
          readThreshold: () => getCachedNumberRequired(MONEY_HELD_THRESHOLD_MODULE, MONEY_HELD_THRESHOLD_CONSTANT, GLOBAL_KEY),
          addAlert: (opts) => alerts.addAlert(opts),
          resolveByKey: (key, by, evidence, transport) => alerts.resolveAlertsByDedupeKey(key, by, evidence, transport),
          now: () => Date.now(),
        });
        return inner;
      })();
      initPromise.catch(() => { initPromise = null; });
    }
    return initPromise;
  };
  const safe = async (fn: (m: MoneyHeldRefusalMonitor) => Promise<void>, what: string): Promise<void> => {
    try { await fn(await get()); } catch (e) {
      console.error(`[B-BALANCE-CORRECTNESS-PROOF][MONEY_HELD_MONITOR_UNAVAILABLE] ${what}: ${e instanceof Error ? e.message : String(e)}`);
    }
  };
  return {
    onRefusal: (mode, reason) => safe((m) => m.onRefusal(mode, reason), `refusal mode=${mode}`),
    onSuccess: (mode) => safe((m) => m.onSuccess(mode), `success mode=${mode}`),
    peek: (mode) => (inner ? inner.peek(mode) : { count: 0, startedAt: null, firstReason: null, paged: false, openRowPossible: true }),
  };
})();
