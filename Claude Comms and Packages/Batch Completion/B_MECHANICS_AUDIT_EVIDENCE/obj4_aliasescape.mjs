#!/usr/bin/env node
// OBJ-4 walker blind-spot census (Langston 1585399406155407371 item 3(ii), 2026-12-23).
// obj4_callwalk.mjs (r3, r4 and r5 alike) follows a destructured binding (`const { f } = x`, `const { f: g } = x`) only
// to uses in the binding's OWN file. A use in another file is reachable only if the binding is EXPORTED, either on the
// declaration (`export const { f } = x`) or by a later export (`export { g }`, `export default g`). Measured on the
// fixture (two files, both forms): TypeScript's findReferences from the function returns the other file's call for the
// shorthand form `export const { f }` and does NOT return it for the renamed form re-exported by specifier, and r3 and
// r5 give the same three references. This lists every exported symbol of every program file whose declaration
// (after resolving export aliases) is a binding element, i.e. the whole population the blind spot can touch.
// Usage: node obj4_aliasescape.mjs --root <checkout> --out <json>   (same program as obj4_callwalk.mjs)
import { createRequire } from 'node:module';
import { resolve, relative, join } from 'node:path';
import { writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = resolve(opt('--root'));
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
const program = ts.createProgram(files, { ...rootCfg.options, noEmit: true });
const checker = program.getTypeChecker();
const rel = (f) => relative(ROOT, f).split('\\').join('/');
const isTest = (f) => /\.test\.ts$/.test(f) || f.includes('/tests/');
const head = execFileSync('git', ['-C', ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const lineOf = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;

const hits = [];
let modules = 0, exportsSeen = 0, bindingDeclsSeen = 0;
for (const sf of program.getSourceFiles()) {
  if (sf.isDeclarationFile || !files.includes(sf.fileName) && !files.map((f) => resolve(f)).includes(resolve(sf.fileName))) continue;
  const msym = checker.getSymbolAtLocation(sf);
  // count every binding element in the file too, so a zero below is set against how many the file holds
  const v = (n) => { if (ts.isBindingElement(n) && ts.isIdentifier(n.name)) bindingDeclsSeen++; ts.forEachChild(n, v); };
  v(sf);
  if (!msym) continue;
  modules++;
  for (const ex of checker.getExportsOfModule(msym)) {
    exportsSeen++;
    let s = ex, form = 'declaration';
    if (s.flags & ts.SymbolFlags.Alias) { form = 'export specifier or default'; try { s = checker.getAliasedSymbol(s); } catch { continue; } }
    for (const d of s.declarations || []) {
      if (!ts.isBindingElement(d)) continue;
      const dsf = d.getSourceFile();
      hits.push({ export: ex.name, file: rel(sf.fileName), declared_at: `${rel(dsf.fileName)}:${lineOf(dsf, d.getStart(dsf))}`, form, renamed: !!d.propertyName, test: isTest(rel(sf.fileName)), text: dsf.text.split('\n')[lineOf(dsf, d.getStart(dsf)) - 1].trim().slice(0, 140) });
    }
  }
}
const out = { tool: 'obj4_aliasescape.mjs', root: ROOT, head, ts_version: ts.version, program_files: files.length, modules_with_symbol: modules, exports_seen: exportsSeen, binding_elements_seen: bindingDeclsSeen, exported_binding_elements: hits.length, hits };
writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(`head ${head} program ${files.length} modules ${modules} exports ${exportsSeen} binding_elements ${bindingDeclsSeen} exported_binding_elements ${hits.length}`);
for (const h of hits) console.log(`  ${h.declared_at} ${h.export} (${h.form}${h.renamed ? ', renamed' : ''}${h.test ? ', test' : ''}) ${h.text}`);
