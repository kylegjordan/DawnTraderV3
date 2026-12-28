#!/usr/bin/env node
// B-PROVENANCE-LOSS-CENSUS P1 (row 123) - the provenance-loss census scanner.
// A LEAD for the P2 census table, never a verdict: every hit is read by hand and given one of rule 24's outcomes.
// Type-aware and multi-line, using the repo's own pinned TypeScript over the server program (root + server
// tsconfig, test files excluded), so a shape split across lines or held under any variable name is still seen.
//
// Rules (pre-audit P1; the mechanism letters are the scope's):
//   e            carry-forward: an object literal with a FRESH time value (Date.now(), new Date(), ...) beside a
//                value read from a prior-row binding (a store read found by data flow, not by name).
//   default-seed a store write whose value resolves to a module constant, a literal-initialised local, a `??`/`||`
//                literal fallback, or a conditional with a literal branch.
//   g            a scalar `number` parameter whose call sites pass a property of an object that also carries a
//                time-like field (the time is dropped at the boundary).
//   f            a function returning an object with a price-like field and no time/source field, while a sibling
//                in the same file returns one that has it.
//   relabel      an object literal that sets `source`/`provenance`/`kind` to a string literal while copying a value
//                from a record that carried its own provenance field (provenance overwritten).
//   ttl-less     a function that reads a keyed Map whose value type carries a time field and never reads any time.
//   default-read (Langston C-2) a `??`/`||` fallback to a module constant, an instance field or a literal on a value
//                read out of a keyed store or collection whose record has no per-field provenance.
//
// Fixtures (scripts/provenance-census/fixtures/fixture-<rule>.ts) run on EVERY invocation in their own program; each must be hit
// by its rule or the run aborts (exit 3). The real-program control for default-read is located by text
// (`latest.pairRegime ?? this.currentRegime` and `latest.regimeScore ?? 50` in telemetry-aggregator.ts); a miss
// there also aborts.
//
// Usage:  node scripts/provenance-census/scan.mjs [--root <repo>] [--out <file.md>] [--json]
// Exit:   0 ran, fixtures and controls hit · 2 error · 3 a fixture or control missed (no table written).
import { createRequire } from 'node:module';
import { resolve, relative, join, dirname } from 'node:path';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = resolve(opt('--root') || process.cwd());
const OUT = opt('--out') || join(ROOT, 'Claude Comms and Packages', 'Change Lists', 'B_PROVENANCE_LOSS_CENSUS_TABLE.md');
const JSON_OUT = args.includes('--json');
const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURE_DIR = join(HERE, 'fixtures');

let ts;
try { ts = createRequire(join(ROOT, 'package.json'))('typescript'); }
catch (e) { console.error(`cannot load the repo's typescript from ${ROOT}: ${e.message}`); process.exit(2); }

export const RULES = ['e', 'default-seed', 'g', 'f', 'relabel', 'ttl-less', 'default-read'];

const TIME_RE = /At(Ms|Iso)?$|^(t|ts|tsMs|time|timestamp|timestampMs)$|[Tt]imestamp|observedAt|^lastUpdated|^updatedAt|^fetchedAt/;
const PRICE_RE = /[Pp]rice|^bids?$|^asks?$|Bid$|Ask$|^mid$|Mid$|^mark$|Mark$|[Ss]pread|^last$|^close$/;
const PROV_RE = /^(source|provenance|kind|origin)$|Source$|Provenance$|Origin$/;
const STORE_READ_METHODS = new Set(['get', 'at', 'find', 'findLast', 'peek']);
const ITER_METHODS = new Set(['forEach', 'map', 'filter', 'find', 'findLast', 'some', 'every', 'reduce', 'flatMap', 'sort']);
const STORE_WRITE_CALLEE = /^(set|put|upsert|write|store|cache|update|record|add|seed|push|unshift)/i;

const UNSEEN = [
  'JavaScript (.mjs/.js) and everything outside the root and server tsconfig includes - scripts/ included, so this scanner cannot see itself',
  'test files (excluded on purpose: the census is of production writers and readers)',
  'store writes through a callee whose name does not start with set/put/upsert/write/store/cache/update/record/add/seed/push/unshift, unless it is Map.set or an assignment to a this/module property (default-seed and e)',
  'data flow deeper than three hops through local declarations, through function returns, or through object spreads',
  'string-keyed access (obj[name]) whose type the checker widens to any',
  'raw SQL, JSON config and database-side defaults',
];

function parseCfg(cfgPath) {
  const abs = join(ROOT, cfgPath);
  if (!existsSync(abs)) return null;
  const read = ts.readConfigFile(abs, ts.sys.readFile);
  if (read.error) throw new Error(`${cfgPath}: ${ts.flattenDiagnosticMessageText(read.error.messageText, '\n')}`);
  return ts.parseJsonConfigFileContent(read.config, ts.sys, resolve(abs, '..'), undefined, abs);
}

const isTest = (f) => /\.test\.ts$/.test(f) || /\/server\/tests\//.test(f.split('\\').join('/'));

// ── helpers ────────────────────────────────────────────────────────────────────────────────────────────────
function strip(e) {
  while (e && (ts.isParenthesizedExpression(e) || ts.isNonNullExpression(e) || ts.isAsExpression(e) || ts.isTypeAssertionExpression(e) || (ts.isSatisfiesExpression && ts.isSatisfiesExpression(e)))) e = e.expression;
  return e;
}
function propName(n) {
  if (!n) return null;
  if (ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isNumericLiteral(n) || ts.isPrivateIdentifier(n)) return n.text;
  return null;
}
function calleeName(call) {
  const c = strip(call.expression);
  if (ts.isPropertyAccessExpression(c)) return c.name.text;
  if (ts.isIdentifier(c)) return c.text;
  return null;
}
function isFreshTime(e) {
  e = strip(e);
  if (!e) return false;
  if (ts.isCallExpression(e)) {
    const c = strip(e.expression);
    if (ts.isPropertyAccessExpression(c)) {
      const obj = strip(c.expression);
      if (ts.isIdentifier(obj) && (obj.text === 'Date' || obj.text === 'performance') && c.name.text === 'now') return true;
      if (['toISOString', 'getTime', 'valueOf'].includes(c.name.text) && isFreshTime(obj)) return true;
    }
    return false;
  }
  if (ts.isNewExpression(e)) {
    const c = strip(e.expression);
    return ts.isIdentifier(c) && c.text === 'Date' && (!e.arguments || e.arguments.length === 0);
  }
  return false;
}
function rootIdent(e) {
  e = strip(e);
  while (e && (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) || ts.isNonNullExpression(e) || ts.isParenthesizedExpression(e))) e = strip(e.expression);
  return e && ts.isIdentifier(e) ? e : null;
}
function isLiteralish(e) {
  e = strip(e);
  if (!e) return false;
  if (ts.isNumericLiteral(e)) return true;
  if (ts.isPrefixUnaryExpression(e) && ts.isNumericLiteral(e.operand)) return true;
  if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return e.text.length > 0;
  if (e.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (ts.isBinaryExpression(e) && [ts.SyntaxKind.AsteriskToken, ts.SyntaxKind.SlashToken, ts.SyntaxKind.PlusToken, ts.SyntaxKind.MinusToken].includes(e.operatorToken.kind)) return isLiteralish(e.left) && isLiteralish(e.right);
  return false;
}

export function makeRules(program, rel) {
  const checker = program.getTypeChecker();
  const hits = Object.fromEntries(RULES.map((r) => [r, []]));
  const add = (rule, sf, node, detail) => {
    const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
    const text = node.getText(sf).replace(/\s+/g, ' ').slice(0, 140);
    hits[rule].push({ file: rel(sf.fileName), line, text, detail: detail || '' });
  };

  const declOf = (id) => {
    let sym = checker.getSymbolAtLocation(id);
    if (!sym) return null;
    if (sym.flags & ts.SymbolFlags.Alias) { try { sym = checker.getAliasedSymbol(sym); } catch { /* keep */ } }
    return sym.valueDeclaration || (sym.declarations && sym.declarations[0]) || null;
  };
  const isModuleConst = (decl) => {
    if (!decl || !ts.isVariableDeclaration(decl)) return false;
    const list = decl.parent; const stmt = list && list.parent;
    return !!(stmt && ts.isVariableStatement(stmt) && ts.isSourceFile(stmt.parent) && (list.flags & ts.NodeFlags.Const));
  };
  // A value read out of a store or collection, found by data flow from the binding's declaration.
  const storeOrigin = (id, depth = 0) => {
    if (!id || depth > 3) return false;
    const d = declOf(id);
    if (!d) return false;
    if (ts.isVariableDeclaration(d)) {
      const forOf = d.parent && d.parent.parent;
      if (forOf && ts.isForOfStatement(forOf)) return true;
      if (!d.initializer) return false;
      return containsStoreRead(d.initializer, depth);
    }
    if (ts.isBindingElement(d)) {
      let p = d.parent; while (p && !ts.isVariableDeclaration(p)) p = p.parent;
      if (p) { const forOf = p.parent && p.parent.parent; if (forOf && ts.isForOfStatement(forOf)) return true; if (p.initializer) return containsStoreRead(p.initializer, depth); }
      return false;
    }
    if (ts.isParameter(d)) {
      const fn = d.parent;
      if (fn && (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) && fn.parent && ts.isCallExpression(fn.parent)) return ITER_METHODS.has(calleeName(fn.parent));
      return false;
    }
    return false;
  };
  const containsStoreRead = (e, depth) => {
    e = strip(e);
    if (!e) return false;
    if (ts.isElementAccessExpression(e)) return true;
    if (ts.isCallExpression(e)) {
      const n = calleeName(e);
      if (STORE_READ_METHODS.has(n)) return true;
      if (ts.isPropertyAccessExpression(strip(e.expression))) return containsStoreRead(strip(e.expression).expression, depth);
      return false;
    }
    if (ts.isPropertyAccessExpression(e)) return containsStoreRead(e.expression, depth);
    if (ts.isAwaitExpression(e)) return containsStoreRead(e.expression, depth);
    if (ts.isBinaryExpression(e) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(e.operatorToken.kind)) return containsStoreRead(e.left, depth);
    if (ts.isConditionalExpression(e)) return containsStoreRead(e.whenTrue, depth) || containsStoreRead(e.whenFalse, depth);
    if (ts.isIdentifier(e)) return storeOrigin(e, depth + 1);
    return false;
  };
  // A fresh time, directly or through a const local initialised to one (`const now = Date.now()`).
  const freshTime = (e) => {
    e = strip(e);
    if (isFreshTime(e)) return true;
    if (e && ts.isIdentifier(e)) { const d = declOf(e); return !!(d && ts.isVariableDeclaration(d) && d.initializer && isFreshTime(d.initializer)); }
    return false;
  };
  // Value-side read of a prior row: obj.field / obj[k] rooted at a store-origin binding, through ??/|| and ?:,
  // and through up to two local declarations (`const _bid = existing?.bid ?? price` then `bid: _bid`).
  const priorRowRead = (e, depth = 0) => {
    e = strip(e);
    if (!e || depth > 2) return null;
    if (ts.isIdentifier(e)) { const d = declOf(e); return d && ts.isVariableDeclaration(d) && d.initializer && d.getSourceFile() === e.getSourceFile() ? priorRowRead(d.initializer, depth + 1) : null; }
    if (ts.isBinaryExpression(e) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(e.operatorToken.kind)) return priorRowRead(e.left, depth) || priorRowRead(e.right, depth);
    if (ts.isConditionalExpression(e)) return priorRowRead(e.whenTrue, depth) || priorRowRead(e.whenFalse, depth);
    if (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e)) {
      const r = rootIdent(e);
      if (r && storeOrigin(r)) return e;
    }
    return null;
  };
  // Default-like source inside a value expression (one to three hops through locals).
  const defaultSource = (e, depth = 0) => {
    e = strip(e);
    if (!e || depth > 3) return null;
    if (ts.isIdentifier(e)) {
      const d = declOf(e);
      if (!d || !ts.isVariableDeclaration(d) || !d.initializer) return null;
      if (isModuleConst(d) && isLiteralish(d.initializer)) return `module constant ${e.text}`;
      const isLet = d.parent && !(d.parent.flags & ts.NodeFlags.Const);
      if (isLet && isLiteralish(d.initializer)) return `local ${e.text} initialised to ${d.initializer.getText()}`;
      return defaultSource(d.initializer, depth + 1);
    }
    if (ts.isPropertyAccessExpression(e)) {
      const r = rootIdent(e);
      if (r) { const d = declOf(r); if (isModuleConst(d) && d.initializer && ts.isObjectLiteralExpression(strip(d.initializer))) return `module constant ${e.getText()}`; }
      return null;
    }
    if (ts.isBinaryExpression(e)) {
      const k = e.operatorToken.kind;
      if (k === ts.SyntaxKind.QuestionQuestionToken || k === ts.SyntaxKind.BarBarToken) {
        if (isLiteralish(e.right)) return `fallback ${e.operatorToken.getText()} ${e.right.getText()}`;
        return defaultSource(e.right, depth + 1);
      }
      if ([ts.SyntaxKind.AsteriskToken, ts.SyntaxKind.SlashToken, ts.SyntaxKind.PlusToken, ts.SyntaxKind.MinusToken].includes(k)) return defaultSource(e.left, depth + 1) || defaultSource(e.right, depth + 1);
      return null;
    }
    if (ts.isConditionalExpression(e)) {
      if (isLiteralish(e.whenTrue) !== isLiteralish(e.whenFalse)) return `conditional literal branch ${(isLiteralish(e.whenTrue) ? e.whenTrue : e.whenFalse).getText()}`;
      return defaultSource(e.whenTrue, depth + 1) || defaultSource(e.whenFalse, depth + 1);
    }
    return null;
  };
  const isMapReceiver = (expr) => {
    const t = checker.getTypeAtLocation(expr);
    const s = t && (t.getSymbol() || t.aliasSymbol);
    return !!(s && /^(Map|WeakMap)$/.test(s.getName()));
  };
  const mapValueType = (expr) => {
    const t = checker.getNonNullableType(checker.getTypeAtLocation(expr));
    const a = t.typeArguments || (checker.getTypeArguments ? (() => { try { return checker.getTypeArguments(t); } catch { return []; } })() : []);
    return a && a.length === 2 ? a[1] : null;
  };
  const propsOf = (type) => {
    if (!type) return [];
    const t = checker.getNonNullableType(type);
    if (t.isUnion && t.isUnion()) return t.types.flatMap((u) => checker.getPropertiesOfType(u).map((p) => p.getName()));
    return checker.getPropertiesOfType(t).map((p) => p.getName());
  };
  // A store write: Map.set value · assignment into a this/module/element target · argument of a store-named callee.
  const storeWriteContext = (node) => {
    const p = node.parent;
    if (!p) return null;
    if (ts.isCallExpression(p) && p.arguments.includes(node)) {
      const n = calleeName(p);
      const c = strip(p.expression);
      if (n === 'set' && ts.isPropertyAccessExpression(c) && isMapReceiver(c.expression)) return 'Map.set';
      if (n && STORE_WRITE_CALLEE.test(n)) return `${n}()`;
      return null;
    }
    if (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.EqualsToken && p.right === node) {
      const l = strip(p.left);
      if (ts.isElementAccessExpression(l)) return 'element assignment';
      if (ts.isPropertyAccessExpression(l)) {
        const r = strip(l.expression);
        if (r.kind === ts.SyntaxKind.ThisKeyword) return 'this assignment';
        const ri = rootIdent(l); const d = ri && declOf(ri);
        if (d && ts.isVariableDeclaration(d) && d.parent && d.parent.parent && ts.isVariableStatement(d.parent.parent) && ts.isSourceFile(d.parent.parent.parent)) return 'module assignment';
      }
    }
    return null;
  };

  const perFileReturns = new Map();
  const fnLike = (n) => ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isGetAccessorDeclaration(n);

  function visitFile(sf) {
    const visit = (node) => {
      // ── e and relabel: object literals ──
      if (ts.isObjectLiteralExpression(node)) {
        const props = node.properties.filter((p) => ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p));
        const init = (p) => (ts.isPropertyAssignment(p) ? p.initializer : p.name);
        const fresh = props.filter((p) => freshTime(init(p)));
        if (fresh.length) {
          for (const p of props) {
            if (fresh.includes(p)) continue;
            const nm = propName(p.name);
            if (nm && TIME_RE.test(nm)) continue; // carrying the row's own time is correct, not a carry-forward
            const r = ts.isPropertyAssignment(p) ? priorRowRead(p.initializer) : null;
            if (r) { add('e', sf, p, `value ${nm} from prior row (${r.getText(sf).replace(/\s+/g, ' ').slice(0, 60)}) beside fresh ${propName(fresh[0].name)}`); }
          }
        }
        const label = props.find((p) => ts.isPropertyAssignment(p) && /^(source|provenance|kind)$/.test(propName(p.name) || '') && isLiteralish(p.initializer));
        if (label) {
          for (const p of props) {
            if (p === label || !ts.isPropertyAssignment(p)) continue;
            const v = strip(p.initializer);
            const base = v && (ts.isPropertyAccessExpression(v) || ts.isElementAccessExpression(v)) ? v.expression : null;
            if (!base) continue;
            const names = propsOf(checker.getTypeAtLocation(base));
            if (names.some((n) => /^(source|provenance|kind)$/.test(n))) { add('relabel', sf, p, `${propName(p.name)} copied from a record with its own provenance; labelled ${label.initializer.getText(sf)}`); break; }
          }
        }
        // default-seed through an object literal written to a store
        const ctx = storeWriteContext(node);
        if (ctx) {
          for (const p of props) {
            const nm = propName(p.name);
            if (nm && TIME_RE.test(nm)) continue;
            let src = null;
            if (ts.isShorthandPropertyAssignment(p)) { src = defaultSource(p.name); }
            else if (!isLiteralish(p.initializer)) { src = defaultSource(p.initializer); }
            if (src) add('default-seed', sf, p, `${ctx}: ${nm} <- ${src}`);
          }
        }
      }
      // default-seed: a scalar value written straight into a store
      if (ts.isCallExpression(node) && calleeName(node) === 'set' && node.arguments.length === 2) {
        const c = strip(node.expression);
        const v = strip(node.arguments[1]);
        if (ts.isPropertyAccessExpression(c) && isMapReceiver(c.expression) && v && !ts.isObjectLiteralExpression(v)) {
          const src = !isLiteralish(v) ? defaultSource(v) : null;
          if (src) add('default-seed', sf, node, `Map.set value <- ${src}`);
        }
      }
      // ── g: scalar number parameter fed a property of a timestamped object ──
      if (ts.isCallExpression(node)) {
        let sig = null; try { sig = checker.getResolvedSignature(node); } catch { /* skip */ }
        const decl = sig && sig.declaration;
        if (decl && decl.parameters && decl.getSourceFile && !decl.getSourceFile().isDeclarationFile && !decl.getSourceFile().fileName.includes('/node_modules/')) {
          node.arguments.forEach((a, i) => {
            const prm = decl.parameters[i];
            if (!prm || !prm.type || prm.type.kind !== ts.SyntaxKind.NumberKeyword) return;
            const arg = strip(a);
            if (!arg || !ts.isPropertyAccessExpression(arg)) return;
            if (TIME_RE.test(arg.name.text)) return;
            const names = propsOf(checker.getTypeAtLocation(arg.expression));
            const tn = names.find((n) => TIME_RE.test(n));
            if (tn) {
              const dsf = decl.getSourceFile();
              const dl = dsf.getLineAndCharacterOfPosition(prm.getStart(dsf)).line + 1;
              add('g', sf, a, `passes ${arg.getText(sf)} (record carries ${tn}) to number param ${prm.name.getText(dsf)} at ${rel(dsf.fileName)}:${dl}`);
            }
          });
        }
      }
      // ── default-read ──
      if (ts.isBinaryExpression(node) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(node.operatorToken.kind)) {
        const L = strip(node.left); const R = strip(node.right);
        let rKind = null;
        if (isLiteralish(R)) rKind = `literal ${R.getText(sf)}`;
        else if (ts.isIdentifier(R) && isModuleConst(declOf(R))) rKind = `module constant ${R.text}`;
        else if (ts.isPropertyAccessExpression(R) && strip(R.expression).kind === ts.SyntaxKind.ThisKeyword) rKind = `instance field ${R.getText(sf)}`;
        else if (ts.isPropertyAccessExpression(R)) { const ri = rootIdent(R); if (ri && isModuleConst(declOf(ri))) rKind = `module constant ${R.getText(sf)}`; }
        if (rKind && L && (ts.isPropertyAccessExpression(L) || ts.isElementAccessExpression(L))) {
          const r = rootIdent(L);
          if (r && storeOrigin(r)) {
            const field = ts.isPropertyAccessExpression(L) ? L.name.text : null;
            const sibling = field ? propsOf(checker.getTypeAtLocation(L.expression)) : [];
            const hasFieldProv = field && sibling.some((n) => n === `${field}Source` || n === `${field}Provenance` || n === `${field}Origin`);
            if (!hasFieldProv) add('default-read', sf, node, `${L.getText(sf).replace(/\s+/g, ' ')} -> ${rKind}`);
          }
        }
      }
      // ── f and ttl-less: function-like declarations ──
      if (fnLike(node) && node.body) {
        let sig = null; try { sig = checker.getSignatureFromDeclaration(node); } catch { /* skip */ }
        if (sig) {
          let rt = checker.getReturnTypeOfSignature(sig);
          try { rt = checker.getAwaitedType(rt) || rt; } catch { /* keep */ }
          const names = propsOf(rt);
          const isArr = checker.isArrayType && checker.isArrayType(checker.getNonNullableType(rt));
          if (!isArr && names.length && names.length < 40) {
            const hasPrice = names.some((n) => PRICE_RE.test(n));
            const hasProv = names.some((n) => TIME_RE.test(n) || PROV_RE.test(n) || n === 'ageMs');
            if (hasPrice) {
              const rec = perFileReturns.get(sf.fileName) || { withProv: [], without: [] };
              (hasProv ? rec.withProv : rec.without).push(node);
              perFileReturns.set(sf.fileName, rec);
            }
          }
        }
        // ttl-less: the function reads a Map whose value type carries time fields, and never accesses ANY of
        // those field names (or ageMs). Reading some other clock (a cooldown, a log throttle) does not count.
        let readsTimed = null; const timeNames = new Set(); const accessed = new Set();
        const scan = (n) => {
          if (n !== node && fnLike(n)) return; // nested functions judged on their own
          if (ts.isCallExpression(n) && calleeName(n) === 'get') {
            const c = strip(n.expression);
            if (ts.isPropertyAccessExpression(c) && isMapReceiver(c.expression)) {
              const vt = mapValueType(c.expression);
              const tns = propsOf(vt).filter((x) => TIME_RE.test(x));
              tns.forEach((x) => timeNames.add(x));
              if (tns.length && !readsTimed) readsTimed = { call: n, tn: tns.join('/') };
            }
          }
          if (ts.isPropertyAccessExpression(n)) accessed.add(n.name.text);
          if (ts.isElementAccessExpression(n) && ts.isStringLiteral(n.argumentExpression)) accessed.add(n.argumentExpression.text);
          if (ts.isBindingElement(n)) { const k = (n.propertyName && propName(n.propertyName)) || (ts.isIdentifier(n.name) ? n.name.text : null); if (k) accessed.add(k); }
          ts.forEachChild(n, scan);
        };
        ts.forEachChild(node.body, scan);
        if (readsTimed && !accessed.has('ageMs') && ![...timeNames].some((x) => accessed.has(x))) add('ttl-less', sf, readsTimed.call, `reads a Map whose value carries ${readsTimed.tn} and never reads that time`);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
    const rec = perFileReturns.get(sf.fileName);
    if (rec && rec.withProv.length && rec.without.length) {
      for (const n of rec.without) {
        const nm = n.name ? n.name.getText(sf) : (n.parent && n.parent.name ? n.parent.name.getText(sf) : '(anonymous)');
        const sib = rec.withProv[0]; const sibName = sib.name ? sib.name.getText(sf) : (sib.parent && sib.parent.name ? sib.parent.name.getText(sf) : '(anonymous)');
        add('f', sf, n.name || n, `${nm} returns a price-like field with no time/source; sibling ${sibName} returns one`);
      }
    }
  }
  return { hits, visitFile };
}

function buildProgram(files, options) { return ts.createProgram({ rootNames: files, options: { ...options, noEmit: true } }); }

// ── fixtures: each must be hit by its rule, every run ──
function runFixtures(options) {
  if (!existsSync(FIXTURE_DIR)) return { ok: false, missed: ['fixtures directory missing'], results: [] };
  const files = readdirSync(FIXTURE_DIR).filter((f) => f.endsWith('.ts')).map((f) => join(FIXTURE_DIR, f));
  const program = buildProgram(files, { ...options, rootDir: undefined, baseUrl: undefined, paths: undefined });
  const rel = (f) => relative(ROOT, f).split('\\').join('/');
  const { hits, visitFile } = makeRules(program, rel);
  const norm = (f) => f.split('\\').join('/').toLowerCase();
  const want = new Set(files.map(norm));
  for (const sf of program.getSourceFiles()) if (want.has(norm(sf.fileName))) visitFile(sf);
  const results = []; const missed = [];
  for (const f of files) {
    const base = f.split(/[\\/]/).pop();
    const m = base.match(/^fixture-(.+)\.ts$/);
    if (!m) continue;
    const rule = m[1];
    if (!RULES.includes(rule)) { missed.push(`${base}: no such rule`); continue; }
    const n = hits[rule].filter((h) => h.file.endsWith(base)).length;
    results.push({ rule, fixture: base, hits: n });
    if (n === 0) missed.push(`${base}: rule ${rule} did not fire`);
  }
  for (const r of RULES) if (!results.some((x) => x.rule === r)) missed.push(`rule ${r} has no fixture`);
  return { ok: missed.length === 0, missed, results };
}

function main() {
  const rootCfg = parseCfg('tsconfig.json');
  if (!rootCfg) { console.error('no tsconfig.json at root'); process.exit(2); }
  const serverCfg = parseCfg('server/tsconfig.json');
  const files = [...new Set([...rootCfg.fileNames, ...(serverCfg ? serverCfg.fileNames : [])])].filter((f) => !isTest(f));
  const fx = runFixtures(rootCfg.options);
  if (!fx.ok) { console.error(`FIXTURE MISS - run aborted, no table written:\n  ${fx.missed.join('\n  ')}`); process.exit(3); }

  const program = buildProgram(files, rootCfg.options);
  const rel = (f) => relative(ROOT, f).split('\\').join('/');
  const { hits, visitFile } = makeRules(program, rel);
  let scanned = 0;
  for (const sf of program.getSourceFiles()) {
    if (sf.isDeclarationFile || sf.fileName.includes('/node_modules/')) continue;
    const r = rel(sf.fileName);
    if (!(r.startsWith('server/') || r.startsWith('shared/'))) continue;
    if (isTest(r)) continue;
    scanned++;
    visitFile(sf);
  }
  // Real-program control for default-read (C-2): the telemetry-aggregator shapes, located by text.
  const controls = [
    { file: 'server/services/telemetry-aggregator.ts', text: 'latest.pairRegime ?? this.currentRegime' },
    { file: 'server/services/telemetry-aggregator.ts', text: 'latest.regimeScore ?? 50' },
  ].map((c) => ({ ...c, hit: hits['default-read'].some((h) => h.file === c.file && h.text.includes(c.text)) }));
  const missedCtl = controls.filter((c) => !c.hit);
  if (missedCtl.length) { console.error(`CONTROL MISS - run aborted, no table written:\n  ${missedCtl.map((c) => `${c.file}: ${c.text}`).join('\n  ')}`); process.exit(3); }

  let head = 'unknown', dirty = '';
  try { head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT }).toString().trim(); dirty = execFileSync('git', ['status', '--porcelain', '--untracked-files=no', '--', 'server', 'shared'], { cwd: ROOT }).toString().trim() ? ' + uncommitted changes under server/ or shared/' : ''; } catch { /* keep */ }
  const counts = Object.fromEntries(RULES.map((r) => [r, hits[r].length]));
  if (JSON_OUT) { console.log(JSON.stringify({ head, dirty: !!dirty, scanned, counts, fixtures: fx.results, controls, hits }, null, 2)); }
  const lines = [];
  lines.push('# B-PROVENANCE-LOSS-CENSUS — P1 census output (row 123)', '');
  lines.push('> Generated by `node scripts/provenance-census/scan.mjs`. **Leads, never verdicts:** P2 reads every hit by hand and gives it one of rule 24\'s outcomes. Do not edit the hit lists by hand; re-run the scanner.', '');
  lines.push(`- **Tree:** \`${head}\`${dirty} (working tree; the scanner has no --ref).`);
  lines.push(`- **TypeScript:** ${ts.version} · files scanned: ${scanned} (server/ and shared/, tests excluded).`);
  lines.push(`- **Fixtures:** ${fx.results.map((r) => `${r.rule} ${r.hits}`).join(' · ')} (each must be ≥1 or the run aborts).`);
  lines.push(`- **Real-program control (default-read, C-2):** ${controls.map((c) => `\`${c.text}\` hit`).join(' · ')}.`);
  lines.push('', '| rule | hits |', '|---|---|', ...RULES.map((r) => `| ${r} | ${counts[r]} |`), '');
  lines.push('**Cannot see:**', ...UNSEEN.map((u) => `- ${u}`), '');
  for (const r of RULES) {
    lines.push(`## ${r} — ${counts[r]} hits`, '');
    if (!hits[r].length) { lines.push('_none_', ''); continue; }
    lines.push('| # | path:line | detail | text |', '|---|---|---|---|');
    hits[r].sort((a, b) => (a.file === b.file ? a.line - b.line : a.file < b.file ? -1 : 1)).forEach((h, i) => {
      const esc = (s) => s.replace(/\|/g, '\\|').replace(/`/g, "'");
      lines.push(`| ${i + 1} | \`${h.file}:${h.line}\` | ${esc(h.detail)} | ${esc(h.text)} |`);
    });
    lines.push('');
  }
  writeFileSync(OUT, lines.join('\n'), 'utf8');
  if (!JSON_OUT) console.log(`CENSUS ${head.slice(0, 9)}${dirty ? ' (dirty)' : ''}: ${RULES.map((r) => `${r}=${counts[r]}`).join(' ')} · fixtures ok · controls ok · wrote ${relative(ROOT, OUT)}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (e) { console.error(`scan failed: ${e.stack || e.message}`); process.exit(2); }
}
