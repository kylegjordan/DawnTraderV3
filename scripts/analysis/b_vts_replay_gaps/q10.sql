select id, asset_class, symbol, closed, opened_at::text, closed_at::text, (context ? 'shadow') sh, left(context::text, 0) x,
  (select string_agg(k, ',') from jsonb_object_keys(context) k) keys
from vts_open_trades
where id in ('vts_INIT_USD_vwap_pullback_1794304799204','vts_xstock_spot_1793890472553_xdclx3x','vts_xstock_spot_1795095074110_3e1xymp','vts_xstock_spot_1795776703195_cnqmspo','vts_xstock_spot_1794494318788_2031vk8','vts_xstock_spot_1795642868713_9apyhvk','vts_xstock_spot_1795778146857_k7eird4','vts_xstock_spot_1793975306241_51u5ofq','vts_xstock_spot_1795558121171_ms7hmtj','vts_xstock_spot_1795781637477_p99wapo');
select asset_class, count(*) n, min(opened_at)::text, max(opened_at)::text from vts_open_trades where symbol='EUR_USD' group by 1;
