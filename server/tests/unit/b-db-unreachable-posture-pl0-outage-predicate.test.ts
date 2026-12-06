/**
 * B-DB-UNREACHABLE-POSTURE PL-0 (#1260) — the one outage predicate (the error arm; the probe arm was removed at
 * Langston Step-4 Gate C FINDING-3). Pure tests: nothing here touches a database.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as outage from '../../db-outage';
import { isDbConnectionClassError } from '../../db-outage';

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

describe('the probe arm is gone (Gate C FINDING-3)', () => {
  it('the module exports the error arm only — no caller can switch a posture on the probe alone', () => {
    expect(Object.keys(outage).sort()).toEqual(['isDbConnectionClassError']);
  });
  it('the engine imports the error arm only and calls no probe-arm reader', () => {
    const src = readFileSync(join(__dirname, '../../services/active-execution-engine.ts'), 'utf8');
    expect(src).toContain("import { isDbConnectionClassError } from '../db-outage';");
    expect(src).not.toMatch(/dbOutageActive|isDbOutage\(/);
  });
});
