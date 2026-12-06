import { describe, expect, it, vi } from 'vitest';

// The script imports the shared pool; the pure decision functions under test never touch it.
vi.mock('../../db', () => ({ pool: {} }));

import { decideLeafAction, leafIndexName } from '../../scripts/b-netev-refusal-index-attach';

describe('B-NETEV-REFUSAL-INSTRUMENT R-4 attach — per-partition decision', () => {
  const base = { leaf: 'signal_eval_archive_2026_12_06', attachedIndex: null, namedIndex: null, namedIndexValid: null };

  it('skips a partition whose index is already attached, whatever its name', () => {
    expect(decideLeafAction({ ...base, attachedIndex: 'some_other_name' })).toBe('skip_attached');
    expect(decideLeafAction({ ...base, attachedIndex: 'x', namedIndex: 'y', namedIndexValid: false })).toBe('skip_attached');
  });

  it('builds when the partition has no index of the expected name', () => {
    expect(decideLeafAction(base)).toBe('build_then_attach');
  });

  it('attaches a valid unattached index, and rebuilds an invalid one (an interrupted CONCURRENTLY build)', () => {
    expect(decideLeafAction({ ...base, namedIndex: 'n', namedIndexValid: true })).toBe('attach');
    expect(decideLeafAction({ ...base, namedIndex: 'n', namedIndexValid: false })).toBe('rebuild_then_attach');
    expect(decideLeafAction({ ...base, namedIndex: 'n', namedIndexValid: null })).toBe('rebuild_then_attach');
  });
});

describe('B-NETEV-REFUSAL-INSTRUMENT R-4 attach — index naming', () => {
  it('names the partition index the way the rollback sweeps for it', () => {
    const name = leafIndexName('signal_eval_archive_2026_12_06');
    expect(name).toBe('signal_eval_archive_2026_12_06_signal_id_idx');
    // The rollback's LIKE pattern: signal\_eval\_archive\_%\_signal\_id\_idx
    expect(/^signal_eval_archive_.*_signal_id_idx$/.test(name)).toBe(true);
  });

  it('refuses a name Postgres would silently truncate', () => {
    expect(() => leafIndexName(`signal_eval_archive_${'x'.repeat(40)}`)).toThrow(/exceeds 63 bytes/);
  });

  it('refuses a partition name that is not a plain identifier (it is spliced into DDL)', () => {
    expect(() => leafIndexName('signal_eval_archive_2026"; drop')).toThrow(/not a plain identifier/);
  });
});
