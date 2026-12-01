#!/bin/bash
# KD-139 host witness (R-KRAKEN-OPENING-RANGE pre-audit A25 r3). Changes no configuration,
# file, account or service on the host. Run as root on staging, once, inside a booked interval:
#   bash kd139_host_witness.sh /root/ic_kd139_<UTC>
# Its own output goes ONLY under that new directory (mode 700). Host-state side effects,
# stated rather than claimed absent:
#   - a synthetic capability on a copy of /bin/true inside that directory, set, read and
#     removed through run(), with an asserted empty readback;
#   - one `sudo -n -l -U <account>` per account: sudo may log each call;
#   - `su - deploy` LOGIN shells (pm2 lookup once; `pm2 pid` at start and end): each runs
#     deploy's login profile and may write session/login records;
#   - `pm2 pid` runs only when deploy's PM2 daemon is already up (else the row
#     *_pm2_daemon_absent is a stated absence), so the run never spawns a daemon.
# Never reads key material, /proc/*/environ, .env contents or source rows. Every
# command's exit code and stderr size land in INDEX.tsv. The sanitized receipt is
# derived afterwards by the A25 rules; raw output stays on the host. Cron bodies and
# sudoers Defaults bodies are host-only and are never quoted into the receipt.
# KD139_LIB=1 defines the helpers and returns without running anything (fixture tests).
set -u
umask 077
export LC_ALL=C
N=0
LAST=
OUT=${OUT:-}

run() { # run <label> <argv...>: stdout/stderr to files, one INDEX row
  local label=$1; shift; N=$((N + 1))
  local f; f=$(printf '%s/%03d_%s' "$OUT" "$N" "$label")
  "$@" </dev/null >"$f.out" 2>"$f.err"; local rc=$?
  printf '%03d\t%s\trc=%d\tstderr_bytes=%d\tstdout_bytes=%d\n' "$N" "$label" "$rc" \
    "$(stat -c %s -- "$f.err")" "$(stat -c %s -- "$f.out")" >>"$OUT/INDEX.tsv"
  LAST="$f.out"
  return "$rc"
}
# assert <label> <rc> <text>: a computed check lands as its own INDEX row
assert() { run "$1" bash -c 'printf "%s\n" "$2"; exit "$1"' _ "$2" "$3"; }
lab() { printf '%s' "$1" | tr -c 'A-Za-z0-9._-' '_'; }

# Metadata of a path and every ancestor. Never dereferences; no ACL read on a symlink.
# Refuses a non-absolute or empty path (rc 3). Exits at the dirname fixpoint, so no
# input can make it loop.
CHAIN='p=$1
case "$p" in /*) ;; *) printf "REFUSE: not an absolute path: [%s]\n" "$p" >&2; exit 3 ;; esac
while :; do
  stat --printf="%n\t%F\t%a\t%U:%G\t%u:%g\t%d:%i\t%Y\n" -- "$p"
  if [ -e "$p" ] && [ ! -L "$p" ]; then getfacl -pcE -- "$p" | sed "s|^|  acl |"; fi
  np=$(dirname -- "$p"); [ "$np" = "$p" ] && break; p=$np
done'
chain() { run "chain_$1" bash -c "$CHAIN" _ "$2"; }
pid_fd() { sed -n 's/.*pid=\([0-9]*\),fd=\([0-9]*\).*/\1 \2/p' "$1" | head -n 1; }

# expand_tokens <value> <user> <home> <uid>: sshd_config(5) TOKENS for
# AuthorizedKeysFile / AuthorizedPrincipalsFile / TrustedUserCAKeys; a relative
# result is relative to the home. An unsupported token prints UNKNOWN_TOKEN, rc 1.
expand_tokens() {
  local v=$1 u=$2 h=$3 id=$4 out='' c i=0
  while [ "$i" -lt "${#v}" ]; do
    c=${v:i:1}
    if [ "$c" = % ]; then
      i=$((i + 1))
      case "${v:i:1}" in
        %) out+=% ;; h) out+=$h ;; u) out+=$u ;; U) out+=$id ;;
        *) printf 'UNKNOWN_TOKEN\t%s\n' "$v"; return 1 ;;
      esac
    else out+=$c; fi
    i=$((i + 1))
  done
  case "$out" in /*) ;; *) out="$h/$out" ;; esac
  printf '%s\n' "$out"
}

# from_kind <one from= element> -> "<kind>\t<probe address>"
#   from_literal            a bare IPv4: probed at itself
#   from_substituted_cidr   IPv4/n: probed at an address inside the prefix
#   from_substituted_other  hostname, wildcard, negation, IPv6, anything else:
#                           probed at TEST-NET 192.0.2.10
# Every substituted context is UNKNOWN for each Match Address-gated setting.
from_kind() {
  local e=$1 a b c d n ip mask net host
  if [[ $e =~ ^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})(/([0-9]{1,2}))?$ ]]; then
    a=${BASH_REMATCH[1]}; b=${BASH_REMATCH[2]}; c=${BASH_REMATCH[3]}; d=${BASH_REMATCH[4]}; n=${BASH_REMATCH[6]}
    if [ "$a" -le 255 ] && [ "$b" -le 255 ] && [ "$c" -le 255 ] && [ "$d" -le 255 ]; then
      if [ -z "$n" ]; then printf 'from_literal\t%s\n' "$e"; return 0; fi
      if [ "$n" -le 32 ]; then
        ip=$(( (a << 24) | (b << 16) | (c << 8) | d ))
        if [ "$n" -eq 0 ]; then mask=0; else mask=$(( (0xFFFFFFFF << (32 - n)) & 0xFFFFFFFF )); fi
        net=$(( ip & mask ))
        if [ "$n" -ge 31 ]; then host=$net; else host=$(( net + 1 )); fi
        printf 'from_substituted_cidr\t%d.%d.%d.%d\n' $(( (host >> 24) & 255 )) $(( (host >> 16) & 255 )) $(( (host >> 8) & 255 )) $(( host & 255 ))
        return 0
      fi
    fi
  fi
  printf 'from_substituted_other\t192.0.2.10\n'
}

# from_routes <account> <authorized_keys file>: one row per distinct from= element,
#   account  probe_address  kind  element
# Elements are taken literally: pathname expansion is off inside this function only
# (`local -` restores it on return), so `*.example.com` or a bare `*` stays one element
# whatever files sit in the cwd. inc_closure needs globbing and is unaffected.
from_routes() {
  local - a=$1 k=$2 fr el kind ip
  set -f
  for fr in $(grep -oE 'from="[^"]*"' "$k" | sort -u); do
    fr=${fr#from=\"}; fr=${fr%\"}
    for el in ${fr//,/ }; do
      IFS=$'\t' read -r kind ip <<<"$(from_kind "$el")"
      printf '%s\t%s\t%s\t%s\n' "$a" "$ip" "$kind" "$el"
    done
  done
}

# inc_closure <main config> <base dir for relative Include> <tsv out>: walks Include
# directives depth-first (depth cap 16). One tsv row per operand:
#   including_file  operand  resolved_pattern  matched_count
# then prints every config file in the closure, main first.
inc_closure() {
  local main=$1 base=$2 tsv=$3 f op res m seen=' ' depth
  local -a queue=("$main" ) depths=(0)
  : >"$tsv"
  while [ "${#queue[@]}" -gt 0 ]; do
    f=${queue[0]}; depth=${depths[0]}; queue=("${queue[@]:1}"); depths=("${depths[@]:1}")
    case "$seen" in *" $f "*) continue ;; esac
    seen+="$f "; printf '%s\n' "$f"
    [ "$depth" -ge 16 ] && continue
    while IFS= read -r op; do
      op=${op#\"}; op=${op%\"}
      case "$op" in /*) res=$op ;; *) res="$base/$op" ;; esac
      m=0
      while IFS= read -r g; do
        [ -n "$g" ] || continue
        m=$((m + 1)); queue+=("$g"); depths+=($((depth + 1)))
      done < <(compgen -G "$res" | sort)
      printf '%s\t%s\t%s\t%d\n' "$f" "$op" "$res" "$m" >>"$tsv"
    done < <(awk 'tolower($1)=="include"{for(i=2;i<=NF;i++)print $i}' "$f")
  done
}

# laddr_from_ss <ss -Htlnp file> <host global IPv4> -> "laddr\tlport\tverdict\tlistener"
#   exact            the listener is bound to the host address
#   wildcard_covers  the listener is 0.0.0.0, * or [::]: the host address reaches it
#   listener_specific the listener is bound to another address; that address is used
#   NO_LISTENER      no row: the host address and port 22 are used, and this is UNKNOWN
laddr_from_ss() {
  local loc addr port
  loc=$(awk 'NF>=4{print $4; exit}' "$1")
  if [ -z "$loc" ]; then printf '%s\t22\tNO_LISTENER\t-\n' "$2"; return 1; fi
  port=${loc##*:}; addr=${loc%:*}
  case "$addr" in
    0.0.0.0|'*'|'[::]') printf '%s\t%s\twildcard_covers\t%s\n' "$2" "$port" "$loc" ;;
    "$2") printf '%s\t%s\texact\t%s\n' "$2" "$port" "$loc" ;;
    *) printf '%s\t%s\tlistener_specific\t%s\n' "$addr" "$port" "$loc" ;;
  esac
}
KEYSRC_RE='^(authorizedkeysfile|authorizedkeyscommand|authorizedkeyscommanduser|authorizedprincipalsfile|authorizedprincipalscommand|trustedusercakeys) '
# keysrc_in_match <files...>: rc 3 when a key-source keyword, or an Include, sits inside a
# Match block (per-file Match context; documentary for the receipt)
keysrc_in_match() {
  awk 'FNR==1{m=0} tolower($1)=="match"{m=1}
       m && tolower($1) ~ /^(authorizedkeysfile|authorizedkeyscommand|authorizedkeyscommanduser|authorizedprincipalsfile|authorizedprincipalscommand|trustedusercakeys|include)$/ {print FILENAME ":" FNR ":" tolower($1); f=1}
       END{exit f ? 3 : 0}' "$@"
}

if [ "${KD139_LIB:-0}" = 1 ]; then return 0 2>/dev/null || exit 0; fi

OUT=${1:?usage: kd139_host_witness.sh /root/ic_kd139_<UTC>}
[ "$(id -u)" = 0 ] || { echo "REFUSE: must run as root"; exit 2; }
case "$OUT" in /root/ic_kd139_*) ;; *) echo "REFUSE: outdir must be /root/ic_kd139_*"; exit 2 ;; esac
[ -e "$OUT" ] && { echo "REFUSE: outdir exists"; exit 2; }
mkdir -m 700 -- "$OUT" || exit 2
printf '%s\n' 'While #1102 stands (deploy holds NOPASSWD: ALL on staging), no outcome of this run can PASS the KD-139 custody gate.' >"$OUT/RECEIPT_HEADER.txt"
CAP_SET=0
trap '[ "$CAP_SET" = 1 ] && setcap -r "$OUT/pc_cap_true"' EXIT

# ---- 1. interval pins + socket -> PID -> fd binding (repeated at the end) ----
bind() { local tag=$1
  run "${tag}_date" date -u +%FT%T.%NZ
  run "${tag}_boot_id" cat /proc/sys/kernel/random/boot_id
  run "${tag}_deploy_record_sha256" sha256sum -- /home/deploy/dawntrader-deploy.record
  run "${tag}_ss_5000" ss -Htlnpe 'sport = :5000'; local app=$LAST
  run "${tag}_ss_22" ss -Htlnpe 'sport = :22'; local ssh=$LAST
  run "${tag}_proc_net_tcp" cat /proc/net/tcp
  run "${tag}_proc_net_tcp6" cat /proc/net/tcp6
  if run "${tag}_pm2_daemon" pgrep -u deploy -f '^PM2 v[0-9.]+: God Daemon'; then
    run "${tag}_pm2_pid" su - deploy -c 'pm2 pid dawntrader'
  else
    assert "${tag}_pm2_daemon_absent" 3 "no deploy PM2 God Daemon; pm2 pid not called (it would spawn one)"
  fi
  local who pf pid fd
  for who in app ssh; do
    if [ "$who" = app ]; then pf=$app; else pf=$ssh; fi
    read -r pid fd <<<"$(pid_fd "$pf")"
    if [ -z "${pid:-}" ]; then assert "${tag}_${who}_NO_LISTENER_PID" 1 "no listener pid in $pf"; continue; fi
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
SS22_START=$(ls "$OUT"/*_start_ss_22.out)
read -r APP_PID _ <<<"$(pid_fd "$(ls "$OUT"/*_start_ss_5000.out)")"
read -r SSH_PID _ <<<"$(pid_fd "$SS22_START")"
run init_mountinfo cat /proc/1/mountinfo
run clk_tck getconf CLK_TCK
run proc_stat_btime grep '^btime' /proc/stat

# ---- 2. every account: identity + effective sudo listing ----
run getent_passwd getent passwd
ACCTS=$(cut -d: -f1 "$LAST" | sort -u)
run getent_group getent group
for a in $ACCTS; do
  run "id_$(lab "$a")" id -- "$a"
  run "sudo_l_$(lab "$a")" sudo -n -l -U "$a"
done
# every absolute path named in any listing: target + ancestors. Whether each rule is a
# literal command or a glob is read from the listing itself in the receipt.
for t in $(cat "$OUT"/*_sudo_l_*.out | grep -oE '/[A-Za-z0-9._/-]+' | sort -u); do chain "sudo_target" "$t"; done
run sudo_bin_version sudo -V
chain sudoers_dir /etc/sudoers.d
run sudoers_d_list ls -la --time-style=full-iso /etc/sudoers.d
for g in sudo wheel admin adm disk shadow docker lxd lxc kvm libvirt systemd-journal; do
  run "elev_group_$g" getent group "$g"   # rc 2 = group absent, not an error
done

# ---- 3. elevation census (one command per root, so one absent root cannot poison another) ----
run units systemctl list-units --all --type=service,timer,socket,path --no-legend --plain --no-pager
UNITS=$(awk '{print $1}' "$LAST")
run unit_files systemctl list-unit-files --type=service,timer,socket,path --no-legend --no-pager
for u in $UNITS; do
  run "unit_$(lab "$u")" systemctl show --no-pager -p Id,User,Group,DynamicUser,FragmentPath,DropInPaths,ExecStart,ExecStartPre,ExecStartPost,Unit,Triggers -- "$u"
  for p in $(grep -E '^(FragmentPath|DropInPaths|ExecStart|ExecStartPre|ExecStartPost)=' "$LAST" | grep -oE '/[A-Za-z0-9._/@-]+' | sort -u); do
    [ -f "$p" ] && chain "unit_path" "$p"
  done
done
for d in /etc/systemd /run/systemd/system /usr/lib/systemd /lib/systemd; do
  run "unit_dir_nonroot_or_groupworld_$(lab "$d")" find "$d" -xdev \( ! -user root -o -perm -0020 -o -perm -0002 \) -printf '%p\t%M\t%u:%g\n'
done
run deploy_user_units ls -laR --time-style=full-iso /home/deploy/.config/systemd
for d in /etc/polkit-1 /usr/share/polkit-1/rules.d; do run "polkit_ls_$(lab "$d")" ls -laR --time-style=full-iso "$d"; done
for f in /etc/polkit-1/rules.d/*.rules /usr/share/polkit-1/rules.d/*.rules; do
  [ -e "$f" ] && run "polkit_rule_$(lab "$f")" cat -- "$f"
done
SUIDDIRS="/usr /bin /sbin /opt /home /srv /etc /var /root /boot"
SETID_USR=
for r in $SUIDDIRS; do
  run "setid_files_$(lab "$r")" find "$r" -xdev -type f -perm /6000 -printf '%p\t%M\t%u:%g\n'
  [ "$r" = /usr ] && SETID_USR=$LAST
done
# positive control 1: the census row for /usr itself must list /usr/bin/sudo as setid
run pc_setid_sudo_in_census grep -F -- $'/usr/bin/sudo\t' "$SETID_USR"
# positive control 2: a synthetic capability on a copy inside OUT (OUT is under /root,
# a census root) must be read back by getcap -r on OUT AND by the /root census row,
# then be removed and read back empty
run pc_cap_copy cp -- /bin/true "$OUT/pc_cap_true"
run pc_cap_set setcap cap_net_raw+p "$OUT/pc_cap_true" && CAP_SET=1
run pc_getcap_outdir getcap -r "$OUT"
CAPS_ROOT=
for r in $SUIDDIRS; do
  run "file_caps_$(lab "$r")" getcap -r "$r"
  [ "$r" = /root ] && CAPS_ROOT=$LAST
done
run pc_cap_in_census grep -F -- "$OUT/pc_cap_true" "$CAPS_ROOT"
run pc_cap_remove setcap -r "$OUT/pc_cap_true" && CAP_SET=0
run pc_getcap_after_remove getcap "$OUT/pc_cap_true"
RB=$(tail -n 1 "$OUT/INDEX.tsv" | cut -f3,5)
assert pc_cap_removed_readback "$([ "$RB" = $'rc=0\tstdout_bytes=0' ] && echo 0 || echo 1)" "expect rc=0 stdout_bytes=0; got [$RB]"
for p in /etc/crontab /etc/cron.d /etc/cron.hourly /etc/cron.daily /etc/cron.weekly /etc/cron.monthly /var/spool/cron/crontabs; do
  run "cron_ls_$(lab "$p")" ls -la --time-style=full-iso "$p"
done
CRON_OUTS=()
for f in /etc/crontab /etc/cron.d/* /var/spool/cron/crontabs/*; do
  [ -f "$f" ] || continue
  run "cron_content_$(lab "$f")" cat -- "$f"; CRON_OUTS+=("$LAST")
done
if [ "${#CRON_OUTS[@]}" -gt 0 ]; then
  for p in $(cat "${CRON_OUTS[@]}" | grep -vE '^\s*#' | grep -oE '/[A-Za-z0-9._/-]+' | sort -u); do
    [ -f "$p" ] && chain "cron_path" "$p"
  done
fi

# ---- 4. sshd: binary, start, config + include closure, key sources, per-route policy ----
if [ -n "${SSH_PID:-}" ]; then run sshd_listener_comm cat "/proc/$SSH_PID/comm"; fi
run sshd_service systemctl show --no-pager -p Id,MainPID,ExecMainStartTimestamp,ExecStart,FragmentPath,TriggeredBy -- ssh.service ssh.socket sshd.service
chain sshd_bin /usr/sbin/sshd
run sshd_include_lines grep -niE '^[[:space:]]*Include' /etc/ssh/sshd_config
run sshd_config_closure inc_closure /etc/ssh/sshd_config /etc/ssh "$OUT/sshd_includes.tsv"
mapfile -t SSHD_FILES <"$LAST"
for f in "${SSHD_FILES[@]}"; do chain "sshd_config_file" "$f"; done
# a writer to an include operand's directory can add an included file: chain each one
for d in $(cut -f3 "$OUT/sshd_includes.tsv" | xargs -r -n1 dirname | sort -u); do chain "sshd_include_dir" "$d"; done
INC_OPS=$(wc -l <"$OUT/sshd_includes.tsv")
INC_HIT=$(awk -F'\t' '$4>0' "$OUT/sshd_includes.tsv" | wc -l)
assert includes_found_eq_directives $([ "$INC_OPS" = "$INC_HIT" ] && echo 0 || echo 1) "operands=$INC_OPS operands_with_match=$INC_HIT files=${#SSHD_FILES[@]}"
run keysrc_in_match keysrc_in_match "${SSHD_FILES[@]}"
run sshd_T_default /usr/sbin/sshd -T -f /etc/ssh/sshd_config; SSHD_T=$LAST
GLOBAL4=$(ip -4 -o addr show scope global | awk '{split($4,a,"/"); print a[1]; exit}')
IFS=$'\t' read -r LADDR LPORT LVERDICT LLISTENER <<<"$(laddr_from_ss "$SS22_START" "$GLOBAL4")"
SSHD_PORTS=$(awk '$1=="port"{print $2}' "$SSHD_T" | sort -u | tr '\n' ' ')
assert laddr_lport_check $([ "$LVERDICT" != NO_LISTENER ] && [ "$SSHD_PORTS" = "$LPORT " ] && echo 0 || echo 1) \
  "listener=$LLISTENER verdict=$LVERDICT laddr=$LADDR lport=$LPORT sshd_T_ports=$SSHD_PORTS"
# key sources come from sshd's own effective config, per account; route inventory is
# built from the AuthorizedKeysFile paths it names. Any non-file source => UNKNOWN.
: >"$OUT/keysrc.tsv"; : >"$OUT/authkeys_paths.tsv"; : >"$OUT/keysrc_chain_paths.tsv"
declare -A KBASE
for a in $ACCTS; do
  IFS=: read -r _ _ uid _ _ h _ <<<"$(getent passwd "$a")"
  run "sshd_T_acct_$(lab "$a")" /usr/sbin/sshd -T -f /etc/ssh/sshd_config -C "user=$a,host=192.0.2.11,addr=192.0.2.11,laddr=$LADDR,lport=$LPORT"
  f=$LAST; KBASE[$a]=$f
  for kw in authorizedkeysfile authorizedkeyscommand authorizedkeyscommanduser authorizedprincipalsfile authorizedprincipalscommand trustedusercakeys; do
    v=$(awk -v k="$kw" '$1==k{$1=""; sub(/^ /,""); print; exit}' "$f")
    printf '%s\t%s\t%s\n' "$a" "$kw" "${v:-<absent>}" >>"$OUT/keysrc.tsv"
    case "$kw:${v:-none}" in
      *:none|authorizedkeyscommanduser:*) ;;
      authorizedkeysfile:*)
        for t in $v; do
          p=$(expand_tokens "$t" "$a" "$h" "$uid") && printf '%s\t%s\n' "$a" "$p" >>"$OUT/authkeys_paths.tsv" \
            || printf '%s\tauthorizedkeysfile\t%s\n' "$a" "$t" >>"$OUT/keysrc_unknown_token.tsv"
        done ;;
      authorizedkeyscommand:*|authorizedprincipalscommand:*)
        printf '%s\t%s\n' "$kw" "${v%% *}" >>"$OUT/keysrc_chain_paths.tsv"; printf '%s\t%s\n' "$a" "$kw" >>"$OUT/keysrc_nonfile.tsv" ;;
      *)
        p=$(expand_tokens "$v" "$a" "$h" "$uid") && printf '%s\t%s\n' "$kw" "$p" >>"$OUT/keysrc_chain_paths.tsv"
        printf '%s\t%s\n' "$a" "$kw" >>"$OUT/keysrc_nonfile.tsv" ;;
    esac
  done
done
assert keysrc_nonfile_absent $([ -s "$OUT/keysrc_nonfile.tsv" ] || [ -s "$OUT/keysrc_unknown_token.tsv" ] && echo 3 || echo 0) \
  "nonfile_rows=$(cat "$OUT/keysrc_nonfile.tsv" 2>/dev/null | wc -l) unknown_token_rows=$(cat "$OUT/keysrc_unknown_token.tsv" 2>/dev/null | wc -l)"
for p in $(cut -f2 "$OUT/keysrc_chain_paths.tsv" | sort -u); do chain "keysrc_path" "$p"; done
# route inventory: per account, per AuthorizedKeysFile path that exists, one context per
# from= element (classified by from_kind), plus one unrestricted context if any key lacks from=
: >"$OUT/routes.tsv"
sort -u -o "$OUT/authkeys_paths.tsv" "$OUT/authkeys_paths.tsv"
while IFS=$'\t' read -r a k; do
  chain "authkeys_$(lab "$a")" "$k"
  [ -f "$k" ] || continue
  run "authkeys_shape_$(lab "$a")" awk '!/^[[:space:]]*(#|$)/{n++; if($0 ~ /from="/)f++; if($0 ~ /command="/)c++} END{printf "keys=%d from=%d command=%d\n", n, f, c}' "$k"
  from_routes "$a" "$k" >>"$OUT/routes.tsv"
  if grep -vE '^[[:space:]]*(#|$)' "$k" | grep -qv 'from="'; then
    printf '%s\t%s\t%s\t%s\n' "$a" "192.0.2.11" "unrestricted" "-" >>"$OUT/routes.tsv"
  fi
done <"$OUT/authkeys_paths.tsv"
sort -u -o "$OUT/routes.tsv" "$OUT/routes.tsv"
run routes_count wc -l "$OUT/routes.tsv"
i=0
while IFS=$'\t' read -r a ip kind _; do
  i=$((i + 1))
  run "sshd_T_route_${i}_$(lab "$a")_${kind}" /usr/sbin/sshd -T -f /etc/ssh/sshd_config -C "user=$a,host=$ip,addr=$ip,laddr=$LADDR,lport=$LPORT"
  run "keysrc_eq_route_${i}" bash -c 'diff <(grep -E "$3" "$1") <(grep -E "$3" "$2")' _ "${KBASE[$a]}" "$LAST" "$KEYSRC_RE"
done <"$OUT/routes.tsv"
INV=$(wc -l <"$OUT/routes.tsv")
assert routes_inventory_eq_tested $([ "$INV" = "$i" ] && echo 0 || echo 1) "inventory=$INV tested=$i"
# positive control A: synthetic non-existent user. Positive control B: an existing account
# (nobody) with sentinel values. Each must return BOTH sentinel lines.
printf 'Include /etc/ssh/sshd_config\nMatch User kd139pcuser\n  ForceCommand /bin/false\n  AllowGroups kd139pcgroup\n' >"$OUT/pc_sshd.conf"
run sshd_T_positive_control /usr/sbin/sshd -T -f "$OUT/pc_sshd.conf" -C "user=kd139pcuser,host=192.0.2.12,addr=192.0.2.12,laddr=$LADDR,lport=$LPORT"
run pc_sshd_a_assert bash -c 'grep -qx "forcecommand /bin/false" "$1" && grep -qx "allowgroups kd139pcgroup" "$1"' _ "$LAST"
if getent passwd nobody >/dev/null; then
  printf 'Include /etc/ssh/sshd_config\nMatch User nobody\n  ForceCommand /nonexistent/kd139_sentinel_fc\n  AllowGroups kd139sentinelgrp\n' >"$OUT/pc_sshd_b.conf"
  run sshd_T_positive_control_b /usr/sbin/sshd -T -f "$OUT/pc_sshd_b.conf" -C "user=nobody,host=192.0.2.13,addr=192.0.2.13,laddr=$LADDR,lport=$LPORT"
  run pc_sshd_b_assert bash -c 'grep -qx "forcecommand /nonexistent/kd139_sentinel_fc" "$1" && grep -qx "allowgroups kd139sentinelgrp" "$1"' _ "$LAST"
else
  assert pc_sshd_b_assert 1 "no account named nobody"
fi
# homes + .ssh of every account with a home directory that exists
for a in $ACCTS; do
  h=$(getent passwd "$a" | cut -d: -f6)
  [ -d "$h" ] && chain "home_$(lab "$a")" "$h"
  [ -d "$h/.ssh" ] && chain "dotssh_$(lab "$a")" "$h/.ssh"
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
run app_tree_not_deploy_or_groupworld bash -c 'find "$1" -xdev \( ! -user deploy -o -perm -0020 -o -perm -0002 \) -printf "%p\t%M\t%u:%g\n" | head -n 200; echo "TOTAL $(find "$1" -xdev \( ! -user deploy -o -perm -0020 -o -perm -0002 \) | wc -l)"' _ "$APP"
if [ -n "${APP_PID:-}" ]; then
  EXE=$(readlink -- "/proc/$APP_PID/exe")
  if [ -n "$EXE" ]; then chain app_exe "$EXE"; else assert app_exe_UNRESOLVED 1 "pid $APP_PID"; fi
  run app_proc_environ_meta stat --printf='%n\t%a\t%U:%G\n' -- "/proc/$APP_PID/environ"
fi
run pm2_which su - deploy -c 'command -v pm2'
PM2BIN=$(head -n 1 "$LAST")
case "$PM2BIN" in /*) chain pm2_bin "$PM2BIN" ;; *) assert pm2_bin_UNRESOLVED 1 "command -v pm2 gave [$PM2BIN]" ;; esac

# ---- 6. end-of-interval re-bind ----
bind end
echo "DONE $OUT rows=$N"
