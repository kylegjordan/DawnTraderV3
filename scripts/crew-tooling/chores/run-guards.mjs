#!/usr/bin/env node
// B-WORKFLOW-TRIM (folded finding, r3): the chore scripts run `git commit`, `git push` and `cc-send` INSIDE a script, so the
// app's PreToolUse guards only ever see `bash .../commit-push.sh ...` and every guard keyed on the command text is skipped:
// the tsc push gate (#680, fail-closed), PM's decision-row and slot guards (KD-28), the bare-commit guard. This runner shows
// the wrapper's real inner command to THE SAME guards, read from the one list the app reads (.claude/settings.local.json and
// .claude/settings.json, PreToolUse, matcher matching "Bash"). It keeps no copy of that list, so a guard added later is covered.
// usage: node run-guards.mjs <repo-top> <command text>
// EXIT: 0 every guard passed (non-blocking errors and warnings are printed, as the app shows them) · 2 a guard refused
//   · 3 a guard exceeded its time limit · 4 a guard could not finish for another reason · 64 called wrongly.
// LIMIT, stated: the app's own semantics are copied in one place only, exit 2 = refuse; a hook's JSON "decision":"block"
// output is also honoured. Hooks on other matchers (e.g. the user's global private-folder guard) are not run: they key on
// paths, and the wrapper's paths were already shown to them when the session ran the wrapper.
// LIMIT (Langston r3 C-5): the payload carries no session_id or transcript_path. Checked at 40107532525: only
// guard-stale-fetch and guard-result-shape read session_id, both on warn/dedupe paths, so no blocking decision changes.
// NOTE (C-4): a guard that does not finish in its limit refuses (fail closed; the app's own timeout is a non-blocking error).
// The limit is the hook's registered "timeout", else 120 s. The tsc push gate registers 420 s: it allows its own comparator
// 360 s, and a full type check measured 224 to 274 s on this laptop (2026-12-23), so 120 s refused every code push.
// On a timeout the guard's WHOLE process tree is stopped, not only the shell: a killed shell left the guard's own tsc running,
// so each retry was slower than the one that failed (Langston 1585247859115163750). Windows only (every clone is Windows);
// elsewhere only the direct child is killed, as before.
// The Save receipt records a timeout separately from a deliberate guard refusal, even when output is shortened.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const [top, command, mode] = process.argv.slice(2);
if (!top || !command) { console.error('usage: run-guards.mjs <repo-top> <command text>'); process.exit(64); }

const hooks = [];
for (const f of ['settings.json', 'settings.local.json']) {
  const p = join(top, '.claude', f);
  if (!existsSync(p)) continue;
  let s;
  try { s = JSON.parse(readFileSync(p, 'utf8')); } catch (e) { console.error(`GUARD-REFUSED unreadable ${f}: ${e.message}`); process.exit(4); }
  for (const entry of s?.hooks?.PreToolUse ?? []) {
    const m = entry.matcher ?? '';
    let hit = m === '' || m === '*' || m === 'Bash';
    if (!hit) { try { hit = new RegExp(`^(?:${m})$`).test('Bash'); } catch { hit = false; } }
    if (!hit) continue;
    for (const h of entry.hooks ?? []) if (h.type === 'command' && h.command) hooks.push({ cmd: h.command, timeout: (h.timeout ?? 120) * 1000 });
  }
}

// Measured Save must keep the standing commit, TypeScript and PM decision guards even if the local
// settings are missing or incomplete. The rest of the configured Bash guards still run as before.
const required = mode === '--require-save-guards'
  ? ['guard-bare-commit.mjs', 'guard-push-tsc-baseline.mjs', 'guard-pm-slot.mjs', 'guard-pm-decisions.mjs'] : [];
const registeredName = (hook) => /^node "\$CLAUDE_PROJECT_DIR\/\.claude\/hooks\/([\w.-]+)"$/.exec(hook.cmd)?.[1];
if (required.length) {
  const registered = new Set(hooks.map(registeredName));
  const missing = required.filter((name) => !registered.has(name) || !existsSync(join(top, '.claude', 'hooks', name)));
  if (missing.length) {
    console.error(`GUARD-REFUSED unavailable Save guards: ${missing.join(', ')}`);
    process.exit(4);
  }
}

// spawnSync cannot do this: by the time it returns ETIMEDOUT the root is dead and its children can no longer be found from it.
function runGuard(cmd, timeout, input) {
  return new Promise((done) => {
    const c = spawn('bash', ['-c', cmd], { cwd: top, env: { ...process.env, CLAUDE_PROJECT_DIR: top,
      DAWNTRADER_CHORE_GUARD: '1', DAWNTRADER_CHORE_REQUIRE_SAVE_GUARDS: required.length ? '1' : '0' } });
    let stdout = '', stderr = '', error;
    c.stdout.setEncoding('utf8').on('data', (d) => (stdout += d));
    c.stderr.setEncoding('utf8').on('data', (d) => (stderr += d));
    c.stdin.on('error', () => { /* a guard may exit without reading its input */ });
    c.stdin.end(input);
    const finish = (status, signal) => { clearTimeout(timer); done({ status, signal, stdout, stderr, error }); };
    const timer = setTimeout(() => {
      error = { code: 'ETIMEDOUT' };
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
      c.kill('SIGKILL');
      finish(null, 'SIGKILL');   // do not wait for the pipes: a survivor holding one would hang the refusal
    }, timeout);
    c.on('error', (e) => { error = e; finish(null, null); });
    c.on('close', finish);
  });
}

const payload = JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command }, cwd: top });
let ran = 0;
for (const h of hooks) {
  const r = await runGuard(h.cmd, h.timeout, payload);
  ran++;
  const name = (h.cmd.match(/hooks\/([\w.-]+)/) || [, h.cmd])[1];
  if (r.error || r.status === null) {
    console.error(`GUARD-REFUSED ${name}: did not finish (${r.error?.code ?? r.signal}); an inconclusive check is not a pass`);
    process.exit(r.error?.code === 'ETIMEDOUT' ? 3 : 4);
  }
  let blockJson = false;
  try { const o = JSON.parse(r.stdout || '{}'); blockJson = o.decision === 'block' || o.hookSpecificOutput?.permissionDecision === 'deny'; } catch { /* not JSON */ }
  if (r.status === 2 || blockJson) {
    console.error(`GUARD-REFUSED ${name}:\n${(r.stderr || r.stdout || '').trim()}`);
    // The TypeScript hook preserves its native blocking exit. Its first line separates an aborted check
    // from a failed check without interpreting arbitrary text emitted later by the comparator.
    const outcome = r.stderr.split(/\r?\n/, 1)[0];
    if (r.status === 2 && outcome === 'CHORE-GUARD timeout') process.exit(3);
    if (r.status === 2 && outcome === 'CHORE-GUARD incomplete') process.exit(4);
    process.exit(2);
  }
  if (r.status !== 0 && required.includes(registeredName(h))) {
    console.error(`GUARD-REFUSED ${name}: could not complete (exit ${r.status})\n${r.stderr.trim()}`);
    process.exit(4);
  }
  if (r.status !== 0) console.error(`GUARD-ERROR ${name} exit ${r.status} (non-blocking, as in the app): ${(r.stderr || '').trim().slice(0, 400)}`);
  const ctx = (r.stdout || '').trim();
  if (ctx) console.error(`GUARD-NOTE ${name}: ${ctx.slice(0, 600)}`);
}
console.error(`GUARDS ${ran} run, 0 refused`);
