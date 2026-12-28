// Row 124b (P19-B-DROUGHT-2) Step 2 — the serving-observer reader. Offline: it reads log files
// handed to it and writes the grader's chain input; it never reads staging itself.
//
// It turns the planned `[ROW124B-TIMER]` lines (decision record
// 1-system-manual/pm/decisions/2026-12-06_row124b-xstock-filter-axis.md, "The run line, amended")
// into the inputs of `locateCleanupChain` in row124b-observation-fixture.mjs:
//   event=arm kind=<crypto|xstock> instance=<pid>:<timeOrigin> loop=<int> mono=<ms> wall=<int>
//   event=run kind instance loop prev mono0 wall0 mono1 evictions_cache [evictions_availability]
//
// Two kinds of failure, kept apart on purpose:
//   - STRUCTURAL: a timer line whose event, kind, instance or loop cannot be read, or that repeats or
//     carries an unknown key, cannot be attributed to a chain. The reader REFUSES (exit 2) and names
//     file:line. It never guesses.
//   - VALUE: a missing or unreadable prev, mono0, wall0, mono1 or count is passed on as null, so the
//     grader's own typed refusal names it (prev-unreadable, proxy-unreadable, wall-unreadable,
//     unfinished, no-count). The reader does not pre-empt the grader.
// Exact duplicate lines are kept: the grader types them (early / unexpected).
//
// Mapping (each is a stated choice, reviewed at Step 2):
//   boot = instance · kind crypto -> crypto-ohlc, xstock -> xstock-ohlc · armedMs = arm loop
//   generation = 1: a repeated arm of either kind refuses at the reader, so a graded instance has one
//   arm per kind (corrected Dec 26; a second arm used to be passed on with generation null)
//   startMs = run loop · prevMs = prev · monoMs = mono0 · wallMs = wall0
//   endMs = loop + round(mono1 - mono0): the body measured on the monotonic clock, set on the loop
//   clock. The in-callback offset (mono0 minus the loop start) is not added, so endMs understates the
//   true end by that offset. The grader gates only the SPREAD of that offset (max - min of monoMs -
//   startMs, 2 ms), so a constant offset of any size is invisible to it. endMs gates only
//   endMs <= readThroughMs and lateness comes off startMs, so at a 600 s cadence this is harmless.
//   readThroughMs = arm loop + (through wall - arm wall), from the selected instance's crypto arm:
//   wall places, loop measures (W-1); checked first against the xStock arm's pair within a declared
//   --anchor-tolerance (refusal anchor-disagree / anchor-unchecked; a repeated arm of either kind
//   refuses crypto-arm-repeated / xstock-arm-repeated). restartsMs: each --restart-wall
//   stamp, and each later instance's earliest arm wall, placed the same way.
//
// Usage:
//   node scripts/analysis/row124b-timer-log-reader.mjs --list <files...>
//   node scripts/analysis/row124b-timer-log-reader.mjs --instance <pid:origin> --through <ISO>
//        --anchor-tolerance <ms> [--restart-wall <ISO>]... --out <input.json> <files...>
// Read copied or rotated files, never the stream being written (a cut value reads as a valid number).
// The file set must reach back to BOTH arm lines (they land at different times), not only to the
// window: check the per-file first/last timer walls --list prints before reading. A crypto-only window
// is not gradable by this instrument. Run lines of every instance are passed through so the grader's
// cross-boot guard can type a foreign run (restart-in-window) even when that instance's arm line is in
// a file not handed over.
//   node scripts/analysis/row124b-timer-log-reader.mjs --self-test
// Files may be .log or .log.gz. A file is NOT dated by its name (rotation names the run instant and
// the archive holds the preceding day); the reader reports each file's first and last timer wall.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const TOKEN = '[ROW124B-TIMER]';
const KINDS = { crypto: 'crypto-ohlc', xstock: 'xstock-ohlc' };
// Own-property lookups only: `event=toString` or `kind=constructor` must refuse, not resolve against
// Object.prototype (Langston C-1, Dec 26).
const own = (table, key) => (key !== undefined && Object.hasOwn(table, key) ? table[key] : undefined);
const KEYS = {
  arm: { required: ['event', 'kind', 'instance', 'loop'], optional: ['mono', 'wall'] },
  run: { required: ['event', 'kind', 'instance', 'loop'],
    optional: ['prev', 'mono0', 'wall0', 'mono1', 'evictions_cache', 'evictions_availability'] },
};
const INTEGER = /^-?\d+$/;
const DECIMAL = /^-?\d+(\.\d+)?$/;
const asInt = value => (value !== undefined && INTEGER.test(value) && Number.isSafeInteger(Number(value))
  ? Number(value) : null);
const asNum = value => (value !== undefined && DECIMAL.test(value) ? Number(value) : null);

function parseTimerLines(text, source) {
  const records = [];
  const malformed = [];
  const lines = text.split('\n');
  lines.forEach((raw, index) => {
    const at = raw.indexOf(TOKEN);
    if (at < 0) return;
    const where = `${source}:${index + 1}`;
    const fields = Object.create(null);
    const problems = [];
    // A last line with no newline may be a line still being written: a value cut mid-digit reads as a
    // valid smaller number, so it refuses rather than reaching the grader (Langston, Dec 26).
    if (index === lines.length - 1 && raw.trim() !== '') problems.push('unterminated last line');
    for (const token of raw.slice(at + TOKEN.length).trim().split(/\s+/).filter(Boolean)) {
      const eq = token.indexOf('=');
      if (eq <= 0) { problems.push(`bare token ${token}`); continue; }
      const key = token.slice(0, eq);
      if (key in fields) problems.push(`repeated ${key}`);
      fields[key] = token.slice(eq + 1);
    }
    const spec = own(KEYS, fields.event);
    if (!spec) problems.push(`event ${fields.event ?? 'missing'}`);
    else {
      for (const key of spec.required) if (fields[key] === undefined || fields[key] === '') problems.push(`missing ${key}`);
      for (const key of Object.keys(fields)) {
        if (!spec.required.includes(key) && !spec.optional.includes(key)) problems.push(`unknown ${key}`);
      }
    }
    if (fields.kind !== undefined && own(KINDS, fields.kind) === undefined) problems.push(`kind ${fields.kind}`);
    if (fields.loop !== undefined && asInt(fields.loop) === null) problems.push('loop not an integer');
    if (fields.kind === 'crypto' && fields.evictions_availability !== undefined) problems.push('crypto with evictions_availability');
    if (problems.length) { malformed.push({ where, problems }); return; }
    records.push({ where, event: fields.event, kind: own(KINDS, fields.kind), instance: fields.instance,
      loop: asInt(fields.loop), fields });
  });
  return { records, malformed };
}

function listInstances(records) {
  const out = {};
  for (const record of records) {
    const entry = out[record.instance] ??= { arms: [], runs: 0 };
    if (record.event === 'arm') entry.arms.push({ kind: record.kind, loop: record.loop, wall: asInt(record.fields.wall) });
    else entry.runs += 1;
  }
  return out;
}

function buildChainInput(records, { instance, throughWallMs, restartWallsMs = [], clockToleranceMs = 1,
  anchorToleranceMs } = {}) {
  const refusals = [];
  const mine = records.filter(record => record.instance === instance);
  if (!mine.length) return { refusals: ['no-such-instance'] };
  const arms = [];
  for (const kind of Object.values(KINDS)) {
    const own = mine.filter(record => record.event === 'arm' && record.kind === kind);
    own.forEach((record, index) => arms.push({ boot: instance, kind, generation: index + 1, armedMs: record.loop,
      cadenceMs: 600_000, wallMs: asInt(record.fields.wall), monoMs: asNum(record.fields.mono) }));
  }
  // The window rests on the crypto arm's wall/loop pair; the xStock arm is a second, independent pair,
  // so the two offsets are compared before the window is placed (Langston C-3). Each cause has its own
  // token (C-4). A repeated arm of either kind refuses here, so every graded instance has exactly one
  // arm per kind and its run lines carry generation 1. The tolerance is declared by the caller, like the
  // wall-step threshold (W-3): the crypto cache is statically imported and arms at module evaluation,
  // the xStock cache is only dynamically imported and arms at first xStock use (Langston, Dec 26), so
  // the two arms are structurally apart. Read one declares it; later reads set it from read one's
  // measured placement.offsetSpreadMs plus the 2 ms proxy ceiling. A window with no xStock arm is not
  // gradable by this instrument (anchor-unchecked).
  const cryptoArms = arms.filter(arm => arm.kind === 'crypto-ohlc');
  const xstockArms = arms.filter(arm => arm.kind === 'xstock-ohlc');
  const anchor = cryptoArms.length === 1 ? cryptoArms[0] : null;
  if (!cryptoArms.length) refusals.push('crypto-arm-missing');
  else if (cryptoArms.length > 1) refusals.push('crypto-arm-repeated');
  else if (anchor.wallMs === null) refusals.push('anchor-wall-unreadable');
  if (!Number.isSafeInteger(throughWallMs)) refusals.push('through-unreadable');
  if (!Number.isSafeInteger(anchorToleranceMs) || anchorToleranceMs < 0) refusals.push('undeclared-anchor-tolerance');
  if (refusals.length) return { refusals };
  if (xstockArms.length > 1) refusals.push('xstock-arm-repeated');
  if (refusals.length) return { refusals };
  const check = xstockArms.length === 1 && xstockArms[0].wallMs !== null ? xstockArms[0] : null;
  const anchorDisagreementMs = check
    ? Math.abs((anchor.wallMs - anchor.armedMs) - (check.wallMs - check.armedMs)) : null;
  if (anchorDisagreementMs === null) refusals.push('anchor-unchecked');
  else if (anchorDisagreementMs > anchorToleranceMs) refusals.push('anchor-disagree');
  if (refusals.length) return { refusals, anchorDisagreementMs };
  const toLoop = wallMs => anchor.armedMs + (wallMs - anchor.wallMs);
  const ownArmWalls = arms.map(arm => arm.wallMs).filter(Number.isSafeInteger);
  // One restart per later instance: its earliest arm wall (it emits two arm lines).
  const foreignFirst = {};
  for (const record of records) {
    const wall = asInt(record.fields.wall);
    if (record.event !== 'arm' || record.instance === instance || !Number.isSafeInteger(wall)) continue;
    foreignFirst[record.instance] = Math.min(foreignFirst[record.instance] ?? Infinity, wall);
  }
  const laterArms = Object.values(foreignFirst).filter(wall => wall > Math.max(...ownArmWalls));
  const callbacks = records.filter(record => record.event === 'run').map((record) => {
    const f = record.fields;
    const mono0 = asNum(f.mono0);
    const mono1 = asNum(f.mono1);
    return {
      boot: record.instance, kind: record.kind,
      generation: 1, // one arm per kind per graded instance; a foreign instance is typed by boot
      startMs: record.loop, prevMs: asInt(f.prev), monoMs: mono0, wallMs: asInt(f.wall0),
      endMs: mono0 !== null && mono1 !== null ? record.loop + Math.round(mono1 - mono0) : null,
      evictionsCache: asInt(f.evictions_cache),
      ...(record.kind === 'xstock-ohlc' ? { evictionsAvailability: asInt(f.evictions_availability) } : {}),
      source: record.where,
    };
  });
  return {
    boot: instance, readThroughMs: toLoop(throughWallMs), arms, callbacks, clockToleranceMs,
    restartsMs: [...restartWallsMs.map(toLoop), ...laterArms.map(toLoop)].sort((a, b) => a - b),
    anchor: { kind: anchor.kind, loopMs: anchor.armedMs, wallMs: anchor.wallMs, anchorDisagreementMs,
      anchorToleranceMs },
  };
}

function readFiles(paths) {
  const records = [];
  const malformed = [];
  const files = [];
  for (const path of paths) {
    const bytes = readFileSync(path);
    const text = (path.endsWith('.gz') ? gunzipSync(bytes) : bytes).toString('utf8');
    const parsed = parseTimerLines(text, path);
    const walls = parsed.records.map(r => asInt(r.fields.wall ?? r.fields.wall0)).filter(Number.isSafeInteger);
    files.push({ path, timerLines: parsed.records.length + parsed.malformed.length,
      firstWall: walls.length ? new Date(Math.min(...walls)).toISOString() : null,
      lastWall: walls.length ? new Date(Math.max(...walls)).toISOString() : null });
    records.push(...parsed.records);
    malformed.push(...parsed.malformed);
  }
  return { records, malformed, files };
}

// ---------------------------------------------------------------- self-test (synthetic lines only)
function selfTest() {
  const here = dirname(fileURLToPath(import.meta.url));
  const fixture = join(here, 'row124b-observation-fixture.mjs');
  const INST = '4242:1798240000000.125';
  const WALL = 1_798_240_000_000; // wall at loop 0 for this synthetic instance
  const prefix = '2026-12-26T09:00:00: ';
  const arm = (kind, loop, inst = INST, wallOffset = 0) =>
    `${prefix}${TOKEN} event=arm kind=${kind} instance=${inst} loop=${loop} mono=${loop + 8.5} wall=${WALL + loop + wallOffset}`;
  const run = (kind, loop, prev, bodyMs, cache, avail, extra = '') =>
    `${prefix}${TOKEN} event=run kind=${kind} instance=${INST} loop=${loop} prev=${prev} mono0=${loop + 8.5} ` +
    `wall0=${WALL + loop} mono1=${loop + 8.5 + bodyMs} evictions_cache=${cache}` +
    (avail === undefined ? '' : ` evictions_availability=${avail}`) + extra;
  // The fixture's own clean chain (crypto 3 s late on the second fire), rendered as log lines.
  const clean = [
    'unrelated warning line',
    arm('crypto', 100), arm('xstock', 300),
    run('crypto', 600_100, 100, 20, 0), run('xstock', 600_400, 300, 100, 2, 0),
    run('crypto', 1_203_100, 600_100, 30, 1), run('xstock', 1_200_400, 600_400, 20, 0, 0),
    run('crypto', 1_803_100, 1_203_100, 50, 0), run('xstock', 1_800_401, 1_200_400, 49, 0, 0),
  ];
  const through = WALL + 100 + (1_803_200 - 100);
  const text = lines => `${lines.join('\n')}\n`; // a finished file ends with a newline
  const OPTS = { instance: INST, throughWallMs: through, anchorToleranceMs: 5 };

  // 1. Parse: unrelated lines ignored, the PM2 prefix ignored, eight timer records.
  const parsed = parseTimerLines(text(clean), 'synthetic.log');
  assert.equal(parsed.malformed.length, 0);
  assert.equal(parsed.records.length, 8);
  const input = buildChainInput(parsed.records, OPTS);
  assert.equal(input.anchor.anchorDisagreementMs, 0);
  assert.equal(input.readThroughMs, 1_803_200);
  assert.deepEqual(input.restartsMs, []);
  assert.deepEqual(input.callbacks.map(c => [c.kind, c.startMs, c.prevMs, c.endMs, c.monoMs, c.wallMs]), [
    ['crypto-ohlc', 600_100, 100, 600_120, 600_108.5, WALL + 600_100],
    ['xstock-ohlc', 600_400, 300, 600_500, 600_408.5, WALL + 600_400],
    ['crypto-ohlc', 1_203_100, 600_100, 1_203_130, 1_203_108.5, WALL + 1_203_100],
    ['xstock-ohlc', 1_200_400, 600_400, 1_200_420, 1_200_408.5, WALL + 1_200_400],
    ['crypto-ohlc', 1_803_100, 1_203_100, 1_803_150, 1_803_108.5, WALL + 1_803_100],
    ['xstock-ohlc', 1_800_401, 1_200_400, 1_800_450, 1_800_409.5, WALL + 1_800_401],
  ]);
  assert.equal(input.callbacks[1].evictionsAvailability, 0);
  assert.equal('evictionsAvailability' in input.callbacks[0], false);

  // 2. Structural refusals: each line is named, none is guessed.
  const bad = [
    `${TOKEN} event=run kind=crypto loop=5`, // no instance
    `${TOKEN} event=tick kind=crypto instance=${INST} loop=5`, // unknown event
    `${TOKEN} event=run kind=equity instance=${INST} loop=5`, // unknown kind
    `${TOKEN} event=run kind=crypto instance=${INST} loop=5.5`, // loop not an integer
    `${TOKEN} event=run kind=crypto instance=${INST} loop=5 loop=6`, // repeated key
    `${TOKEN} event=run kind=crypto instance=${INST} loop=5 evictions=0`, // unknown key (old name)
    `${TOKEN} event=run kind=crypto instance=${INST} loop=5 evictions_availability=0`, // crypto with xStock count
    `${TOKEN} event=run kind=crypto instance=${INST} loop=`, // empty loop
    `${TOKEN} event=run kind=crypto instance=${INST} loop=5 stray`, // bare token
    `${TOKEN} event=toString kind=crypto instance=${INST} loop=5`, // prototype key as event (C-1)
    `${TOKEN} event=run kind=constructor instance=${INST} loop=5`, // prototype key as kind (C-1)
  ];
  const refused = parseTimerLines(text(bad), 'bad.log');
  assert.equal(refused.records.length, 0);
  assert.deepEqual(refused.malformed.map(m => m.where), bad.map((_, i) => `bad.log:${i + 1}`));
  assert.deepEqual(refused.malformed.map(m => m.problems[0]), ['missing instance', 'event tick', 'kind equity',
    'loop not an integer', 'repeated loop', 'unknown evictions', 'crypto with evictions_availability',
    'missing loop', 'bare token stray', 'event toString', 'kind constructor']);
  // A last line with no newline may still be being written; a value cut mid-digit would read as a valid
  // smaller number, so it is refused (Langston, Dec 26).
  const cut = parseTimerLines([...clean.slice(0, 8), clean[8].slice(0, -1)].join('\n'), 'live.log');
  assert.deepEqual(cut.malformed.map(m => [m.where, m.problems[0]]), [['live.log:9', 'unterminated last line']]);

  // 3. Value absences pass through as null (the grader types them); empty is not zero.
  const gaps = parseTimerLines([
    `${TOKEN} event=run kind=xstock instance=${INST} loop=600400 prev= mono0=600408.5 wall0= mono1=x evictions_cache=2`,
  ].join('\n') + '\n', 'gaps.log');
  const gapInput = buildChainInput([...parseTimerLines(text(clean.slice(1, 3)), 'a.log').records, ...gaps.records], OPTS);
  assert.deepEqual(gapInput.callbacks.map(c => [c.prevMs, c.wallMs, c.endMs, c.evictionsAvailability]),
    [[null, null, null, null]]);

  // 4. Placement inputs: a restart stamp and a later instance land on the loop clock; a later instance
  // emits two arm lines and counts as ONE restart, at its earliest arm wall.
  const NEXT = '777:1798242000000.5';
  const later = parseTimerLines(text([...clean, arm('crypto', 2_000_000, NEXT), arm('xstock', 2_000_200, NEXT)]), 'r.log');
  const withRestarts = buildChainInput(later.records, { ...OPTS, restartWallsMs: [WALL + 1_500_000] });
  assert.deepEqual(withRestarts.restartsMs, [1_500_000, 2_000_000]);
  // Each anchor cause has its own token (C-4).
  const refusalsFor = (lines, opts = OPTS) => buildChainInput(parseTimerLines(text(lines), 't.log').records, opts).refusals;
  assert.deepEqual(refusalsFor([...clean, arm('crypto', 900_000)]), ['crypto-arm-repeated']);
  assert.deepEqual(refusalsFor([...clean, arm('xstock', 900_000)]), ['xstock-arm-repeated']);
  assert.deepEqual(refusalsFor(clean, { ...OPTS, instance: 'no-such' }), ['no-such-instance']);
  assert.deepEqual(refusalsFor(clean.filter((_, i) => i !== 1)), ['crypto-arm-missing']);
  assert.deepEqual(refusalsFor(clean.map((l, i) => (i === 1 ? l.replace(/ wall=\d+/, ' wall=') : l))),
    ['anchor-wall-unreadable']);
  assert.deepEqual(refusalsFor(clean, { ...OPTS, anchorToleranceMs: undefined }), ['undeclared-anchor-tolerance']);
  // The xStock arm checks the crypto anchor (C-3): a 7 ms disagreement refuses at tolerance 5, and
  // passes at 10; no readable xStock arm means the anchor is unchecked.
  const skewed = clean.map((l, i) => (i === 2 ? arm('xstock', 300, INST, 7) : l));
  assert.deepEqual(refusalsFor(skewed), ['anchor-disagree']);
  assert.equal(refusalsFor(skewed, { ...OPTS, anchorToleranceMs: 10 }), undefined);
  assert.deepEqual(refusalsFor(clean.filter((_, i) => i !== 2)), ['anchor-unchecked']);

  // 5. Files: .log and .log.gz read the same; per-file walls reported, not dated by name.
  const dir = mkdtempSync(join(tmpdir(), 'row124b-reader-'));
  try {
    const plain = join(dir, 'error__2026-12-27_00-01-37.log');
    const packed = join(dir, 'error__2026-12-27_00-01-37.log.gz');
    writeFileSync(plain, text(clean));
    writeFileSync(packed, gzipSync(Buffer.from(text(clean))));
    const a = readFiles([plain]);
    const b = readFiles([packed]);
    assert.deepEqual(a.records.map(r => r.fields), b.records.map(r => r.fields));
    assert.equal(a.files[0].firstWall, new Date(WALL + 100).toISOString());
    assert.equal(a.files[0].lastWall, new Date(WALL + 1_803_100).toISOString());
    // --list still prints the instances when a line is bad (C-2); --out refuses on the same file.
    const dirty = join(dir, 'dirty.log');
    writeFileSync(dirty, text([...clean, bad[0]]));
    const self = fileURLToPath(import.meta.url);
    const listed = spawnSync(process.execPath, [self, '--list', dirty], { encoding: 'utf8' });
    assert.equal(listed.status, 2);
    assert.deepEqual(Object.keys(JSON.parse(listed.stdout).instances), [INST]);
    assert.match(listed.stderr, /dirty\.log:10/);
    const outRun = spawnSync(process.execPath, [self, '--instance', INST, '--through', new Date(through).toISOString(),
      '--anchor-tolerance', '5', '--out', join(dir, 'never.json'), dirty], { encoding: 'utf8' });
    assert.equal(outRun.status, 2);
    assert.equal(outRun.stdout, '');

    // 6. End to end through the grader: clean -> located; doctored -> its typed refusal.
    const grade = (lines) => {
      const parsedLines = parseTimerLines(text(lines), 'e2e.log');
      assert.equal(parsedLines.malformed.length, 0);
      const chainInput = buildChainInput(parsedLines.records, OPTS);
      const path = join(dir, `input-${Math.random().toString(36).slice(2)}.json`);
      writeFileSync(path, JSON.stringify(chainInput));
      const child = spawnSync(process.execPath, [fixture, '--chain-input', path], { encoding: 'utf8' });
      assert.equal(child.status, 0, child.stderr);
      return JSON.parse(child.stdout);
    };
    const located = grade(clean);
    assert.equal(located.disposition, 'located');
    assert.equal(located.chains['crypto-ohlc'].length, 3);
    assert.equal(located.chains['xstock-ohlc'].length, 3);
    assert.equal(located.proxySpreadMs, 0);
    const reasons = result => result.refusals.length ? result.refusals : result.gaps.map(g => g.reason);
    assert.deepEqual(reasons(grade(clean.filter((_, i) => i !== 5))), ['late-beyond-cadence']); // middle crypto gone
    assert.deepEqual(reasons(grade(clean.map((l, i) => (i === 5 ? l.replace(' prev=600100', '') : l)))),
      ['prev-unreadable']);
    assert.deepEqual(reasons(grade(clean.map((l, i) => (i === 4 ? l.replace(' evictions_availability=0', '') : l)))),
      ['no-count']);
    assert.deepEqual(reasons(grade([...clean, clean[8]])), ['unexpected']); // an exact duplicate tail line
    // A run line from another instance whose arm line is NOT in the handed files (a rotation boundary):
    // it still reaches the grader, which types it restart-in-window (Langston finding 2).
    const foreignRun = run('crypto', 1_500_000, 900_000, 10, 0).replace(`instance=${INST}`, `instance=${NEXT}`);
    const crossBoot = grade([...clean, foreignRun]);
    assert.deepEqual(reasons(crossBoot), ['restart-in-window']);
    return { located: located.disposition, crypto: located.chains['crypto-ohlc'].map(r => r.lateMs),
      xstock: located.chains['xstock-ohlc'].map(r => r.lateMs), refusedLines: refused.malformed.length };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------- CLI
const argv = process.argv.slice(2);
if (argv[0] === '--self-test') {
  console.log(JSON.stringify({ evidence: 'row124b timer-log reader, synthetic lines only', ...selfTest() }, null, 2));
} else if (argv.length) {
  const files = [];
  const opts = { restartWallsMs: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--list') opts.list = true;
    else if (arg === '--instance') opts.instance = argv[++i];
    else if (arg === '--through') opts.throughWallMs = Date.parse(argv[++i]);
    else if (arg === '--restart-wall') opts.restartWallsMs.push(Date.parse(argv[++i]));
    else if (arg === '--tolerance') opts.clockToleranceMs = Number(argv[++i]);
    else if (arg === '--anchor-tolerance') opts.anchorToleranceMs = Number(argv[++i]);
    else if (arg === '--out') opts.out = argv[++i];
    else files.push(arg);
  }
  if (!files.length) { console.error('no files given'); process.exit(2); }
  const { records, malformed, files: fileReport } = readFiles(files);
  if (opts.list) {
    // The hand-selection step must run even when a line is bad (Langston C-2): the bad lines go to
    // stderr and the exit is 2, but the listing still prints.
    if (malformed.length) console.error(JSON.stringify({ malformed }, null, 2));
    console.log(JSON.stringify({ files: fileReport, instances: listInstances(records) }, null, 2));
    if (malformed.length) process.exit(2);
  } else if (malformed.length) {
    console.error(JSON.stringify({ refused: 'malformed timer lines', malformed, files: fileReport }, null, 2));
    process.exit(2);
  } else {
    if (!opts.instance || !opts.out || opts.restartWallsMs.some(Number.isNaN)) {
      console.error('need --instance, --through, --out (and readable --restart-wall stamps)');
      process.exit(2);
    }
    const input = buildChainInput(records, opts);
    if (input.refusals) { console.error(JSON.stringify({ refused: input.refusals, files: fileReport })); process.exit(2); }
    writeFileSync(opts.out, JSON.stringify(input, null, 2));
    console.log(JSON.stringify({ wrote: opts.out, files: fileReport, callbacks: input.callbacks.length,
      readThroughMs: input.readThroughMs, restartsMs: input.restartsMs }, null, 2));
  }
}
else {
  console.error('usage: --self-test | --list <files> | --instance <id> --through <ISO> --anchor-tolerance <ms> --out <file> <files>');
  process.exit(2);
}
