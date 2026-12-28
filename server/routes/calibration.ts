/**
 * Directive 8.8.4-M5-R1 — Calibration API Routes
 *
 * Endpoints:
 * - GET /api/calibration/report – current per-strategy reliability and weight distribution
 * - GET /api/calibration/latest – most recent saved calibration report
 * - POST /api/calibration/generate – generate and save new calibration report
 * - POST /api/ml/calibration/trigger – manual trigger for ML calibration (Directive 11.7I-04)
 * - POST /api/ml/recalibration/trigger – produce canonical weights (Directive 11.7D)
 */

import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import * as fs from 'fs';
import { buildSha as processBuildSha, pid as processPid, processStartedAt } from '../core/process-identity.js';
import { calibrationReportService } from '../services/calibration_report_service';
import { loadFullCalibration } from '../utils/calibration';
import { computeStrategyWeights } from '../utils/strategyWeights';
import { vtsService } from '../services/vts-service';
import { triggerManualCalibration, getMLCalibrationSchedulerStatus } from '../core/schedulers/ml-calibration-scheduler';
import {
  recalibratePredictiveWeights, getRecalibrationStatus, reportRecalibrationResult,
} from '../scripts/recalibrate-predictive-weights';

const router = Router();

// B-MEASUREMENT-BUILD-STAMP P-4: one source for the serving process's identity (`process-identity.ts`).
const servingProcess = {
  buildSha: processBuildSha,
  pid: processPid,
  startedAt: processStartedAt,
};

// Directive 12.1.3: JWT_SECRET must come from environment — no fallback
const JWT_SECRET: string = (() => {
  // B-NEW-43 chunk 10: IIFE preserves narrowing across function boundaries.
  // The prior top-level if-throw narrowed the const for the module scope only;
  // inner functions that referenced JWT_SECRET saw it widened back to string|undefined,
  // producing TS2769 on jwt.verify/jwt.sign calls. IIFE returns string directly.
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('FATAL: JWT_SECRET environment variable is not set. Server cannot start without it.');
  return s;
})();

interface AuthenticatedRequest extends Request {
  user?: { id: string; username: string };
}

// Directive 12.1.3: Removed x-internal-audit and x-validation-session bypass headers
function auditOrAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as unknown as { id: string; username: string };
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

router.get('/report', auditOrAuth, async (_req: Request, res: Response) => {
  try {
    const report = await calibrationReportService.generateReport();
    res.json({
      ok: true,
      report
    });
  } catch (error) {
    console.error('[M5-R1][CALIBRATION] Failed to generate report:', error);
    res.status(500).json({ ok: false, error: 'Failed to generate calibration report' });
  }
});

router.get('/latest', auditOrAuth, async (_req: Request, res: Response) => {
  try {
    const report = await calibrationReportService.getLatestReport();
    if (!report) {
      return res.json({ ok: true, report: null, message: 'No calibration reports found' });
    }
    res.json({
      ok: true,
      report
    });
  } catch (error) {
    console.error('[M5-R1][CALIBRATION] Failed to get latest report:', error);
    res.status(500).json({ ok: false, error: 'Failed to get latest calibration report' });
  }
});

router.post('/generate', auditOrAuth, async (_req: Request, res: Response) => {
  try {
    const report = await calibrationReportService.generateReport();
    const filename = await calibrationReportService.saveReport(report);
    res.json({
      ok: true,
      report,
      savedAs: filename
    });
  } catch (error) {
    console.error('[M5-R1][CALIBRATION] Failed to generate and save report:', error);
    res.status(500).json({ ok: false, error: 'Failed to generate calibration report' });
  }
});

router.get('/weights', auditOrAuth, async (_req: Request, res: Response) => {
  try {
    const weightsBundle = await computeStrategyWeights();
    res.json({
      ok: true,
      weights: weightsBundle.weights,
      reliabilities: weightsBundle.reliabilities,
      totalStrategies: weightsBundle.totalStrategies,
      lastUpdated: weightsBundle.lastUpdated
    });
  } catch (error) {
    console.error('[M5-R1][CALIBRATION] Failed to get weights:', error);
    res.status(500).json({ ok: false, error: 'Failed to get strategy weights' });
  }
});

router.get('/raw', auditOrAuth, async (_req: Request, res: Response) => {
  try {
    const fullCalibration = await loadFullCalibration();
    const vtsStats = vtsService.getStats();
    const strategyStats = vtsService.getStrategyStats();

    res.json({
      ok: true,
      globalCalibration: fullCalibration.global,
      strategyCalibrations: fullCalibration.strategies,
      lastUpdate: fullCalibration.lastUpdate,
      vtsStats,
      strategyStats
    });
  } catch (error) {
    console.error('[M5-R1][CALIBRATION] Failed to get raw calibration:', error);
    res.status(500).json({ ok: false, error: 'Failed to get raw calibration data' });
  }
});

/**
 * Directive 11.7I-04 — Manual ML Calibration Trigger (Diagnostic)
 * POST /api/ml/calibration/trigger
 */
router.post('/ml/trigger', auditOrAuth, async (_req: Request, res: Response) => {
  try {
    console.log('[11.7I-04][Manual] Calibration triggered via API');

    const schedulerStatus = getMLCalibrationSchedulerStatus();
    const result = await triggerManualCalibration();

    res.json({
      ok: result.success,
      result,
      schedulerStatus
    });
  } catch (error: any) {
    console.error('[11.7I-04][Manual] Calibration trigger error:', error.message);
    res.status(500).json({
      ok: false,
      error: 'Failed to trigger ML calibration',
      message: error.message
    });
  }
});

/**
 * Directive 11.7D — Manual Canonical Weight Recalibration Trigger
 * POST /api/ml/recalibration/trigger
 *
 * Produces a validated generation in the configured predictive weight store.
 */
router.post('/ml/recalibration/trigger', auditOrAuth, async (_req: Request, res: Response) => {
  try {
    console.log('[11.7D][Manual] Canonical weight recalibration triggered via API');

    const report = reportRecalibrationResult(await recalibratePredictiveWeights());
    if (!('filename' in report)) {
      const status = report.outcome === 'held' || report.outcome === 'busy' ? 409 : 503;
      return res.status(status).json(report);
    }
    const { ok, outcome, message, filename, bytes, ...status } = report;
    const fileInfo: { path: string; size: number; created?: string; modified?: string; timestampsAvailable?: false } = {
      path: filename, size: bytes,
    };
    try {
      const stats = fs.statSync(filename);
      fileInfo.created = stats.birthtime.toISOString();
      fileInfo.modified = stats.mtime.toISOString();
    } catch (error) {
      console.error('[11.7D][Manual] Verified weight file timestamps unavailable:', error);
      fileInfo.timestampsAvailable = false;
    }
    res.status(ok ? 200 : 503).json({
      ok,
      outcome,
      message,
      beforeExists: true,
      afterExists: true,
      fileInfo,
      recalibrationStatus: status,
    });
  } catch (error: any) {
    console.error('[11.7D][Manual] Recalibration trigger error:', error.message);
    res.status(500).json({
      ok: false,
      error: 'Failed to trigger canonical weight recalibration',
      message: error.message
    });
  }
});

/**
 * GET /api/ml/calibration/status — Check scheduler status and canonical file state
 */
router.get('/ml/status', auditOrAuth, async (_req: Request, res: Response) => {
  try {
    const schedulerStatus = getMLCalibrationSchedulerStatus();
    const recalibrationStatus = getRecalibrationStatus();

    const stats = fs.statSync(recalibrationStatus.filename);
    res.json({
      ok: true,
      servingProcess,
      schedulerStatus,
      recalibrationStatus,
      canonicalFile: {
        path: recalibrationStatus.filename,
        size: recalibrationStatus.bytes,
        modified: stats.mtime.toISOString(),
      },
    });
  } catch (error: any) {
    console.error('[11.7I-04] Status check error:', error.message);
    res.status(500).json({ ok: false, error: error.message });
  }
});

export default router;
