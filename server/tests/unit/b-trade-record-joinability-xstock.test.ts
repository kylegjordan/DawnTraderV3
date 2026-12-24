/**
 * B-TRADE-RECORD-JOINABILITY (row 114) P4(d), the xStock leg — Langston ruled option (b) at Step 4
 * (`1585528182436659261`): the eval cycle mints the VTS trade id, writes it on the `admitted` row, then opens under it.
 *
 * Runs the SHIPPED helper the eval cycle calls (`archiveAdmittedThenOpen`), with only the registrar replaced, so the
 * refused-open case is reached without a venue. MUTATIONS (each fails a test below): drop `id: signalId` from the
 * register call; drop `signalId` from the admitted gateDecision; register before archiving.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const registered: Array<Record<string, unknown>> = [];
let registrarReturns: (input: Record<string, unknown>) => string | null = () => null;
const order: string[] = [];

vi.mock('../../services/vts-runner.js', async (orig) => {
  const real = await orig<typeof import('../../services/vts-runner.js')>();
  return {
    ...real,
    registerOpenVtsTrade: vi.fn(async (input: Record<string, unknown>) => {
      order.push('register');
      registered.push(input);
      return registrarReturns(input);
    }),
  };
});

import { archiveAdmittedThenOpen } from '../../asset_classes/xstock_spot/eval-cycle';

const OPEN = { symbol: 'AAPLx/USD', assetClass: 'xstock_spot' } as unknown as Parameters<typeof archiveAdmittedThenOpen>[0];
const ADMITTED = () => ({
  mode: 'vts', symbol: 'AAPLx/USD', exchange: 'kraken', assetClass: 'xstock_spot', source: 'vts-runner', strategy: 'vwap_pullback',
  rejectStage: 'admitted', gateDecision: { gate: 'net_ev_floor', accepted: true, netEv: 0.12 },
}) as unknown as ReturnType<Parameters<typeof archiveAdmittedThenOpen>[3]>;

beforeEach(() => { registered.length = 0; order.length = 0; });

describe('row 114 P4(d) xStock: the admitted row carries the id the trade opens under', () => {
  it('a REFUSED open (registrar returns null) still leaves an admitted row whose signalId is the id handed to the registrar', async () => {
    registrarReturns = () => null;
    const archived: Array<Record<string, any>> = [];
    const counters = { signalsArchived: 0, archiveFailures: 0 };
    const tradeId = await archiveAdmittedThenOpen(OPEN, counters, (row) => { order.push('archive'); archived.push(row as any); }, ADMITTED);
    expect(tradeId).toBeNull();
    expect(archived).toHaveLength(1);
    expect(registered).toHaveLength(1);
    const id = registered[0].id;
    expect(typeof id).toBe('string');
    expect(id).toMatch(/^vts_xstock_spot_\d+_[a-z0-9]+$/); // the registrar's one template (mintVtsTradeId)
    expect(archived[0].gateDecision.signalId).toBe(id);
    expect(archived[0].gateDecision).toMatchObject({ gate: 'net_ev_floor', accepted: true, netEv: 0.12 }); // nothing else lost
    expect(archived[0].rejectStage).toBe('admitted');
    expect(order).toEqual(['archive', 'register']); // B-NEW-53.2 (#208): archive first, decoupled from open success
    expect(counters).toEqual({ signalsArchived: 1, archiveFailures: 0 });
  });

  it('an OPENED trade: the registrar keeps the id it was handed, so the admitted row joins vts_open_trades.id', async () => {
    registrarReturns = (input) => input.id as string; // the real registrar returns `input.id ?? mint` (vts-runner)
    const archived: Array<Record<string, any>> = [];
    const tradeId = await archiveAdmittedThenOpen(OPEN, { signalsArchived: 0, archiveFailures: 0 }, (row) => { archived.push(row as any); }, ADMITTED);
    expect(tradeId).toBe(registered[0].id);
    expect(archived[0].gateDecision.signalId).toBe(tradeId);
  });

  it('a throw while BUILDING the admitted row counts an archive failure and the open still runs (as before the change)', async () => {
    registrarReturns = (input) => input.id as string;
    const counters = { signalsArchived: 0, archiveFailures: 0 };
    const archive = vi.fn();
    const tradeId = await archiveAdmittedThenOpen(OPEN, counters, archive, () => { throw new Error('macro snapshot unavailable'); });
    expect(archive).not.toHaveBeenCalled();
    expect(counters).toEqual({ signalsArchived: 0, archiveFailures: 1 });
    expect(tradeId).toBe(registered[0].id);
  });

  it('the eval cycle opens through the helper and nowhere else, and the registrar mints with the same template', () => {
    const strip = (s: string) => s.replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    const cycle = strip(readFileSync(join(process.cwd(), 'server/asset_classes/xstock_spot/eval-cycle.ts'), 'utf8'));
    expect(cycle.match(/registerOpenVtsTrade\(/g)).toHaveLength(1); // the helper's own call
    expect(cycle).toMatch(/const tradeId = await archiveAdmittedThenOpen\(xOpenTrade, counters, archiveSignalEval, \(\) => \(\{/);
    const runner = strip(readFileSync(join(process.cwd(), 'server/services/vts-runner.ts'), 'utf8'));
    expect(runner).toContain('const tradeId = input.id ?? mintVtsTradeId(input.assetClass);');
    expect(runner.match(/vts_\$\{assetClass\}_\$\{Date\.now\(\)\}/g)).toHaveLength(1); // one copy of the format
  });
});
