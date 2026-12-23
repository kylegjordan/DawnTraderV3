select to_char(started_at,'MM-DD') d, jsonb_array_length(pinned) pins,
  (select count(*) from jsonb_array_elements_text(pinned) p where not computed_symbols ? p) pins_not_computed,
  (select string_agg(p, ',') from jsonb_array_elements_text(pinned) p where not computed_symbols ? p) which
from crypto_universe_refresh_runs order by started_at;
