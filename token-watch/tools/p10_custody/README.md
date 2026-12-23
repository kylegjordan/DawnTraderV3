# P10 measured replay: custody copies (B-TOKEN-WATCH-FOLLOWUP-MEMORY)

These three files are here so a reviewer can read, at the review ref, the bytes the measured replay runs.
**Nothing installs them and nothing imports them.** The installer copies only a named list of tools (`token-watch/deploy/install_storage.sh:87-88`); this folder
is not on it.
The replay reads its own copies from the custody directory on staging and refuses at setup unless each one's
sha256 equals its entry in `PINS` in `../p10_measured_replay.py`. The self-test checks that each file here has
that same sha256, so this folder cannot drift from what runs without the self-test failing.

| file | copied from | sha256 (= `PINS`) |
|---|---|---|
| `replay_followup_startup.py` | `token-watch/tools/replay_followup_startup.py` at topic `136e8c093` | `a83646c2f075126fd1877ed8114a59a5a85bb14467c0cb36bf2be598ebc6f744` |
| `measure_followup_memory.py` | `token-watch/tools/measure_followup_memory.py` at topic `136e8c093` | `90efce796a2b7ca7cfa6dfab2d3278cf7b3bf07079b1df6ca1de49aaca977519` |
| `store.candidate.py` | `token-watch/store.py` at topic `376b92054` (blob `5dda3764`) | `45c995f931b445a4772e8a5225f7007000bb3a1d09a630ee5ca109ad3a361213` |

The provenance is stated here and not inside the files, because a header line would change their sha256.
`store.candidate.py` is the candidate fix that arm C grades. It keeps the `.candidate` name so no import path
reaches it, and it is deliberately NOT in `token-watch/store.py`: landing it there would stage the fix before
the replay decides it.
