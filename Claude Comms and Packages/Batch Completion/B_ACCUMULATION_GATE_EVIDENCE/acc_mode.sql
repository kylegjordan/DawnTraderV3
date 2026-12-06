select mode, asset_class, (close_reason='never_filled') nf, count(*) from closed_trades where closed_at < '2026-12-06 11:00:00+00' group by 1,2,3 order by 1,2,3;
