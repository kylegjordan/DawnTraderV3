-- calibration_epoch rows: module_name='calibration_epoch' (calibration-epoch.ts:15), one row per (asset_class, source).
-- r2: r1 filtered constant_name ILIKE '%calibration_epoch%' and returned zero rows - the module, not the constant, carries the name.
select module_name, asset_class, constant_name, value, updated_at, updated_by from module_constants where module_name='calibration_epoch' order by asset_class, constant_name;
