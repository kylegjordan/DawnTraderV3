/**
 * B-ROLLBACK-EPOCH-FORWARD P8 (pre-audit A6 / C-4): the boot ledger check tells "fence-a rolled back on purpose" apart
 * from "the ledger is unreadable for an unknown reason". On SQLSTATE 42P01 from the ledger read it asks _migrations
 * whether fence-a's forward file is still recorded: absent ⇒ ledger-rolled-back, log only; present or that read
 * fails ⇒ blind, as before. The error shape below (a pg error carrying `code`) is the shape the integration suite
 * drives for real through drizzle's db.execute on the CI database ("the boot check after fence-a's rollback").
 */
import { describe, expect, it, vi } from 'vitest';
import {
  checkCalibrationEpochLedger,
  FENCE_A_MIGRATION,
  LEDGER_BLIND_DEDUPE_KEY,
  sqlStateOf,
  type LiveEpochRow,
} from '../../startup/calibration-epoch-ledger-check.js';

const live = (): LiveEpochRow[] => [{ constant_name: 'vts', asset_class: '*', value: '2', in_scope: true, scope: '*/*/*' }];
const notRetryable = () => false;
const undefinedTable = () =>
  Object.assign(new Error('relation "calibration_epoch_boundaries" does not exist'), { code: '42P01', severity: 'ERROR' });

describe('B-ROLLBACK-EPOCH-FORWARD P8 — boot check after fence-a rollback', () => {
  it('fence-a NOT recorded in _migrations: ledger-rolled-back, no alert', async () => {
    const raiseAlert = vi.fn(async () => {});
    const readFenceAApplied = vi.fn(async () => false);
    const out = await checkCalibrationEpochLedger({
      readLedger: async () => { throw undefinedTable(); },
      readLive: async () => live(),
      raiseAlert,
      isRetryable: notRetryable,
      readFenceAApplied,
    });
    expect(out).toEqual({ status: 'ledger-rolled-back' });
    expect(readFenceAApplied).toHaveBeenCalledTimes(1);
    expect(raiseAlert).not.toHaveBeenCalled();
  });

  it('fence-a STILL recorded: blind, and the body says the table was not removed by its rollback', async () => {
    const raiseAlert = vi.fn(async () => {});
    const out = await checkCalibrationEpochLedger({
      readLedger: async () => { throw undefinedTable(); },
      readLive: async () => live(),
      raiseAlert,
      isRetryable: notRetryable,
      readFenceAApplied: async () => true,
    });
    expect(out.status).toBe('blind');
    expect(raiseAlert).toHaveBeenCalledTimes(1);
    const call = (raiseAlert.mock.calls[0] as any)[0];
    expect(call.dedupeKey).toBe(LEDGER_BLIND_DEDUPE_KEY);
    expect(call.body).toContain(`${FENCE_A_MIGRATION} is still recorded in _migrations`);
  });

  it('the _migrations read fails: blind, carrying both errors', async () => {
    const raiseAlert = vi.fn(async () => {});
    const out = await checkCalibrationEpochLedger({
      readLedger: async () => { throw undefinedTable(); },
      readLive: async () => live(),
      raiseAlert,
      isRetryable: notRetryable,
      readFenceAApplied: async () => { throw Object.assign(new Error('permission denied for table _migrations'), { code: '42501' }); },
    });
    expect(out.status).toBe('blind');
    expect((out as any).error).toContain('does not exist');
    expect((out as any).error).toContain('permission denied for table _migrations');
    expect(raiseAlert).toHaveBeenCalledTimes(1);
  });

  it('a connection-class failure on the _migrations read is rethrown for withBootRetry', async () => {
    const raiseAlert = vi.fn(async () => {});
    const connErr = Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' });
    await expect(
      checkCalibrationEpochLedger({
        readLedger: async () => { throw undefinedTable(); },
        readLive: async () => live(),
        raiseAlert,
        isRetryable: (e) => e === connErr,
        readFenceAApplied: async () => { throw connErr; },
      }),
    ).rejects.toBe(connErr);
    expect(raiseAlert).not.toHaveBeenCalled();
  });

  it('42P01 is asked about only for the LEDGER read: a missing relation on the live read stays blind', async () => {
    const raiseAlert = vi.fn(async () => {});
    const readFenceAApplied = vi.fn(async () => false);
    const out = await checkCalibrationEpochLedger({
      readLedger: async () => [],
      readLive: async () => { throw Object.assign(new Error('relation "module_constants" does not exist'), { code: '42P01' }); },
      raiseAlert,
      isRetryable: notRetryable,
      readFenceAApplied,
    });
    expect(out.status).toBe('blind');
    expect(readFenceAApplied).not.toHaveBeenCalled();
  });

  it('42P01 on the ledger while the live read ALSO fails stays blind (no partial reading)', async () => {
    const raiseAlert = vi.fn(async () => {});
    const readFenceAApplied = vi.fn(async () => false);
    const out = await checkCalibrationEpochLedger({
      readLedger: async () => { throw undefinedTable(); },
      readLive: async () => { throw new Error('statement timeout'); },
      raiseAlert,
      isRetryable: notRetryable,
      readFenceAApplied,
    });
    expect(out.status).toBe('blind');
    expect(readFenceAApplied).not.toHaveBeenCalled();
  });

  it('a ledger failure with any other SQLSTATE stays blind without asking _migrations', async () => {
    const raiseAlert = vi.fn(async () => {});
    const readFenceAApplied = vi.fn(async () => false);
    const out = await checkCalibrationEpochLedger({
      readLedger: async () => { throw Object.assign(new Error('permission denied for table calibration_epoch_boundaries'), { code: '42501' }); },
      readLive: async () => live(),
      raiseAlert,
      isRetryable: notRetryable,
      readFenceAApplied,
    });
    expect(out.status).toBe('blind');
    expect(readFenceAApplied).not.toHaveBeenCalled();
  });

  it('a connection-class failure on either read is still rethrown before any 42P01 reading (R-2 unchanged)', async () => {
    const connErr = Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' });
    const readFenceAApplied = vi.fn(async () => false);
    await expect(
      checkCalibrationEpochLedger({
        readLedger: async () => { throw undefinedTable(); },
        readLive: async () => { throw connErr; },
        raiseAlert: vi.fn(async () => {}),
        isRetryable: (e) => e === connErr,
        readFenceAApplied,
      }),
    ).rejects.toBe(connErr);
    expect(readFenceAApplied).not.toHaveBeenCalled();
  });

  it('sqlStateOf reads a five-character code and nothing else', () => {
    expect(sqlStateOf(undefinedTable())).toBe('42P01');
    expect(sqlStateOf(Object.assign(new Error('x'), { code: 'ECONNREFUSED' }))).toBeNull();
    expect(sqlStateOf(new Error('relation "x" does not exist'))).toBeNull();
    expect(sqlStateOf(null)).toBeNull();
    expect(sqlStateOf('42P01')).toBeNull();
  });
});
