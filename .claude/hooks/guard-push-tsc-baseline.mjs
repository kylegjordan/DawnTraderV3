#!/usr/bin/env node
/**
 * #680 — B-TSC-PUSH-GATE: refuse `git push` when the tsc baseline comparator has not been run,
 * or does not pass, for a push that can move the error count.
 *
 * ═══════════════════════════════════════════════════════════════════════════════════════════════
 * WHY THIS EXISTS — the incident, because a control without its origin gets optimised away
 * ═══════════════════════════════════════════════════════════════════════════════════════════════
 * 2026-08-07 12:35Z (CC-B): a JSX comment placed inside `return (` broke a file's parse. The
 * typecheck reported **13 errors against a baseline of 392**. I ran that check, SAW the number, and
 * pushed and deployed anyway — the push was chained after the check with `&&` and never gated on
 * its result. Staging ran the broken build for ~5 minutes.
 *
 * ⇒ **The failure was not a missing control. It was a control whose result gated nothing.**
 *
 * ★ AND THE DEEPER FINDING: `package.json` declares `"check": "tsc"` — raw tsc, no comparator —
 * and NO script in that file invokes `check-tsc-baseline.mjs`. Its only caller was CI. So the
 * command used all day, and quoted in commit messages as evidence, was structurally incapable of
 * detecting the failure it was standing in for. The detection already existed; what was missing was
 * an ENFORCEMENT POINT (CC-C's framing, which shrank this build to a third of its proposed size).
 *
 * ⚠️ WHAT THIS DOES NOT DO — stated here so nobody reads it as more than it is: it does NOT stop a
 * deploy outrunning CI. That is the incident's actual root cause, it is a DIFFERENT defect, and it
 * is homed at #681. This hook narrows the window; it does not close it.
 *
 * ═══════════════════════════════════════════════════════════════════════════════════════════════
 * DESIGN — every constraint here was someone's correction, kept with its reason
 * ═══════════════════════════════════════════════════════════════════════════════════════════════
 * • ONE COMPARATOR, TWO CALL SITES. Invokes the existing `check-tsc-baseline.mjs`; no second
 *   implementation and no second threshold. A rival comparator with its own number is how two
 *   checks silently disagree (#449).
 *
 * • TRIGGER SET IS WIDER THAN `.ts` (Langston, Finding 1 — and it is the case that motivated the
 *   whole strictness change). A silently-excluded directory comes from **tsconfig, not a .ts file**,
 *   so a `.ts`-only filter would wave through precisely the scenario the gate exists for. Hence
 *   tsconfig*, package.json/lockfile, and the baseline file itself are all triggers.
 *
 * • MARKDOWN PUSHES SKIP (CC-C's cost objection, accepted without argument). The comparator is
 *   ~60-90s; three sessions push constantly and most pushes are governance markdown. A gate that
 *   taxes every documentation push is a gate people campaign to remove — **and a removed gate
 *   protects nothing**. A markdown push cannot move the error count, so paying for it buys nothing.
 *
 * • FAIL CLOSED (Langston's rider). If the comparator cannot be run or its output cannot be read,
 *   the push is REFUSED, loudly, with the reason. An inconclusive check must never read as a pass —
 *   that is the absent-as-valid failure this whole family of guards exists to prevent.
 *
 * • NO SECOND ESCAPE HATCH. `--regen-acknowledged` already exists on the comparator. Inventing a
 *   hook-specific bypass would create a second door with different semantics.
 */
import { execFileSync, execSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, isAbsolute, sep } from 'node:path';

// ⛔ RESOLVE THE COMPARATOR FROM THE REPO ROOT, NOT FROM cwd. It was `existsSync('scripts/…')`
// — a RELATIVE path inside a FAIL-CLOSED gate. A hook process whose cwd is not the repo root
// therefore refused EVERY push with 'the comparator is missing' while the file was present
// both locally and at origin (measured 2026-08-21). Refusing on a false absence is the same
// absent-as-valid error this gate exists to refuse, aimed at itself: the gate cried wolf, and
// a gate that blocks correct work teaches people to route around it — which is how a real
// baseline regression eventually gets waved through. CLAUDE_PROJECT_DIR is the app-supplied
// repo root; the cwd fallback preserves the old behaviour when it is unset.
const COMPARATOR = join(process.env.CLAUDE_PROJECT_DIR || process.cwd(), 'scripts', 'check-tsc-baseline.mjs');

// ⚠️ INPUT ARRIVES ON STDIN, NOT IN AN ENV VAR. The first revision of this hook read
// `process.env.CLAUDE_TOOL_INPUT`, which is never set — so it would have parsed nothing, taken its
// catch branch, and **exited 0 on every push**. A guard documented as fail-closed would have been
// silently fail-OPEN, and nothing would have reported it: an inert hook and a satisfied hook look
// identical from outside. Caught by comparing against `guard-bare-commit.mjs`, which works.
// Same shape as everything else in #680's origin story: the control was present and measuring
// nothing. Payload shape (both spellings accepted, mirroring the working guard):
//   { tool_name | toolName, tool_input | toolInput: { command } }
let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => main(raw).catch((e) => {
  reportChoreOutcome('incomplete');
  console.error(`PUSH REFUSED - the tsc push gate itself failed: ${e?.stack ?? e}`);   // fail closed, never exit 1 (non-blocking)
  process.exit(2);
}));

// 360 s, inside the 420 s this hook registers in .claude/settings.local.json, so THIS file's refusal is the one that prints.
// A full check measured 224 to 274 s on this laptop under load (2026-12-23): 86 s of headroom. If it stops fitting, raise
// both numbers together. On a timeout the whole tree is stopped (Windows; every clone is Windows): npx and tsc are
// grandchildren and outlived a plain kill, which slowed the next attempt (Langston 1585247859115163750).
const COMPARATOR_MS = 360 * 1000;
function runComparator(env, comparator = COMPARATOR, budget = COMPARATOR_MS) {
  return new Promise((done) => {
    const c = spawn('node', [comparator], { env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '', error, timedOut = false;
    c.stdout.setEncoding('utf8').on('data', (d) => (stdout += d));
    c.stderr.setEncoding('utf8').on('data', (d) => (stderr += d));
    const finish = (status) => { clearTimeout(timer); done({ status, stdout, stderr, error, timedOut }); };
    const timer = setTimeout(() => {
      timedOut = true;
      error = new Error(`timed out after ${budget / 1000} s`);
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
      c.kill('SIGKILL');
      finish(null);
    }, budget);
    c.on('error', (e) => { error = e; finish(null); });
    c.on('close', finish);
  });
}

async function compareCommit(sha, env) {
  // Materialize the commit under a private temporary directory with a separate index.
  // This is a disposable compiler input, with no branch or registered Git worktree.
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const checkout = realpathSync(root);
  const outsideCheckout = (path) => {
    const fromCheckout = relative(checkout, path);
    return isAbsolute(fromCheckout) || fromCheckout === '..' || fromCheckout.startsWith(`..${sep}`);
  };
  // TypeScript searches parent directories even when this snapshot has its own node_modules.
  const hasAmbientDependencies = (path) => {
    for (let parent = path; ; parent = dirname(parent)) {
      if (existsSync(join(parent, 'node_modules'))) return true;
      if (dirname(parent) === parent) return false;
    }
  };
  let scratchParent = realpathSync(tmpdir());
  if (!outsideCheckout(scratchParent)) {
    return { status: null, error: new Error('the compiler snapshot must be outside the active checkout') };
  }
  if (hasAmbientDependencies(scratchParent)) {
    // The Windows user Temp folder can contain dependencies from unrelated jobs.
    const localAppData = process.platform === 'win32' && process.env.LOCALAPPDATA;
    if (localAppData) scratchParent = realpathSync(localAppData);
    if (!outsideCheckout(scratchParent) || hasAmbientDependencies(scratchParent)) {
      return { status: null, error: new Error('the compiler snapshot can see dependencies outside its own install') };
    }
  }
  const scratch = mkdtempSync(join(scratchParent, 'dt-save-tsc-'));
  const start = Date.now();
  try {
    const source = join(scratch, 'source');
    const git = { cwd: root, env: { ...process.env, GIT_INDEX_FILE: join(scratch, 'index') } };
    execFileSync('git', ['read-tree', sha], git);
    // Keep all local TypeScript module inputs, including files reached through imports.
    // Other Git blobs include historical backup archives that the compiler cannot read as modules.
    const names = execFileSync('git', ['ls-files', '-z'], { ...git, encoding: 'utf8', maxBuffer: 16 << 20 });
    const inputs = names.split('\0').filter((name) => /\.(?:[cm]?[jt]sx?|json)$/i.test(name) || name === '.npmrc');
    if (inputs.length) execFileSync('git', ['checkout-index', '--stdin', '-z', `--prefix=${source.replaceAll('\\', '/')}/`],
      { ...git, input: inputs.join('\0') + '\0' });
    const checkedEnv = { ...env, NODE_PATH: '' };
    const hasConfig = existsSync(join(source, 'tsconfig.json'));
    if (hasConfig || existsSync(join(source, 'package.json'))) {
      if (!existsSync(join(source, 'package-lock.json'))) {
        return { status: null, error: new Error('the candidate has no dependency lockfile') };
      }
      const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
      const install = spawnSync(npm, ['ci', '--ignore-scripts', '--include=dev', '--prefer-offline', '--no-audit', '--no-fund'], {
        cwd: source, env: checkedEnv, encoding: 'utf8', timeout: 120_000, shell: process.platform === 'win32',
      });
      if (install.error || install.status !== 0) {
        return { status: null, error: new Error(`could not install the candidate lockfile: ${install.error?.message ?? install.stderr}`) };
      }
      if (hasConfig && !existsSync(join(source, 'node_modules', 'typescript', 'bin', 'tsc'))) {
        return { status: null, error: new Error('the locked dependencies did not provide the TypeScript compiler') };
      }
    }
    return await runComparator(checkedEnv, join(source, 'scripts', 'check-tsc-baseline.mjs'),
      Math.max(1, COMPARATOR_MS - (Date.now() - start)));
  } finally {
    rmSync(scratch, { recursive: true, force: true, maxRetries: 2 });
  }
}

async function main(rawPayload) {
let payload;
try {
  payload = JSON.parse(rawPayload);
} catch {
  // Unparseable payload → not a decision we can make. Exit 0 rather than block every tool call:
  // this hook's remit is `git push` only, and a parse failure here says nothing about the push.
  process.exit(0);
}

const tool = payload?.tool_name ?? payload?.toolName;
if (tool !== 'Bash') process.exit(0);
const command = String(payload?.tool_input?.command ?? payload?.toolInput?.command ?? '');

// Only `git push`. Not fetch, not pull, not status.
if (!/\bgit\s+(-[^\s]+\s+)*push\b/.test(command)) process.exit(0);

/** Files whose change can move the tsc error count. See "TRIGGER SET" above — tsconfig is here
 *  because the silently-excluded-directory case originates there, not in any .ts file. */
const TRIGGERS = [
  /\.tsx?$/,
  /(^|\/)tsconfig[^/]*\.json$/,
  /(^|\/)package(-lock)?\.json$/,
  /(^|\/)\.npmrc$/,
  /(^|\/)\.tsc-baseline\.json$/,
];
const strict = process.env.DAWNTRADER_CHORE_REQUIRE_SAVE_GUARDS === '1';
const saveSha = process.env.DAWNTRADER_CHORE_SAVE_SHA ?? '';
const saveParent = process.env.DAWNTRADER_CHORE_SAVE_PARENT ?? '';
if (strict && ![saveSha, saveParent].every((sha) => /^[0-9a-f]{40}$/.test(sha))) {
  refuse('the exact Save commit or parent is missing', '', 'incomplete');
}

// The CLI still sees a blocking exit 2. The chore runner can distinguish why it blocked.
function reportChoreOutcome(outcome) {
  if (process.env.DAWNTRADER_CHORE_GUARD === '1') console.error(`CHORE-GUARD ${outcome}`);
}

function refuse(reason, detail, outcome = 'refused') {
  reportChoreOutcome(outcome);
  console.error(`\n⛔ PUSH REFUSED — ${reason}\n`);
  if (detail) console.error(detail.trim() + '\n');
  console.error(
    'Why: on 2026-08-07 a broken parse reached staging because a typecheck was run, its result read,\n' +
      'and the push made anyway. A check whose result gates nothing is decoration (#680).\n' +
      'Run `node scripts/check-tsc-baseline.mjs` and fix what it reports. For a genuine mass-fix,\n' +
      '`--regen-acknowledged` is the single existing escape hatch — there is no hook-specific bypass.\n',
  );
  process.exit(2);
}

// ── Which files would this push send? ────────────────────────────────────────────────────────────
let changed = '';
try {
  if (strict) {
    changed = execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', saveParent, saveSha], { encoding: 'utf8' });
  } else {
    const upstream = execSync('git rev-parse --abbrev-ref --symbolic-full-name @{u}', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    changed = execSync(`git diff --name-only ${upstream}...HEAD`, { encoding: 'utf8' });
  }
} catch {
  // No upstream (first push of a branch) → cannot enumerate, so cannot prove the push is harmless.
  // FAIL CLOSED by running the check rather than skipping it: the expensive-but-correct branch.
  changed = null;
}

if (changed !== null) {
  const files = changed.split(strict ? '\0' : '\n').filter(Boolean);
  const relevant = files.some((f) => TRIGGERS.some((re) => re.test(f)) ||
    (strict && /\.(?:[cm]?[jt]sx?|json)$/i.test(f)));
  if (files.length && !relevant) {
    // Nothing here can move the count. Skip silently — see the cost note above.
    process.exit(0);
  }
}

// ── Run the ONE comparator ───────────────────────────────────────────────────────────────────────
if (!strict && !existsSync(COMPARATOR)) {
  refuse(
    'the tsc baseline comparator is missing',
    'Expected scripts/check-tsc-baseline.mjs. Its absence cannot be read as "nothing to check" —\n' +
      'that is exactly the absent-as-valid reading this gate exists to refuse.',
    'incomplete',
  );
}

// ── The TOUCHED SET, for the comparator's option-(b) unexplained-drop check (#680) ──────────────
// Langston's build specs, each with the reason it is not the obvious thing:
//   • THE WHOLE PUSH RANGE, not the tip commit — a push sends every commit since the upstream, and
//     a drop explained by commit 1 must not be judged against commit 5's file list.
//   • DELETIONS AND RENAME OLD-PATHS COUNT AS TOUCHED — a deleted file's baseline entries dropping
//     is explained by the deletion. Without the old path, every legitimate file removal false-fires,
//     and a gate that cries wolf on routine work is a gate that gets removed.
//   • FAIL CLOSED — if the set cannot be computed we send the sentinel, and the comparator refuses.
//     An unclassifiable drop must never pass as an explained one.
let touchedPayload;
try {
  let base = saveParent, tip = saveSha;
  if (!strict) {
    const upstream = execSync('git rev-parse --abbrev-ref --symbolic-full-name @{u}', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    base = execSync(`git merge-base ${upstream} HEAD`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    tip = 'HEAD';
  }
  // -M surfaces renames as `R<score>\told\tnew`; every other status is `X\tpath`.
  const status = execFileSync('git', ['diff', '--name-status', '-M', base, tip], { encoding: 'utf8' });
  const set = new Set();
  for (const line of status.split('\n')) {
    const parts = line.trim().split('\t').filter(Boolean);
    if (parts.length < 2) continue;
    const code = parts[0];
    if (code.startsWith('R') || code.startsWith('C')) {
      if (parts[1]) set.add(parts[1]); // OLD path — the one whose baseline entries disappear
      if (parts[2]) set.add(parts[2]);
    } else {
      set.add(parts[1]); // includes D (deleted): its baseline entries dropping IS explained
    }
  }
  touchedPayload = [...set].join('\n');
} catch {
  touchedPayload = '__UNCOMPUTABLE__';
}

const comparatorEnv = {
  ...process.env,
  TSC_GATE_TOUCHED_FILES: touchedPayload,
  DAWNTRADER_TSC_SAVE_GUARD_RESULT: strict ? '1' : '',
};
const res = strict ? await compareCommit(saveSha, comparatorEnv) : await runComparator(comparatorEnv);

if (res.error || res.status === null) {
  refuse(
    'the baseline check could not be run to completion (FAIL CLOSED)',
    `${res.error?.message ?? 'no exit status — timed out or was killed'}\n` +
      'An inconclusive check is not a pass. It is refused for the same reason a failed one is:\n' +
      'silence and success must never be the same signal.',
    res.timedOut ? 'timeout' : 'incomplete',
  );
}

if (res.status !== (strict ? 74 : 0)) {
  const outcome = res.status === (strict ? 73 : 1) ? 'refused' : 'incomplete';
  refuse('the tsc baseline check FAILED', `${res.stdout ?? ''}\n${res.stderr ?? ''}`, outcome);
}

// Passed. Say so, and say what was and was not proved — a gate that overstates its reach is worse
// than none, because it buys confidence it did not earn.
console.error('[push-gate] tsc baseline check PASSED — push allowed.');
console.error('[push-gate] NOTE: this does not prove CI is green, and does not stop a deploy from');
console.error('[push-gate] outrunning CI (#681). It proves the error count did not move unexplained.');
process.exit(0);
}
