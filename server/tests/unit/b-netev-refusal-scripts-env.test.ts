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

// Step 9, second finding. The resolver script's import graph reaches data-aggregator.ts, whose singleton constructor
// starts two intervals at module load. Those keep the event loop alive after pool.end(), so on staging the pass
// finished and the process never exited. The script must end its own process once main() settles, on success and on
// failure. The regex also pins the no-argument form: process.exit(0) would turn a failed pass into exit 0.
describe('the row-152 resolver one-shot ends its own process', () => {
  it('chains process.exit() after main() settles', () => {
    const text = readFileSync(resolve(process.cwd(), 'server/scripts/b-netev-refusal-outcome-resolve.ts'), 'utf8');
    const guardAt = text.indexOf('pathToFileURL(process.argv[1]).href === import.meta.url');
    expect(guardAt).toBeGreaterThanOrEqual(0);
    const entry = text.slice(guardAt);
    expect(entry).toMatch(/main\(\)[\s\S]*\.catch\([\s\S]*\.finally\(\(\) => process\.exit\(\)\)/);
  });
});
