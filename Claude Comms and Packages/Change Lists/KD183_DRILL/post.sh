#!/bin/bash
# KD-183 post-drill evidence (D1, D2, D4 quick legs). Args: LOCK_AT RELEASE_AT (UTC, 'YYYY-MM-DD HH:MM:SS').
# Since 2026-12-28 (section 7.2, Langston 1587155609399066625): also counts the permanent-drop path (log literal
# 'xstock_spot PERMANENT flush failure', alert key ohlc-writer-permanent-*), which the Dec 28 drill's instruments missed.
LOCK="$1"; REL="$2"; [ -z "$REL" ] && { echo "usage: post.sh 'LOCK' 'RELEASE'"; exit 2; }
echo "AT $(date -u +%FT%TZ) lock=$LOCK release=$REL"
su - deploy -c "pm2 jlist" | python3 -c "import json,sys; [print('PM2',p['name'],'restarts',p['pm2_env']['restart_time'],'pid',p['pid']) for p in json.load(sys.stdin)]"
FROM="${LOCK:0:15}"   # minute-prefix match start
echo "--- error.log drill lines since $LOCK (REFUSING / EPISODE-CLOSED / PROJECTION TIMEOUT / FAIL-STOP / stuck)"
awk -v f="$LOCK" 'substr($0,1,19) >= f' /var/log/dawntrader/error.log | grep -E "\[REFUSING\]|\[EPISODE-CLOSED\]|xstock_spot PROJECTION TIMEOUT|xstock_spot ADMISSION|xstock_spot PERMANENT|FAIL-STOP|STUCK|stuck-flush" | cut -c1-420
echo "--- counts"; for p in "\[REFUSING\]" "\[EPISODE-CLOSED\]" "xstock_spot PROJECTION TIMEOUT" "xstock_spot PERMANENT" "FAIL-STOP"; do printf '%s %s\n' "$p" "$(awk -v f="$LOCK" 'substr($0,1,19) >= f' /var/log/dawntrader/error.log | grep -c -E "$p")"; done
python3 - "$LOCK" <<'PY'
import json,sys
lock=sys.argv[1].replace(' ','T')
rows={}
for l in open('/var/log/dawntrader/system-alerts.jsonl'):
    try: r=json.loads(l)
    except Exception: continue
    k=(r.get('dedupe_key') or '')+' '+(r.get('title') or '')
    kl=k.lower()
    if 'fail-stop' in kl or ('stuck' in kl and 'xstock' in kl) or 'ohlc-writer-permanent' in kl:
        rows.setdefault(r['id'],{}).update(r)
new=[r for r in rows.values() if r.get('created_at','')>=lock or (r.get('fired_at') or '')>=lock]
print('--- ALERTS fail-stop/stuck/ohlc-writer-permanent created OR re-fired since lock:', len(new))
for r in new: print(' ', r['id'], r.get('dedupe_key'), r.get('state'), 'created', r.get('created_at'), 'resolved', r.get('resolved_at'), 'by', r.get('resolved_by_claimed'), '| evidence:', (r.get('resolution_evidence') or '')[:300])
PY
DAY="${LOCK:0:10}"
echo "--- POOL_MINUTE_V2 dawntrader_main, lock minute to release+1 min: the four wait buckets beside max_wait_ms (record line only, section 7.3)"
awk -v f="${LOCK:0:16}" -v t="$(date -u -d "$REL UTC + 1 minute" '+%F %H:%M')" 'substr($0,1,16) >= f && substr($0,1,16) <= t' /var/log/dawntrader/error.log | grep -a "POOL_MINUTE_V2\] pool=dawntrader_main" | sed -E 's/^(\S+ \S+).* (wait_gt_100ms=\S+) (wait_gt_1000ms=\S+) (wait_gt_5000ms=\S+) (wait_gt_10000ms=\S+) .* (max_wait_ms=\S+) .*/\1 \2 \3 \4 \5 \6/'
echo "--- post-release admission read [$DAY 14:50:00, 14:54:30), xstock_bar_projection_flush_admission (section 7.3; the sizing datum, an ADMISSION sum)"
dt-sql --csv -c "select count(*) as admissions, coalesce(sum(accepted_input_frames),0) as frames, round(coalesce(sum(accepted_input_frames),0)/270.0,1) as frames_per_s from xstock_bar_projection_flush_admission where admitted_at >= timestamptz '$DAY 14:50:00+00' and admitted_at < timestamptz '$DAY 14:54:30+00'"
dt-sql <<SQL
select 'D1 first captured_at after release' as leg, min(captured_at) as first_after, count(*) as rows_after
  from xstock_spot_ohlc_1m where interval_begin >= timestamptz '$LOCK+00' - interval '20 minutes' and captured_at > timestamptz '$REL+00';
select 'D4 dup keys' as leg, count(*) from (select symbol, interval_begin from xstock_spot_ohlc_1m
  where interval_begin between timestamptz '$LOCK+00' - interval '50 minutes' and timestamptz '$REL+00' + interval '30 minutes' group by 1,2 having count(*)>1) d;
select 'D4 null winner' as leg, count(*) from xstock_spot_ohlc_1m
  where interval_begin between timestamptz '$LOCK+00' - interval '50 minutes' and timestamptz '$REL+00' + interval '30 minutes'
    and captured_at between timestamptz '$LOCK+00' - interval '30 minutes' and timestamptz '$REL+00' + interval '30 minutes' and winning_revision_id is null;
SQL
