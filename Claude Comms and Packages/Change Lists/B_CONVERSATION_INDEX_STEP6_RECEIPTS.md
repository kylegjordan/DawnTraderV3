# B-CONVERSATION-INDEX Step 6 — gate receipts

Written by `comms-infra/laptop/run_step6_gates.py` (plan r8 BLOCKER-6, r9 C-21, C-24). One section per run, newest
last. **A receipt binds on its per-file sha256 set, not on the commit sha** (context only). To re-derive a line:
`dt-review show <sha> <path> > f`, drop one leading line only if it starts `OFF-BRANCH:` (a `DEGRADED:` header is
re-run, never accepted), then `sha256sum f`. A mismatch on any file voids that receipt.

## Run 2026-12-26T17:51:07Z — PASS

- commit (context only): `2a16446b0110f05c496f6922adb4d23c493ee1fe`
- platform: win32, Python 3.13.7; 17 gates, 3 at a time; finished 2026-12-26T18:05:55Z
- verdict: PASS

```
GATE  exit 0         19.9s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        165.2s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 44/44 killed
GATE  exit 0          1.4s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          4.6s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        788.0s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        844.0s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 51/51 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        180.1s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 56/56 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        246.1s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         32.9s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         89.1s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0         13.0s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         17.6s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          2.4s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          8.7s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.8s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         20.3s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         17.0s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  30ec751d003524bc2c39af277d058774d68be7ee0108b62fceea27acababc53a  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  13cf10ec3c5f5278cfeb02c9add6b1131caed45fd6a3f94f1cb3049a22b3173b  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  09a4e3dee6a47b9617b76f012af951c1bebd035a4204422bf23fda1360b0e402  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  60becddd8c8d08d2abb9d529045dec8f1dc86399d8366f7226ef59243e170e19  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  df28fc3cddf2b406a72352d5ecfa12e6e94d1a7ccc538540fe233284e7a97e4a  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  e8e09ab5f2e06c772ae7008996aeedcf4ce61c02f9aad219bb902da8a9d08abe  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  d9f6b10a93bb328a57e17aa83a98830713ed5fade55edd9ae90e9b0875854ac5  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f62b9ceb4312dfdf7087fdcf389534ffb0afeba10c753030d903530312658efc  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  c8811e8387a039433a56ee09fcd629f6ef932c70ebfbeda4203fa1bc6939f555  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  fe50a671bcf9fac98738481d9316dea701ff7ac0199538a41b7a441d6fa6a11b  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  66177088338a38eb86d4cfd5445d8bd61d4480a4f333aecfbacdb7e48deefb28  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  bad9affa28025800f4e86c9fa89479e813c0613056c5f4a0e7211755beddd2cb  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  6ef308df6d5a52d113364671fc096639b29bea77258aae038798716d2dbc078b  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-26T18:17:21Z — PASS

- commit (context only): `a01c0b730f4438b4db3973b033380d06d0449fed`
- platform: win32, Python 3.13.7; 17 gates, 3 at a time; finished 2026-12-26T18:31:40Z
- verdict: PASS

```
GATE  exit 0          7.4s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        125.8s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 44/44 killed
GATE  exit 0          0.6s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          1.8s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        737.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        826.9s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 51/51 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        115.1s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 56/56 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        245.8s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         43.2s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        115.8s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0          7.4s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         14.7s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          1.7s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          5.1s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.7s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         22.9s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         26.4s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  367be468ef7ff1dc64a96e8b80af07cb8d729c48b8ba07c513457249e40d0f95  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  13cf10ec3c5f5278cfeb02c9add6b1131caed45fd6a3f94f1cb3049a22b3173b  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  09a4e3dee6a47b9617b76f012af951c1bebd035a4204422bf23fda1360b0e402  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  60becddd8c8d08d2abb9d529045dec8f1dc86399d8366f7226ef59243e170e19  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  df28fc3cddf2b406a72352d5ecfa12e6e94d1a7ccc538540fe233284e7a97e4a  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  e8e09ab5f2e06c772ae7008996aeedcf4ce61c02f9aad219bb902da8a9d08abe  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  d9f6b10a93bb328a57e17aa83a98830713ed5fade55edd9ae90e9b0875854ac5  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f62b9ceb4312dfdf7087fdcf389534ffb0afeba10c753030d903530312658efc  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  c8811e8387a039433a56ee09fcd629f6ef932c70ebfbeda4203fa1bc6939f555  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  fe50a671bcf9fac98738481d9316dea701ff7ac0199538a41b7a441d6fa6a11b  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  66177088338a38eb86d4cfd5445d8bd61d4480a4f333aecfbacdb7e48deefb28  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  bad9affa28025800f4e86c9fa89479e813c0613056c5f4a0e7211755beddd2cb  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  6ef308df6d5a52d113364671fc096639b29bea77258aae038798716d2dbc078b  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-26T20:02:41Z — PASS

- commit (context only): `0a33877815ca2b55710924472166db5d22d44e20`
- platform: win32, Python 3.13.7; 17 gates, 6 at a time; finished 2026-12-26T20:18:12Z
- verdict: PASS

```
GATE  exit 0         16.8s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        238.1s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 50/50 killed
GATE  exit 0          0.7s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          5.0s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        743.0s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        918.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 56/56 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        240.2s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 57/57 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        274.4s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         50.4s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        163.6s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0         12.6s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         25.2s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          4.1s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          7.5s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.8s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         29.0s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         33.9s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  c76facf57a99cabc15dcbb26983b797b64a820fe03f3019496ef6ee040a83dbf  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  f3759b7ac1b12a683a9266cc74155824deed00ea0a12642eca988e7104a6f392  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  70959dc42bb0babea59262141e56f749735e0e53839f8df534f406eae27f57c8  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  60becddd8c8d08d2abb9d529045dec8f1dc86399d8366f7226ef59243e170e19  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  ad531306151289ea845e6099fa5a8f014022023ab31c8c83701956c7ec1a479b  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  000b58ee710886ae0b65a68b9f120206ef35b977d1ed10224a7a3ad0d32906a5  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  75c675ca08b268b14580a0596ddec1cc58a69adb6a31a4f6c3172333ab7638f9  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f62b9ceb4312dfdf7087fdcf389534ffb0afeba10c753030d903530312658efc  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  5a06cf7180ac472061de90f2904125b22351b2d2edb790ecb47818504437ec2d  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  6b7080894a2a32d90feeac6ba9ef52977cc67442a339c4a0c9e9b70bfb687c25  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  9f719226e3dd7c8acb802eefefd99abba7e2acb80ba4b5f14cc348bf3f3c43cc  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  d9dc9c912016ece1a5ed16a8469879cee61febd4fafc100e5aab28c80da4844b  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  6ef308df6d5a52d113364671fc096639b29bea77258aae038798716d2dbc078b  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-26T21:54:56Z — PASS

- commit (context only): `75401e7d246cc4363b227b93259c9d29f8412cbb`
- platform: win32, Python 3.13.7; 17 gates, 6 at a time; finished 2026-12-26T22:11:30Z
- verdict: PASS

```
GATE  exit 0         15.9s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        229.2s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 52/52 killed
GATE  exit 0          0.5s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          2.8s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        690.7s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        978.0s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 59/59 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        273.3s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 62/62 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        232.9s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         40.6s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        158.1s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0         10.4s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         24.1s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          5.1s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          7.4s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.6s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         26.9s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         33.0s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  096a2cf49812590a487c260b9f50d25129925ca961e6eb6ede86f0ea9905a425  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  a1cc383522cb2bce5452e32950a7e884f35674c8b0fae464cb9e1dee94afe196  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  16c9472ad24148d00f2036c58680ae76daefe98c2aae4ab38cfab6bbef2cd357  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  60becddd8c8d08d2abb9d529045dec8f1dc86399d8366f7226ef59243e170e19  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  acd2d95839a7488d57bf921aed283bc65caa926524e9c76e9b653c2640769e77  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  3e466595f9961317a2d42c05f56b42941c0d5f2aecee0718fa497e8055386160  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  07015472c3556e79e2cf1e208e2f681d3f1a6ad7cf34cc923d6146a072fd6681  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  658e4cf6e5a9312e331b201c038f4589980db68a036cb8eb6052bc73d3dde9dd  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  421c51d948a4c8a403ed54f37233159744f224014adffd7a3db1f62a31d195db  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  baf7dc19321c78b3f4a0cc2a23be472ec0527963396599fd2a35b34d55bb9bcc  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  ee79c6586ad79656d3bad08f014ad1e00bb16bcaa7295026a1fdded295118fc8  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  6ef308df6d5a52d113364671fc096639b29bea77258aae038798716d2dbc078b  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-26T22:35:38Z — PASS

- commit (context only): `f32871026f9ca2aa46ed29c15d044440e182face`
- platform: win32, Python 3.13.7; 17 gates, 6 at a time; finished 2026-12-26T22:50:20Z
- verdict: PASS

```
GATE  exit 0          8.9s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        206.1s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 52/52 killed
GATE  exit 0          0.4s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          2.6s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        722.7s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        874.8s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        273.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 63/63 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        208.8s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         39.3s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        159.8s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0          8.8s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         15.3s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          4.4s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          7.4s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.7s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         21.2s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         28.1s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  a8fa19eb94df62ec01afd87c60e5b56d90c051c5c489216fa436a7326c3df5e0  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  a1cc383522cb2bce5452e32950a7e884f35674c8b0fae464cb9e1dee94afe196  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  16c9472ad24148d00f2036c58680ae76daefe98c2aae4ab38cfab6bbef2cd357  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  60becddd8c8d08d2abb9d529045dec8f1dc86399d8366f7226ef59243e170e19  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  ba00da2b94e7fb09524ea1d1dfedd5b865b4b937f63f152ae904232cb9d6105c  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  07015472c3556e79e2cf1e208e2f681d3f1a6ad7cf34cc923d6146a072fd6681  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  17a0820d8b9934b835188d04e4f0a9e68cd6f22d9bb6d9fa5cd75044d8d5959a  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4f807e0271d427a439f4f0c437741f4d22e85be963381479f49abcd8aeeb3b20  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  add8eec6965b9811b9bcb50f931a0d527e43313f79988958b7b0f0d98f603bfd  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  6ef308df6d5a52d113364671fc096639b29bea77258aae038798716d2dbc078b  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-26T23:20:01Z — PASS

- commit (context only): `6d267caf766d11d89709fb86d638794d8bdd7e0d`
- platform: win32, Python 3.13.7; 17 gates, 6 at a time; finished 2026-12-26T23:33:13Z
- verdict: PASS

```
GATE  exit 0         15.4s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        201.7s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 52/52 killed
GATE  exit 0          0.7s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          3.0s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        642.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        783.3s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        247.8s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 63/63 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        192.4s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         38.0s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        132.6s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0         11.7s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         22.8s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          4.5s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          6.8s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.7s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         21.9s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         28.1s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  491604f7c8c07414bef5caa3f6086f3ba4fb91a516006f774912ad046b01a9ac  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  a1cc383522cb2bce5452e32950a7e884f35674c8b0fae464cb9e1dee94afe196  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  16c9472ad24148d00f2036c58680ae76daefe98c2aae4ab38cfab6bbef2cd357  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  60becddd8c8d08d2abb9d529045dec8f1dc86399d8366f7226ef59243e170e19  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  ba00da2b94e7fb09524ea1d1dfedd5b865b4b937f63f152ae904232cb9d6105c  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  07015472c3556e79e2cf1e208e2f681d3f1a6ad7cf34cc923d6146a072fd6681  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  17a0820d8b9934b835188d04e4f0a9e68cd6f22d9bb6d9fa5cd75044d8d5959a  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  add8eec6965b9811b9bcb50f931a0d527e43313f79988958b7b0f0d98f603bfd  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  6ef308df6d5a52d113364671fc096639b29bea77258aae038798716d2dbc078b  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T00:09:28Z — PASS

- commit (context only): `624107b7302f9e337095252b8f85c994b86949cc`
- platform: win32, Python 3.13.7; 17 gates, 6 at a time; finished 2026-12-27T00:23:01Z
- verdict: PASS

```
GATE  exit 0          9.6s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        220.1s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 53/53 killed
GATE  exit 0          0.5s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          2.7s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        660.6s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        804.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        294.7s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        218.2s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         36.2s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        155.9s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0          9.9s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         15.8s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          4.7s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          5.7s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.6s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         24.5s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         30.8s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  8a2c29410798251a95e8d7520173c9981c1365d788e299d9d6d0f9a636c1842f  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  6b9ec8bafe1fa6f77c120db59f96f71b2b6bec75b364aa18c2fcf974706f43a0  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  4f80c71c544733de7577dc0e626822f9eb606f677465b6315c7d9ba11f7b8a60  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  60becddd8c8d08d2abb9d529045dec8f1dc86399d8366f7226ef59243e170e19  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  07015472c3556e79e2cf1e208e2f681d3f1a6ad7cf34cc923d6146a072fd6681  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  6ef308df6d5a52d113364671fc096639b29bea77258aae038798716d2dbc078b  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T00:55:50Z — PASS

- commit (context only): `b8f3ef57dfcc4b11bceb571950bfb2f27346ff71`
- platform: win32, Python 3.13.7; 17 gates, 6 at a time; finished 2026-12-27T01:08:12Z
- verdict: PASS

```
GATE  exit 0         14.5s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        225.2s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 53/53 killed
GATE  exit 0          0.8s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          4.8s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        634.7s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        734.1s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        289.1s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        217.9s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         42.1s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        135.3s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0         11.4s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         21.7s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          4.8s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          6.4s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.7s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         60.1s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         34.6s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  8a2c29410798251a95e8d7520173c9981c1365d788e299d9d6d0f9a636c1842f  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  6b9ec8bafe1fa6f77c120db59f96f71b2b6bec75b364aa18c2fcf974706f43a0  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  4f80c71c544733de7577dc0e626822f9eb606f677465b6315c7d9ba11f7b8a60  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  60becddd8c8d08d2abb9d529045dec8f1dc86399d8366f7226ef59243e170e19  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  848fc738405f8e1cb9c365302f44814d8327eaf8e270c700168e1461d8d093ac  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  4e505815337bbfe2c133909bbde2db8b45bf6f56c118449b42c0ad5a8c1fb894  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T01:32:25Z — PASS

- commit (context only): `029a459e91ffa74400326e2941ca0406d13ee8ae`
- platform: win32, Python 3.13.7; 18 gates, 6 at a time; finished 2026-12-27T01:52:42Z
- verdict: PASS

```
GATE  exit 0         21.1s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        265.5s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 53/53 killed
GATE  exit 0          0.9s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          6.1s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        823.3s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0       1203.2s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        363.9s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        299.9s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         56.4s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        486.5s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 18/18 caught - platform win32
GATE  exit 0        205.4s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0         13.1s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         31.7s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          6.6s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          8.5s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.9s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         89.2s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         54.7s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  8a2c29410798251a95e8d7520173c9981c1365d788e299d9d6d0f9a636c1842f  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  6b9ec8bafe1fa6f77c120db59f96f71b2b6bec75b364aa18c2fcf974706f43a0  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  4f80c71c544733de7577dc0e626822f9eb606f677465b6315c7d9ba11f7b8a60  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  a6302ea4dbeba304285fcc3b908a0991258ddeb6686dadb5aad2dd00cc0dea48  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  3d8b2237262148e8e91a2479be1e707a2ea65b6230f56a5b68d9ef62cd5f24e6  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  22a8858f662a990235d8ea8e767f566d990f868b00f26ae476fb90ece02a3879  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  7323cf50fde6ddb0ccc925263de732bb2d94f4975fc968438eba7465cda3cb96  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T02:16:42Z — PASS

- commit (context only): `7178a0d9b4bd2e0df7451957b71a1c72ef459b12`
- platform: win32, Python 3.13.7; 18 gates, 6 at a time; finished 2026-12-27T02:35:59Z
- verdict: PASS

```
GATE  exit 0         14.1s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        264.4s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 53/53 killed
GATE  exit 0          1.1s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          4.7s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        876.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0       1143.7s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        391.2s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        246.2s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         45.1s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        605.5s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        209.6s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 5/5 caught - platform win32
GATE  exit 0         11.4s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         21.7s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          4.9s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          6.6s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.7s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0        107.1s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         46.5s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  8a2c29410798251a95e8d7520173c9981c1365d788e299d9d6d0f9a636c1842f  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  6b9ec8bafe1fa6f77c120db59f96f71b2b6bec75b364aa18c2fcf974706f43a0  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  4f80c71c544733de7577dc0e626822f9eb606f677465b6315c7d9ba11f7b8a60  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  a6302ea4dbeba304285fcc3b908a0991258ddeb6686dadb5aad2dd00cc0dea48  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  319b75b6c51db3c38b49b8629cb53a565743f367d046bde8dd952fc876d15703  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  21004604188fa8e5fa605ebbbeea23203c26f0b418cc5d6d994c1e6590812776  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T03:04:57Z — PASS

- commit (context only): `fcb5ebee9953c032d4cd0fb13aa64862ad299bc1`
- platform: win32, Python 3.13.7; 18 gates, 6 at a time; finished 2026-12-27T03:22:25Z
- verdict: PASS

```
GATE  exit 0         17.3s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        275.0s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 53/53 killed
GATE  exit 0          0.9s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          5.1s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        827.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0       1036.2s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        370.7s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        269.0s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         55.8s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        592.4s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        230.9s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 6/6 caught - platform win32
GATE  exit 0         11.8s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         24.8s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          5.0s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          7.0s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          1.3s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0        119.5s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         44.9s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  8a2c29410798251a95e8d7520173c9981c1365d788e299d9d6d0f9a636c1842f  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  6b9ec8bafe1fa6f77c120db59f96f71b2b6bec75b364aa18c2fcf974706f43a0  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  4f80c71c544733de7577dc0e626822f9eb606f677465b6315c7d9ba11f7b8a60  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  a6302ea4dbeba304285fcc3b908a0991258ddeb6686dadb5aad2dd00cc0dea48  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  47183a9682eeeba284734931648e8d147747b56023f159b29d7f9b32fd4326b4  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  b8123a99adcd369319de47e98404d5f69d74715611158c7f23d72417055cef1b  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T03:38:44Z — PASS

- commit (context only): `0733c9c577c980cfa6549c6107371bbc82219483`
- platform: win32, Python 3.13.7; 18 gates, 6 at a time; finished 2026-12-27T03:56:41Z
- verdict: PASS

```
GATE  exit 0          9.6s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        227.9s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 53/53 killed
GATE  exit 0          0.5s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          2.9s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        782.8s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0       1059.1s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        325.1s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        234.2s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         38.3s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        586.9s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        211.5s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 6/6 caught - platform win32
GATE  exit 0          9.4s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         17.3s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          5.4s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          6.4s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.7s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         98.8s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         39.8s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  10481f391eeaa62ef40167f920c1fe8b95a53173a0072f7e728983813779fcc4  comms-infra/laptop/conversation-index/ci_build.py
FILE  9188fffdc5ab52929807b3a6c1f3778d51269b2d4fb7b5a333814aeeba698235  comms-infra/laptop/conversation-index/ci_class6.py
FILE  3c7c4edc1301a6e176bffa7dff8be0cc57f844f226ee2c7210d0dbe061e2ef25  comms-infra/laptop/conversation-index/ci_codex.py
FILE  8a2c29410798251a95e8d7520173c9981c1365d788e299d9d6d0f9a636c1842f  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  c543e93f12e402601180d4df3b504c2d60d92ed5a40183cd25afd08a15436778  comms-infra/laptop/conversation-index/ci_index.py
FILE  ed0ac8f5dccc46d3078b15c063725af7861937e9c13d48d4efa1439d3c31d35c  comms-infra/laptop/conversation-index/ci_redact.py
FILE  4742f7de37b40d8f22bbbd668e521bf4f10795802c18d13afd3de7569f78196b  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a54be3bfdf7d59e9906a0bb73335b2e363525f2c16cd8d1de72295f40ac237f9  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  6b9ec8bafe1fa6f77c120db59f96f71b2b6bec75b364aa18c2fcf974706f43a0  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  4f80c71c544733de7577dc0e626822f9eb606f677465b6315c7d9ba11f7b8a60  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  a6302ea4dbeba304285fcc3b908a0991258ddeb6686dadb5aad2dd00cc0dea48  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  faac152f7aef8e65f04f18e7b0e472fe2d4de4b6acda27901ad1aebad7a0734d  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  e7a359dd5e5b834fcc64bc3f30fbb34c15cc6049bbea5088469b8745b03934df  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  47183a9682eeeba284734931648e8d147747b56023f159b29d7f9b32fd4326b4  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  7b1a24a8eefc64a23e0a037c1f405d21f7b7974661d839ae419a40d648bf619e  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T04:31:52Z — PASS

- commit (context only): `926471c2a917c3b42acf21750d58cbd38d7de709`
- platform: win32, Python 3.13.7; 18 gates, 6 at a time; finished 2026-12-27T04:46:57Z
- verdict: PASS

```
GATE  exit 0         23.8s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        259.8s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 56/56 killed
GATE  exit 0          1.2s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          4.8s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        748.8s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        896.4s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        324.3s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        246.1s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         46.4s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        513.3s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        203.3s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 6/6 caught - platform win32
GATE  exit 0         16.0s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         35.9s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          5.0s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0         11.0s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.6s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0        111.8s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         39.2s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  f3b59606b0d3665bf4e15dc6b2efc1f37f7d4c7bf56e47359e6a680bf26073ad  comms-infra/laptop/conversation-index/ci_build.py
FILE  ddc00343de82c2d234bf2cff3d3db15ca851c0c5bf4edd1298830c5614b1ef10  comms-infra/laptop/conversation-index/ci_class6.py
FILE  28a3a4b1de189000e6a32aa1b6c8096646263427282297604c4f376d34ccac00  comms-infra/laptop/conversation-index/ci_codex.py
FILE  75f2bad092108efb668cb6faeae22d687da725bef5e5f705477744300503d2f9  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  76b0bee2db63597f163cd9bdbfc1565a10bf3451c5f8fa4fdd266121c54c98aa  comms-infra/laptop/conversation-index/ci_index.py
FILE  8e64c699b6d90b7f38108151768c3097f8dbfc3b2c07fa663f25f96fc7ddcecf  comms-infra/laptop/conversation-index/ci_redact.py
FILE  77e3e4e70a827e4f540ea2abf2ae63e4fbe52b1e7458f9ab2d8477f8851b8f2a  comms-infra/laptop/conversation-index/ci_remote.py
FILE  8d6752263a28e618d4d27da54b5222e9ec4fb6f5e3d74060ea2af8d74d219a99  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  c7747ac705d0d3649f9103cbc41115d1c15b781be30845a2a78fe1c59942a7e8  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  413a48729e0423397da984c968a93937ac4544564d1bec29f3ffcafd71efaf6b  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  a6302ea4dbeba304285fcc3b908a0991258ddeb6686dadb5aad2dd00cc0dea48  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  bc1ad0b83e96fb285011500ee8b9ceca2a23b8773efe740badcb619dba51fecf  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  75e7ecef31cb937b1cbe6e83315baaaec2bc78f3155fbf356fd0b6f528359884  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  47183a9682eeeba284734931648e8d147747b56023f159b29d7f9b32fd4326b4  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  7b1a24a8eefc64a23e0a037c1f405d21f7b7974661d839ae419a40d648bf619e  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T05:18:14Z — FAIL

- commit (context only): `01fa8ef5b5481f383354333a08b6315c48bb1025`
- platform: win32, Python 3.13.7; 18 gates, 6 at a time; finished 2026-12-27T05:34:21Z
- verdict: FAIL: comms-infra/laptop/conversation-index/ci_build.py DIFFERS FROM THE BLOB AT HEAD; comms-infra/laptop/conversation-index/ci_class6.py DIFFERS FROM THE BLOB AT HEAD; comms-infra/laptop/conversation-index/ci_codex.py DIFFERS FROM THE BLOB AT HEAD; comms-infra/laptop/conversation-index/ci_codex_capture.py DIFFERS FROM THE BLOB AT HEAD; comms-infra/laptop/conversation-index/ci_index.py DIFFERS FROM THE BLOB AT HEAD; comms-infra/laptop/conversation-index/ci_redact.py DIFFERS FROM THE BLOB AT HEAD; comms-infra/laptop/conversation-index/ci_remote.py DIFFERS FROM THE BLOB AT HEAD; comms-infra/laptop/conversation-index/ci_text.py DIFFERS FROM THE BLOB AT HEAD

```
GATE  exit 0         15.7s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        271.0s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 56/56 killed
GATE  exit 0          0.9s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          3.3s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        789.8s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        959.9s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        356.3s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        236.5s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         47.5s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        541.1s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        208.9s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 6/6 caught - platform win32
GATE  exit 0          9.9s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         22.9s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          6.9s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          6.4s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.9s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0        104.2s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         51.7s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  2e7dab0cc5d5fc0fdc286b714ad5154f3986dbb7e6ad2c22444fe3acbdd15d83  comms-infra/laptop/conversation-index/ci_build.py  <- DIFFERS FROM THE BLOB AT HEAD
FILE  d0f730a42ff5f9f49ca9d000d39f5c4a3cbd16869a92d2fe23426ca6b7c0faf0  comms-infra/laptop/conversation-index/ci_class6.py  <- DIFFERS FROM THE BLOB AT HEAD
FILE  15bb6564fc88eeec3eded91b596f2359df4c5b6f849af751f7dad73f8d07caee  comms-infra/laptop/conversation-index/ci_codex.py  <- DIFFERS FROM THE BLOB AT HEAD
FILE  5bc369fa387fe4fc23996199934ae61301c20b7942a50b80b452488315e7b683  comms-infra/laptop/conversation-index/ci_codex_capture.py  <- DIFFERS FROM THE BLOB AT HEAD
FILE  90f41bb7f1a24e20c79fa75dc2c48a92e7a88fa4c61b23d59e7867455a6b045b  comms-infra/laptop/conversation-index/ci_index.py  <- DIFFERS FROM THE BLOB AT HEAD
FILE  50926959f05c85f80cff58bad0b2f079e3987492e0bf1310744e63aff895de15  comms-infra/laptop/conversation-index/ci_redact.py  <- DIFFERS FROM THE BLOB AT HEAD
FILE  3b20c43bad5cba6f0bbe6db915c5dc838811c48fe8cf996e416f56ab359ff01a  comms-infra/laptop/conversation-index/ci_remote.py  <- DIFFERS FROM THE BLOB AT HEAD
FILE  d603b5144b92c35966b4a515907febd4e94204176c05634a572bc6fffd3835ea  comms-infra/laptop/conversation-index/ci_text.py  <- DIFFERS FROM THE BLOB AT HEAD
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  c7747ac705d0d3649f9103cbc41115d1c15b781be30845a2a78fe1c59942a7e8  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  413a48729e0423397da984c968a93937ac4544564d1bec29f3ffcafd71efaf6b  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  a6302ea4dbeba304285fcc3b908a0991258ddeb6686dadb5aad2dd00cc0dea48  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  71e3dfe1937a87177b44ecd1f272944d971de4114b0339d9a73cf34cb61d01c8  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  6d3a3085aa6d7d6328d2a6e84eb12f034dc19dfa56bae82d1b6a0499d3026018  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  47183a9682eeeba284734931648e8d147747b56023f159b29d7f9b32fd4326b4  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  7b1a24a8eefc64a23e0a037c1f405d21f7b7974661d839ae419a40d648bf619e  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T05:35:34Z — PASS

- commit (context only): `01fa8ef5b5481f383354333a08b6315c48bb1025`
- platform: win32, Python 3.13.7; 18 gates, 6 at a time; finished 2026-12-27T05:52:06Z
- verdict: PASS

```
GATE  exit 0          8.5s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        216.5s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 56/56 killed
GATE  exit 0          0.5s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          2.6s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        732.4s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        972.9s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        306.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        205.8s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         37.6s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        516.6s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        198.1s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 6/6 caught - platform win32
GATE  exit 0          8.3s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         11.6s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          3.2s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          4.7s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.9s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         81.2s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         41.1s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  732f051397e6ac072c226dde7f2e9fe3ef22b2dd874641a88866b64373570c3d  comms-infra/laptop/conversation-index/ci_build.py
FILE  a262c0f1deeecdf0cbe2cbe167a68521fb8f8ff009e94766751edef70f343e2d  comms-infra/laptop/conversation-index/ci_class6.py
FILE  c5626c5ee7f032907d88490b0eab552c32bdb21df09eadf4df413747b350bcca  comms-infra/laptop/conversation-index/ci_codex.py
FILE  1e9e1badf6b2cbee133005bfd1eb8208151836f9cb63177d4f795e238ec15001  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  967f7a2ba9e615ade6feb0b161feca2c89a66edc06d84c4d07cf490fff99d34c  comms-infra/laptop/conversation-index/ci_index.py
FILE  01e9e60543c15b5ce5a85893c5b65f11a17df0d86d9061b6734c4c59223b9c8f  comms-infra/laptop/conversation-index/ci_redact.py
FILE  a70423e22926197c201c7bf6bae5021c57e19830accba0548170e72cf9b76c02  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a43063f172cd93a5664987d2ebbbc2f4c134b4188811484ddc9cc2e504f2bd35  comms-infra/laptop/conversation-index/ci_text.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  c7747ac705d0d3649f9103cbc41115d1c15b781be30845a2a78fe1c59942a7e8  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  413a48729e0423397da984c968a93937ac4544564d1bec29f3ffcafd71efaf6b  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  a6302ea4dbeba304285fcc3b908a0991258ddeb6686dadb5aad2dd00cc0dea48  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  71e3dfe1937a87177b44ecd1f272944d971de4114b0339d9a73cf34cb61d01c8  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  6d3a3085aa6d7d6328d2a6e84eb12f034dc19dfa56bae82d1b6a0499d3026018  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  47183a9682eeeba284734931648e8d147747b56023f159b29d7f9b32fd4326b4  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  7b1a24a8eefc64a23e0a037c1f405d21f7b7974661d839ae419a40d648bf619e  comms-infra/laptop/transcript-archive/test_step6_fences.py
```

## Run 2026-12-27T06:11:25Z — PASS

- commit (context only): `67c8c622a045fd4cf57f4d24c9955c48dcf4c5a1`
- platform: win32, Python 3.13.7; 20 gates, 6 at a time; finished 2026-12-27T06:28:47Z
- verdict: PASS

```
GATE  exit 0          7.7s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        211.8s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 56/56 killed
GATE  exit 0          0.5s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          2.5s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        836.0s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0       1035.4s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        308.7s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        324.8s  comms-infra/laptop/transcript-archive/mutate_dt_index_recall.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        205.7s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         33.8s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        711.2s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        257.1s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 6/6 caught - platform win32
GATE  exit 0          8.4s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         11.3s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          3.2s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0         10.1s  comms-infra/laptop/transcript-archive/test_dt_index_recall.py  | 0 failed
GATE  exit 0          3.4s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.5s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         85.3s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         43.5s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  732f051397e6ac072c226dde7f2e9fe3ef22b2dd874641a88866b64373570c3d  comms-infra/laptop/conversation-index/ci_build.py
FILE  a262c0f1deeecdf0cbe2cbe167a68521fb8f8ff009e94766751edef70f343e2d  comms-infra/laptop/conversation-index/ci_class6.py
FILE  c5626c5ee7f032907d88490b0eab552c32bdb21df09eadf4df413747b350bcca  comms-infra/laptop/conversation-index/ci_codex.py
FILE  1e9e1badf6b2cbee133005bfd1eb8208151836f9cb63177d4f795e238ec15001  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  967f7a2ba9e615ade6feb0b161feca2c89a66edc06d84c4d07cf490fff99d34c  comms-infra/laptop/conversation-index/ci_index.py
FILE  01e9e60543c15b5ce5a85893c5b65f11a17df0d86d9061b6734c4c59223b9c8f  comms-infra/laptop/conversation-index/ci_redact.py
FILE  a70423e22926197c201c7bf6bae5021c57e19830accba0548170e72cf9b76c02  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a43063f172cd93a5664987d2ebbbc2f4c134b4188811484ddc9cc2e504f2bd35  comms-infra/laptop/conversation-index/ci_text.py
FILE  c63facd50e0d0790eeb1200006ec9ebe3ced6800196d41bc8c84b79dd46933d5  comms-infra/laptop/conversation-index/measure_render_c4.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  c7747ac705d0d3649f9103cbc41115d1c15b781be30845a2a78fe1c59942a7e8  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  413a48729e0423397da984c968a93937ac4544564d1bec29f3ffcafd71efaf6b  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  b23352fb996255e022d2b58d87d0e2da7cae74a310cfbe59d57d01a36a3a4473  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  71e3dfe1937a87177b44ecd1f272944d971de4114b0339d9a73cf34cb61d01c8  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  6d3a3085aa6d7d6328d2a6e84eb12f034dc19dfa56bae82d1b6a0499d3026018  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  ebba41ebca67559c10c25bf59f6be0e4c96a014af358950e5f0e4d827f8641cd  comms-infra/laptop/transcript-archive/mutate_dt_index_recall.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  47183a9682eeeba284734931648e8d147747b56023f159b29d7f9b32fd4326b4  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  cace3b1e589a3c3cf56affe08b2b81eb3efc90525285283a76f5e3672e94829f  comms-infra/laptop/transcript-archive/test_dt_index_recall.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  7b1a24a8eefc64a23e0a037c1f405d21f7b7974661d839ae419a40d648bf619e  comms-infra/laptop/transcript-archive/test_step6_fences.py
UNGATED  comms-infra/laptop/conversation-index/ci_build.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_codex.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_index.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_redact.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_remote.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_text.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/measure_render_c4.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/run_step6_gates.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/transcript-archive/dt_runlock.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
```

## Run 2026-12-27T06:45:35Z — PASS

- commit (context only): `3ef649a69dacd58e902ceb72ef928bfab7fc7a92`
- platform: win32, Python 3.13.7; 21 gates, 6 at a time; finished 2026-12-27T06:59:44Z
- verdict: PASS

```
GATE  exit 0          9.7s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        197.8s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 56/56 killed
GATE  exit 0         55.9s  comms-infra/laptop/conversation-index/mutate_ci_gate.py  | mutate_ci_gate: 12/12 killed
GATE  exit 0          0.7s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          3.1s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        702.9s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        840.5s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        283.9s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        247.5s  comms-infra/laptop/transcript-archive/mutate_dt_index_recall.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        174.5s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         30.3s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        505.0s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        200.1s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 6/6 caught - platform win32
GATE  exit 0          9.2s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         12.9s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          3.4s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          6.0s  comms-infra/laptop/transcript-archive/test_dt_index_recall.py  | 0 failed
GATE  exit 0          3.9s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.5s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         75.6s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         36.2s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  732f051397e6ac072c226dde7f2e9fe3ef22b2dd874641a88866b64373570c3d  comms-infra/laptop/conversation-index/ci_build.py
FILE  a262c0f1deeecdf0cbe2cbe167a68521fb8f8ff009e94766751edef70f343e2d  comms-infra/laptop/conversation-index/ci_class6.py
FILE  c5626c5ee7f032907d88490b0eab552c32bdb21df09eadf4df413747b350bcca  comms-infra/laptop/conversation-index/ci_codex.py
FILE  1e9e1badf6b2cbee133005bfd1eb8208151836f9cb63177d4f795e238ec15001  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  8c8e6bfe51841620ff5a8cecbdf0b10a4253c6a72a9899b7e126a6bee193b4be  comms-infra/laptop/conversation-index/ci_gate.py
FILE  967f7a2ba9e615ade6feb0b161feca2c89a66edc06d84c4d07cf490fff99d34c  comms-infra/laptop/conversation-index/ci_index.py
FILE  01e9e60543c15b5ce5a85893c5b65f11a17df0d86d9061b6734c4c59223b9c8f  comms-infra/laptop/conversation-index/ci_redact.py
FILE  a70423e22926197c201c7bf6bae5021c57e19830accba0548170e72cf9b76c02  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a43063f172cd93a5664987d2ebbbc2f4c134b4188811484ddc9cc2e504f2bd35  comms-infra/laptop/conversation-index/ci_text.py
FILE  c63facd50e0d0790eeb1200006ec9ebe3ced6800196d41bc8c84b79dd46933d5  comms-infra/laptop/conversation-index/measure_render_c4.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  c7747ac705d0d3649f9103cbc41115d1c15b781be30845a2a78fe1c59942a7e8  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  fbebeeb35e4125323401897e820b8382032feaf27ac70c584e648e08eb0e4b5e  comms-infra/laptop/conversation-index/mutate_ci_gate.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  413a48729e0423397da984c968a93937ac4544564d1bec29f3ffcafd71efaf6b  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  52b7ffd78670e40636f9dff705b44de6a782ea76d45ad8689b937cdf11195ec9  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  402dee9405ce27d5e8f3a0acd8880fe5f89ad1ff356cba6b8dc6e813b789b5cd  comms-infra/laptop/transcript-archive/dt_recall.py
FILE  71e3dfe1937a87177b44ecd1f272944d971de4114b0339d9a73cf34cb61d01c8  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  6d3a3085aa6d7d6328d2a6e84eb12f034dc19dfa56bae82d1b6a0499d3026018  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  ebba41ebca67559c10c25bf59f6be0e4c96a014af358950e5f0e4d827f8641cd  comms-infra/laptop/transcript-archive/mutate_dt_index_recall.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  47183a9682eeeba284734931648e8d147747b56023f159b29d7f9b32fd4326b4  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  cace3b1e589a3c3cf56affe08b2b81eb3efc90525285283a76f5e3672e94829f  comms-infra/laptop/transcript-archive/test_dt_index_recall.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  7b1a24a8eefc64a23e0a037c1f405d21f7b7974661d839ae419a40d648bf619e  comms-infra/laptop/transcript-archive/test_step6_fences.py
UNGATED  comms-infra/laptop/conversation-index/ci_build.py  (no test gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_codex.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_gate.py  (no test gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_index.py  (no test gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_redact.py  (no test gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_remote.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_text.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/measure_render_c4.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/run_step6_gates.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/transcript-archive/dt_runlock.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNRUN    comms-infra/laptop/conversation-index/mutate_ci_reconcile.py
UNRUN    comms-infra/laptop/conversation-index/test_ci_publish.py
UNRUN    comms-infra/laptop/conversation-index/test_ci_reconcile.py
UNRUN    comms-infra/laptop/transcript-archive/mutate_dt_dispatch_census.py
UNRUN    comms-infra/laptop/transcript-archive/mutate_dt_dupes.py
UNRUN    comms-infra/laptop/transcript-archive/mutate_dt_handoff.py
UNRUN    comms-infra/laptop/transcript-archive/mutate_load_handoff.py
UNRUN    comms-infra/laptop/transcript-archive/test_dt_dispatch_census.py
UNRUN    comms-infra/laptop/transcript-archive/test_dt_dupes.py
UNRUN    comms-infra/laptop/transcript-archive/test_dt_handoff.py
UNRUN    comms-infra/laptop/transcript-archive/test_load_handoff.py
```

## Run 2026-12-27T07:11:32Z — PASS

- commit (context only): `edf21c0792f57fe85502d965eeb09ee7d733e21c`
- platform: win32, Python 3.13.7; 21 gates, 6 at a time; finished 2026-12-27T07:26:01Z
- verdict: PASS

```
GATE  exit 0          8.3s  comms-infra/laptop/conversation-index/mutate_ci_class6.py  | mutate_ci_class6: 11/11 killed
GATE  exit 0        228.4s  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py  | mutate_ci_codex_capture: 56/56 killed
GATE  exit 0         62.2s  comms-infra/laptop/conversation-index/mutate_ci_gate.py  | mutate_ci_gate: 12/12 killed
GATE  exit 0          0.8s  comms-infra/laptop/conversation-index/test_ci_class6.py  | test_ci_class6: PASS (0 failure(s))
GATE  exit 0          2.9s  comms-infra/laptop/conversation-index/test_ci_codex_capture.py  | test_ci_codex_capture: PASS (0 failure(s))
GATE  exit 0        734.7s  comms-infra/laptop/transcript-archive/mutate_dt_archive.py  | 83/83 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        861.0s  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py  | 61/61 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        313.9s  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py  | 65/65 caught (0 of them by a crash rather than an assertion) - platform win32
GATE  exit 0        251.8s  comms-infra/laptop/transcript-archive/mutate_dt_index_recall.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        169.2s  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py  | 35/35 caught (0 of them by a crash rather than an assertion)
GATE  exit 0         34.0s  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py  | 60/60 caught (0 of them by a crash rather than an assertion)
GATE  exit 0        521.5s  comms-infra/laptop/transcript-archive/mutate_install_bin.py  | 22/22 caught - platform win32
GATE  exit 0        209.3s  comms-infra/laptop/transcript-archive/mutate_step6_fences.py  | 6/6 caught - platform win32
GATE  exit 0          8.6s  comms-infra/laptop/transcript-archive/test_dt_archive.py  | 0 failed
GATE  exit 0         11.4s  comms-infra/laptop/transcript-archive/test_dt_archive_run.py  | 0 failed
GATE  exit 0          3.0s  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py  | 0 failed
GATE  exit 0          6.6s  comms-infra/laptop/transcript-archive/test_dt_index_recall.py  | 0 failed
GATE  exit 0          3.4s  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py  | 0 failed
GATE  exit 0          0.4s  comms-infra/laptop/transcript-archive/test_dt_transcript.py  | 0 failed
GATE  exit 0         78.2s  comms-infra/laptop/transcript-archive/test_install_bin.py  | 0 failed
GATE  exit 0         39.2s  comms-infra/laptop/transcript-archive/test_step6_fences.py  | 0 failed
FILE  732f051397e6ac072c226dde7f2e9fe3ef22b2dd874641a88866b64373570c3d  comms-infra/laptop/conversation-index/ci_build.py
FILE  a262c0f1deeecdf0cbe2cbe167a68521fb8f8ff009e94766751edef70f343e2d  comms-infra/laptop/conversation-index/ci_class6.py
FILE  c5626c5ee7f032907d88490b0eab552c32bdb21df09eadf4df413747b350bcca  comms-infra/laptop/conversation-index/ci_codex.py
FILE  1e9e1badf6b2cbee133005bfd1eb8208151836f9cb63177d4f795e238ec15001  comms-infra/laptop/conversation-index/ci_codex_capture.py
FILE  8c8e6bfe51841620ff5a8cecbdf0b10a4253c6a72a9899b7e126a6bee193b4be  comms-infra/laptop/conversation-index/ci_gate.py
FILE  967f7a2ba9e615ade6feb0b161feca2c89a66edc06d84c4d07cf490fff99d34c  comms-infra/laptop/conversation-index/ci_index.py
FILE  01e9e60543c15b5ce5a85893c5b65f11a17df0d86d9061b6734c4c59223b9c8f  comms-infra/laptop/conversation-index/ci_redact.py
FILE  a70423e22926197c201c7bf6bae5021c57e19830accba0548170e72cf9b76c02  comms-infra/laptop/conversation-index/ci_remote.py
FILE  a43063f172cd93a5664987d2ebbbc2f4c134b4188811484ddc9cc2e504f2bd35  comms-infra/laptop/conversation-index/ci_text.py
FILE  c63facd50e0d0790eeb1200006ec9ebe3ced6800196d41bc8c84b79dd46933d5  comms-infra/laptop/conversation-index/measure_render_c4.py
FILE  64ab759268080e8bf2213c2087b9c51175ee903b545d270c2d8b3bbc27cba0f6  comms-infra/laptop/conversation-index/mutate_ci_class6.py
FILE  c7747ac705d0d3649f9103cbc41115d1c15b781be30845a2a78fe1c59942a7e8  comms-infra/laptop/conversation-index/mutate_ci_codex_capture.py
FILE  fbebeeb35e4125323401897e820b8382032feaf27ac70c584e648e08eb0e4b5e  comms-infra/laptop/conversation-index/mutate_ci_gate.py
FILE  b2aa79790604a04c68480ca5246f3b4fadb73c41c6262b5c814217f21f35f5ac  comms-infra/laptop/conversation-index/test_ci_class6.py
FILE  413a48729e0423397da984c968a93937ac4544564d1bec29f3ffcafd71efaf6b  comms-infra/laptop/conversation-index/test_ci_codex_capture.py
FILE  26ea895dc06504b8a49777ff9401995f52975994e128dd0ec0cec667c4d86604  comms-infra/laptop/run_step6_gates.py
FILE  0bc15219941930b9bc1295a715e35229b402db0eab862dc90d310c8d08990be0  comms-infra/laptop/transcript-archive/dt_archive.py
FILE  bd2ffe250c1986e2b80694cbf1c9e227d2196070b25876c7d1c4a73f35ae5283  comms-infra/laptop/transcript-archive/dt_archive_run.py
FILE  5f50b0038e5ad7c0291e1efcdf10777574757ef6cffe206c1d72a6f0b462f8d1  comms-infra/laptop/transcript-archive/dt_archive_trigger.py
FILE  e206c466f2a1cf496efb7879eec9fbb6c1733a98e82ab27e8738366c3b1bd860  comms-infra/laptop/transcript-archive/dt_index.py
FILE  402dee9405ce27d5e8f3a0acd8880fe5f89ad1ff356cba6b8dc6e813b789b5cd  comms-infra/laptop/transcript-archive/dt_recall.py
FILE  71e3dfe1937a87177b44ecd1f272944d971de4114b0339d9a73cf34cb61d01c8  comms-infra/laptop/transcript-archive/dt_runlock.py
FILE  53e5a3733bdf16501daa9cb2f50fdbdb6f67af3505768fcebc892e4b0dd2712a  comms-infra/laptop/transcript-archive/dt_secret_hashes.py
FILE  6d3a3085aa6d7d6328d2a6e84eb12f034dc19dfa56bae82d1b6a0499d3026018  comms-infra/laptop/transcript-archive/dt_transcript.py
FILE  f7baf9d77f4af4529a667a54eed4a36f6525c739df128a01e84b0a5cd16a6774  comms-infra/laptop/transcript-archive/install_bin.py
FILE  3d756ebb20e3be1c6f027356747f85a1463810f2d9e1244a8a17a5732667d22d  comms-infra/laptop/transcript-archive/mutate_dt_archive.py
FILE  b3a24c618eb59f6d281746fd10204ad52fdb7eb9fef656f0819db597565c2373  comms-infra/laptop/transcript-archive/mutate_dt_archive_run.py
FILE  0946edac423068464bc3004280108a3badde38a0f516b2d98ef5aeb6e62a3733  comms-infra/laptop/transcript-archive/mutate_dt_archive_trigger.py
FILE  ebba41ebca67559c10c25bf59f6be0e4c96a014af358950e5f0e4d827f8641cd  comms-infra/laptop/transcript-archive/mutate_dt_index_recall.py
FILE  2d453ff04289b6163284c1d4df86630ecf5877c7dbef275b5599f95d04613bef  comms-infra/laptop/transcript-archive/mutate_dt_secret_hashes.py
FILE  b4f55319024c02ea40968de0a98bd45450f85cfb87dbe014597588d38aa35625  comms-infra/laptop/transcript-archive/mutate_dt_transcript.py
FILE  106b1fb721b678ab6f8ba21f4eeabe191f122b54f0e26b622dd89dffda21fdb9  comms-infra/laptop/transcript-archive/mutate_install_bin.py
FILE  47183a9682eeeba284734931648e8d147747b56023f159b29d7f9b32fd4326b4  comms-infra/laptop/transcript-archive/mutate_step6_fences.py
FILE  2f37b7c653b5089d6ef28fe8f30ec1e19ac1764675d38d7ab6ddaacfeb6e39db  comms-infra/laptop/transcript-archive/test_dt_archive.py
FILE  4daaf02d2be1c965c75b51498b037ec21371360ed1bd14388af3ea434431a9cf  comms-infra/laptop/transcript-archive/test_dt_archive_run.py
FILE  31756a128dce52ac7dc7279efd377f5b5cb1d3d50ece76bd3801f47169d4cc01  comms-infra/laptop/transcript-archive/test_dt_archive_trigger.py
FILE  cace3b1e589a3c3cf56affe08b2b81eb3efc90525285283a76f5e3672e94829f  comms-infra/laptop/transcript-archive/test_dt_index_recall.py
FILE  3f39c1b2f96fea109e065081de32360ea6d52f9ff95a07fc7fd4b970143baeab  comms-infra/laptop/transcript-archive/test_dt_secret_hashes.py
FILE  c1a2de11d4a3ab19e3bc09790b83274dc4be171b2b2bc1c881b285d8c922df2f  comms-infra/laptop/transcript-archive/test_dt_transcript.py
FILE  1a474b9dbfbc8cbd3b4a2c7a193e8bc2f80bf28728b72dae21fbe411c669fa56  comms-infra/laptop/transcript-archive/test_install_bin.py
FILE  7b1a24a8eefc64a23e0a037c1f405d21f7b7974661d839ae419a40d648bf619e  comms-infra/laptop/transcript-archive/test_step6_fences.py
UNGATED  comms-infra/laptop/conversation-index/ci_build.py  (no test gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_codex.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_gate.py  (no test gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_index.py  (no test gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_redact.py  (no test gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_remote.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/ci_text.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/conversation-index/measure_render_c4.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/run_step6_gates.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNGATED  comms-infra/laptop/transcript-archive/dt_runlock.py  (no test or mutate gate named for it or listed in COVERS; another gate may still import it)
UNRUN    comms-infra/laptop/conversation-index/mutate_ci_reconcile.py
UNRUN    comms-infra/laptop/conversation-index/test_ci_publish.py
UNRUN    comms-infra/laptop/conversation-index/test_ci_reconcile.py
UNRUN    comms-infra/laptop/transcript-archive/mutate_dt_dispatch_census.py
UNRUN    comms-infra/laptop/transcript-archive/mutate_dt_dupes.py
UNRUN    comms-infra/laptop/transcript-archive/mutate_dt_handoff.py
UNRUN    comms-infra/laptop/transcript-archive/mutate_load_handoff.py
UNRUN    comms-infra/laptop/transcript-archive/test_dt_dispatch_census.py
UNRUN    comms-infra/laptop/transcript-archive/test_dt_dupes.py
UNRUN    comms-infra/laptop/transcript-archive/test_dt_handoff.py
UNRUN    comms-infra/laptop/transcript-archive/test_load_handoff.py
```
