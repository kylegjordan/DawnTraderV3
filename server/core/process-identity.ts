/**
 * B-MEASUREMENT-BUILD-STAMP P-1 (pre-audit A-1.1, A-1.2; Langston Step 2 PROCEED at 420b4cc71).
 *
 * ONE SOURCE FOR "WHICH PROCESS, RUNNING WHICH BUILD, WROTE THIS".
 *
 * `buildSha` comes from the build-time define `__DAWNTRADER_BUILD_SHA__`, which `scripts/build-server.mjs`
 * bakes into the bundle this process is running. It is read ONCE, at import, and never from
 * `dist/BUILD_SHA`: that file names what was last BUILT on disk, not what is RUNNING, and a per-call read
 * of it labels an old process with a new build (A-1.2 — the liveness check could not fail while a stale
 * process still answered). The artifact checks that genuinely ask "what was built" keep reading the file.
 *
 * `bootId` is one random id per process. Measured records carry it (`writer_boot_id`), and the
 * `process_boots` table maps it to the build, pid and start time — the build is a property of the
 * process, so it is stored once per process, not once per row (pre-audit §0 item 2).
 *
 * POSTURE: importing this module never throws. A missing or malformed define gives `buildSha = null`; each
 * reader keeps the posture it was built with (scope §2 table) — honest null, or `requireBuildSha(writer)`,
 * which refuses for writers whose column is NOT NULL or 40-hex-checked.
 *
 * NOT HERE: interpreted cron scripts are not bundled (`build-server.mjs` bundles `server/index.ts` only), so
 * the define is undefined there; they take their identity from `script-identity.ts` (P-3).
 */
import { randomUUID } from 'node:crypto';

declare const __DAWNTRADER_BUILD_SHA__: string | undefined;

const BUILD_SHA_SHAPE = /^[0-9a-f]{40}$/;

/** The build sha a raw define value names, or null. Lower-case 40 hex only — the shape the build writes. */
export function parseBuildSha(raw: unknown): string | null {
  return typeof raw === 'string' && BUILD_SHA_SHAPE.test(raw) ? raw : null;
}

function definedBuildSha(): unknown {
  // `typeof` on an undeclared identifier is safe; the define is absent under tsx, vitest and source builds.
  return typeof __DAWNTRADER_BUILD_SHA__ === 'undefined' ? undefined : __DAWNTRADER_BUILD_SHA__;
}

/** The build this process is running, or null when the bundle carries no valid define. */
export const buildSha: string | null = parseBuildSha(definedBuildSha());

/** One id per process. Stable for the process's lifetime. */
export const bootId: string = randomUUID();

export const pid: number = process.pid;

/** When this process started, from the runtime's own clock origin (not from module load). */
export const processStartedAt: string = new Date(Math.round(performance.timeOrigin)).toISOString();

export class BuildIdentityUnavailableError extends Error {
  constructor(readonly writer: string) {
    super(`[B-MEASUREMENT-BUILD-STAMP] ${writer}: this process carries no valid build identity (the bundle's build define is missing or malformed); refusing rather than writing a guessed one`);
    this.name = 'BuildIdentityUnavailableError';
  }
}

/** For writers whose build column is NOT NULL or 40-hex-checked: the build, or a refusal naming the writer. */
export function requireBuildSha(writer: string): string {
  if (buildSha === null) throw new BuildIdentityUnavailableError(writer);
  return buildSha;
}

export interface ProcessIdentity {
  readonly bootId: string;
  readonly buildSha: string | null;
  readonly pid: number;
  readonly processStartedAt: string;
  readonly kind: 'server';
}

export function processIdentity(): ProcessIdentity {
  return { bootId, buildSha, pid, processStartedAt, kind: 'server' };
}
