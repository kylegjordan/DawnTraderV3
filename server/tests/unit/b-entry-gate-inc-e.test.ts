/**
 * B-ENTRY-GATE (`#1224`) increment E — the refresh acts only on the ask the retirement decision ruled USABLE
 * (pre-audit `Scope Files/B_ENTRY_GATE_INC_E_PRE_AUDIT.md` P1-P3, Step 2 cleared `1585506550217445407`).
 * Before E, an ask fresh when read but `ask_expired` when decided still fed the priced-hour count, the SQE's EntryWindow
 * price, the promotion stamp and the at-ask re-price. The shadow archive measures, never acts, so it keeps reading any
 * read ask and now records the decision's reason (Δ7).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { decideRetirement, usableAsk, unusableReason, type RetirementAsk, type RetirementDecision } from '../../core/rtb/rtb-price-retirement';

const NOW = 1_800_000_000_000;
const okAsk = (over: Partial<Extract<RetirementAsk, { ok: true }>> = {}): Extract<RetirementAsk, { ok: true }> =>
  ({ ok: true, ask: 100, bid: 99.9, ageMs: 1_000, basis: 'book', readAtMs: NOW, ceilingMs: 5_000, ...over });

describe('P1 — usableAsk is gated on the decision ACTION', () => {
  it('inside ⇒ the ask', () => {
    const a = okAsk();
    expect(usableAsk(a, { action: 'inside' })).toBe(a);
  });
  it('hold_breach ⇒ the ask (LEFT INTENTIONALLY: preserves today\'s behaviour)', () => {
    const a = okAsk();
    expect(usableAsk(a, { action: 'hold_breach', reason: 'stop_breached' as any, passes: 1 })).toBe(a);
  });
  it('retire ⇒ null', () => {
    expect(usableAsk(okAsk(), { action: 'retire', reason: 'stop_breached' as any, passes: 2 })).toBeNull();
  });
  it.each(['ask_expired', 'stop_not_finite', 'class_unsupported', 'a_reason_added_later'])('unpriced:%s ⇒ null, reason carried', (reason) => {
    const d: RetirementDecision = { action: 'unpriced', reason };
    expect(usableAsk(okAsk(), d)).toBeNull();
    expect(unusableReason(okAsk(), d)).toBe(reason);
  });
  it('ok:false ⇒ null, its own reason carried', () => {
    const a: RetirementAsk = { ok: false, reason: 'ask_not_supplied' };
    const d: RetirementDecision = { action: 'unpriced', reason: 'ask_not_supplied' };
    expect(usableAsk(a, d)).toBeNull();
    expect(unusableReason(a, d)).toBe('ask_not_supplied');
  });
});

describe('P1 — the case E exists for, end to end through decideRetirement', () => {
  it('an ask fresh when read, aged past its ceiling when decided, is NOT usable', () => {
    const a = okAsk({ ageMs: 4_000, readAtMs: NOW, ceilingMs: 5_000 });
    const { decision } = decideRetirement({ assetClass: 'xstock_spot', ask: a, stopPrice: 90, targetPrice: 110, prior: null, nowMs: NOW + 1_500 });
    expect(decision).toEqual({ action: 'unpriced', reason: 'ask_expired' });
    expect(usableAsk(a, decision)).toBeNull();
    expect(unusableReason(a, decision)).toBe('ask_expired');
  });
  it('the same ask decided inside its ceiling IS usable (control)', () => {
    const a = okAsk({ ageMs: 4_000, readAtMs: NOW, ceilingMs: 5_000 });
    const { decision } = decideRetirement({ assetClass: 'xstock_spot', ask: a, stopPrice: 90, targetPrice: 110, prior: null, nowMs: NOW + 500 });
    expect(decision).toEqual({ action: 'inside' });
    expect(usableAsk(a, decision)).toBe(a);
  });
});

describe('P2/P3(b) — the refresh block, proved at the source', () => {
  const src = readFileSync('server/core/rtb/ready_to_buy_service.ts', 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const start = src.indexOf('const _rp = decideRetirement({');
  const end = src.indexOf('queuedAt: new Date(signal.queuedAt),', start);
  const block = src.slice(start, end);
  it('the anchors exist and bound the block (a missing anchor would widen this fence)', () => {
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
  });
  it('after the decision, only the shadow call reads `_rpAsk.ok`', () => {
    const reads = block.match(/_rpAsk\.ok/g) ?? [];
    expect(reads).toHaveLength(1);
    expect(block).toMatch(/if \(_rpAsk\.ok\) this\._maybeArchivePriceShadow\(/);
  });
  it('the three acting sites read the usable ask', () => {
    expect(block).toMatch(/const _rpUse = usableAsk\(_rpAsk, _rp\.decision\);/);
    expect(block).toMatch(/_rpPriced = _rpUse \? \{ ok: true, price: _rpUse\.ask, ageMs: _rpUse\.ageMs, source: _rpUse\.basis \} : \{ ok: false, reason: unusableReason\(_rpAsk, _rp\.decision\) \};/);
    expect(block).toMatch(/this\._tallyPricedHour\(sqeAssetClass, normalizedSymbol, _rpUse !== null\);/);
    expect(block).toMatch(/if \(_rpUse\) \{\s*try \{/);
    expect(block).toMatch(/ask: _rpUse\.ask,\s*worseSideFrac:/);
  });
  it('the shadow row carries the decision\'s reason', () => {
    const sh = src.slice(src.indexOf('private _maybeArchivePriceShadow('));
    expect(sh).toMatch(/decision: decision\.action,\s*reason: decision\.action === 'inside' \? null : decision\.reason,/);
  });
});
