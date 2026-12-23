#!/bin/bash
# #686 F1 rehearsal item 6 (first half): run the spelling list through REAL nginx matching, before vs after.
# Throwaway nginx on 127.0.0.1:18686; upstreams pointed at 127.0.0.1:18687 (nothing listens => 502 = "reached the app").
# limit_req lines removed (rate limits are irrelevant to matching and would 503 a burst). Live nginx is not touched.
set -u
B=/root/ic_ngx686/h; rm -rf $B; mkdir -p $B/logs
ss -ltn | grep -q ':18686 \|:18687 ' && { echo "PORT BUSY - refusing"; exit 3; }
# the AFTER arm must be the exact bytes F1 installs (Langston 1585218278144610305): refuse on any other candidate
CAND=172f4c57fd2691e15ec1b1454a9431a124c67e816cd4a87b78e28a82cad2f009
GOT=$(sha256sum /root/ic_ngx686/nginx/sites-enabled/dawntrader | cut -d' ' -f1)
[ "$GOT" = "$CAND" ] || { echo "CANDIDATE IS NOT $CAND (got ${GOT:-none}) - refusing"; exit 4; }
# the BEFORE arm is pinned the same way (Langston 1585239399392747551): the live site by identity, not by filename
LIVE=5be2e58d4a4e103daa746c1bad21d6850681c340b5c6f3ec6984dc60308cab0f
GOT=$(sha256sum /etc/nginx/sites-enabled/dawntrader | cut -d' ' -f1)
[ "$GOT" = "$LIVE" ] || { echo "LIVE SITE IS NOT $LIVE (got ${GOT:-none}) - refusing"; exit 4; }
mk(){ # $1=label $2=site file
  d=$B/$1; mkdir -p $d/logs $d/tmp
  sed -e 's#listen 127.0.0.1:8080;#listen 127.0.0.1:18686;#' -e 's#server 127.0.0.1:5000;#server 127.0.0.1:18687;#' \
      -e 's#proxy_pass http://127.0.0.1:8797;#proxy_pass http://127.0.0.1:18687;#' -e '/^\s*limit_req zone=/d' "$2" > $d/site
  printf 'worker_processes 1;\npid %s/nginx.pid;\nerror_log %s/logs/error.log;\nevents {}\nhttp {\n include /etc/nginx/mime.types;\n access_log off;\n client_body_temp_path %s/tmp/cb; proxy_temp_path %s/tmp/px; fastcgi_temp_path %s/tmp/fc; uwsgi_temp_path %s/tmp/uw; scgi_temp_path %s/tmp/sc;\n include %s/site;\n}\n' $d $d $d $d $d $d $d $d > $d/nginx.conf
  grep -c '18686\|18687' $d/site | sed "s/^/$1 rewritten-lines=/"; grep -c 'limit_req zone=' $d/site | sed "s/^/$1 limit_req-left=/"
  diff <(sed -e 's#18686#8080#;s#18687#5000#' $d/site) <(grep -v '^\s*limit_req zone=' "$2" | sed 's#8797#5000#') >/dev/null && echo "$1 site == source except ports/limit_req" || echo "$1 SITE DIFFERS FROM SOURCE BEYOND PORTS"
  nginx -t -p $d/ -c $d/nginx.conf 2>&1 | tail -1
}
P=(/api/calibration/ml/recalibration/trigger /api/schedulers/run /api/vts/regime-archive/trigger
/API/Calibration/ML/Recalibration/Trigger /Api/Schedulers/RUN /api/schedulers/run/ /api/vts/regime-archive/trigger/
/api//schedulers//run //api/schedulers/run /api/schedulers/./run /api/./schedulers/run /api/x/../schedulers/run
/api%2Fschedulers/run /api/schedulers%2Frun /api/schedulers/%72un /api/%73chedulers/run "/api/calibration/ml/recalibration/trigger?x=1"
/api/vts/regime-archive/trigger/x  # SUBTREE coverage, not an entry-point spelling: (/|$) fences everything under trigger/
/api/health /api/calibration/ml/status /API/Calibration/ML/Status /api/calibration/ml/status/ /api/calibration/ml/statusx
/api/schedulers/running /api/schedulers/status /api/calibration/ml/recalibration/trigger-dry-run /api/calibration/ml/trigger
/api/vts/regime-archive/verify /api/schedulers/runx
/api/schedulers/run. /api/calibration/ml/recalibration/trigger. /api/vts/regime-archive/trigger.)  # dot-suffix neighbours (Langston 1585213211815313411; third row 1585234863089258537, matching fence_regex.py:157): must NOT be fenced
run(){ d=$B/$1; nginx -p $d/ -c $d/nginx.conf || { echo "$1 START FAILED"; return 1; }
  for p in "${P[@]}"; do printf '%s\t%s\n' "$p" "$(curl -s -o /dev/null -w '%{http_code}' --path-as-is --max-time 5 "http://127.0.0.1:18686$p")"; done > $B/$1.codes
  nginx -p $d/ -c $d/nginx.conf -s quit; for i in 1 2 3 4 5 6; do [ -e $d/nginx.pid ] || break; sleep 0.5; done
  [ -e $d/nginx.pid ] && echo "$1 still running" || echo "$1 stopped"; }
mk before /etc/nginx/sites-enabled/dawntrader; mk after /root/ic_ngx686/nginx/sites-enabled/dawntrader
# NEGATIVE CONTROL (Langston 1585213211815313411): leave one new arm's group unbalanced. nginx -t must refuse at config
# time with a pcre2 compile error, which proves the new (/|$) regex is compiled and validated, not merely parsed.
sed 's#"~\*^/+api/+schedulers/+run(/|\$)" 1;#"~*^/+api/+schedulers/+run(/|$" 1;#' /root/ic_ngx686/nginx/sites-enabled/dawntrader > $B/unbal.src
cmp -s $B/unbal.src /root/ic_ngx686/nginx/sites-enabled/dawntrader && echo "UNBALANCED CONTROL NOT APPLIED" || echo "unbalanced control applied: $(diff /root/ic_ngx686/nginx/sites-enabled/dawntrader $B/unbal.src | grep -c '^>') line changed"
mk unbal $B/unbal.src; nginx -t -p $B/unbal/ -c $B/unbal/nginx.conf >/dev/null 2>&1; echo "unbal nginx -t rc=$?"; nginx -t -p $B/unbal/ -c $B/unbal/nginx.conf 2>&1 | grep -m1 -o 'pcre2_compile() failed: [^"]*"[^"]*"'
run before; run after
echo "== spelling | before | after"; paste $B/before.codes <(cut -f2 $B/after.codes) | awk -F'\t' '{printf "%-52s %s -> %s%s\n",$1,$2,$3,($2!=$3?"   CHANGED":"")}'
ss -ltn | grep -c ':18686 ' | sed 's/^/listeners-left-on-18686=/'
# both arms' identities in the output (Langston 1585217363203072093 item 3): the candidate changed at least once
sha256sum /etc/nginx/sites-enabled/dawntrader /root/ic_ngx686/nginx/sites-enabled/dawntrader
