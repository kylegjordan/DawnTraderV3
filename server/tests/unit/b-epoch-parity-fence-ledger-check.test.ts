/**
 * B-EPOCH-PARITY-FENCE P7.4 + P7.5: the boot linkage check and drift alert. Each break class is driven on its own and
 * the reconciled fixture is the control: it must return no breaks, so a break reported below is the mutation's doing.
 */
import { describe, expect, it, vi } from 'vitest';
import {
  checkCalibrationEpochLedger,
  findLedgerBreaks,
  LEDGER_ALERT_CLEARING,
  LEDGER_BLIND_DEDUPE_KEY,
  LEDGER_DRIFT_DEDUPE_KEY,
  type LedgerRow,
  type LiveEpochRow,
} from '../../startup/calibration-epoch-ledger-check.js';

const ledger = (): LedgerRow[] => [
  { source: 'vts', asset_class: '*', kind: 'creation', from_epoch: null, to_epoch: 1 },
  { source: 'vts', asset_class: '*', kind: 'bump', from_epoch: 1, to_epoch: 2 },
  { source: 'vts', asset_class: 'xstock_spot', kind: 'creation', from_epoch: null, to_epoch: 2 },
  { source: 'vts', asset_class: 'xstock_spot', kind: 'bump', from_epoch: 2, to_epoch: 3 },
  { source: 'paper_sim', asset_class: '*', kind: 'creation', from_epoch: null, to_epoch: 1 },
  // pg returns numeric as strings: the check must compare by value
  { source: 'live', asset_class: '*', kind: 'creation', from_epoch: null, to_epoch: '1' },
];
const S = { in_scope: true, scope: '*/*/*' } as const;
const live = (): LiveEpochRow[] => [
  { constant_name: 'vts', asset_class: '*', value: '2', ...S },
  { constant_name: 'vts', asset_class: 'xstock_spot', value: '3', ...S },
  { constant_name: 'paper_sim', asset_class: '*', value: '1', ...S },
  { constant_name: 'live', asset_class: '*', value: 1, ...S },
];
const notRetryable = () => false;

describe('findLedgerBreaks', () => {
  it('control: a reconciled ledger reports nothing', () => {
    expect(findLedgerBreaks(ledger(), live())).toEqual([]);
  });

  it('unledgered hand bump: live past the last to_epoch', () => {
    const l = live();
    l[1] = { ...l[1], value: '4' };
    expect(findLedgerBreaks(ledger(), l)).toEqual(['cell vts|xstock_spot: live value 4, ledger ends at 3']);
  });

  it('a live cell with no ledger rows, and a ledger cell with no live row', () => {
    const l = [...live(), { constant_name: 'paper_sim', asset_class: 'crypto_spot', value: '1', ...S }];
    expect(findLedgerBreaks(ledger(), l)).toEqual(['cell paper_sim|crypto_spot: live calibration_epoch row, no ledger rows']);
    const g = [...ledger(), { source: 'live', asset_class: 'xstock_spot', kind: 'creation', from_epoch: null, to_epoch: 1 }];
    expect(findLedgerBreaks(g, live())).toEqual(['cell live|xstock_spot: in the ledger, no live calibration_epoch row']);
  });

  it('first row is not a creation', () => {
    const g = ledger().filter((r) => !(r.source === 'paper_sim'));
    g.push({ source: 'paper_sim', asset_class: '*', kind: 'writer-unrecovered', from_epoch: 0, to_epoch: 1 });
    expect(findLedgerBreaks(g, live())).toEqual(["cell paper_sim|*: first row (to_epoch 1) is 'writer-unrecovered', not a creation"]);
  });

  it('a gap in the chain', () => {
    const g = ledger();
    g[3] = { ...g[3], from_epoch: 1 };
    expect(findLedgerBreaks(g, live())).toEqual(['cell vts|xstock_spot: row to_epoch 3 has from_epoch 1, prior to_epoch is 2']);
  });

  it('orders by to_epoch regardless of row order', () => {
    expect(findLedgerBreaks([...ledger()].reverse(), live())).toEqual([]);
  });

  it('R-1: an off-scope live row is its own break and does not overwrite the (*,*,*) cell', () => {
    // Placed AFTER the real cell and holding a different value: under the old last-write-wins map it replaced the
    // cell and produced "live value 9, ledger ends at 2" instead of naming the off-scope row.
    const l = [...live(), { constant_name: 'vts', asset_class: '*', value: '9', in_scope: false, scope: 'kraken/*/*' }];
    expect(findLedgerBreaks(ledger(), l)).toEqual(['cell vts|*: live calibration_epoch row off the (*,*,*) scope (kraken/*/*), value 9']);
    // ...and placed FIRST, it does not take the cell either.
    expect(findLedgerBreaks(ledger(), [l[4], ...live()])).toEqual(['cell vts|*: live calibration_epoch row off the (*,*,*) scope (kraken/*/*), value 9']);
  });

  it('R-1: a duplicate live cell is a break, not an overwrite; the cell is compared on its first row', () => {
    const l = [...live(), { constant_name: 'vts', asset_class: '*', value: '7', ...S }];
    expect(findLedgerBreaks(ledger(), l)).toEqual(['cell vts|*: 2 live calibration_epoch rows on the (*,*,*) scope, expected one']);
  });

  it('R-1: a duplicate ledger row (same cell, same to_epoch) is a break', () => {
    const g = [...ledger(), { source: 'vts', asset_class: '*', kind: 'bump', from_epoch: 1, to_epoch: 2 }];
    const out = findLedgerBreaks(g, live());
    expect(out).toContain('ledger vts|* to_epoch 2: 2 rows, expected one');
  });

  it('a fractional live value is its own break, not rounded', () => {
    const l = live();
    l[2] = { ...l[2], value: '1.5' };
    expect(findLedgerBreaks(ledger(), l)).toEqual(['cell paper_sim|*: live value 1.5 is not a whole number']);
  });
});

describe('checkCalibrationEpochLedger', () => {
  it('reconciled: no alert', async () => {
    const raiseAlert = vi.fn(async () => {});
    const out = await checkCalibrationEpochLedger({ readLedger: async () => ledger(), readLive: async () => live(), raiseAlert, isRetryable: notRetryable });
    expect(out).toEqual({ status: 'reconciled', cells: 4 });
    expect(raiseAlert).not.toHaveBeenCalled();
  });

  it('drift: one warning alert with the drift key, and it does not throw', async () => {
    const raiseAlert = vi.fn(async () => {});
    const l = live();
    l[0] = { ...l[0], value: '3' };
    const out = await checkCalibrationEpochLedger({ readLedger: async () => ledger(), readLive: async () => l, raiseAlert, isRetryable: notRetryable });
    expect(out.status).toBe('drift');
    expect(raiseAlert).toHaveBeenCalledTimes(1);
    expect((raiseAlert.mock.calls[0] as any)[0].dedupeKey).toBe(LEDGER_DRIFT_DEDUPE_KEY);
    // R-3: the body states its clearing edge.
    expect((raiseAlert.mock.calls[0] as any)[0].body).toContain(LEDGER_ALERT_CLEARING);
  });

  it('a failed read is BLIND, alerted under its own key, never reported as clean', async () => {
    const raiseAlert = vi.fn(async () => {});
    const out = await checkCalibrationEpochLedger({
      readLedger: async () => { throw new Error('relation "calibration_epoch_boundaries" does not exist'); },
      readLive: async () => live(),
      raiseAlert,
      isRetryable: notRetryable,
    });
    expect(out.status).toBe('blind');
    expect((raiseAlert.mock.calls[0] as any)[0].dedupeKey).toBe(LEDGER_BLIND_DEDUPE_KEY);
    expect((raiseAlert.mock.calls[0] as any)[0].body).toContain(LEDGER_ALERT_CLEARING);
  });

  it('R-2: a connection-class read failure is rethrown for withBootRetry, never raised as blind', async () => {
    const raiseAlert = vi.fn(async () => {});
    const err = Object.assign(new Error('connect ECONNREFUSED 10.0.0.1:5432'), { code: 'ECONNREFUSED' });
    await expect(
      checkCalibrationEpochLedger({
        readLedger: async () => { throw err; },
        readLive: async () => live(),
        raiseAlert,
        isRetryable: (e) => e === err,
      }),
    ).rejects.toBe(err);
    expect(raiseAlert).not.toHaveBeenCalled();
  });

  it('R-2: the default predicate is the shared outage predicate (connection class retried, missing relation not)', async () => {
    const { isDbConnectionClassError } = await import('../../db-outage.js');
    expect(isDbConnectionClassError(Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' }))).toBe(true);
    expect(isDbConnectionClassError(Object.assign(new Error('relation "x" does not exist'), { code: '42P01' }))).toBe(false);
  });

  it('an alert that fails to write does not throw into boot', async () => {
    const raiseAlert = vi.fn(async () => { throw new Error('alerts file unwritable'); });
    const l = live();
    l[0] = { ...l[0], value: '9' };
    await expect(
      checkCalibrationEpochLedger({ readLedger: async () => ledger(), readLive: async () => l, raiseAlert, isRetryable: notRetryable }),
    ).resolves.toMatchObject({ status: 'drift' });
  });
});
