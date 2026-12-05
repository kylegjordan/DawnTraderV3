/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, sprint row 9j) — P3: what an open attempt's outcome means for the RTB row.
 *
 * The promotion path (`checkRtbPromotion`) claims an RTB row, tries to open it, then hands the outcome here. The verdict
 * decides what happens to the row (pre-audit §8 r2, §12 r3):
 *   OPENED          — a trade exists; the row is deleted.
 *   DISCARD         — the refusal is a property of the ROW itself (a bad stamp, an inverted plan, a venue "no"); retrying
 *                     repeats it exactly. The row is PARKED (never deleted — the refresh owns deletion) for `park_ms`.
 *   DISCARD_PARTIAL — the trade insert failed part-way; same disposition as DISCARD, counted apart because a partial
 *                     write is a fault worth seeing on its own.
 *   RESTORE_GLOBAL  — the refusal is not a property of this row: every row of its SCOPE is refused alike. The scope is
 *                     the whole engine (dry run, stopping, kill switch, no system context) or one asset CLASS (an
 *                     unsized-at-execution posture, a fee read, an entry-gate settings read that failed — those key on the
 *                     row's class). It is not charged to this row: the claim is released and nothing is counted against it.
 *                     Its bound is the engine's per-cause streak alert (PROMOTION_GLOBAL_ALERT_PASSES = 20 consecutive
 *                     passes, active-execution-engine.ts), not the row budget.
 *   RESTORE_CHEAP   — the refusal is not a property of the row AND the state behind it may change on its own (EV, depth,
 *                     liveness, the shared exposure room), and it is decided before the venue validate. Released, charged
 *                     1 attempt.
 *   RESTORE_COSTLY  — the same kind of refusal, but decided AFTER the venue validate passed (fill economics, freshness,
 *                     entry window, the fill crossed a level). Released, charged 4 attempts — this is the expensive retry
 *                     the storm was made of.
 *
 * THE CHEAP/COSTLY LINE IS "not a property of the row, may change on its own" + WHERE it was decided (Langston gate A,
 * A-2). One deliberate exception: DUP_POSITION is CHEAP although it is decided after the paper-only venue validate
 * (aee :6991-7050 runs first in paper mode; DUP_POSITION returns at :7400/:7763), so its position relative to the
 * validate is MODE-dependent. It is charged CHEAP because the duplicate clears on its own when the position closes.
 *
 * ONE RULE FOR A MISSING DISCRIMINATOR (Langston Step-4 gate A, CHANGES-2): where a verdict depends on a field the outcome
 * does not carry — a GUARDRAIL_BLOCK with no `code`, an ENTRY_GEOMETRY with no `arm`, a stage the table does not know — the
 * row is charged the CHEAP weight. It never parks (a park needs a known row property) and it never goes uncharged (an
 * uncharged repeat is the storm).
 *
 * The map is TOTAL over `OpenFailStage` and over `TradeSafetyResultCode`: a stage or code added later fails to compile here
 * (the `satisfies Record<...>` tables) and fails the fence test, so nothing can be left unclassified.
 */
import type { OpenFailStage } from './rtb-metrics-service';
import type { TradeSafetyResultCode } from './trade-safety';

export type PromotionVerdict =
  | 'OPENED'
  | 'DISCARD'
  | 'DISCARD_PARTIAL'
  | 'RESTORE_GLOBAL'
  | 'RESTORE_CHEAP'
  | 'RESTORE_COSTLY';

/** The attempt charge per charged verdict (pre-audit §8.2: a cheap refusal 1, a costly one 4). */
export const PROMOTION_WEIGHT = { RESTORE_CHEAP: 1, RESTORE_COSTLY: 4 } as const;

/** The outcome shape this classifier reads — structurally the engine's `OpenOutcome`. */
export type ClassifiableOutcome =
  | { opened: true; tradeId: string }
  | { opened: false; stage: OpenFailStage; reason: string; code?: TradeSafetyResultCode; arm?: 'maker' | 'taker' };

/**
 * GUARDRAIL_BLOCK by the guardrail's own result code. The pre-claim gate (P6) refuses most of these before a claim is taken;
 * these are the BACKSTOP verdicts for a refusal that still reaches the open (a race, or a check that is not hoisted).
 */
export const GUARDRAIL_CODE_VERDICT = {
  KILL_SWITCH: 'RESTORE_GLOBAL',
  ENGINE_STOPPING: 'RESTORE_GLOBAL',
  GUARDRAIL_READ_FAIL: 'RESTORE_GLOBAL',
  MONEY_HELD_UNAVAILABLE: 'RESTORE_GLOBAL',
  NO_STOP_LOSS: 'DISCARD',
  INVALID_STOP_LOSS: 'DISCARD',
  POSITION_LIMIT: 'RESTORE_CHEAP',
  COOLDOWN: 'RESTORE_CHEAP',
  MAX_POSITION: 'RESTORE_CHEAP',
  MAX_TOTAL_EXPOSURE: 'RESTORE_CHEAP',
  CORRELATION_EXPOSURE: 'RESTORE_CHEAP',
  // No live emitter: these six are returned only from the dormant LPCP body (trade-safety `checkLowPricedCoinProtection`
  // returns { ok: true } before reaching them; re-enable-or-delete home #518) or by no code at all. Classified so the map
  // stays total; the verdicts follow what each code would mean if it were ever emitted (a low price or a minimum
  // notional is a property of the row, so DISCARD — Langston gate A).
  LPCP_LOW_PRICE: 'DISCARD',
  LPCP_MIN_NOTIONAL: 'DISCARD',
  FX_CONVERSION_FAILED: 'RESTORE_GLOBAL',
  PORTFOLIO_RISK: 'RESTORE_CHEAP',
  INSUFFICIENT_BALANCE: 'RESTORE_CHEAP',
  MAX_EXPOSURE: 'RESTORE_CHEAP',
} as const satisfies Record<TradeSafetyResultCode, PromotionVerdict>;

/**
 * The reason strings below are COUPLED to their producers' literals; the fence test reads each producer's source and fails
 * if a literal here no longer appears there.
 */
/** `OTHER` reasons that name an engine-wide condition (active-execution-engine.ts, processSignal). Every other `OTHER` (AMR,
 *  a processSignal error, the catch) is charged. */
export const OTHER_GLOBAL_REASONS: ReadonlySet<string> = new Set(['engine not running', 'no system context / user', 'kill switch tripped']);

/** `LEVEL_REBASE_INVALID` reasons that are properties of the PLAN (row) rather than of the fill: the engine prefixes
 *  level-rebase.ts's reason with `level_rebase_`. (`invalid_inputs` also covers a non-finite fill price — a fill cause filed
 *  under a row verdict; flagged by Langston gate A, not split.) */
export const LEVEL_REBASE_REASON_PREFIX = 'level_rebase_';
export const LEVEL_REBASE_ROW_REASONS: ReadonlySet<string> = new Set(['level_rebase_plan_not_long', 'level_rebase_invalid_inputs']);

/** The FILL_ECONOMICS reason prefix the engine writes when the entry-gate settings read fails — configuration, not the row. */
export const ENTRY_GATE_SETTINGS_UNRESOLVED_PREFIX = 'entry_gate_settings_unresolved';

/** The SIZING_INVALID reason prefix for a signal unsized at execution. `positionSizeMultiplier` is a per-(mode, asset
 *  class) dial (core/governance/strategy-modes.ts:157, applied aee :8295; seeded 1.0 / 1.25 / 0.6 / 0.25, none zero today) — so the
 *  refusal is not a property of this row: every row of that class is refused alike. A class whose dial is driven to 0
 *  would refuse every pass uncharged; the bounding instrument is the engine's consecutive-global-pass streak alert
 *  (`PROMOTION_GLOBAL_ALERT_PASSES`, keyed `outcome.code ?? outcome.stage`). */
export const UNSIZED_AT_EXECUTION_PREFIX = 'unsized at execution';

type FailOutcome = Extract<ClassifiableOutcome, { opened: false }>;

/** Per-stage verdict: a fixed verdict, or a function of the outcome where one stage carries more than one meaning. */
export const STAGE_VERDICT = {
  DRY_RUN: 'RESTORE_GLOBAL',
  ENGINE_STOPPING: 'RESTORE_GLOBAL',
  FEE_UNPRICED: 'RESTORE_GLOBAL',
  GUARDRAIL_BLOCK: (o: FailOutcome): PromotionVerdict =>
    // Every ok:false guardrail result carries a code today; a missing one takes the missing-discriminator rule (header).
    o.code ? GUARDRAIL_CODE_VERDICT[o.code] : 'RESTORE_CHEAP',
  EV_REJECT: 'RESTORE_CHEAP',
  SIZING_INVALID: (o: FailOutcome): PromotionVerdict =>
    // Unsized AT EXECUTION = the class's posture multiplier (not a property of this row — every row of that class is
    // refused alike; see UNSIZED_AT_EXECUTION_PREFIX); unsized at arrival = the row.
    o.reason.startsWith(UNSIZED_AT_EXECUTION_PREFIX) ? 'RESTORE_GLOBAL' : 'DISCARD',
  // B-DB-UNREACHABLE-POSTURE PL-1: settings older than the ceiling refuse every open alike — not this row's fault.
  SETTINGS_STALE: 'RESTORE_GLOBAL',
  STAMP_MISSING: 'DISCARD',
  INVALID_TARGET: 'DISCARD',
  POLICY_SNAPSHOT_MISSING: 'DISCARD',
  VALIDATE_REJECTED: 'DISCARD',
  LEVEL_GEOMETRY_NOT_SIDED: 'DISCARD',
  DEPTH_GATE: 'RESTORE_CHEAP',
  LIVENESS_GATE: 'RESTORE_CHEAP',
  MAKER_MARKETABLE_DROPPED: 'RESTORE_CHEAP',
  DUP_POSITION: 'RESTORE_CHEAP',
  CONSUMPTION_FRESHNESS: 'RESTORE_COSTLY',
  FILL_REJECTED: 'RESTORE_COSTLY',
  ENTRY_WINDOW: 'RESTORE_COSTLY',
  STOP_DISTANCE_AT_FILL: 'RESTORE_COSTLY',
  FILL_ECONOMICS: (o: FailOutcome): PromotionVerdict =>
    // The settings read for the entry gate failed (engine `entry_gate_settings_unresolved: …`) — config, not this row.
    o.reason.startsWith(ENTRY_GATE_SETTINGS_UNRESOLVED_PREFIX) ? 'RESTORE_GLOBAL' : 'RESTORE_COSTLY',
  ENTRY_GEOMETRY: (o: FailOutcome): PromotionVerdict =>
    // The maker limit comes from the plan itself, so a limit at or through its own stop/target never heals; a taker fill
    // through a level is the market moving and may. No arm takes the missing-discriminator rule (header).
    o.arm === 'maker' ? 'DISCARD' : o.arm === 'taker' ? 'RESTORE_COSTLY' : 'RESTORE_CHEAP',
  LEVEL_REBASE_INVALID: (o: FailOutcome): PromotionVerdict =>
    LEVEL_REBASE_ROW_REASONS.has(o.reason) ? 'DISCARD' : 'RESTORE_COSTLY',
  TRADE_INSERT_ERROR: 'DISCARD_PARTIAL',
  OTHER: (o: FailOutcome): PromotionVerdict =>
    OTHER_GLOBAL_REASONS.has(o.reason) ? 'RESTORE_GLOBAL' : 'RESTORE_CHEAP',
} as const satisfies Record<OpenFailStage, PromotionVerdict | ((o: FailOutcome) => PromotionVerdict)>;

export function classifyOpenOutcome(o: ClassifiableOutcome): PromotionVerdict {
  if (o.opened) return 'OPENED';
  const v = STAGE_VERDICT[o.stage] as PromotionVerdict | ((x: FailOutcome) => PromotionVerdict | undefined) | undefined;
  // A stage smuggled past the type (an `as any`), or a guardrail code the table does not hold (GUARDRAIL_CODE_VERDICT
  // returns undefined), takes the missing-discriminator rule (header) — never an undefined verdict (Langston gate A, A-3).
  const r = typeof v === 'function' ? v(o) : v;
  return r ?? 'RESTORE_CHEAP';
}
