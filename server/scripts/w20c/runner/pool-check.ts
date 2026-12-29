import { sshPoolCheck, readPoolRows } from '../extract';
import { READ_SITE_RX, POOL_LIVE_WITHIN_MS } from '../regime-ab-707-read';
const check = sshPoolCheck(undefined, READ_SITE_RX, POOL_LIVE_WITHIN_MS);
check(Date.now(), true).then((r) => { console.log(new Date().toISOString(), r === null ? 'POOL OK (no live contention)' : `POOL HOLD: ${r}`); process.exit(r === null ? 0 : 3); });
