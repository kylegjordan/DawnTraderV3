// Row 185 fresh-path rehearsal: build a database from the whole MANIFEST at HEAD (one query string per file,
// like scripts/db-migrate.ts:193), then D -> D rollback -> 2e -> 2c -> 2a rollbacks on that fresh database.
'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { Client } = require('pg');

const here = __dirname;
const repo = 'C:/DawnTraderV3-old';
const bin = process.env.PG_BIN || 'C:/DawnTraderV3-new/.git/t20-pg17-tools/node_modules/@embedded-postgres/windows-x64/native/bin'; // PostgreSQL 17.5 embedded build
const scratch = path.join(require('node:os').tmpdir(), 'p19-b6-10-pgfresh');
const data = path.join(scratch, 'data');
const mig = 'drizzle/migrations/';
const D_DIR = path.join(here, '..', 'migration-review'); // the review copies beside this folder
const D_FWD = '2026-12-23-p19-b6-10-retire-legacy-guardrails-table.sql';
const D_RB = '2026-12-23-p19-b6-10-retire-legacy-guardrails-table-rollback.sql';
const RB = ['2026-09-30-b-sizing-inc2e-retire-split-and-pattern-cap-rollback.sql',
  '2026-09-29-b-sizing-inc2c-retire-portfolio-risk-rollback.sql',
  '2026-09-29-b-sizing-inc2a-retire-max-open-positions-rollback.sql'];
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim();
const head = (f) => execFileSync('git', ['show', `${sha}:${mig}${f}`], { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 28 });
// Local stand-in for pgvector (absent from the embedded build; CI uses the pgvector image). Touches only
// semantic_memory.embedding and its index, unrelated to guardrails. Every substitution is counted in the report.
const vecSubs = [];
function local(f, sql) {
  let n = 0;
  const out = sql
    .replace(/^CREATE EXTENSION IF NOT EXISTS vector[^;]*;/gm, () => { n++; return '-- [local stand-in] pgvector extension skipped'; })
    .replace(/public\.vector\(\d+\)/g, () => { n++; return 'real[]'; })
    .replace(/^CREATE INDEX [^;]*public\.vector_cosine_ops[^;]*;/gm, () => { n++; return '-- [local stand-in] hnsw index skipped'; });
  if (n) vecSubs.push(`${f}: ${n}`);
  return out;
}
const manifest = head('MANIFEST.txt').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

(async () => {
  fs.rmSync(scratch, { recursive: true, force: true }); fs.mkdirSync(scratch, { recursive: true });
  const cmd = (n, a) => execFileSync(path.join(bin, n), a, { cwd: scratch, windowsHide: true, timeout: 120000, stdio: n === 'pg_ctl.exe' ? 'ignore' : 'pipe' });
  const srv = net.createServer(); await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port; await new Promise((r) => srv.close(r));
  cmd('initdb.exe', ['-D', data, '-U', 'postgres', '-A', 'trust', '--locale=C', '--encoding=UTF8']);
  cmd('pg_ctl.exe', ['-D', data, '-l', path.join(scratch, 'postgres.log'), '-o', `-h 127.0.0.1 -p ${port}`, '-w', 'start']);
  const report = { ref: sha, manifest_files: manifest.length, applied: 0, stubs: [], result: null };
  const c = new Client({ host: '127.0.0.1', port, user: 'postgres', database: 'postgres' });
  try {
    await c.connect();
    report.server = (await c.query('SHOW server_version')).rows[0].server_version;
    // Hosted-platform roles the schema grants to; stubs only, recorded.
    for (const r of ['anon', 'authenticated', 'service_role', 'authenticator', 'dt_reader', 'supabase_admin']) {
      await c.query(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='${r}') THEN CREATE ROLE ${r}; END IF; END $$`);
      report.stubs.push(`role ${r}`);
    }
    await c.query(`CREATE TABLE IF NOT EXISTS _migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now(), checksum text)`);
    await c.query("SET TimeZone = 'UTC'");
    for (const f of manifest) {
      const body = head(f);
      if (/^--\s*db-migrate:skip\b/m.test(body)) { report.skipped = (report.skipped || 0) + 1; await c.query('INSERT INTO _migrations (name) VALUES ($1) ON CONFLICT DO NOTHING', [f]); report.applied++; continue; } // db-migrate.ts:172-185
      try { await c.query(local(f, body)); } catch (e) {
        try { await c.query('ROLLBACK'); } catch {}
        report.result = 'CHAIN-STOPPED'; report.stopped_at = f; report.error = e.message; throw e;
      }
      await c.query('INSERT INTO _migrations (name) VALUES ($1) ON CONFLICT DO NOTHING', [f]);
      report.applied++;
    }
    await c.query('SET search_path = public');
    report.search_path = (await c.query('SHOW search_path')).rows[0].search_path;
    report.guardrails_rows_fresh = (await c.query('SELECT count(*)::int n FROM public.guardrails')).rows[0].n;
    const before = (await c.query(`SELECT json_agg(x ORDER BY x.mode::text) j FROM (SELECT mode, max_daily_loss, max_drawdown, max_position_size, risk_per_trade, cooldown_minutes, max_open_positions, ai_can_adjust FROM public.guardrails) x`)).rows[0].j;
    await c.query(fs.readFileSync(path.join(D_DIR, D_FWD), 'utf8'));
    await c.query('INSERT INTO _migrations (name) VALUES ($1)', [D_FWD]);
    assert.equal((await c.query(`SELECT to_regclass('public.guardrails') r`)).rows[0].r, null);
    await c.query(fs.readFileSync(path.join(D_DIR, D_RB), 'utf8'));
    for (const f of RB) await c.query(head(f));
    const v = (await c.query(`SELECT mode::text, max_daily_loss, max_drawdown, max_position_size, legacy_risk_pct, legacy_cooldown, legacy_positions, legacy_ai_adjust FROM v_guardrails_transitional ORDER BY mode::text`)).rows;
    report.fresh_seed_guardrails = before;
    report.view_rows = v;
    report.guardrails_v2_rows_fresh = (await c.query('SELECT count(*)::int n FROM public.guardrails_v2')).rows[0].n;
    report.view_exists = (await c.query(`SELECT to_regclass('public.v_guardrails_transitional') IS NOT NULL ok`)).rows[0].ok;
    report.guardrails_rows_after_d_rollback = (await c.query('SELECT count(*)::int n FROM public.guardrails')).rows[0].n;
    report.migrations_rolled_back_absent = (await c.query('SELECT count(*)::int n FROM _migrations WHERE name = ANY($1)', [[D_FWD, '2026-09-30-b-sizing-inc2e-retire-split-and-pattern-cap.sql', '2026-09-29-b-sizing-inc2c-retire-portfolio-risk.sql', '2026-09-29-b-sizing-inc2a-retire-max-open-positions.sql']])).rows[0].n === 0;
    assert.equal(report.view_exists, true, 'the 2a view rebuilds on a fresh chain');
    assert.equal(report.guardrails_rows_after_d_rollback, 2, 'D rollback restores both mode rows');
    assert.equal(report.view_rows.length, report.guardrails_v2_rows_fresh, 'view has one row per guardrails_v2 row');
    assert.equal(report.migrations_rolled_back_absent, true);
    for (const r of v) for (const k of Object.keys(r)) assert.notEqual(r[k], null, `${r.mode}.${k}`);
    report.result = 'PASS';
  } catch (e) {
    if (!report.result) { report.result = 'FAIL'; report.error = e.stack; }
  } finally {
    await c.end().catch(() => {});
    if (fs.existsSync(path.join(data, 'postmaster.pid'))) cmd('pg_ctl.exe', ['-D', data, '-m', 'fast', '-w', 'stop']);
  }
  report.vector_stand_ins = vecSubs;
  fs.writeFileSync(path.join(here, 'fresh-result.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.result === 'PASS' ? 0 : 1);
})();
