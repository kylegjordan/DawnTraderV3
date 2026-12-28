#!/usr/bin/env node
// obj5_checklist.mjs -- B-MECHANICS-AUDIT OBJ-5 checklist generator (Langston ruling 1585202838101819475).
// Usage: node obj5_checklist.mjs --root <checkout> --pin <40-char sha> --sites <file of "ID path:line"> --out <file.json>
// Writes <out>.json and <out>.md. Refuses if the checkout HEAD is not --pin. Every checklist is stamped with the pin.
// R1-R5 are ENUMERATED by the compiler; the reader fills LANDS / SINK / ARM / R6. "enumerated: none to function boundary"
// is a measured empty list; "COULD NOT ENUMERATE: <why>" is a refusal, never an empty list.
// r2 (Langston control ruling 2026-12-23 11:14Z): ++/--, compound assignment, delete and a mutating method count as
// writes; R4b and site_assigns_this_field see a this-field written at any depth (this.a.b = , this.x += , this.x++);
// sites-file lines that do not parse are named, not dropped; R6 is asked on every sink, not only on R5 arms.
// r3 (Langston control clear 2026-12-23 12:51Z, 1585278775732609047): site_this_writes prints the written target's own
// text with its root beside it (never the root's name as if it were assigned); each R4b reference is labelled
// `binding write` (the field itself reassigned), `mutated (<how>)` (thisWrites on that reference's statement roots a
// write at this reference) or `read`; the md R4b header comes from the same predicate as site_assigns_this_field, and a
// this-field written() counts that thisWrites does not (a method call outside the 12 mutators) is printed as such.
// Cannot see: a method on `this` itself (this.bump()) mutating state is invisible to both predicates; thisWrites does
// not skip nested functions, so a write inside an inline callback in the site statement is attributed to the site;
// R4b lists reference NODES, so two references on one line print twice.
import { createRequire } from 'node:module';
import { resolve, relative, join } from 'node:path';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = resolve(opt('--root'));
const sitesFile = opt('--sites');
const outFile = opt('--out');
const ts = createRequire(join(ROOT, 'package.json'))('typescript');

function parse(cfgPath) {
  const abs = join(ROOT, cfgPath);
  if (!existsSync(abs)) return null;
  const read = ts.readConfigFile(abs, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(read.config, ts.sys, resolve(abs, '..'), undefined, abs);
}
const rootCfg = parse('tsconfig.json');
const serverCfg = parse('server/tsconfig.json');
const ANY = '**', STAR = '*';
const TEST_GLOBS = [`server/${ANY}/${STAR}.test.ts`, `shared/${ANY}/${STAR}.test.ts`, `client/src/${ANY}/${STAR}.test.ts`, `server/tests/${ANY}/${STAR}.ts`];
const testCfg = ts.parseJsonConfigFileContent({ compilerOptions: {}, include: TEST_GLOBS, exclude: ['node_modules'] }, ts.sys, ROOT);
const files = [...new Set([...rootCfg.fileNames, ...(serverCfg ? serverCfg.fileNames : []), ...testCfg.fileNames])];
const options = { ...rootCfg.options, noEmit: true };
const host = {
  getScriptFileNames: () => files, getScriptVersion: () => '0',
  getScriptSnapshot: (f) => (ts.sys.fileExists(f) ? ts.ScriptSnapshot.fromString(ts.sys.readFile(f)) : undefined),
  getCurrentDirectory: () => ROOT, getCompilationSettings: () => options,
  getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
  fileExists: ts.sys.fileExists, readFile: ts.sys.readFile, readDirectory: ts.sys.readDirectory,
  directoryExists: ts.sys.directoryExists, getDirectories: ts.sys.getDirectories,
};
const ls = ts.createLanguageService(host, ts.createDocumentRegistry());
const program = ls.getProgram();
const rel = (f) => relative(ROOT, f).split('\\').join('/');
const isTest = (f) => /\.test\.ts$/.test(f) || f.includes('/tests/');
const byRel = new Map(program.getSourceFiles().map((sf) => [rel(sf.fileName), sf]));

// ---- OBJ-5 checklist (Langston method ruling 1585202838101819475). Everything below runs on the Program above. ----
const PIN = opt('--pin');
const HEAD = execFileSync('git', ['-C', ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (!PIN || HEAD !== PIN) { console.error(`REFUSED: checkout HEAD ${HEAD} is not --pin ${PIN}`); process.exit(2); }
const lineOf = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;
const at = (sf, n) => `${rel(sf.fileName)}:${lineOf(sf, n.getStart(sf))}`;
const txt = (sf, n) => n.getText(sf).replace(/\s+/g, ' ').slice(0, 110);
const isFn = (n) => ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isConstructorDeclaration(n) || ts.isGetAccessor(n) || ts.isSetAccessor(n);
const enclosingFn = (n) => { let p = n.parent; while (p && !isFn(p)) p = p.parent; return p || null; };
function nodeAt(sf, pos) { let f = sf; const v = (n) => { if (pos >= n.getStart(sf) && pos < n.getEnd()) { f = n; ts.forEachChild(n, v); } }; ts.forEachChild(sf, v); return f; }
// stops at a class member too, so a field declaration's statement is the declaration, not the whole class (Langston 13:47Z (a))
const stmtOf = (n) => { let p = n; while (p.parent && !ts.isBlock(p.parent) && !ts.isSourceFile(p.parent) && !ts.isCaseClause(p.parent) && !ts.isDefaultClause(p.parent) && !ts.isClassLike(p.parent)) p = p.parent; return p; };
// every node of fn's own body, nested functions excluded
function own(fn, cb) { const v = (n) => { if (n !== fn && isFn(n)) return; cb(n); ts.forEachChild(n, v); }; if (fn.body) ts.forEachChild(fn.body, v); }
function innermostTry(n, fn) { let p = n.parent; while (p && p !== fn) { if (ts.isTryStatement(p) && n.getStart() >= p.tryBlock.getStart() && n.getEnd() <= p.tryBlock.getEnd()) return p; p = p.parent; } return null; }
const tryCell = (sf, n, fn) => { const t = innermostTry(n, fn); return t ? `try ${at(sf, t)}${t.catchClause ? `, catch ${at(sf, t.catchClause)}` : ', no catch (finally only)'}` : 'none to function boundary'; };
// a "name" is a bare identifier or this.<prop>
function namesIn(n) { const s = new Set(); const v = (x) => { if (ts.isPropertyAccessExpression(x) && x.expression.kind === ts.SyntaxKind.ThisKeyword) { s.add(`this.${x.name.text}`); return; } if (ts.isIdentifier(x) && !(x.parent && ts.isPropertyAccessExpression(x.parent) && x.parent.name === x)) s.add(x.text); ts.forEachChild(x, v); }; v(n); return s; }
// the this.<prop> node at the root of a write target: this.a, this.a.b.c and this.a[i] all root at this.a
const unwrap = (e) => { let x = e; while (ts.isParenthesizedExpression(x) || ts.isNonNullExpression(x) || ts.isAsExpression(x)) x = x.expression; return x; };
function thisRoot(e) { let x = unwrap(e); while (ts.isPropertyAccessExpression(x) || ts.isElementAccessExpression(x)) { if (x.expression.kind === ts.SyntaxKind.ThisKeyword) return ts.isPropertyAccessExpression(x) ? x : null; x = unwrap(x.expression); } return null; }
const isIncDec = (x) => (ts.isPrefixUnaryExpression(x) || ts.isPostfixUnaryExpression(x)) && (x.operator === ts.SyntaxKind.PlusPlusToken || x.operator === ts.SyntaxKind.MinusMinusToken);
const isAssign = (x) => ts.isBinaryExpression(x) && x.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && x.operatorToken.kind <= ts.SyntaxKind.LastAssignment;
const MUTATORS = new Set(['set', 'push', 'add', 'delete', 'clear', 'splice', 'unshift', 'pop', 'shift', 'sort', 'reverse', 'fill']);
// every this-field an expression writes: an assignment (any operator), ++/--, delete, or a mutating method on it
function thisWrites(n) { const out = []; const v = (x) => { let tg = null, how = null;
  if (isAssign(x)) { tg = x.left; how = x.operatorToken.getText(); } else if (isIncDec(x)) { tg = x.operand; how = x.operator === ts.SyntaxKind.PlusPlusToken ? '++' : '--'; }
  else if (ts.isDeleteExpression(x)) { tg = x.expression; how = 'delete'; } else if (ts.isCallExpression(x) && ts.isPropertyAccessExpression(x.expression) && MUTATORS.has(x.expression.name.text)) { tg = x.expression.expression; how = `.${x.expression.name.text}()`; }
  if (tg) { const r = thisRoot(tg); if (r) out.push({ root: r, how, target: unwrap(tg) }); } ts.forEachChild(x, v); }; v(n); return out; }
function written(stmt) { // names a statement declares, assigns, or mutates through a method call (x.set/push/...)
  const s = new Set(); const v = (x) => {
    if (ts.isVariableDeclaration(x)) namesIn(x.name).forEach((k) => s.add(k));
    if (ts.isBinaryExpression(x) && x.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && x.operatorToken.kind <= ts.SyntaxKind.LastAssignment) { const l = ts.isElementAccessExpression(x.left) ? x.left.expression : x.left; namesIn(l).forEach((k) => s.add(k)); }
    if (ts.isCallExpression(x) && ts.isPropertyAccessExpression(x.expression)) { const r = x.expression.expression; if (ts.isIdentifier(r)) s.add(r.text); if (ts.isPropertyAccessExpression(r) && r.expression.kind === ts.SyntaxKind.ThisKeyword) s.add(`this.${r.name.text}`); }
    if (isIncDec(x) || ts.isDeleteExpression(x)) { const o = unwrap(isIncDec(x) ? x.operand : x.expression); namesIn(ts.isElementAccessExpression(o) ? o.expression : o).forEach((k) => s.add(k)); }
    if (ts.isForOfStatement(x) || ts.isForInStatement(x)) namesIn(x.initializer).forEach((k) => s.add(k));
    ts.forEachChild(x, v); }; v(stmt); return s; }
const isAwaitish = (x) => ts.isAwaitExpression(x) || ts.isThrowStatement(x);
function exitKind(x) { if (ts.isReturnStatement(x)) return 'return'; if (ts.isThrowStatement(x)) return 'throw'; if (ts.isContinueStatement(x)) return 'continue'; if (ts.isBreakStatement(x)) return 'break'; return null; }

function checklist(id, path, line) {
  const out = { id, site: `${path}:${line}`, pin: PIN };
  const sf = byRel.get(path.startsWith('server/') || path.startsWith('shared/') ? path : `server/${path}`);
  if (!sf) return { ...out, could_not_enumerate: 'file not in the program' };
  const lt = sf.text.split('\n')[line - 1]; if (lt === undefined) return { ...out, could_not_enumerate: 'line past end of file' };
  const node = nodeAt(sf, sf.getPositionOfLineAndCharacter(line - 1, 0) + (lt.length - lt.trimStart().length));
  const fn = isFn(node) ? node : enclosingFn(node); if (!fn || !fn.body) return { ...out, could_not_enumerate: 'no enclosing function body' };
  const site = stmtOf(node); const S0 = site.getStart(sf), S1 = site.getEnd();
  out.function = `${fn.name ? fn.name.getText(sf) : '(anonymous)'} @ ${at(sf, fn)}`; out.site_text = txt(sf, site);
  const all = []; own(fn, (n) => all.push(n));
  const stmts = all.filter((n) => n === stmtOf(n) && !ts.isBlock(n));
  // R1: awaits/throws in statements before the site that write a name the site (transitively) reads
  const need = new Set(namesIn(site)); let grew = true; const feeders = new Set();
  while (grew) { grew = false; for (const st of stmts) { if (st.getEnd() > S0 || feeders.has(st)) continue; const w = written(st); if ([...w].some((k) => need.has(k))) { feeders.add(st); grew = true; namesIn(st).forEach((k) => need.add(k)); let p = st.parent; while (p && p !== fn) { if ((ts.isForOfStatement(p) || ts.isForStatement(p) || ts.isIfStatement(p) || ts.isWhileStatement(p) || ts.isForInStatement(p)) && p.getStart() < S0) { const h = ts.isIfStatement(p) || ts.isWhileStatement(p) ? p.expression : ts.isForStatement(p) ? p.condition || p : p.expression; if (h) namesIn(h).forEach((k) => need.add(k)); } p = p.parent; } } } }
  out.R1 = all.filter((x) => isAwaitish(x) && x.getEnd() <= S0 && [...feeders].some((f) => x.getStart() >= f.getStart() && x.getEnd() <= f.getEnd())).map((x) => ({ at: at(sf, x), text: txt(sf, x), lands: tryCell(sf, x, fn) }));
  // R2: every await/throw after the site in the function, each with its innermost try
  out.R2 = all.filter((x) => isAwaitish(x) && x.getStart(sf) >= S1).map((x) => ({ at: at(sf, x), text: txt(sf, x), lands: tryCell(sf, x, fn) }));
  out.R2_site_itself = all.filter((x) => isAwaitish(x) && x.getStart(sf) >= S0 && x.getEnd() <= S1).map((x) => ({ at: at(sf, x), text: txt(sf, x), lands: tryCell(sf, x, fn) }));
  // R3: each call expression of the function and how its result is handled
  const nm = fn.name || (fn.parent && ts.isVariableDeclaration(fn.parent) ? fn.parent.name : null) || (fn.parent && ts.isPropertyAssignment(fn.parent) ? fn.parent.name : null);
  if (!nm) out.R3 = { could_not_enumerate: 'anonymous function: no name to search; the reader names its caller' };
  else { let groups; try { groups = ls.findReferences(sf.fileName, nm.getStart(sf)) || []; } catch (e) { groups = null; out.R3 = { could_not_enumerate: `findReferences threw: ${String(e.message).slice(0, 80)}` }; }
    if (groups) { out.R3 = []; for (const g of groups) for (const r of g.references) { if (r.isDefinition) continue; const rsf = program.getSourceFile(r.fileName); if (!rsf) continue; let c = nodeAt(rsf, r.textSpan.start); while (c && !ts.isCallExpression(c) && !ts.isNewExpression(c) && !ts.isSourceFile(c) && !ts.isStatement(c)) c = c.parent;
      let how = 'reference, not a call (passed or stored)'; if (c && (ts.isCallExpression(c) || ts.isNewExpression(c))) { const p = c.parent; how = ts.isAwaitExpression(p) ? 'await' : ts.isVoidExpression(p) ? 'void' : ts.isExpressionStatement(p) ? 'bare (not awaited, result dropped)' : (ts.isPropertyAccessExpression(p) && ['catch', 'then', 'finally'].includes(p.name.text)) ? `.${p.name.text}` : ts.isReturnStatement(p) ? 'returned to its caller' : 'value used'; }
      const efn = enclosingFn(c || rsf); out.R3.push({ at: `${rel(r.fileName)}:${lineOf(rsf, r.textSpan.start)}`, how, test: /\.test\.ts$|\/tests\//.test(r.fileName), in_try: c && efn ? tryCell(rsf, c, efn) : 'top level' }); } } }
  // R4a: later reads, in this function, of each name the site assigns or branches on
  const assigns = written(site); const branch = new Set(); if (ts.isIfStatement(site) || ts.isWhileStatement(site)) namesIn(site.expression).forEach((k) => branch.add(k));
  const watch = new Set([...assigns, ...branch]); out.R4_names = [...watch];
  out.R4a = all.filter((x) => x.getStart(sf) >= S1 && ((ts.isIdentifier(x) && watch.has(x.text) && !(x.parent && ts.isPropertyAccessExpression(x.parent) && x.parent.name === x)) || (ts.isPropertyAccessExpression(x) && x.expression.kind === ts.SyntaxKind.ThisKeyword && watch.has(`this.${x.name.text}`)))).map((x) => ({ at: at(sf, x), name: x.getText(sf), stmt: txt(sf, stmtOf(x)) }));
  // R4b: find-all-references on each this.<prop> the site WRITES, at any depth (reads and writes outside this function)
  out.R4b = []; out.site_this_writes = []; const seenProp = new Set();
  for (const w of thisWrites(site)) { const prop = w.root.name.text; out.site_this_writes.push(`${w.target.getText(sf)} ${w.how} (root this.${prop}) @ ${at(sf, w.target)}`); if (seenProp.has(prop)) continue; seenProp.add(prop);
    let gs = []; try { gs = ls.findReferences(sf.fileName, w.root.name.getStart(sf)) || []; } catch (e) { out.R4b.push({ prop, could_not_enumerate: String(e.message).slice(0, 60) }); }
    for (const g of gs) for (const r of g.references) { if (r.isDefinition) continue; const rsf = program.getSourceFile(r.fileName); if (!rsf) continue; const rn = nodeAt(rsf, r.textSpan.start); if (enclosingFn(rn) === fn) continue; const mut = thisWrites(stmtOf(rn)).filter((m) => m.root.name.getStart(rsf) === r.textSpan.start).map((m) => m.how);
      out.R4b.push({ prop, at: `${rel(r.fileName)}:${lineOf(rsf, r.textSpan.start)}`, access: r.isWriteAccess ? 'binding write' : mut.length ? `mutated (${[...new Set(mut)].join(', ')})` : 'read', test: isTest(rel(r.fileName)), stmt: txt(rsf, stmtOf(rn)) }); } }
  const rooted = new Set(thisWrites(site).map((w) => `this.${w.root.name.text}`));
  out.site_this_fields_written_only = [...assigns].filter((k) => k.startsWith('this.') && !rooted.has(k));
  out.site_assigns_this_field = out.site_this_writes.length > 0 || out.site_this_fields_written_only.length > 0;
  // R5: every exit reachable after the site in this function, plus fallthrough
  out.R5 = all.filter((x) => exitKind(x) && x.getStart(sf) >= S0).map((x) => ({ at: at(sf, x), kind: exitKind(x), text: txt(sf, x) }));
  out.R5.push({ at: `${rel(sf.fileName)}:${lineOf(sf, fn.body.getEnd())}`, kind: 'fallthrough to function end', text: '' });
  return out;
}
const cell = (list, f) => (Array.isArray(list) ? (list.length ? list.map(f).join('\n') : '  - enumerated: none to function boundary') : `  - COULD NOT ENUMERATE: ${list.could_not_enumerate}`);
const md = (c) => c.could_not_enumerate ? `## ${c.id} ${c.site}\nPIN ${c.pin}\nCOULD NOT ENUMERATE: ${c.could_not_enumerate}\n` : [
  `## ${c.id} ${c.site}`, `PIN ${c.pin} · function ${c.function}`, `site: \`${c.site_text}\``,
  `**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)`, cell(c.R1, (x) => `  - ${x.at} \`${x.text}\` → ${x.lands} · LANDS: ___ · SINK: ___ · R6: ___`),
  `**R2 unguarded stretch** (every await/throw after the site; reader: same)`, cell(c.R2, (x) => `  - ${x.at} \`${x.text}\` → ${x.lands} · LANDS: ___ · SINK: ___ · R6: ___`),
  `**R3 caller handling** (reader: where the function's rejection lands, per caller)`, cell(c.R3, (x) => `  - ${x.at} ${x.how}${x.test ? ' [test]' : ''} · ${x.in_try} · LANDS: ___`),
  `**R4a forward reads** of ${c.R4_names.length ? c.R4_names.join(', ') : '(the site assigns and branches on no name)'} (reader: arm changed, first sink)`, cell(c.R4a, (x) => `  - ${x.at} \`${x.stmt}\` · ARM: ___ · SINK: ___ · R6: ___`),
  `**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of ${c.site_assigns_this_field ? [...c.site_this_writes, ...c.site_this_fields_written_only.map((k) => `${k} (a method call on it that is not one of the 12 mutators: counted as a write, R4b not run)`)].join(', ') : '(the site writes no this-field)'}`, cell(c.R4b, (x) => x.could_not_enumerate ? `  - ${x.prop}: COULD NOT ENUMERATE ${x.could_not_enumerate}` : `  - ${x.prop} ${x.access} ${x.at}${x.test ? ' [test]' : ''} \`${x.stmt}\` · ARM: ___ · SINK: ___ · R6: ___`),
  `**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing`, cell(c.R5, (x) => `  - ${x.at} ${x.kind} \`${x.text}\` · ARM: ___ · R6: ___`), ''].join('\n');
const rows = [];
const unmatched = [];
for (const raw of readFileSync(sitesFile, 'utf8').split(/\r?\n/)) { const s = raw.trim(); if (!s || s.startsWith('#')) continue; const m = s.match(/^(\S+)\s+(\S+):(\d+)$/); if (m) rows.push(checklist(m[1], m[2], Number(m[3]))); else unmatched.push(s); }
const notInProgram = rows.filter((r) => r.could_not_enumerate === 'file not in the program').map((r) => r.site);
writeFileSync(outFile, JSON.stringify({ tool: 'obj5_checklist.mjs', pin: PIN, head: HEAD, ts_version: ts.version, program_files: files.length, unmatched_lines: unmatched, not_in_program: notInProgram, rows }, null, 1));
writeFileSync(outFile.replace(/\.json$/, '.md'), `# OBJ-5 checklists · PIN ${PIN} · TS ${ts.version} · program ${files.length} files · rows ${rows.length} · unmatched sites-file lines ${unmatched.length}${unmatched.length ? ': ' + unmatched.join(' | ') : ''} · not in the program ${notInProgram.length}${notInProgram.length ? ': ' + notInProgram.join(', ') : ''}\n\n` + rows.map(md).join('\n'));
console.log(`pin ${PIN} rows ${rows.length} could_not_enumerate ${rows.filter((r) => r.could_not_enumerate).length} unmatched_lines ${unmatched.length} not_in_program ${notInProgram.length}`);
for (const u of unmatched) console.log(`UNMATCHED sites-file line: ${u}`);
