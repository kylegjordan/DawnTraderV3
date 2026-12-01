#!/bin/bash
# KD-139 host witness (R-KRAKEN-OPENING-RANGE pre-audit A25). READ-ONLY on the host.
# Run as root on staging, once, inside a booked interval:
#   bash host_witness.sh /root/ic_kd139_<UTC>
# Writes ONLY under that new directory (mode 700). Never reads key material,
# /proc/*/environ, .env contents or source rows. Every command's exit code and
# stderr size land in INDEX.tsv. The sanitized receipt is derived from the
# outputs afterwards (A25 classification rules); raw output stays on the host.
set -u
umask 077
export LC_ALL=C
OUT=${1:?usage: host_witness.sh /root/ic_kd139_<UTC>}
[ "$(id -u)" = 0 ] || { echo "REFUSE: must run as root"; exit 2; }
case "$OUT" in /root/ic_kd139_*) ;; *) echo "REFUSE: outdir must be /root/ic_kd139_*"; exit 2 ;; esac
[ -e "$OUT" ] && { echo "REFUSE: outdir exists"; exit 2; }
mkdir -m 700 -- "$OUT" || exit 2
N=0
run() { # run <label> <argv...>: stdout/stderr to files, one INDEX row
  local label=$1; shift; N=$((N + 1))
  local f; f=$(printf '%s/%03d_%s' "$OUT" "$N" "$label")
  "$@" >"$f.out" 2>"$f.err"; local rc=$?
  printf '%03d\t%s\trc=%d\tstderr_bytes=%d\tstdout_bytes=%d\n' "$N" "$label" "$rc" \
    "$(stat -c %s -- "$f.err")" "$(stat -c %s -- "$f.out")" >>"$OUT/INDEX.tsv"
  LAST="$f.out"
}
# metadata of a path and every ancestor; never dereferences; no ACL read on a symlink
CHAIN='p=$1; while :; do stat --printf="%n\t%F\t%a\t%U:%G\t%u:%g\t%d:%i\t%Y\n" -- "$p"; if [ -e "$p" ] && [ ! -L "$p" ]; then getfacl -pcE -- "$p" | sed "s|^|  acl |"; fi; [ "$p" = / ] && break; p=$(dirname -- "$p"); done'
chain() { run "chain_$1" bash -c "$CHAIN" _ "$2"; }
pid_fd() { sed -n 's/.*pid=\([0-9]*\),fd=\([0-9]*\).*/\1 \2/p' "$1" | head -n 1; }

# ---- 1. interval pins + socket -> PID -> fd binding (repeated at the end) ----
bind() { local tag=$1
  run "${tag}_date" date -u +%FT%T.%NZ
  run "${tag}_boot_id" cat /proc/sys/kernel/random/boot_id
  run "${tag}_deploy_record_sha256" sha256sum -- /home/deploy/dawntrader-deploy.record
  run "${tag}_ss_5000" ss -Htlnpe 'sport = :5000'; local app=$LAST
  run "${tag}_ss_22" ss -Htlnpe 'sport = :22'; local ssh=$LAST
  run "${tag}_proc_net_tcp" cat /proc/net/tcp
  run "${tag}_proc_net_tcp6" cat /proc/net/tcp6
  run "${tag}_pm2_pid" su - deploy -c 'pm2 pid dawntrader'
  local who pf pid fd
  for who in app ssh; do
    if [ "$who" = app ]; then pf=$app; else pf=$ssh; fi
    read -r pid fd <<<"$(pid_fd "$pf")"
    if [ -z "${pid:-}" ]; then run "${tag}_${who}_NO_LISTENER_PID" false; continue; fi
    run "${tag}_${who}_pid" echo "$pid $fd"
    run "${tag}_${who}_fd_link" readlink -- "/proc/$pid/fd/$fd"
    run "${tag}_${who}_stat" cat -- "/proc/$pid/stat"
    run "${tag}_${who}_exe" readlink -- "/proc/$pid/exe"
    run "${tag}_${who}_cwd" readlink -- "/proc/$pid/cwd"
    run "${tag}_${who}_cmdline" bash -c 'tr "\0" " " <"/proc/$1/cmdline"; echo' _ "$pid"
    run "${tag}_${who}_status" grep -E '^(Name|Uid|Gid|Groups|CapPrm|CapEff|CapBnd|CapAmb|NoNewPrivs|Seccomp):' "/proc/$pid/status"
    run "${tag}_${who}_ns" readlink -- "/proc/$pid/ns/mnt" "/proc/$pid/ns/user" "/proc/$pid/ns/pid" /proc/1/ns/mnt /proc/1/ns/user /proc/1/ns/pid
    run "${tag}_${who}_mountinfo" cat -- "/proc/$pid/mountinfo"
  done
}
bind start
read -r APP_PID _ <<<"$(pid_fd "$(ls "$OUT"/*_start_ss_5000.out)")"
read -r SSH_PID _ <<<"$(pid_fd "$(ls "$OUT"/*_start_ss_22.out)")"
run init_mountinfo cat /proc/1/mountinfo
run clk_tck getconf CLK_TCK
run proc_stat_btime grep '^btime' /proc/stat

# ---- 2. every account: identity + effective sudo listing ----
run getent_passwd getent passwd
run getent_group getent group
ACCTS=$(getent passwd | cut -d: -f1 | sort -u)
for a in $ACCTS; do
  run "id_$a" id -- "$a"
  run "sudo_l_$a" sudo -n -l -U "$a"
done
# every absolute path named as a command in any listing: target + ancestors
for t in $(cat "$OUT"/*_sudo_l_*.out | grep -oE '/[A-Za-z0-9._/-]+' | sort -u); do chain "sudo_target" "$t"; done
run sudo_bin_version sudo -V
chain sudoers_dir /etc/sudoers.d
run sudoers_d_list ls -la --time-style=full-iso /etc/sudoers.d
run elev_groups getent group sudo wheel admin adm disk shadow docker lxd lxc kvm libvirt systemd-journal

# ---- 3. elevation census ----
run units systemctl list-units --all --type=service,timer,socket,path --no-legend --plain --no-pager
UNITS=$(awk '{print $1}' "$LAST")
run unit_files systemctl list-unit-files --type=service,timer,socket,path --no-legend --no-pager
for u in $UNITS; do
  run "unit_$u" systemctl show --no-pager -p Id,User,Group,DynamicUser,FragmentPath,DropInPaths,ExecStart,ExecStartPre,ExecStartPost,Unit,Triggers -- "$u"
  for p in $(grep -E '^(FragmentPath|DropInPaths|ExecStart|ExecStartPre|ExecStartPost)=' "$LAST" | grep -oE '/[A-Za-z0-9._/@-]+' | sort -u); do
    [ -f "$p" ] && chain "unit_path" "$p"
  done
done
run unit_dirs_nonroot_or_groupworld find /etc/systemd /run/systemd/system /usr/lib/systemd /lib/systemd -xdev \( ! -user root -o -perm -0020 -o -perm -0002 \) -printf '%p\t%M\t%u:%g\n'
run deploy_user_units ls -laR --time-style=full-iso /home/deploy/.config/systemd
run polkit_ls ls -laR --time-style=full-iso /etc/polkit-1 /usr/share/polkit-1/rules.d
run polkit_rules bash -c 'cat /etc/polkit-1/rules.d/*.rules /usr/share/polkit-1/rules.d/*.rules'
SUIDDIRS="/usr /bin /sbin /opt /home /srv /etc /var /root /boot"
run setid_files find $SUIDDIRS -xdev -type f -perm /6000 -printf '%p\t%M\t%u:%g\n'
# positive controls: a known setuid binary must appear in the setid census, and a
# synthetic capability on a copy inside OUT must be read back (caps removed afterwards)
run pc_setid_sudo find /usr/bin/sudo -perm /6000 -printf '%p\t%M\n'
cp -- /bin/true "$OUT/pc_cap_true" && setcap cap_net_raw+p "$OUT/pc_cap_true"
run pc_getcap getcap -- "$OUT/pc_cap_true"
setcap -r -- "$OUT/pc_cap_true"
run file_caps getcap -r $SUIDDIRS
run cron_ls ls -la --time-style=full-iso /etc/crontab /etc/cron.d /etc/cron.hourly /etc/cron.daily /etc/cron.weekly /etc/cron.monthly /var/spool/cron/crontabs
run cron_content bash -c 'cat /etc/crontab /etc/cron.d/* /var/spool/cron/crontabs/* 2>&1'
for p in $(grep -vE '^\s*#' "$LAST" | grep -oE '/[A-Za-z0-9._/-]+' | sort -u); do
  [ -f "$p" ] && chain "cron_path" "$p"
done

# ---- 4. sshd: binary, start, config + includes, per-route effective policy ----
if [ -n "${SSH_PID:-}" ]; then run sshd_listener_comm cat "/proc/$SSH_PID/comm"; fi
run sshd_service systemctl show --no-pager -p Id,MainPID,ExecMainStartTimestamp,ExecStart,FragmentPath,TriggeredBy -- ssh.service ssh.socket sshd.service
chain sshd_bin /usr/sbin/sshd
chain sshd_config /etc/ssh/sshd_config
run sshd_includes grep -niE '^[[:space:]]*Include' /etc/ssh/sshd_config
for g in $(awk 'tolower($1)=="include"{for(i=2;i<=NF;i++)print $i}' /etc/ssh/sshd_config); do
  for p in $g; do [ -e "$p" ] && chain "sshd_include" "$p"; done
done
run sshd_T_default /usr/sbin/sshd -T -f /etc/ssh/sshd_config
# route inventory: one context per account that holds an authorized_keys file, per
# distinct from= pattern on its keys, plus one 'unrestricted' context when any key
# lacks from=. Addresses: from= literal when it is a plain IPv4, else a TEST-NET probe.
: >"$OUT/routes.tsv"
for a in $ACCTS; do
  h=$(getent passwd "$a" | cut -d: -f6)
  for k in "$h/.ssh/authorized_keys" "$h/.ssh/authorized_keys2"; do
    [ -e "$k" ] || continue
    chain "authkeys_$a" "$k"
    run "authkeys_shape_$a" awk '!/^[[:space:]]*(#|$)/{n++; if($0 ~ /from="/)f++; if($0 ~ /command="/)c++} END{printf "keys=%d from=%d command=%d\n", n, f, c}' "$k"
    grep -oE 'from="[^"]*"' "$k" | sort -u | while read -r fr; do
      ip=$(printf '%s' "$fr" | sed -n 's/^from="\([0-9.]*\)".*/\1/p')
      printf '%s\t%s\t%s\n' "$a" "${ip:-192.0.2.10}" "from" >>"$OUT/routes.tsv"
    done
    if grep -vE '^[[:space:]]*(#|$)' "$k" | grep -qv 'from="'; then
      printf '%s\t%s\t%s\n' "$a" "192.0.2.11" "unrestricted" >>"$OUT/routes.tsv"
    fi
  done
done
sort -u -o "$OUT/routes.tsv" "$OUT/routes.tsv"
run routes_count wc -l "$OUT/routes.tsv"
LADDR=$(ip -4 -o addr show scope global | awk '{split($4,a,"/"); print a[1]; exit}')
i=0
while IFS=$'\t' read -r a ip kind; do
  i=$((i + 1))
  run "sshd_T_route_${i}_${a}_${kind}" /usr/sbin/sshd -T -f /etc/ssh/sshd_config -C "user=$a,host=$ip,addr=$ip,laddr=$LADDR,lport=22"
done <"$OUT/routes.tsv"
# positive control: a synthetic Match on a copy-free wrapper config inside OUT
printf 'Include /etc/ssh/sshd_config\nMatch User kd139pcuser\n  ForceCommand /bin/false\n  AllowGroups kd139pcgroup\n' >"$OUT/pc_sshd.conf"
run sshd_T_positive_control /usr/sbin/sshd -T -f "$OUT/pc_sshd.conf" -C "user=kd139pcuser,host=192.0.2.12,addr=192.0.2.12,laddr=$LADDR,lport=22"
# homes + .ssh of every account with a home directory that exists
for a in $ACCTS; do
  h=$(getent passwd "$a" | cut -d: -f6)
  [ -d "$h" ] && chain "home_$a" "$h"
  [ -d "$h/.ssh" ] && chain "dotssh_$a" "$h/.ssh"
done

# ---- 5. app load path write-reachability ----
APP=/home/deploy/dawntrader
chain app_root "$APP"
chain app_dist "$APP/dist"
chain app_node_modules "$APP/node_modules"
chain app_ecosystem "$APP/ecosystem.config.cjs"
chain app_package_json "$APP/package.json"
chain pm2_home /home/deploy/.pm2
chain pm2_dump /home/deploy/.pm2/dump.pm2
run app_env_files find "$APP" -maxdepth 1 -name '.env*' -printf '%p\t%M\t%u:%g\n'
for p in $(cut -f1 "$LAST"); do chain app_env "$p"; done
run app_tree_not_deploy_or_groupworld bash -c 'find "$1" -xdev \( ! -user deploy -o -perm -0002 \) -printf "%p\t%M\t%u:%g\n" | head -n 200; echo "TOTAL $(find "$1" -xdev \( ! -user deploy -o -perm -0002 \) | wc -l)"' _ "$APP"
if [ -n "${APP_PID:-}" ]; then
  EXE=$(readlink -- "/proc/$APP_PID/exe"); [ -n "$EXE" ] && chain app_exe "$EXE"
  run app_proc_environ_meta stat --printf='%n\t%a\t%U:%G\n' -- "/proc/$APP_PID/environ"
fi
chain pm2_bin "$(su - deploy -c 'command -v pm2')"

# ---- 6. end-of-interval re-bind ----
bind end
echo "DONE $OUT rows=$N"
