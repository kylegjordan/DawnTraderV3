/**
 * B-NEWS-ALTDATA-LAYER (row 124c) objective 9, P9-6 — the confidence chain REFUSES
 * when the regime config is missing, instead of clamping to a hard-coded 0.4.
 * Step-4 C-1 (Langston, 2026-12-24): the refusal branch is near-unreachable live
 * (computeContext throws on a null regime config, so a null at the hook is a
 * stop/restart race), so live silence can never prove it. These tests do.
 *
 * Part 1 is behavioural, on the one helper both chains call. Part 2 is structural:
 * it proves each chain routes through that helper, gates its ablation dispatch on
 * the helper's result, and (VTS) persists the helper's value. It reads the source
 * text, so it proves the wiring, not a run of either chain.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { finalizeChainConfidence, chainRefusalModulators } from '../../services/factor-ablation-builders.js';

const CONFIG = { b67_5PostCompositionFloor: 0.45 };

afterEach(() => {
  vi.restoreAllMocks();
});

describe('P9-6 finalizeChainConfidence — behaviour', () => {
  it('missing regime config: confidence null, reason set, ONE warn naming the source', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const out = finalizeChainConfidence(0.31, null, 'BTC/USD', 'signal-orchestrator');
    expect(out).toEqual({ confidence: null, refused: 'regime_config_missing' });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toBe(
      '[B67.5][CHAIN_REFUSED] symbol=BTC/USD reason=regime_config_missing source=signal-orchestrator',
    );
  });

  it('missing regime config never yields the old 0.4 (or any number)', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const v of [0, 0.2, 0.4, 0.6, 1.2]) {
      expect(finalizeChainConfidence(v, null, 'AAPL/USD', 'vts-runner').confidence).toBeNull();
    }
  });

  it('CONTROL: with a config the chain is clamped to [floor, 1.0], not refused, no warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(finalizeChainConfidence(0.2, CONFIG, 'BTC/USD', 'vts-runner')).toEqual({ confidence: 0.45, refused: null });
    expect(finalizeChainConfidence(0.7, CONFIG, 'BTC/USD', 'vts-runner')).toEqual({ confidence: 0.7, refused: null });
    expect(finalizeChainConfidence(1.3, CONFIG, 'BTC/USD', 'vts-runner')).toEqual({ confidence: 1.0, refused: null });
    expect(warn).not.toHaveBeenCalled();
  });

  it('modulator fragment carries chain_refused only when refused', () => {
    expect(chainRefusalModulators('regime_config_missing')).toEqual({ chain_refused: 'regime_config_missing' });
    expect(chainRefusalModulators(null)).toEqual({});
  });
});

const src = (rel: string) => readFileSync(join(__dirname, '../../services', rel), 'utf8');

/** Offsets of `call` on lines that are code: not an import and not a comment line. */
function codeCallSites(text: string, call: string): number[] {
  const out: number[] = [];
  for (let i = text.indexOf(call); i !== -1; i = text.indexOf(call, i + 1)) {
    const line = text.slice(text.lastIndexOf('\n', i) + 1, i).trim();
    if (line.startsWith('import') || line.startsWith('//') || line.startsWith('*')) continue;
    out.push(i);
  }
  return out;
}

describe('P9-6 wiring — both chains route through the helper (structural)', () => {
  const orch = src('signal-orchestrator.ts');
  const vts = src('vts-runner.ts');

  it('neither chain keeps the hard-coded 0.4 fallback or its own clamp', () => {
    for (const s of [orch, vts]) {
      expect(s).not.toMatch(/b67_5PostCompositionFloor\s*\?\?\s*0\.4/);
      expect(s).not.toMatch(/Math\.max\([^)]*b67_5PostCompositionFloor/);
    }
  });

  it('signal orchestrator: helper call, chain-final null on refusal, ablation gated, modulator fragment', () => {
    expect(orch).toContain("finalizeChainConfidence(modulatedConfChain, fullRegimeConfig, rawSignal.symbol, 'signal-orchestrator')");
    expect(orch).toContain('chainRefused = _chainFinal.refused;');
    expect(orch).toContain('const chainFinalConfidence: number | null = chainRefused === null ? modulatedConfChain : null;');
    const gate = orch.indexOf('if (chainFinalConfidence !== null) {');
    expect(gate).toBeGreaterThan(-1);
    // every code call (not a comment line) to the alternates build and the emit sits after the gate
    for (const call of ['buildAllAlternates(', 'emitAblationRecord(']) {
      const sites = codeCallSites(orch, call);
      expect(sites.length).toBe(1);
      expect(sites[0]).toBeGreaterThan(gate);
    }
    expect(orch).toContain('...chainRefusalModulators(chainRefused),');
  });

  it('VTS runner: helper call, open trade persists the helper value, ablation gated, archive null on refusal', () => {
    expect(vts).toContain("finalizeChainConfidence(_modulatedConfChain, _fullRegimeConfig, symbol, 'vts-runner')");
    expect(vts).toContain('_openTrade.regimeConfidenceModulated = _chainFinal.confidence;');
    const gate = vts.indexOf('if (_chainRefused === null) {');
    expect(gate).toBeGreaterThan(-1);
    for (const call of ['buildAllAlternates(', 'emitAblationRecord(']) {
      const sites = codeCallSites(vts, call);
      expect(sites.length).toBe(1);
      expect(sites[0]).toBeGreaterThan(gate);
    }
    expect(vts).toContain('_chainRefused === null ? (persistedTrade?.regimeConfidenceModulated ?? null) : null;');
    expect(vts).toContain('...chainRefusalModulators(_chainRefused),');
  });
});
