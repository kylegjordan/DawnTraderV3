import { defineConfig } from 'vitest/config';
import path from 'path';
import base from './vitest.config';

// T-W20C-SCALAR-LEG (row 107) pre-audit P3/P4: the offline detect replay runs ONLY under this config, invoked explicitly
// (`npx vitest run --config vitest.w20c.config.ts`). The main include never matches `*.w20c.ts`, so CI does not run it.
// Spread, not mergeConfig: mergeConfig concatenates arrays, which would add the whole main include.
//
// The plugin swaps the real database module for `server/scripts/w20c/throwing-db.ts` after resolution, so every import
// form (`../db.js`, `../../db.js`, `./db`, dynamic `import()`) is caught, whatever specifier it uses.
const REAL_DB = path.resolve(__dirname, 'server/db.ts');
const THROWING_DB = path.resolve(__dirname, 'server/scripts/w20c/throwing-db.ts');

export default defineConfig({
  ...base,
  plugins: [
    {
      name: 'w20c-throwing-db',
      enforce: 'pre',
      async resolveId(source, importer, options) {
        if (!/(^|\/)db(\.js|\.ts)?$/.test(source)) return null;
        const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
        if (resolved && path.resolve(resolved.id.split('?')[0]) === REAL_DB) return THROWING_DB;
        return null;
      },
    },
  ],
  test: { ...base.test, include: ['server/scripts/w20c/**/*.w20c.ts'] },
});
