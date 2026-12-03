/**
 * B-SYMBOL-CLASS-IDENTITY P8 — the micro-execution service keys its three per-symbol maps
 * (price snapshots, last prices, cooldowns) by the ONE instrument key, assetSymbolKey(class, symbol).
 *
 * Langston's P8 conditions covered here: per-symbol guard (one bad input never stops the rest),
 * and a refusal counter WITH a reader (the [KEY_REFUSED] warn line, plus getStatus().keyRefusals).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const watchlistRows: Array<{ symbol: string; assetClass: string }> = [];

vi.mock('../../storage', () => ({
  storage: {
    getWatchlist: vi.fn(async () => watchlistRows),
  },
}));

vi.mock('../../services/context-bridge', () => ({
  contextBridge: { broadcast: vi.fn() },
}));

import { MicroExecutionService } from '../../services/micro-execution-service';
import { contextBridge } from '../../services/context-bridge';

type Internals = {
  isRunning: boolean;
  priceSnapshots: Map<string, { symbol: string; price: number; timestamp: number }>;
  lastPrices: Map<string, number>;
  symbolCooldowns: Map<string, unknown>;
  microCheck: () => Promise<void>;
};

function internals(svc: MicroExecutionService): Internals {
  return svc as unknown as Internals;
}

describe('B-SYMBOL-CLASS-IDENTITY P8 — micro-execution maps are per instrument', () => {
  beforeEach(() => {
    watchlistRows.length = 0;
    vi.mocked(contextBridge.broadcast).mockClear();
  });

  it('one ticker in two classes holds two price snapshots, never one shared one', () => {
    const svc = new MicroExecutionService('paper');
    expect(svc.updatePrice('crypto_spot', 'DASH/USD', 30)).toBe(true);
    expect(svc.updatePrice('xstock_spot', 'DASH/USD', 150)).toBe(true);
    const snaps = internals(svc).priceSnapshots;
    expect(snaps.size).toBe(2);
    expect(snaps.get('crypto_spot|DASH/USD')?.price).toBe(30);
    expect(snaps.get('xstock_spot|DASH/USD')?.price).toBe(150);
  });

  it('updatePrice refuses an unkeyable input, counts it, warns once per input, and never throws', () => {
    const svc = new MicroExecutionService('paper');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect(svc.updatePrice('crypto_spot', 'BAD|SYM', 1)).toBe(false);
      expect(svc.updatePrice('crypto_spot', 'BAD|SYM', 1)).toBe(false);
      expect(svc.updatePrice('not_a_class' as never, 'BTC/USD', 1)).toBe(false);
      expect(internals(svc).priceSnapshots.size).toBe(0);
      expect(svc.getStatus().keyRefusals).toBe(3);
      const lines = warn.mock.calls.map((c) => String(c[0])).filter((l) => l.includes('[KEY_REFUSED]'));
      expect(lines).toHaveLength(2); // one per distinct input, not one per refusal
    } finally {
      warn.mockRestore();
    }
  });

  it('microCheck reads the price of the row\'s own class — an xStock move does not trigger the coin', async () => {
    const svc = new MicroExecutionService('paper');
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      internals(svc).isRunning = true;
      watchlistRows.push({ symbol: 'DASH/USD', assetClass: 'crypto_spot' });
      svc.updatePrice('crypto_spot', 'DASH/USD', 30);
      svc.updatePrice('xstock_spot', 'DASH/USD', 150);
      await internals(svc).microCheck(); // first sighting records the coin's last price
      expect(internals(svc).lastPrices.get('crypto_spot|DASH/USD')).toBe(30);
      expect(internals(svc).lastPrices.has('xstock_spot|DASH/USD')).toBe(false);

      // the xStock moves 10%; the coin does not. Past the 3 s stability window, nothing triggers.
      svc.updatePrice('xstock_spot', 'DASH/USD', 165);
      const realNow = Date.now;
      Date.now = () => realNow() + 10_000;
      try {
        await internals(svc).microCheck();
      } finally {
        Date.now = realNow;
      }
      expect(contextBridge.broadcast).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });

  it('positive control: the coin\'s own move DOES trigger', async () => {
    const svc = new MicroExecutionService('paper');
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      internals(svc).isRunning = true;
      watchlistRows.push({ symbol: 'DASH/USD', assetClass: 'crypto_spot' });
      svc.updatePrice('crypto_spot', 'DASH/USD', 30);
      await internals(svc).microCheck();
      svc.updatePrice('crypto_spot', 'DASH/USD', 33);
      const realNow = Date.now;
      Date.now = () => realNow() + 10_000;
      try {
        await internals(svc).microCheck();
      } finally {
        Date.now = realNow;
      }
      expect(contextBridge.broadcast).toHaveBeenCalledTimes(1);
    } finally {
      log.mockRestore();
    }
  });

  it('a watchlist row with an unknown class is refused and counted; the other rows still run', async () => {
    const svc = new MicroExecutionService('paper');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      internals(svc).isRunning = true;
      watchlistRows.push({ symbol: 'ETH/USD', assetClass: 'mystery' });
      watchlistRows.push({ symbol: 'BTC/USD', assetClass: 'crypto_spot' });
      svc.updatePrice('crypto_spot', 'BTC/USD', 100);
      await internals(svc).microCheck();
      expect(internals(svc).lastPrices.get('crypto_spot|BTC/USD')).toBe(100); // the good row ran
      expect(svc.getStatus().keyRefusals).toBe(1);
      const lines = warn.mock.calls.map((c) => String(c[0]));
      expect(lines.some((l) => l.includes('[KEY_REFUSED] microCheck refused class=mystery'))).toBe(true);
      expect(lines.some((l) => l.includes('1 watchlist pair(s) refused this cycle'))).toBe(true);
    } finally {
      warn.mockRestore();
    }
  });
});
