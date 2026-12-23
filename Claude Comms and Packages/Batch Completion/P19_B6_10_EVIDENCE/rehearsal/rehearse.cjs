// Row 185 (P19-B6.10) C-3 rehearsal on a throwaway local PostgreSQL 17.5.
// Seed = live staging shapes + rows exported read-only through dt-sql (cols.csv, cons.csv, enum.csv, rows_*.json).
// Every migration file is sent as ONE query string, the way scripts/db-migrate.ts:193 does.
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
const scratch = path.join(require('node:os').tmpdir(), 'p19-b6-10-pgrun');
const data = path.join(scratch, 'data');
const mig = 'drizzle/migrations/';
const D_FWD = '2026-12-23-p19-b6-10-retire-legacy-guardrails-table.sql';
const D_RB = '2026-12-23-p19-b6-10-retire-legacy-guardrails-table-rollback.sql';
const RB = {
  e: '2026-09-30-b-sizing-inc2e-retire-split-and-pattern-cap-rollback.sql',
  c: '2026-09-29-b-sizing-inc2c-retire-portfolio-risk-rollback.sql',
  a: '2026-09-29-b-sizing-inc2a-retire-max-open-positions-rollback.sql',
};
const APPLIED = [
  '2026-09-29-b-sizing-inc2a-retire-max-open-positions.sql',
  '2026-09-29-b-sizing-inc2c-retire-portfolio-risk.sql',
  '2026-09-30-b-sizing-inc2e-retire-split-and-pattern-cap.sql',
];

const readWork = (f) => fs.readFileSync(path.join(here, '..', 'migration-review', f), 'utf8'); // D pair: the review copies beside this folder
const readHead = (f) => execFileSync('git', ['show', `HEAD:${mig}${f}`], { cwd: repo, encoding: 'utf8' }); // sizing rollbacks: at the ref
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim();

function csv(file) {
  const text = fs.readFileSync(path.join(here, file), 'utf8').replace(/\r/g, '');
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const cols = csv('cols.csv');
const cons = csv('cons.csv');
const enums = csv('enum.csv');
const rows = (t) => JSON.parse(fs.readFileSync(path.join(here, `rows_${t}.json`), 'utf8'));

function seedSql() {
  const out = [];
  const types = [...new Set(enums.map((e) => e.typname))];
  for (const t of types) out.push(`CREATE TYPE ${t} AS ENUM (${enums.filter((e) => e.typname === t).map((e) => `'${e.enumlabel}'`).join(', ')});`);
  for (const t of ['_migrations', 'module_constants', 'goals_presets', 'guardrails_v2', 'guardrails']) {
    const cs = cols.filter((c) => c.table_name === t).sort((a, b) => a.ordinal_position - b.ordinal_position);
    const lines = cs.map((c) => `  ${c.column_name} ${c.ftype}${c.is_nullable === 'NO' ? ' NOT NULL' : ''}${c.column_default ? ` DEFAULT ${c.column_default}` : ''}`);
    for (const k of cons.filter((k) => k.tbl === t)) lines.push(`  CONSTRAINT ${k.conname} ${k.def}`);
    out.push(`CREATE TABLE public.${t} (\n${lines.join(',\n')}\n);`);
  }
  return out.join('\n');
}

async function insertRows(c, t) {
  const rs = rows(t);
  for (const r of rs) {
    const keys = Object.keys(r);
    await c.query(`INSERT INTO public.${t} (${keys.join(',')}) SELECT * FROM json_populate_record(NULL::public.${t}, $1::json) AS x`, [JSON.stringify(r)]);
  }
  return rs.length;
}

async function fresh(admin, port, name) {
  await admin.query(`DROP DATABASE IF EXISTS ${name}`);
  await admin.query(`CREATE DATABASE ${name}`);
  const c = new Client({ host: '127.0.0.1', port, user: 'test', database: name });
  await c.connect();
  await c.query('SET search_path = public');
  await c.query("SET TimeZone = 'UTC'"); // staging sessions render UTC; instants are compared, not wall clocks
  const sp = (await c.query('SHOW search_path')).rows[0].search_path;
  assert.equal(sp, 'public');
  await c.query(seedSql());
  const n = {};
  for (const t of ['guardrails_v2', 'goals_presets', 'guardrails']) n[t] = await insertRows(c, t);
  for (const m of APPLIED) await c.query('INSERT INTO _migrations (name) VALUES ($1)', [m]);
  return { c, n, sp };
}

async function runFile(c, label, sql) { await c.query(sql); return label; }
async function expectFail(c, sql, re) {
  try { await c.query(sql); } catch (e) { assert.match(e.message, re); try { await c.query('ROLLBACK'); } catch {} return e.message; }
  throw new Error(`expected failure matching ${re}`);
}

async function guardrailsState(c) {
  const colsNow = (await c.query(`SELECT a.attname column_name, format_type(a.atttypid,a.atttypmod) ftype,
      CASE WHEN a.attnotnull THEN 'NO' ELSE 'YES' END is_nullable, coalesce(pg_get_expr(d.adbin,d.adrelid),'') column_default
    FROM pg_attribute a LEFT JOIN pg_attrdef d ON d.adrelid=a.attrelid AND d.adnum=a.attnum
    WHERE a.attrelid='public.guardrails'::regclass AND a.attnum>0 AND NOT a.attisdropped ORDER BY a.attnum`)).rows;
  const consNow = (await c.query(`SELECT conname, pg_get_constraintdef(oid) def FROM pg_constraint WHERE conrelid='public.guardrails'::regclass ORDER BY conname`)).rows;
  const data = (await c.query(`SELECT json_agg(x ORDER BY x.id) j FROM public.guardrails x`)).rows[0].j;
  return { colsNow, consNow, data };
}

(async () => {
  fs.rmSync(scratch, { recursive: true, force: true });
  fs.mkdirSync(scratch, { recursive: true });
  const cmd = (n, a) => execFileSync(path.join(bin, n), a, { cwd: scratch, windowsHide: true, timeout: 60000, stdio: n === 'pg_ctl.exe' ? 'ignore' : 'pipe' });
  const srv = net.createServer(); await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port; await new Promise((r) => srv.close(r));
  cmd('initdb.exe', ['-D', data, '-U', 'test', '-A', 'trust', '--locale=C', '--encoding=UTF8']);
  cmd('pg_ctl.exe', ['-D', data, '-l', path.join(scratch, 'postgres.log'), '-o', `-h 127.0.0.1 -p ${port}`, '-w', 'start']);
  const admin = new Client({ host: '127.0.0.1', port, user: 'test', database: 'postgres' });
  const report = { ref: sha, server: null, scenarios: {} };
  try {
    await admin.connect();
    report.server = (await admin.query('SHOW server_version')).rows[0].server_version;
    const seedGuard = rows('guardrails').sort((a, b) => (a.id < b.id ? -1 : 1));
    const liveCols = cols.filter((c) => c.table_name === 'guardrails').sort((a, b) => a.ordinal_position - b.ordinal_position)
      .map(({ column_name, ftype, is_nullable, column_default }) => ({ column_name, ftype, is_nullable, column_default }));
    const liveCons = cons.filter((k) => k.tbl === 'guardrails').map(({ conname, def }) => ({ conname, def })).sort((a, b) => (a.conname < b.conname ? -1 : 1));

    // A — the pass test (C-3): D, D rollback, then 2e, 2c, 2a rollbacks.
    {
      const { c, n, sp } = await fresh(admin, port, 'rehearse_a');
      const before = await guardrailsState(c);
      assert.deepEqual(before.colsNow, liveCols, 'seed guardrails columns equal live');
      await runFile(c, 'D', readWork(D_FWD));
      await c.query('INSERT INTO _migrations (name) VALUES ($1)', [D_FWD]); // db-migrate.ts:194 records it after success
      const gone = (await c.query(`SELECT to_regclass('public.guardrails') r`)).rows[0].r;
      assert.equal(gone, null);
      await runFile(c, 'D rollback', readWork(D_RB));
      const after = await guardrailsState(c);
      assert.deepEqual(after.colsNow, liveCols, 'restored columns equal live');
      assert.deepEqual(after.consNow, liveCons, 'restored constraints equal live');
      assert.equal(JSON.stringify(after.data), JSON.stringify(seedGuard), 'restored rows byte-equal to the live export');
      const dGone = (await c.query('SELECT count(*)::int n FROM _migrations WHERE name=$1', [D_FWD])).rows[0].n;
      assert.equal(dGone, 0);
      for (const k of ['e', 'c', 'a']) await runFile(c, k, readHead(RB[k]));
      const v = (await c.query(`SELECT mode::text, max_daily_loss, max_drawdown, max_position_size, legacy_risk_pct, legacy_cooldown, legacy_positions, legacy_ai_adjust FROM v_guardrails_transitional ORDER BY mode::text`)).rows;
      assert.equal(v.length, 2);
      assert.deepEqual(v.map((r) => r.mode), ['live', 'paper']);
      for (const r of v) for (const k of ['max_daily_loss', 'max_drawdown', 'max_position_size', 'legacy_risk_pct', 'legacy_cooldown', 'legacy_positions', 'legacy_ai_adjust']) assert.notEqual(r[k], null, `${r.mode}.${k}`);
      const left = (await c.query('SELECT name FROM _migrations ORDER BY name')).rows.map((r) => r.name);
      assert.deepEqual(left, []);
      report.scenarios.A_pass = { search_path: sp, seeded: n, restored_rows: after.data.length, view_rows: v, migrations_left: left.length };
      await c.end();
    }

    // B — negative control for C-1(a): skip D's rollback, run 2e, 2c, 2a. The 2a view must fail.
    {
      const { c } = await fresh(admin, port, 'rehearse_b');
      await runFile(c, 'D', readWork(D_FWD));
      await runFile(c, 'e', readHead(RB.e));
      await runFile(c, 'c', readHead(RB.c));
      const msg = await expectFail(c, readHead(RB.a), /relation "guardrails" does not exist/);
      const viewAbsent = (await c.query(`SELECT to_regclass('public.v_guardrails_transitional') r`)).rows[0].r;
      assert.equal(viewAbsent, null);
      const colBack = (await c.query(`SELECT count(*)::int n FROM information_schema.columns WHERE table_name='guardrails_v2' AND column_name='max_open_positions'`)).rows[0].n;
      assert.equal(colBack, 0, '2a rolled back atomically');
      report.scenarios.B_order_control = { error: msg, view_absent: true, rollback_atomic: true };
      await c.end();
    }

    // C — negative controls for the D guard: a dependent view, then a foreign key.
    {
      const { c } = await fresh(admin, port, 'rehearse_c');
      // Two-column view: pg_depend holds one row per referenced column, so the guard must count views, not rows.
      await c.query('CREATE VIEW v_dep AS SELECT mode, max_daily_loss FROM public.guardrails');
      const m1 = await expectFail(c, readWork(D_FWD), /P19-B6\.10 D refused: 1 view\(s\) depend on public\.guardrails/);
      await c.query('CREATE VIEW v_dep2 AS SELECT mode FROM public.guardrails');
      const m1b = await expectFail(c, readWork(D_FWD), /P19-B6\.10 D refused: 2 view\(s\) depend on public\.guardrails/);
      await c.query('DROP VIEW v_dep2');
      await c.query('DROP VIEW v_dep');
      await c.query('CREATE TABLE fk_dep (g varchar REFERENCES public.guardrails(id))');
      const m2 = await expectFail(c, readWork(D_FWD), /P19-B6\.10 D refused: 1 foreign key\(s\) reference public\.guardrails/);
      const still = (await c.query(`SELECT count(*)::int n FROM public.guardrails`)).rows[0].n;
      assert.equal(still, 2);
      await c.query('DROP TABLE fk_dep');
      await runFile(c, 'D', readWork(D_FWD));
      report.scenarios.C_guard_controls = { view_refusal_two_column_view: m1, view_refusal_two_views: m1b, fk_refusal: m2, table_kept_on_refusal: true, drops_when_clear: true };
      await c.end();
    }
    report.result = 'PASS';
  } catch (e) {
    report.result = 'FAIL'; report.error = e.stack;
  } finally {
    await admin.end().catch(() => {});
    if (fs.existsSync(path.join(data, 'postmaster.pid'))) cmd('pg_ctl.exe', ['-D', data, '-m', 'fast', '-w', 'stop']);
  }
  fs.writeFileSync(path.join(here, 'rehearsal-result.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.result === 'PASS' ? 0 : 1);
})();
