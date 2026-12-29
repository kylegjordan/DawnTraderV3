import { sshPoolCheck } from '../extract';
import { READ_SITE_RX, POOL_LIVE_WITHIN_MS } from '../regime-ab-707-read';

const args = process.argv.slice(2);
const probeBeforeMs = args.length === 0 ? undefined : Number(args[1]);
if (args.length !== 0 && (
  args.length !== 2 || args[0] !== '--before-epoch-ms' || !/^\d+$/.test(args[1]) || !Number.isSafeInteger(probeBeforeMs)
)) {
  console.error('usage: pool-check [--before-epoch-ms EXCLUSIVE_DEADLINE]');
  process.exit(2);
}

const check = sshPoolCheck(undefined, READ_SITE_RX, POOL_LIVE_WITHIN_MS, probeBeforeMs);
check(Date.now(), true).then((reason) => {
  console.log(new Date().toISOString(), reason === null ? 'POOL OK (no live contention)' : `POOL HOLD: ${reason}`);
  process.exitCode = reason === null ? 0 : 3;
});
