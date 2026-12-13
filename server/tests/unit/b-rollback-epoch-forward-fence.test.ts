/**
 * B-ROLLBACK-EPOCH-FORWARD P3 — the static fence over every hand-run rollback file.
 *
 * THE RULE (ADJUSTMENT_FRAMEWORK, CALIBRATION EPOCHS rule 9): a calibration epoch only ever moves FORWARD. Reverting a
 * migration that bumped one is itself a bump: +1, never -1, never a deleted epoch row (the cell would fall back to the
 * wildcard), with a ledger row of its own. A rollback that moves an epoch must also refuse when it does not own the
 * cell (RAISE), and must delete the forward file's `_migrations` row so a re-apply runs.
 *
 * THE SUBJECT IS DERIVED: every `*rollback.sql` under drizzle/migrations is read (both naming forms, pre-audit A3).
 * The populations below are asserted BY NAME against what the walk finds, so a new rollback that mentions the epoch,
 * or a new keyed module_constants delete, fails until someone reads it and adds it.
 *
 * THE SIX ARMS (pre-audit §5 P3):
 *   (a) an epoch write in a rollback is an UPDATE that adds 1, with no subtraction anywhere in the statement;
 *   (b) no rollback DELETEs a calibration_epoch row;
 *   (c) an epoch-moving rollback contains RAISE EXCEPTION (its ownership and before-image guards);
 *   (d) an epoch-moving rollback inserts its own ledger row — except the seven listed in PENDING_LEDGER_INSERT, whose
 *       inserts arrive in commit 2 (P7) once the ledger's basis CHECK admits 'operator-run';
 *   (e) a rollback that DELETEs or UPDATEs module_constants keyed on `updated_by` carries a row-count check that can
 *       RAISE, or is LISTED below as a reviewed pre-existing file (pre-audit A4);
 *   (f) an epoch-moving rollback deletes its forward file's `_migrations` row.
 *
 * REACH, STATED:
 *   - It reads FILES. A rollback typed by hand into a database session never passes through here.
 *   - The walk (`migrationFiles`) is TOP-LEVEL ONLY: a non-recursive readdir of drizzle/migrations, the same reach as
 *     the runner (`scripts/db-migrate.ts`). Files in a subdirectory are NOT graded by the arms below. The subdirectory
 *     arm covers them instead: the set of subdirectories is pinned by name (today exactly `held/`, which holds one
 *     reversal file parked there on purpose), and every file under one must name neither `module_constants` nor
 *     `calibration_epoch`. A new subdirectory, or an epoch-touching file in one, fails until someone reads it
 *     (Langston Step 4 re-review, 2026-12-13).
 *   - Every check is statement text after `--` comments are stripped. Arm (a) also blanks string literals, so a
 *     hyphen inside a name ('b-price-side-…') is not read as subtraction. A write that builds the module name at run
 *     time (EXECUTE format(...)) does not match the epoch pattern; the epoch-mention population below is the net for
 *     that — every rollback that names the epoch at all is listed and was read.
 *   - Arm (e) proves the file RAISEs and that a count over module_constants names the SAME module_name literal as
 *     each keyed write (Langston Step 4 C-2). It does not prove the count's other predicates match the write's, nor
 *     that the RAISE sits on that count, nor a count built at run time; a GET DIAGNOSTICS ROW_COUNT check names no
 *     module and is not admitted. The five files it admits were read by hand (pre-audit A4 for the four pre-existing):
 *     each counts its keyed rows, or a wider set on the same module, and raises on any remainder.
 *   - Arm (d) proves a ledger INSERT is present, not that the inserted row is right; the ledger's own CHECKs
 *     (from = to - 1 for a bump, deploy_sha only on a runner row) and the boot ledger check carry that.
 *
 * THE FORWARD BUMPS WITH NO ROLLBACK FILE AT ALL (P4) — reverting any of these means writing a new rollback, which
 * this fence then grades:
 *   - 2026-06-10-item4-step2-calibration-epoch.sql   (the seed — never reverted: rule 9 forbids deleting the rows)
 *   - 2026-06-11c-b5-amr-body.sql
 *   - 2026-06-12a-b5-evgap-units-epoch.sql
 *   - 2026-09-02-fg2-obj5c-vts-epoch-bump.sql
 */
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import {
  MIGRATIONS, WRITES_EPOCH, WRITES_LEDGER, classify, isRollbackName, migrationFiles, rollbackFiles, stripComments,
  stripStrings,
} from '../helpers/epoch-migration-classify';

/** A reversal file under a name `isRollbackName` does not recognise. */
const ODD_NAME = /(revert|revers|undo|[-_.]down)/i;

/** The subdirectories of drizzle/migrations, by name. The walk does not enter them; the subdirectory arm does. */
const MIGRATION_SUBDIRS = ['held'];

/**
 * The rollback population, read from disk ONCE for the whole file. Each test used to call rollbackFiles() itself —
 * some inside a loop — and ~165 file reads per call ran a slow pass past vitest's 5-second
 * timeout (measured: 1 of 5 local runs, 2026-12-13). The files cannot change during a run, so one read is the same
 * population every test was already reading.
 */
let rollbackCache: ReturnType<typeof rollbackFiles> | undefined;
const rollbacks = () => (rollbackCache ??= rollbackFiles());

const TOUCHES_EPOCH_OR_CONSTANTS = (sql: string) => /module_constants|calibration_epoch/i.test(stripComments(sql));

/** Every rollback that mentions the epoch at all (any spelling), read by hand. */
const EPOCH_MENTION_ROLLBACKS = [
  '2026-09-03-b-xstock-feed-sanity-rollback.sql',
  '2026-09-11-b-xstock-fee-contract-rollback.sql',
  '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql',
  '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch-rollback.sql',
  '2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch-rollback.sql',
  '2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql',
  '2026-10-17-b-xstock-bid-trigger-reland-incb-epoch-rollback.sql',
  '2026-11-07-b-price-side-kd19-vts-epoch-rollback.sql',
  '2026-11-08-b-price-side-1250-xstock-epoch-rollback.sql',
  '2026-12-06-b-netev-refusal-instrument-rollback.sql',          // a calibration_epoch COLUMN, dropped
  '2026-12-07-b-epoch-parity-fence-a-rollback.sql',              // drops the ledger table and the stamp columns
  '2026-12-07-b-epoch-parity-fence-a2-shadow-source-rollback.sql', // filters on the stamp column
];

/** The nine that move an epoch: every epoch-mention rollback above except the last three. */
const EPOCH_MOVING_ROLLBACKS = EPOCH_MENTION_ROLLBACKS.slice(0, 9);

/**
 * Epoch-moving rollbacks whose ledger INSERT arrives in commit 2 (P7). They already bump forward (+1); the ledger's
 * deployed_at_basis CHECK has no 'operator-run' yet, so their INSERT cannot be written until P7 widens it.
 * ⛔ COMMIT 2 EMPTIES THIS LIST. The test below fails if a listed file starts writing the ledger, so it cannot go stale.
 */
const PENDING_LEDGER_INSERT = [
  '2026-09-11-b-xstock-fee-contract-rollback.sql',
  '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql',
  '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch-rollback.sql',
  '2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch-rollback.sql',
  '2026-10-17-b-xstock-bid-trigger-reland-incb-epoch-rollback.sql',
  '2026-11-07-b-price-side-kd19-vts-epoch-rollback.sql',
  '2026-11-08-b-price-side-1250-xstock-epoch-rollback.sql',
];

/**
 * Arm (e) LISTED — pre-existing rollbacks with an updated_by-keyed module_constants DELETE and no row-count check
 * (pre-audit A4). Read and left as they are: none touches an epoch, and each removes only rows its own forward file
 * stamped. A NEW keyed delete is not admitted by adding it here without that read.
 */
const KEYED_WRITE_LISTED = [
  '2026-04-23-b65-2-rollback.sql',
  '2026-05-05-b72-lever-sweep-rollback.sql',
  '2026-05-08-b79-tec-per-class-be-rows-rollback.sql',
  '2026-05-11-b79-0m-a-xstock-regime-classifier-seeds-rollback.sql',
  '2026-05-11-b79-0m-a-xstock-strategy-gates-seeds-rollback.sql',
  '2026-05-11-b79-0m-b-xstock-tec-enable-rollback.sql',
  '2026-05-24-b79-0n-strategy-per-class-rollback.sql',
  '2026-05-25-b79-0n-confidence-chain-per-class-seed-rollback.sql',
  '2026-06-06-b5-w21-max-holding-ms-rollback.sql',
  '2026-06-11-b45-fee-model-tier1-rollback.sql',
  '2026-06-16-p19-b5c-qd-probe-history-rollback.sql',
  '2026-06-20-reorg-b2-per-class-roi-target-rollback.sql',
  '2026-07-05-p19-b8-2-balance-policy.rollback.sql',
  '2026-07-14-p19-b8-5-strategy-gates-crypto-seed.rollback.sql',
  '2026-07-15-p19-b8-5-exploration-lane.rollback.sql',
  '2026-07-15-p19-b8-6-maker-target-exits-rollback.sql',
  '2026-09-11-b-ohlc-frame-guard-rollback.sql',
  '2026-10-07-b-venue-quiet-alerting-rollback.sql',
  '2026-10-10-b-xstock-bid-trigger-reland-inca-rollback.sql',
  '2026-10-11-b-price-staleness-bound-rollback.sql',
  '2026-10-16-b-xstock-bid-trigger-reland-obj6-rollback.sql',
  '2026-11-04-b-crypto-feed-watchdog-rollback.sql',
  '2026-11-05-b-entry-gate-inc-b-rollback.sql',
  '2026-11-05-b-entry-gate-rollback.sql',
  '2026-11-05-b-xstock-correlation-collect-rollback.sql',
  '2026-11-05-b-xstock-dbs-to-strategies-rollback.sql',
  '2026-11-20-b-entry-gate-inc-c-rollback.sql',
  '2026-11-20-b-entry-gate-xstock-price-age-rollback.sql',
  '2026-11-22-b-universe-refresh-acts-rollback.sql',
];

/** Statements of the file, comments stripped, split on `;`. */
const statements = (sql: string) => stripComments(sql).split(';');

/** The forward file a rollback reverts: both naming forms map to `<stem>.sql`. */
const forwardNameOf = (rollbackName: string) => rollbackName.replace(/[-.]rollback\.sql$/, '.sql');

const KEYED_WRITE = /(DELETE\s+FROM|UPDATE)\s+(public\.)?module_constants\b/i;
const hasKeyedWrite = (sql: string) =>
  statements(sql).some((st) => KEYED_WRITE.test(st) && /\bWHERE\b[\s\S]*\bupdated_by\b/i.test(st));
/** The module_name literals a statement names (`module_name = 'x'` or `module_name IN ('x', 'y')`). */
const moduleNamesOf = (st: string): string[] => {
  const out: string[] = [];
  for (const m of st.matchAll(/\bmodule_name\s*=\s*'([^']+)'/gi)) out.push(m[1]);
  for (const m of st.matchAll(/\bmodule_name\s+IN\s*\(([^)]*)\)/gi)) for (const q of m[1].matchAll(/'([^']+)'/g)) out.push(q[1]);
  return out;
};
/**
 * Arm (e)'s count check, keyed to the write (Langston Step 4 C-2): the file RAISEs, and EVERY module_name literal of
 * EVERY updated_by-keyed module_constants write is named again by a `count(` over module_constants in one statement.
 * A count over some other key (an epoch guard, another module) no longer satisfies it. A keyed write naming no
 * module_name literal can never be satisfied, so it lands in the unchecked set.
 */
const hasCountCheck = (sql: string) => {
  if (!/RAISE\s+EXCEPTION/i.test(stripComments(sql))) return false;
  const sts = statements(sql);
  const keyed = sts.filter((st) => KEYED_WRITE.test(st) && /\bWHERE\b[\s\S]*\bupdated_by\b/i.test(st));
  const counts = sts.filter((st) => /\bcount\s*\(/i.test(st) && /\bmodule_constants\b/i.test(st));
  return keyed.every((st) => {
    const mods = moduleNamesOf(st);
    return mods.length > 0 && mods.every((m) => counts.some((c) => moduleNamesOf(c).includes(m)));
  });
};

/**
 * The arms an epoch-moving rollback breaks, as letters. Pure, so the known-text controls below exercise the very
 * function the population tests use.
 */
export function epochArmViolations(name: string, sql: string, pendingLedger: readonly string[]): string[] {
  const out: string[] = [];
  const epochStmts = statements(sql).map((st) => `${st};`).filter((st) => WRITES_EPOCH.test(st));
  const blank = (st: string) => stripStrings(st);
  if (epochStmts.some((st) => !/^\s*UPDATE\b/i.test(st) && !/^\s*DELETE\b/i.test(st))) out.push('a'); // an INSERT
  if (epochStmts.some((st) => /^\s*UPDATE\b/i.test(st) && (!/\+\s*1\b/.test(blank(st)) || /-/.test(blank(st))))) out.push('a');
  if (epochStmts.some((st) => /^\s*DELETE\b/i.test(st))) out.push('b');
  const s = stripComments(sql);
  if (!/RAISE\s+EXCEPTION/i.test(s)) out.push('c');
  if (!WRITES_LEDGER.test(s) && !pendingLedger.includes(name)) out.push('d');
  const fwd = forwardNameOf(name).replace(/\./g, '\\.');
  if (!new RegExp(`DELETE\\s+FROM\\s+(public\\.)?_migrations\\s+WHERE\\s+name\\s*=\\s*'${fwd}'`, 'i').test(s)) out.push('f');
  return [...new Set(out)];
}

describe('B-ROLLBACK-EPOCH-FORWARD P3 — the rollback population', () => {
  // B-OPEN-REFUSAL-DURABLE-ROW (#1083) +2: 2026-12-07-b-open-refusal-enum-rollback.sql and
  // 2026-12-07-b-open-refusal-durable-row-rollback.sql — neither names the epoch nor writes module_constants on updated_by.
  // A FLOOR plus NAMED members, not an exact count. The exact count (161 + 4 = 165 at commit 1) went red the first
  // time another batch added an ordinary rollback (B-VTS-REPLAY-GAPS, 2026-12-13, two files that never name the
  // epoch) — a positive control on the walk must not fail on every other session's migration. What it proves is
  // unchanged: the walk sees both naming forms, and a walk that shrinks below the population it was proved on fails.
  // A NEW epoch-touching rollback is still caught, by the exact hand-read sets below, which is where that gate lives.
  it('positive control: the walk finds both naming forms (floor 161 + 4, and named members of each)', () => {
    const names = rollbacks().map((f) => f.name);
    expect(names.filter((n) => n.endsWith('-rollback.sql')).length).toBeGreaterThanOrEqual(161);
    expect(names.filter((n) => n.endsWith('.rollback.sql')).length).toBeGreaterThanOrEqual(4);
    for (const n of [
      '2026-07-05-p19-b8-2-balance-policy.rollback.sql',
      '2026-07-13-p19-b8-5b-provenance-scalars.rollback.sql',
      '2026-07-14-p19-b8-5-strategy-gates-crypto-seed.rollback.sql',
      '2026-07-15-p19-b8-5-exploration-lane.rollback.sql',
      '2026-09-03-b-xstock-feed-sanity-rollback.sql',
    ]) expect(names, `the walk does not see ${n}`).toContain(n);
  });

  it('no reversal file hides under another name (revert / revers* / undo / down)', () => {
    // `revers` added after Langston's re-review: the repo's own reversal file is named `…-cutover-reversal.sql`, and
    // the old pattern did not match it. `restore` is deliberately NOT in the pattern: a forward file restores columns.
    expect(ODD_NAME.test('2026-11-08-b-db-size-relief-cutover-reversal.sql')).toBe(true);   // known-positive control
    expect(ODD_NAME.test('2026-11-05-b-close-writer-costs-restore-columns.sql')).toBe(false);
    const odd = migrationFiles().map((f) => f.name).filter((n) => !isRollbackName(n) && ODD_NAME.test(n));
    expect(odd).toEqual([]);
  });

  it('★ subdirectories: exactly the named set, and no file in one touches module_constants or the epoch', () => {
    const subdirs = readdirSync(MIGRATIONS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
    expect(subdirs).toEqual([...MIGRATION_SUBDIRS].sort());
    const nested: Array<{ path: string; sql: string }> = [];
    const walk = (dir: string, rel: string) => {
      for (const d of readdirSync(dir, { withFileTypes: true })) {
        if (d.isDirectory()) walk(join(dir, d.name), `${rel}/${d.name}`);
        else nested.push({ path: `${rel}/${d.name}`, sql: readFileSync(join(dir, d.name), 'utf8') });
      }
    };
    for (const sd of subdirs) walk(join(MIGRATIONS, sd), sd);
    expect(nested.map((f) => f.path)).toEqual(['held/2026-11-08-b-db-size-relief-cutover-reversal.sql']);
    // positive control: the predicate returns true on a top-level rollback known to touch both
    const control = rollbacks().find((f) => f.name === '2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql')!;
    expect(TOUCHES_EPOCH_OR_CONSTANTS(control.sql)).toBe(true);
    expect(nested.filter((f) => TOUCHES_EPOCH_OR_CONSTANTS(f.sql)).map((f) => f.path)).toEqual([]);
  });

  it('★ the epoch-mention set is EXACTLY the twelve read by hand', () => {
    const derived = rollbacks().filter((f) => /calibration_epoch/i.test(stripComments(f.sql))).map((f) => f.name);
    expect(derived).toEqual([...EPOCH_MENTION_ROLLBACKS].sort());
  });

  it('★ the epoch-moving set is EXACTLY the nine (the other three name the epoch and move none)', () => {
    const derived = rollbacks().filter((f) => classify(f.sql).writesEpoch).map((f) => f.name);
    expect(derived).toEqual([...EPOCH_MOVING_ROLLBACKS].sort());
  });
});

describe('B-ROLLBACK-EPOCH-FORWARD P3 — arms (a)-(d), (f) on every epoch-moving rollback', () => {
  it.each(EPOCH_MOVING_ROLLBACKS)('%s moves the epoch forward only, guarded, with its _migrations delete', (name) => {
    const f = rollbacks().find((x) => x.name === name)!;
    expect(f, `${name} not found`).toBeDefined();
    expect(epochArmViolations(name, f.sql, PENDING_LEDGER_INSERT)).toEqual([]);
  });

  it('PENDING_LEDGER_INSERT is exactly the seven, and none of them writes the ledger yet (commit 2 empties it)', () => {
    expect(PENDING_LEDGER_INSERT).toHaveLength(7);
    expect(PENDING_LEDGER_INSERT.every((n) => EPOCH_MOVING_ROLLBACKS.includes(n))).toBe(true);
    const writing = rollbacks().filter((f) => PENDING_LEDGER_INSERT.includes(f.name) && classify(f.sql).writesLedger);
    expect(writing.map((f) => f.name), 'these now write the ledger — remove them from PENDING_LEDGER_INSERT').toEqual([]);
  });

  it('the two rewritten rollbacks write the ledger themselves (not pending)', () => {
    for (const n of ['2026-09-03-b-xstock-feed-sanity-rollback.sql', '2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql']) {
      expect(PENDING_LEDGER_INSERT).not.toContain(n);
      expect(classify(rollbacks().find((f) => f.name === n)!.sql).writesLedger).toBe(true);
    }
  });
});

describe('B-ROLLBACK-EPOCH-FORWARD P3 — arm (e), keyed module_constants writes', () => {
  it('★ every rollback with an updated_by-keyed module_constants write has a count check, or is LISTED', () => {
    const unchecked = rollbacks().filter((f) => hasKeyedWrite(f.sql) && !hasCountCheck(f.sql)).map((f) => f.name);
    expect(unchecked).toEqual([...KEYED_WRITE_LISTED].sort());
  });

  it('positive control: the keyed-write population is 34 files, 29 LISTED + 5 with a count check', () => {
    const keyed = rollbacks().filter((f) => hasKeyedWrite(f.sql));
    expect(keyed).toHaveLength(34);
    expect(keyed.filter((f) => hasCountCheck(f.sql)).map((f) => f.name)).toEqual([
      '2026-05-26-b79-0n-scoring-perclass-seed-rollback.sql',
      '2026-05-26-b79-0n-tec-perclass-seed-rollback.sql',
      '2026-05-27-b79-0n-rtb-phase1-rollback.sql',
      '2026-09-13-b-geometry-reach-baseline-per-strategy-reach-rollback.sql',
      '2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql',
    ]);
  });
});

describe('B-ROLLBACK-EPOCH-FORWARD P3 — the arms on known text (each control must fire)', () => {
  const N = '2099-01-01-x-rollback.sql';
  const ok = [
    'DO $$ BEGIN IF 1 <> 1 THEN RAISE EXCEPTION \'x\'; END IF; END $$;',
    "UPDATE module_constants SET value = to_jsonb((value)::text::numeric + 1), updated_by = 'x-rollback' WHERE module_name = 'calibration_epoch';",
    'INSERT INTO calibration_epoch_boundaries (source) VALUES (\'vts\');',
    "DELETE FROM _migrations WHERE name = '2099-01-01-x.sql';",
  ];
  const sql = (parts: string[]) => parts.join('\n');

  it('a correct rollback breaks no arm', () => {
    expect(epochArmViolations(N, sql(ok), [])).toEqual([]);
  });
  it('(a) a decrement fires — the shape both pre-P2 files had', () => {
    const bad = [...ok];
    bad[1] = "UPDATE module_constants SET value = to_jsonb((value)::text::numeric - 1) WHERE module_name = 'calibration_epoch';";
    expect(epochArmViolations(N, sql(bad), [])).toContain('a');
  });
  it('(a) a hyphen inside a string literal does NOT fire', () => {
    const v = [...ok];
    v[1] = "UPDATE module_constants SET value = to_jsonb((value)::text::numeric + 1), updated_by = 'b-price-side-8a' WHERE module_name = 'calibration_epoch';";
    expect(epochArmViolations(N, sql(v), [])).toEqual([]);
  });
  it('(a) an INSERT of an epoch row fires', () => {
    const bad = [...ok];
    bad[1] = "INSERT INTO module_constants (module_name, value) VALUES ('calibration_epoch', '3');";
    expect(epochArmViolations(N, sql(bad), [])).toContain('a');
  });
  it('(b) deleting an epoch row fires', () => {
    const bad = [...ok];
    bad[1] = "DELETE FROM module_constants WHERE module_name = 'calibration_epoch' AND constant_name = 'vts';";
    expect(epochArmViolations(N, sql(bad), [])).toContain('b');
  });
  it('(c) no RAISE fires', () => {
    expect(epochArmViolations(N, sql(ok.slice(1)), [])).toContain('c');
  });
  it('(d) no ledger row fires, and listing it as pending silences only (d)', () => {
    const bad = ok.filter((_, i) => i !== 2);
    expect(epochArmViolations(N, sql(bad), [])).toEqual(['d']);
    expect(epochArmViolations(N, sql(bad), [N])).toEqual([]);
  });
  it('(f) a missing or wrong-file _migrations delete fires; the dot naming form maps to the same forward file', () => {
    expect(epochArmViolations(N, sql(ok.slice(0, 3)), [])).toContain('f');
    const wrong = [...ok];
    wrong[3] = "DELETE FROM _migrations WHERE name = '2099-01-01-y.sql';";
    expect(epochArmViolations(N, sql(wrong), [])).toContain('f');
    expect(epochArmViolations('2099-01-01-x.rollback.sql', sql(ok), [])).toEqual([]);
  });
  it('a commented-out decrement is not a write', () => {
    const v = [...ok, "-- UPDATE module_constants SET value = to_jsonb((value)::text::numeric - 1) WHERE module_name = 'calibration_epoch';"];
    expect(epochArmViolations(N, sql(v), [])).toEqual([]);
  });
  it('(e) a keyed delete without a count is caught; with count + RAISE it passes', () => {
    const del = "DELETE FROM module_constants WHERE module_name = 'm' AND updated_by = 'x';";
    expect(hasKeyedWrite(del) && !hasCountCheck(del)).toBe(true);
    const checked = `${del}\nDO $$ DECLARE n int; BEGIN SELECT count(*) INTO n FROM module_constants WHERE module_name = 'm'; IF n > 0 THEN RAISE EXCEPTION 'left'; END IF; END $$;`;
    expect(hasCountCheck(checked)).toBe(true);
    expect(hasKeyedWrite("DELETE FROM module_constants WHERE module_name = 'm';")).toBe(false); // not keyed on updated_by
  });
  it('(e) C-2: a count on another key does NOT satisfy it — the shape f2 passed on before the fold', () => {
    const del = "DELETE FROM module_constants WHERE module_name = 'm' AND updated_by = 'x';";
    const guard = "DO $$ DECLARE n int; BEGIN SELECT count(*) INTO n FROM module_constants WHERE module_name = 'calibration_epoch'; IF n <> 2 THEN RAISE EXCEPTION 'g'; END IF; END $$;";
    expect(hasCountCheck(`${del}\n${guard}`)).toBe(false);
    const otherTable = "DO $$ DECLARE n int; BEGIN SELECT count(*) INTO n FROM rtb_signals WHERE module_name = 'm'; IF n > 0 THEN RAISE EXCEPTION 'o'; END IF; END $$;";
    expect(hasCountCheck(`${del}\n${otherTable}`)).toBe(false);
    const noRaise = `${del}\nSELECT count(*) FROM module_constants WHERE module_name = 'm';`;
    expect(hasCountCheck(noRaise)).toBe(false);
  });
  it('(e) C-2: a write over two modules needs a count naming each; a write naming no module is never admitted', () => {
    const del = "DELETE FROM module_constants WHERE module_name IN ('m', 'n') AND updated_by = 'x';";
    const one = "DO $$ DECLARE k int; BEGIN SELECT count(*) INTO k FROM module_constants WHERE module_name = 'm'; IF k > 0 THEN RAISE EXCEPTION 'l'; END IF; END $$;";
    expect(hasCountCheck(`${del}\n${one}`)).toBe(false);
    const both = one.replace("module_name = 'm'", "module_name IN ('m', 'n')");
    expect(hasCountCheck(`${del}\n${both}`)).toBe(true);
    const bare = "DELETE FROM module_constants WHERE updated_by = 'x';";
    expect(hasCountCheck(`${bare}\n${one}`)).toBe(false);
  });
});
