/**
 * B-EPOCH-PARITY-FENCE P7.6 — the migration-side static fence for the calibration-epoch boundary ledger.
 *
 * THE RULE: every forward migration that writes a `calibration_epoch` row of `module_constants` must also insert into
 * `calibration_epoch_boundaries`, so each bump carries its own dated ledger row. The sixteen files that predate the
 * ledger are a FROZEN list (pre-audit A7.1: the seed, twelve writers, three files that mention the epoch and write
 * nothing to it); the ledger back-fill (P7.3) records them instead.
 *
 * THE SUBJECT IS DERIVED: every forward `.sql` under drizzle/migrations is read; nothing is listed by name except the
 * frozen pre-ledger set and the reviewed non-writer exceptions, and both are compared against what the derivation finds.
 *
 * REACH, STATED:
 *   - It reads migration FILES. A hand UPDATE on the database never passes through a file and is invisible here —
 *     4 of the 20 recorded bumps were exactly that (pre-audit F-1). The boot ledger check (P7.4/P7.5,
 *     startup/calibration-epoch-ledger-check.ts) is the detector for that class.
 *   - The writer pattern is statement-level text: an INSERT or UPDATE of module_constants whose statement text (up to
 *     the next `;`) carries the literal 'calibration_epoch'. A write that builds the module name at run time
 *     (EXECUTE format(...), a parameter) does not match it. To keep that blind spot from passing silently, any file that
 *     names both `module_constants` and the literal 'calibration_epoch' but is NOT classified a writer must be a
 *     reviewed exception below — a new one fails until someone reads it.
 *   - It checks that a ledger INSERT is present, not that the inserted row is right; P7.4's linkage check (in the
 *     back-fill migration and at boot) proves the chain reconciles to the live values.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const MIGRATIONS = join(__dirname, '..', '..', '..', 'drizzle', 'migrations');
const LEDGER_FILE = '2026-12-07-b-epoch-parity-fence-a.sql';

/** The sixteen forward files that predate the ledger (pre-audit A7.1), FROZEN. */
const PRE_LEDGER_WRITERS = [
  '2026-06-10-item4-step2-calibration-epoch.sql', // the seed
  '2026-06-11c-b5-amr-body.sql',
  '2026-06-12a-b5-evgap-units-epoch.sql',
  '2026-09-02-fg2-obj5c-vts-epoch-bump.sql',
  '2026-09-03-b-xstock-feed-sanity.sql',
  '2026-09-11-b-xstock-fee-contract.sql',
  '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql',
  '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql',
  '2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch.sql',
  '2026-09-30-b-price-side-8a-p4c-inc3.sql',
  '2026-10-17-b-xstock-bid-trigger-reland-incb-epoch.sql',
  '2026-11-07-b-price-side-kd19-vts-epoch.sql',
  '2026-11-08-b-price-side-1250-xstock-epoch.sql',
];
const PRE_LEDGER_NON_WRITERS = [
  '2026-09-21-b-reach-baseline-adjust-geometry-baseline.sql', // names the stamp in a comment only
  '2026-12-06-b-netev-refusal-instrument.sql',                // a calibration_epoch COLUMN on another table
  '2026-12-06-b-netev-refusal-outcome.sql',                   // the same column, checked by name
];

/**
 * Reviewed exceptions: files naming both module_constants and the literal 'calibration_epoch' that are NOT epoch
 * writers. Each was read:
 *   - the two netev files: the literal is a column name in a pg_attribute check, and their module_constants write is
 *     a different module;
 *   - the ledger back-fill: it only SELECTs the calibration_epoch rows, to prove the chain reconciles to them (P7.4).
 */
const REVIEWED_NON_WRITER_MENTIONS = [
  '2026-12-06-b-netev-refusal-instrument.sql',
  '2026-12-06-b-netev-refusal-outcome.sql',
  LEDGER_FILE,
];

const stripComments = (sql: string) =>
  sql.replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/--.*$/, '')).join('\n');

const WRITES_EPOCH = /(INSERT\s+INTO|UPDATE)\s+(public\.)?module_constants\b[^;]*'calibration_epoch'/i;
const WRITES_LEDGER = /INSERT\s+INTO\s+(public\.)?calibration_epoch_boundaries\b/i;
const NAMES_BOTH = (s: string) => /\bmodule_constants\b/.test(s) && /'calibration_epoch'/.test(s);

export function classify(sql: string) {
  const s = stripComments(sql);
  return { writesEpoch: WRITES_EPOCH.test(s), writesLedger: WRITES_LEDGER.test(s), namesBoth: NAMES_BOTH(s) };
}

function forwardFiles(): Array<{ name: string; sql: string }> {
  return readdirSync(MIGRATIONS)
    .filter((n) => n.endsWith('.sql') && !n.endsWith('-rollback.sql'))
    .sort()
    .map((name) => ({ name, sql: readFileSync(join(MIGRATIONS, name), 'utf8') }));
}

describe('B-EPOCH-PARITY-FENCE P7.6 — every epoch-writing migration writes the ledger', () => {
  it('positive control: the walk finds migrations and the ledger file', () => {
    const names = forwardFiles().map((f) => f.name);
    expect(names.length).toBeGreaterThan(100);
    expect(names).toContain(LEDGER_FILE);
  });

  it('the predicate, on known text: a bump without a ledger row is a writer that fails; with one it passes', () => {
    const bump = "UPDATE module_constants SET value = to_jsonb(2) WHERE module_name = 'calibration_epoch' AND constant_name = 'vts';";
    expect(classify(bump)).toMatchObject({ writesEpoch: true, writesLedger: false });
    expect(classify(`${bump}\nINSERT INTO calibration_epoch_boundaries (source) VALUES ('vts');`))
      .toMatchObject({ writesEpoch: true, writesLedger: true });
    expect(classify(`-- ${bump}`).writesEpoch).toBe(false); // a commented-out bump is not a write
  });

  it('★ the frozen pre-ledger list is EXACTLY the derived set of files mentioning the epoch before the ledger', () => {
    const derived = forwardFiles()
      .filter((f) => f.name < LEDGER_FILE && /calibration_epoch/.test(f.sql))
      .map((f) => f.name);
    expect(derived).toEqual([...PRE_LEDGER_WRITERS, ...PRE_LEDGER_NON_WRITERS].sort());
  });

  it('the predicate classifies the frozen list as A7.1 does: thirteen writers, three non-writers', () => {
    const byName = new Map(forwardFiles().map((f) => [f.name, classify(f.sql)]));
    expect(PRE_LEDGER_WRITERS.filter((n) => !byName.get(n)?.writesEpoch)).toEqual([]);
    expect(PRE_LEDGER_NON_WRITERS.filter((n) => byName.get(n)?.writesEpoch)).toEqual([]);
  });

  it('★ every epoch-writing migration outside the frozen list inserts a ledger row', () => {
    const frozen = new Set(PRE_LEDGER_WRITERS);
    const offenders = forwardFiles()
      .filter((f) => !frozen.has(f.name))
      .filter((f) => classify(f.sql).writesEpoch && !classify(f.sql).writesLedger)
      .map((f) => f.name);
    expect(offenders, `these migrations move a calibration epoch with no ledger row: ${offenders.join(', ')}`).toEqual([]);
  });

  it('★ a file naming module_constants and the epoch literal that the writer pattern misses is a reviewed exception', () => {
    const suspects = forwardFiles()
      .filter((f) => { const c = classify(f.sql); return c.namesBoth && !c.writesEpoch; })
      .map((f) => f.name);
    expect(suspects).toEqual([...REVIEWED_NON_WRITER_MENTIONS].sort());
  });

  it('the ledger file itself inserts the back-fill rows', () => {
    const ledger = forwardFiles().find((f) => f.name === LEDGER_FILE)!;
    expect(classify(ledger.sql).writesLedger).toBe(true);
  });
});

describe('B-EPOCH-PARITY-FENCE P7.6 — the database source CHECKs equal LearningSource', () => {
  const learningSources = () => {
    const src = readFileSync(join(__dirname, '..', '..', 'core', 'metrics', 'outcome-feedback-store.ts'), 'utf8');
    const m = src.match(/export type LearningSource\s*=\s*([^;]+);/);
    expect(m, 'LearningSource declaration not found').not.toBeNull();
    return [...m![1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]).sort();
  };
  const checkList = (constraint: string) => {
    const sql = stripComments(readFileSync(join(MIGRATIONS, LEDGER_FILE), 'utf8'));
    const m = sql.match(new RegExp(`${constraint}\\s+CHECK\\s*\\(\\s*\\w+\\s+IN\\s*\\(([^)]*)\\)`));
    expect(m, `${constraint} not found in ${LEDGER_FILE}`).not.toBeNull();
    return [...m![1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]).sort();
  };

  it('positive control: LearningSource parses to three sources', () => {
    expect(learningSources()).toHaveLength(3);
  });

  it.each(['calibration_epoch_boundaries_source_check', 'vts_open_trades_calibration_source_check'])(
    '%s lists exactly the LearningSource values',
    (constraint) => {
      expect(checkList(constraint)).toEqual(learningSources());
    },
  );
});
