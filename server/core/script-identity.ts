/**
 * B-MEASUREMENT-BUILD-STAMP P-3 (pre-audit A-1.3; Langston Step 2 item 9 and r2 minor 1).
 *
 * THE BUILD IDENTITY OF AN INTERPRETED SCRIPT.
 *
 * Cron scripts run under `tsx` from the checkout. They are not bundled (`scripts/build-server.mjs` bundles
 * `server/index.ts` only), so the build define is undefined there, and the code that runs is the checkout
 * itself — not `dist/BUILD_SHA`, which names the last BUILD. Reading that file mislabelled a script in both
 * directions: one started before a deploy and reading after the build read the new sha while running old
 * code; one started between `git reset --hard` and the end of the build ran new source and read the old sha.
 *
 * So the identity is `git rev-parse HEAD` in the CHECKOUT THIS MODULE BELONGS TO (resolved from its own file,
 * never `process.cwd()`, so a script started from another folder still names its own code — Langston Step 4
 * gate A minor (a)), read ONCE, WHEN THIS MODULE LOADS.
 * Every importer is a script under `server/scripts/` that imports it statically (directly or through
 * `exact-archive-evidence.ts`), so module load IS script start. The app server never imports it.
 *
 * DIRTY: `dt-deploy` refuses a dirty tree at deploy START, before its reset, so it makes HEAD name the code
 * on disk at a deploy's end and never re-checks. This module measures it instead: `git status --porcelain`
 * (the same form `dt-deploy` uses) at load, recorded as `dirty`. A writer that needs an exact producing
 * build (`exact-archive-evidence.ts`) refuses on a dirty checkout as it does on a bad value.
 *
 * ONE BOOT ID PER PROCESS (P-6): the boot id and start time are process-identity.ts's, not minted here. A writer
 * module shared by the server and a script stamps `writer_boot_id` from process-identity.ts, so a second id minted
 * here would leave a script's rows naming a boot that has no `process_boots` row. A script's row differs from the
 * server's only in `kind` (`script:<name>`) and in carrying `dirty`; process-boot-record.ts writes it.
 *
 * POSTURE: loading never throws. A failure is held and thrown, naming the script, by `scriptIdentity()`.
 */
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bootId, processStartedAt } from './process-identity.js';

const BUILD_SHA_SHAPE = /^[0-9a-f]{40}$/;

export type GitRunner = (args: readonly string[]) => string;

export type CheckoutCapture =
  | { readonly ok: true; readonly buildSha: string; readonly dirty: boolean }
  | { readonly ok: false; readonly reason: string };

/** The checkout this file lives in: `server/core/` is two levels below its root. */
export const CHECKOUT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const defaultRunner: GitRunner = (args) =>
  execFileSync('git', [...args], { cwd: CHECKOUT_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 15_000 });

function message(err: unknown): string {
  return err instanceof Error ? err.message.split('\n')[0] : String(err);
}

/** Read HEAD and the tree's cleanliness. Never throws; a failure comes back as `{ ok: false, reason }`. */
export function captureCheckout(run: GitRunner = defaultRunner): CheckoutCapture {
  let head: string;
  try {
    head = run(['rev-parse', 'HEAD']).trim();
  } catch (err) {
    return { ok: false, reason: `git rev-parse HEAD failed: ${message(err)}` };
  }
  if (!BUILD_SHA_SHAPE.test(head)) {
    return { ok: false, reason: `HEAD is not a 40-character lower-case sha: ${JSON.stringify(head.slice(0, 64))}` };
  }
  let porcelain: string;
  try {
    porcelain = run(['status', '--porcelain']);
  } catch (err) {
    return { ok: false, reason: `git status --porcelain failed: ${message(err)}` };
  }
  return { ok: true, buildSha: head, dirty: porcelain.trim().length > 0 };
}

const capturedAtLoad: CheckoutCapture = captureCheckout();

export interface ScriptIdentity {
  readonly bootId: string;
  readonly buildSha: string;
  readonly dirty: boolean;
  readonly pid: number;
  readonly processStartedAt: string;
  readonly kind: `script:${string}`;
}

export class ScriptIdentityUnavailableError extends Error {
  constructor(readonly script: string, readonly reason: string) {
    super(`[B-MEASUREMENT-BUILD-STAMP] script ${script}: build identity unavailable — ${reason}`);
    this.name = 'ScriptIdentityUnavailableError';
  }
}

/** Build an identity from a capture. Exported for tests; scripts call `scriptIdentity(name)`. */
export function identityFrom(capture: CheckoutCapture, name: string, ids = { bootId, processStartedAt, pid: process.pid }): ScriptIdentity {
  if (!capture.ok) throw new ScriptIdentityUnavailableError(name, capture.reason);
  return { bootId: ids.bootId, buildSha: capture.buildSha, dirty: capture.dirty, pid: ids.pid, processStartedAt: ids.processStartedAt, kind: `script:${name}` };
}

/** This script's identity, captured when the module loaded (script start). Throws, naming the script, if
 *  HEAD could not be read or was malformed. A dirty checkout is RETURNED (`dirty: true`), not thrown —
 *  each writer decides; the exact-archive writer refuses on it. */
export function scriptIdentity(name: string): ScriptIdentity {
  return identityFrom(capturedAtLoad, name);
}
