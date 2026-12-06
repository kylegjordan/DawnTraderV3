select column_name, data_type, column_default from information_schema.columns where table_schema='public' and table_name='vts_open_trades' order by ordinal_position;
