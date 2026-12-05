/**
 * B-DB-UNREACHABLE-POSTURE PL-0 (#1260) — the one outage predicate: the error arm and the probe arm.
 * Pure tests: probe results are passed in; nothing here touches a database.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  isDbConnectionClassError, probeReportsOutage, dbOutageActive, isDbOutage, DB_OUTAGE_PROBE_FRESH_MS,
} from '../../db-outage';
import { publishProbe } from '../../db-reachability-probe';

const err = (o: { code?: string; message?: string; cause?: unknown; errors?: unknown[] }) => Object.assign(new Error(o.message ?? 'x'), o);

describe('isDbConnectionClassError (the error arm) — which failures mean "the database is not answering"', () => {
  it.each([
    ['refused', err({ code: 'ECONNREFUSED' })],
    ['connect timeout (pool)', err({ message: 'Connection terminated due to connection timeout' })],
    ['connect timeout (socket)', err({ code: 'ETIMEDOUT' })],
    ['terminated', err({ message: 'Connection terminated unexpectedly' })],
    ['host unreachable', err({ code: 'EHOSTUNREACH' })],
    ['network unreachable', err({ code: 'ENETUNREACH' })],
    ['DNS temporary failure', err({ code: 'EAI_AGAIN' })],
    ['reset', err({ code: 'ECONNRESET' })],
    ['refused inside an AggregateError', Object.assign(new AggregateError([err({ code: 'ECONNREFUSED' })], 'all addresses failed'))],
    ['unreachable inside an AggregateError', Object.assign(new AggregateError([err({ code: 'ENETUNREACH' }), err({ code: 'EHOSTUNREACH' })], 'all failed'))],
    ['refused under a wrapper (cause chain)', new Error('[BOOT] Database verification failed', { cause: err({ code: 'ECONNREFUSED' }) })],
  ])('outage: %s', (_name, e) => {
    expect(isDbConnectionClassError(e)).toBe(true);
  });

  it.each([
    ['wrong password (28P01) — retrying earns a ban', err({ code: '28P01', message: 'password authentication failed' })],
    ['auth rejected (28000)', err({ code: '28000' })],
    ['TLS certificate fault', err({ code: 'SELF_SIGNED_CERT_IN_CHAIN', message: 'self-signed certificate in certificate chain' })],
    ['TLS handshake', err({ code: 'ERR_TLS_CERT_ALTNAME_INVALID' })],
    ['wrong host name (ENOTFOUND)', err({ code: 'ENOTFOUND' })],
    ['a single-tenant violation', new Error('[SingleTenantViolation] Found user_id column in 1 operational table(s).')],
    ['a missing settings row', new Error('[B72] module_constants row missing: rtb.cadence_ms')],
    ['a plain SQL error', err({ code: '42P01', message: 'relation "x" does not exist' })],
    ['undefined', undefined],
  ])('NOT an outage: %s', (_name, e) => {
    expect(isDbConnectionClassError(e)).toBe(false);
  });

  it('authentication inside an AggregateError, next to a refused address, is never an outage', () => {
    const e = new AggregateError([err({ code: 'ECONNREFUSED' }), err({ code: '28P01' })], 'all addresses failed');
    expect(isDbConnectionClassError(e)).toBe(false);
  });

  it('authentication beats a network code further down the chain — never an outage', () => {
    const e = err({ code: '28P01', message: 'password authentication failed', cause: err({ code: 'ECONNRESET' }) });
    expect(isDbConnectionClassError(e)).toBe(false);
  });
});

describe('probeReportsOutage (the probe arm)', () => {
  const T = 1_000_000;
  it('no probe yet, or the monitor is off (null) — not an outage', () => {
    expect(probeReportsOutage(T, null)).toBe(false);
  });
  it('a good beat — not an outage', () => {
    expect(probeReportsOutage(T, { ok: true, queryMs: 3, at: T - 1000 })).toBe(false);
  });
  it('a failed beat that started inside the window — an outage, up to and including the edge', () => {
    expect(probeReportsOutage(T, { ok: false, error: new Error('x'), at: T - 1 })).toBe(true);
    expect(probeReportsOutage(T, { ok: false, error: new Error('x'), at: T - DB_OUTAGE_PROBE_FRESH_MS })).toBe(true);
  });
  it('a failed beat older than the window — stale, not an outage', () => {
    expect(probeReportsOutage(T, { ok: false, error: new Error('x'), at: T - DB_OUTAGE_PROBE_FRESH_MS - 1 })).toBe(false);
  });
  it('the window is 15 s', () => {
    expect(DB_OUTAGE_PROBE_FRESH_MS).toBe(15_000);
  });
});

describe('dbOutageActive / isDbOutage against the live probe', () => {
  const T = 2_000_000;
  beforeEach(() => { publishProbe({ ok: true, queryMs: 1, at: T }); });

  it('a fresh failed beat makes the probe arm fire, and any error then counts as an outage', () => {
    publishProbe({ ok: false, error: new Error('timeout'), at: T });
    expect(dbOutageActive(T + 5_000)).toBe(true);
    expect(isDbOutage(new Error('relation "x" does not exist'), T + 5_000)).toBe(true);
  });
  it('with a good beat, only a connection-class error is an outage', () => {
    expect(dbOutageActive(T + 5_000)).toBe(false);
    expect(isDbOutage(err({ code: 'ECONNREFUSED' }), T + 5_000)).toBe(true);
    expect(isDbOutage(err({ code: '42P01' }), T + 5_000)).toBe(false);
  });
  it('a wrong password is never an outage by the error arm', () => {
    expect(isDbOutage(err({ code: '28P01' }), T + 5_000)).toBe(false);
  });
});
