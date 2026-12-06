select asset_class, phantom_fill_suspect, (reconstruction_basis is not null) as assessed, count(*) as n, max(closed_at) as max_closed
from closed_trades group by 1,2,3 order by 1,2,3;
