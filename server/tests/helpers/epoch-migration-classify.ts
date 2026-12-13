/**
 * The ONE predicate set the two calibration-epoch migration fences share (B-ROLLBACK-EPOCH-FORWARD P3).
 *
 *   - server/tests/unit/b-epoch-parity-fence-migrations.test.ts  — row 99's FORWARD fence (every epoch write has a ledger row)
 *   - server/tests/unit/b-rollback-epoch-forward-fence.test.ts    — row 121's ROLLBACK fence (no rollback moves an epoch backward)
 *
 * It lives in a helper, not in either test file, because importing one test file from another would register the
 * first file's describe blocks inside the second and run them twice.
 *
 * WHAT IS MATCHED, STATED: statement-level text after `--` comments are stripped. An epoch write is an INSERT, UPDATE or
 * DELETE of module_constants whose text up to the next `;` carries the literal 'calibration_epoch' — the VALUE of
 * module_name, never the bare word, so a `calibration_epoch` COLUMN on another table, or the ledger table
 * `calibration_epoch_boundaries`, is not an epoch write. A write that builds the module name at run time (EXECUTE
 * format(...), a parameter) does not match; row 99's reviewed-exception arm exists to catch that blind spot.
 */
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

export const MIGRATIONS = join(__dirname, '..', '..', '..', 'drizzle', 'migrations');

export const stripComments = (sql: string) =>
  sql.replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/--.*$/, '')).join('\n');

/** Blank every single-quoted literal, so a minus inside a name ('b-price-side-8a-…') is not read as arithmetic. */
export const stripStrings = (sql: string) => sql.replace(/'(?:[^']|'')*'/g, "''");

// ★ DELETE added by row 121 (Langston FINDING-2): a DELETE of an epoch row is a backward move — the cell falls back to
// the wildcard — and row 99's pattern could not see it. The forward population was checked before widening: no
// forward file puts the literal between a module_constants DELETE and the next `;` (pre-audit §5 P3).
export const WRITES_EPOCH = /(INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+(public\.)?module_constants\b[^;]*'calibration_epoch'/i;
export const WRITES_LEDGER = /INSERT\s+INTO\s+(public\.)?calibration_epoch_boundaries\b/i;
const NAMES_BOTH = (s: string) => /\bmodule_constants\b/.test(s) && /'calibration_epoch'/.test(s);

export function classify(sql: string) {
  const s = stripComments(sql);
  return { writesEpoch: WRITES_EPOCH.test(s), writesLedger: WRITES_LEDGER.test(s), namesBoth: NAMES_BOTH(s) };
}

/**
 * A reversal file. Two naming forms exist: 159 `-rollback.sql` and 4 `.rollback.sql` (pre-audit A3). Row 99's walk
 * used to exclude only the first, so it read the four dot-named files as FORWARD migrations — harmless while none
 * mentions the epoch, and wrong. Both fences now use this one predicate, so no file sits in both populations or neither.
 */
export const isRollbackName = (name: string) => name.endsWith('rollback.sql');

export function migrationFiles(): Array<{ name: string; sql: string }> {
  return readdirSync(MIGRATIONS)
    .filter((n) => n.endsWith('.sql'))
    .sort()
    .map((name) => ({ name, sql: readFileSync(join(MIGRATIONS, name), 'utf8') }));
}

export const forwardFiles = () => migrationFiles().filter((f) => !isRollbackName(f.name));
export const rollbackFiles = () => migrationFiles().filter((f) => isRollbackName(f.name));
