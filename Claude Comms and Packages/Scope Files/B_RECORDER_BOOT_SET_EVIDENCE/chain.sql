select to_char(started_at,'MM-DD HH24:MI') as at, outcome, count_before as cb,
  lag(count_after) over (order by started_at) as prev_ca,
  jsonb_array_length(coalesce(rejected_adds,'[]'::jsonb)) as rej,
  jsonb_array_length(coalesce(unconfirmed_adds,'[]'::jsonb)) as unc,
  jsonb_array_length(coalesce(untracked_overflow_adds,'[]'::jsonb)) as ovf,
  jsonb_array_length(coalesce(added,'[]'::jsonb)) as add_n,
  jsonb_array_length(coalesce(dropped,'[]'::jsonb)) as drop_n,
  count_after as ca, round(running_set_age_hours::numeric,2) as age,
  count_before - (lag(count_after) over (order by started_at)
     - jsonb_array_length(coalesce(rejected_adds,'[]'::jsonb)) - jsonb_array_length(coalesce(unconfirmed_adds,'[]'::jsonb))) as resid
from crypto_universe_refresh_runs order by started_at;
