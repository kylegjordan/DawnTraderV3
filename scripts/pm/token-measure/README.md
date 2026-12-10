# Token measurement by kind of work (B-WORKFLOW-TRIM proposal, 2026-12-10)

Scripts behind `Claude Comms and Packages/Langston Design Asks/B-WORKFLOW-TRIM_narrow-form-trial_r1.md`, committed so the figures are re-derivable (Langston, Discord 1580703633945661483).

Run from `~/.claude/projects` (the transcript folders are read relative to the working directory):

    cd ~/.claude/projects && python3 <repo>/scripts/pm/token-measure/tok2.py

- `clsdef.py`: the classifier (`cat(name, input)`), first tool of each assistant turn.
- `cls.py`: the first pass (turn shares, token shares, sub-samples).
- `tok2.py`: token shares and the per-lever ceilings (mechanical runs, search runs, same-file reads).

Population: the four building sessions' main transcripts (OLD, NEW, ANALYST, Infra), 2026-12-01T09:00Z to 12-07T10:40Z, assistant turns deduped by message id, synthetic turns excluded; cost = input + cache_read + cache_creation.
Limits: the "tokens by kind" table is a turn-count table, because every turn costs about the same; the search-run ceiling (0.6%) keeps the first two turns of every run by an untested assumption and is withdrawn.
