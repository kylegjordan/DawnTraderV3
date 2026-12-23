/**
 * T-W20C-SCALAR-LEG (row 107) pre-audit P3: the positive control for the replay's no-database guarantee. Runs under
 * `vitest.w20c.config.ts` only, with no extract needed, so every replay run proves its own guard first.
 *  - the real database module is replaced, whatever specifier imports it;
 *  - a settings read for a module the snapshot did not seed reaches the database and therefore fails;
 *  - a seeded module is served from the seed without touching the database.
 */
import { describe, it, expect } from 'vitest';
import { W20C_DB_TOUCHED } from './throwing-db';

describe('W20C replay — no database (P3 positive control)', () => {
  it('replaces the database module for a relative static import', async () => {
    const mod = await import('../../db.js');
    expect(() => (mod.db as any).select()).toThrow(W20C_DB_TOUCHED);
    expect(() => (mod.pool as any).query('select 1')).toThrow(W20C_DB_TOUCHED);
    expect(() => (mod.diagDb as any).execute).toThrow(W20C_DB_TOUCHED);
  });

  it('replaces it for the extension-less specifier too', async () => {
    const mod = await import('../../db');
    expect(() => (mod.db as any).select()).toThrow(W20C_DB_TOUCHED);
  });

  it('fails a settings read for a module the snapshot did not seed', async () => {
    const { getConstant, clearModuleConstantsCache } = await import('../../services/module-constants-service.js');
    clearModuleConstantsCache();
    await expect(getConstant('w20c_unseeded_module', 'k', { exchange: '*', assetClass: '*', strategy: '*', regime: '*' }))
      .rejects.toThrow(W20C_DB_TOUCHED);
  });

  it('serves a seeded module without touching the database', async () => {
    const svc = await import('../../services/module-constants-service.js');
    svc.clearModuleConstantsCache();
    svc._seedModuleCacheForTests('w20c_seeded_module', [{
      id: 1, moduleName: 'w20c_seeded_module', constantName: 'k', value: 7,
      exchange: '*', assetClass: '*', strategy: '*', regime: '*',
    } as any]);
    await expect(svc.getConstant('w20c_seeded_module', 'k', { exchange: '*', assetClass: '*', strategy: '*', regime: '*' }))
      .resolves.toBe(7);
    svc.clearModuleConstantsCache();
  });
});
