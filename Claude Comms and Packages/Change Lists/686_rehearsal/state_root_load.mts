// Read-only held-mode load of the #686 state root (state_root_build.sh readback). Writes nothing:
// readPredictiveWeights opens current.json and the one generation O_RDONLY|O_NOFOLLOW and takes no lock.
// argv[2] = the independent pin. PREDICTIVE_WEIGHTS_ROOT comes from the environment.
const m = await import('./state.ts');
const H = process.argv[2];
let pass = true;
// A refusal counts only with its own message, so a control cannot pass on some other refusal.
function run(label: string, env: Record<string, string | undefined>, opts: object, expect: 'ok' | 'refused', why = '') {
  for (const [k, v] of Object.entries(env)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  try {
    const r = m.readPredictiveWeights(opts);
    const good = expect === 'ok' && r.held === true && r.descriptor.sha256 === H && r.descriptor.version === 3
      && r.descriptor.bytes === 854 && r.descriptor.previousSha256 === undefined;
    console.log(label, 'OK', JSON.stringify({ held: r.held, ...r.descriptor }), good ? 'as expected' : 'UNEXPECTED');
    if (!good) pass = false;
  } catch (e: any) {
    const good = expect === 'refused' && String(e?.message).includes(why);
    console.log(label, 'REFUSED', e?.constructor?.name, e?.message, good ? 'as expected' : 'UNEXPECTED');
    if (!good) pass = false;
  }
}
run('A held, pin = H', { PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: H }, {}, 'ok');
run('B held, requireActive', { PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: H }, { requireActive: true }, 'refused', 'held for the deployment readback');
run('ctl pin differs', { PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: '2'.repeat(64) }, {}, 'refused', 'differs from the independent deployment pin');
run('ctl held without pin', { PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: undefined }, {}, 'refused', 'explicit mode and a valid independent pin');
console.log(pass ? 'LOAD-VERDICT PASS' : 'LOAD-VERDICT FAIL');
