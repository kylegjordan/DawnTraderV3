-- Rollback for 2026-12-11-b-xstock-bar-availability-window-r2doubleprime.sql: restores the R2' window's
-- start. Roll the code constant back in the same change, or the gate fails its equality fence.
UPDATE module_constants
   SET value = to_jsonb('2026-11-30T01:00:00Z'::text),
       updated_by = 'b-xstock-bar-availability-r2doubleprime-rollback',
       updated_at = now()
 WHERE module_name = 'xstock_bar_availability'
   AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name = 'graded_window_start';
