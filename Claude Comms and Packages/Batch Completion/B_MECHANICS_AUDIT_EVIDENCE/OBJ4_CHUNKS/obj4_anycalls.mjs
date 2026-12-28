#!/usr/bin/env node
// OBJ-4 W6 census (Langston 1585277818944880671, 12:48Z): every method call whose RECEIVER is typed `any`,
// by either shape: a cast at the site ((x as any).m()) or a value that is `any` by declaration (a handle
// returned from a function declared `): any`). Uses the type checker, not text, so both shapes are one test:
// checker.getTypeAtLocation(receiver).flags & Any. Same file set as obj4_callwalk.mjs (root tsconfig,
// server/tsconfig, test globs); tests are counted separately.
// Cannot see: calls in files outside the Program (most of scripts/, every .js/.mjs); element access with a
// computed key; a receiver typed `unknown` and narrowed; `any` reached through a union (flags test is exact Any).
// Usage: node obj4_anycalls.mjs --root <checkout> --names <json array of names> --out <json>
import { createRequire } from 'node:module';
import { resolve, relative, join } from 'node:path';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = resolve(opt('--root'));
const NAMES = new Set(JSON.parse(readFileSync(opt('--names'), 'utf8')));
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
const program = ts.createProgram(files, { ...rootCfg.options, noEmit: true });
const checker = program.getTypeChecker();
const rel = (f) => relative(ROOT, f).split('\\').join('/');
const isTest = (f) => /\.test\.ts$/.test(f) || f.includes('/tests/');
const isCast = (e) => { while (ts.isParenthesizedExpression(e)) e = e.expression; return (ts.isAsExpression(e) || ts.isTypeAssertionExpression(e)) && e.type.kind === ts.SyntaxKind.AnyKeyword; };
const hits = [];
let calls = 0;
for (const sf of program.getSourceFiles()) {
  const f = rel(sf.fileName);
  if (f.startsWith('node_modules/') || f.includes('/node_modules/') || sf.isDeclarationFile) continue;
  const visit = (n) => {
    if (ts.isCallExpression(n)) {
      const c = n.expression;
      let recv = null, name = null;
      if (ts.isPropertyAccessExpression(c)) { recv = c.expression; name = c.name.text; }
      else if (ts.isElementAccessExpression(c) && ts.isStringLiteralLike(c.argumentExpression)) { recv = c.expression; name = c.argumentExpression.text; }
      if (recv) {
        calls++;
        const t = checker.getTypeAtLocation(recv);
        if (t && (t.flags & ts.TypeFlags.Any)) {
          const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
          hits.push({ at: `${f}:${line}`, name, shape: isCast(recv) ? 'cast' : 'declared', test: isTest(f) });
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}
const nonTest = hits.filter((h) => !h.test);
const inter = nonTest.filter((h) => NAMES.has(h.name));
const out = {
  root: ROOT, program_files: program.getSourceFiles().length, member_calls_checked: calls,
  any_receiver_calls: hits.length, non_test: nonTest.length,
  by_shape_non_test: { cast: nonTest.filter((h) => h.shape === 'cast').length, declared: nonTest.filter((h) => h.shape === 'declared').length },
  intersection_with_names: inter, names_given: NAMES.size, hits,
};
writeFileSync(opt('--out'), JSON.stringify(out, null, 1));
console.log(`program ${out.program_files} member-calls ${calls} any-receiver ${hits.length} non-test ${nonTest.length} (cast ${out.by_shape_non_test.cast}, declared ${out.by_shape_non_test.declared}) intersection ${inter.length}`);
for (const h of inter) console.log('INTERSECT', h.at, h.name, h.shape);
