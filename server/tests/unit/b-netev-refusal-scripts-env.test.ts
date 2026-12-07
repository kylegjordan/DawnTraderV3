import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// B-NETEV-REFUSAL-INSTRUMENT (row 152) Step 9 fence. server/db.ts throws at module load when DATABASE_URL is unset,
// and the staging shell these scripts are run from (su - deploy) does not export it. Step 7 found both scripts dying
// at load for that reason. ES imports evaluate in source order, so 'dotenv/config' must come before the db import.
const SCRIPTS = [
  'server/scripts/b-netev-refusal-index-attach.ts',
  'server/scripts/b-netev-refusal-outcome-resolve.ts',
];

function importLines(path: string): string[] {
  const text = readFileSync(resolve(process.cwd(), path), 'utf8');
  return text.split(/\r?\n/).filter((line) => /^import\s/.test(line));
}

describe('row-152 operator scripts load the environment before the database pool', () => {
  for (const path of SCRIPTS) {
    it(`${path} imports dotenv/config before ../db`, () => {
      const lines = importLines(path);
      const dotenvAt = lines.findIndex((line) => line === "import 'dotenv/config';");
      const dbAt = lines.findIndex((line) => /from '\.\.\/db(\.js)?'/.test(line));
      expect(dbAt).toBeGreaterThanOrEqual(0);
      // First import, not merely before ../db: any earlier import can reach db transitively
      // (../storage.js imports ./db at module load), which reproduces the load-time death (Langston, Step 9 review).
      expect(dotenvAt).toBe(0);
      expect(dotenvAt).toBeLessThan(dbAt);
    });
  }
});
