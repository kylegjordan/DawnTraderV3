/**
 * B-RTB-PROMOTION-RETRY-STORM (#1136, sprint row 9j) — Langston gate B point 8: WHICH COPY OF A DUPLICATE PAIR SURVIVES.
 *
 * The RTB refresh dedups rows that share a normalised (symbol, strategy) pair and deletes every copy but one. Before
 * point 8 the survivor was simply the first one seen, so the dedup could delete the PARKED copy and keep a twin that
 * restarts at promotion_attempts = 0, unparked — the same hole C-4 closed at the upsert, one path over.
 *
 * The survivor is now chosen by its promotion budget. Order, compared key by key, first difference decides:
 *   1. held by an in-flight promotion  >  not held     (a held row is never deleted anyway; the caller enforces that)
 *   2. a live park (DB or in-memory)   >  no park
 *   3. more promotion attempts         >  fewer
 *   4. a full tie keeps the FIRST SEEN — arrival order is the only remaining signal and it is stable.
 *
 * Pure: the caller supplies the facts (claimed set, park clocks) so this module reads no state and can be fenced alone
 * (`server/tests/unit/b-rtb-promotion-retry-storm.test.ts` section 10).
 *
 * ⚠️ Recorded interaction (Langston gate B): the survivor can now be the OLDER plan of the pair. `queuedAt` is also the
 * stale-plan limit's input (B-ENTRY-GATE P11, `plan-age-limit.ts`) — harmless while that limit is unseeded (OFF), live the
 * moment a value is seeded.
 */
export interface SurvivorFacts {
  held: boolean;
  parked: boolean;
  promotionAttempts: number;
}

export type SurvivorRank = readonly [held: number, parked: number, attempts: number];

export function survivorRank(f: SurvivorFacts): SurvivorRank {
  const attempts = Number.isFinite(f.promotionAttempts) ? f.promotionAttempts : 0;
  return [f.held ? 1 : 0, f.parked ? 1 : 0, attempts];
}

/** True only when `challenger` is STRICTLY better than `incumbent` on the first key that differs. A tie is false. */
export function isBetterSurvivor(challenger: SurvivorRank, incumbent: SurvivorRank): boolean {
  for (let i = 0; i < challenger.length; i++) {
    if (challenger[i] !== incumbent[i]) return challenger[i] > incumbent[i];
  }
  return false;
}

/**
 * One survivor per key, walking `items` in arrival order: a later item replaces the incumbent only when it is strictly
 * better, so a full tie keeps the first seen.
 */
export function chooseSurvivors<T>(items: readonly T[], keyOf: (t: T) => string, factsOf: (t: T) => SurvivorFacts): Map<string, T> {
  const out = new Map<string, T>();
  for (const item of items) {
    const key = keyOf(item);
    const current = out.get(key);
    if (current === undefined || isBetterSurvivor(survivorRank(factsOf(item)), survivorRank(factsOf(current)))) {
      out.set(key, item);
    }
  }
  return out;
}
