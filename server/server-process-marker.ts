/**
 * B-MEASUREMENT-BUILD-STAMP P-8b (Langston gate B C-1): marks this process as THE SERVER, so the counter trackers
 * may write and merge their checkpoint segments. Imported ONLY by `server/index.ts`, immediately after the TLS boot
 * gate and before every module that can load a tracker (static imports evaluate in order). See `core/process-role.ts`.
 */
import { markServerProcess } from './core/process-role.js';

markServerProcess();
