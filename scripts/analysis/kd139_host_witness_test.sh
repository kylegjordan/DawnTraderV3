#!/bin/bash
# Fixture tests for kd139_host_witness.sh helpers (R-KRAKEN-OPENING-RANGE A25 r3).
# Run as root on a Linux host:  bash kd139_host_witness_test.sh <path to witness> /root/ic_kd139fx_<tag>
# Writes only under the fixture dir, which must not exist; removes it on exit.
# Exit 0 only if every case passes. The sshd and setcap cases are skipped (and counted)
# when not root or when the binaries are absent.
set -u
export LC_ALL=C
W=${1:?usage: kd139_host_witness_test.sh <witness.sh> /root/ic_kd139fx_<tag>}
FX=${2:?fixture dir}
case "$FX" in /root/ic_kd139fx_*|/tmp/ic_kd139fx_*) ;; *) echo "REFUSE: fixture dir must be /root/ic_kd139fx_* or /tmp/ic_kd139fx_*"; exit 2 ;; esac
[ -e "$FX" ] && { echo "REFUSE: fixture dir exists"; exit 2; }
mkdir -m 700 -- "$FX" || exit 2
trap 'rm -rf -- "$FX"' EXIT
KD139_LIB=1 . "$W"
PASS=0 FAIL=0 SKIP=0
ok() { PASS=$((PASS + 1)); printf 'PASS %s\n' "$1"; }
bad() { FAIL=$((FAIL + 1)); printf 'FAIL %s :: %s\n' "$1" "$2"; }
eq() { if [ "$2" = "$3" ]; then ok "$1"; else bad "$1" "got [$2] want [$3]"; fi; }

# ---- CHAIN: refusal, fixpoint, ancestor count ----
OUT=$FX/out; mkdir -m 700 "$OUT"
timeout 5 bash -c "$CHAIN" _ "" >/dev/null 2>&1; eq chain_empty_rc $? 3
timeout 5 bash -c "$CHAIN" _ "rel/path" >/dev/null 2>&1; eq chain_relative_rc $? 3
timeout 5 bash -c "$CHAIN" _ "." >/dev/null 2>&1; eq chain_dot_rc $? 3
mkdir -p "$FX/a/b"
n=$(timeout 5 bash -c "$CHAIN" _ "$FX/a/b" 2>/dev/null | grep -vc '^  acl ')
want=$(( $(printf '%s' "$FX/a/b" | tr -cd / | wc -c) + 1 ))
eq chain_ancestor_lines "$n" "$want"
timeout 5 bash -c "$CHAIN" _ "//" >/dev/null 2>&1; r=$?; [ "$r" != 124 ] && ok chain_double_slash_terminates || bad chain_double_slash_terminates "timeout"
timeout 5 bash -c "$CHAIN" _ "$FX/nonexistent/x" >/dev/null 2>&1; r=$?; [ "$r" != 124 ] && ok chain_missing_terminates || bad chain_missing_terminates "timeout"
ln -s /etc "$FX/lnk"
acl=$(timeout 5 bash -c "$CHAIN" _ "$FX/lnk" 2>/dev/null | head -n 2 | grep -c '^  acl ')
eq chain_no_acl_on_symlink "$acl" 0
# run() + INDEX row for a refused chain
N=0; chain refusal_probe "relative"; eq run_index_rc_refusal "$(cut -f3 "$OUT/INDEX.tsv" | tail -n 1)" "rc=3"
run rc_probe_false false; eq run_returns_rc $? 1
run rc_probe_true true; eq run_returns_rc0 $? 0
assert assert_probe 3 "x"; eq assert_index_rc "$(cut -f3 "$OUT/INDEX.tsv" | tail -n 1)" "rc=3"

# ---- from_kind ----
eq fk_literal "$(from_kind 10.1.2.3)" $'from_literal\t10.1.2.3'
eq fk_cidr24 "$(from_kind 10.1.2.0/24)" $'from_substituted_cidr\t10.1.2.1'
eq fk_cidr24_hostbits "$(from_kind 10.1.2.77/24)" $'from_substituted_cidr\t10.1.2.1'
eq fk_cidr32 "$(from_kind 10.1.2.3/32)" $'from_substituted_cidr\t10.1.2.3'
eq fk_cidr31 "$(from_kind 10.1.2.3/31)" $'from_substituted_cidr\t10.1.2.2'
eq fk_cidr0 "$(from_kind 0.0.0.0/0)" $'from_substituted_cidr\t0.0.0.1'
eq fk_cidr_bad_len "$(from_kind 10.1.2.0/33)" $'from_substituted_other\t192.0.2.10'
eq fk_wildcard "$(from_kind '*.example.com')" $'from_substituted_other\t192.0.2.10'
eq fk_glob_ip "$(from_kind '10.1.*')" $'from_substituted_other\t192.0.2.10'
eq fk_negation "$(from_kind '!10.0.0.1')" $'from_substituted_other\t192.0.2.10'
eq fk_bad_octet "$(from_kind 300.1.1.1)" $'from_substituted_other\t192.0.2.10'
eq fk_ipv6 "$(from_kind '2001:db8::1')" $'from_substituted_other\t192.0.2.10'
eq fk_hostname "$(from_kind host.example.com)" $'from_substituted_other\t192.0.2.10'

# ---- from_routes: elements stay literal whatever files sit in the cwd ----
mkdir -m 700 "$FX/globcwd"; : >"$FX/globcwd/aaa.example.com"; : >"$FX/globcwd/bbb.example.com"; : >"$FX/globcwd/zz"
printf '%s\n' 'from="*.example.com,10.1.2.0/24" ssh-ed25519 AAAAfixture k1' 'from="*" ssh-ed25519 AAAAfixture k2' 'from="*.example.com" ssh-ed25519 AAAAfixture k3' >"$FX/ak"
# Called in THIS shell (not a $(...) subshell), so a noglob that leaked out would show in $-.
pushd "$FX/globcwd" >/dev/null; from_routes acct "$FX/ak" >"$FX/fr.tsv"; fr_opts=$-; popd >/dev/null; set +f
fr_out=$(sort -u "$FX/fr.tsv")
eq fr_rows "$(printf '%s\n' "$fr_out" | wc -l)" 3
eq fr_elements "$(printf '%s\n' "$fr_out" | cut -f4 | sort | tr '\n' ' ')" '* *.example.com 10.1.2.0/24 '
eq fr_kinds "$(printf '%s\n' "$fr_out" | cut -f3 | sort | uniq -c | awk '{printf "%s:%s ", $2, $1}')" 'from_substituted_cidr:1 from_substituted_other:2 '
case $fr_opts in *f*) bad fr_glob_restored "noglob leaked out of from_routes" ;; *) ok fr_glob_restored ;; esac

# ---- expand_tokens ----
eq et_relative "$(expand_tokens .ssh/authorized_keys alice /home/alice 1001)" /home/alice/.ssh/authorized_keys
eq et_user "$(expand_tokens /etc/ssh/keys/%u alice /home/alice 1001)" /etc/ssh/keys/alice
eq et_home_pct "$(expand_tokens %h/.k%%x alice /home/alice 1001)" /home/alice/.k%x
eq et_uid "$(expand_tokens /x/%U alice /home/alice 1001)" /x/1001
v=$(expand_tokens /x/%k alice /home/alice 1001); r=$?
eq et_unknown_rc "$r" 1; eq et_unknown_out "${v%%$'\t'*}" UNKNOWN_TOKEN
v=$(expand_tokens '/x/%' alice /home/alice 1001); eq et_trailing_pct_rc $? 1

# ---- inc_closure: relative, absolute, quoted empty glob, nested ----
E=$FX/etcssh; mkdir -p "$E/conf.d" "$E/empty.d"
printf 'Port 22\nInclude conf.d/*.conf\nInclude %s/abs.conf\nInclude "empty.d/*.conf"\n' "$E" >"$E/sshd_config"
printf 'PermitRootLogin no\nInclude nested.conf\n' >"$E/conf.d/10.conf"
printf 'X 1\n' >"$E/nested.conf"
printf 'Y 1\n' >"$E/abs.conf"
inc_closure "$E/sshd_config" "$E" "$FX/inc.tsv" >"$FX/inc.files"
eq inc_operands "$(wc -l <"$FX/inc.tsv")" 4
eq inc_operands_matched "$(awk -F'\t' '$4>0' "$FX/inc.tsv" | wc -l)" 3
eq inc_files "$(wc -l <"$FX/inc.files")" 4
eq inc_quoted_empty "$(awk -F'\t' '$2=="empty.d/*.conf"{print $4}' "$FX/inc.tsv")" 0
grep -qx "$E/nested.conf" "$FX/inc.files" && ok inc_nested_relative_to_base || bad inc_nested_relative_to_base "nested.conf not resolved against base"
# a self-include terminates
printf 'Include %s/loop.conf\n' "$E" >"$E/loop.conf"
timeout 5 bash -c 'KD139_LIB=1 . "$1"; inc_closure "$2" "$3" "$4"' _ "$W" "$E/loop.conf" "$E" "$FX/loop.tsv" >/dev/null; r=$?
[ "$r" != 124 ] && ok inc_self_include_terminates || bad inc_self_include_terminates timeout

# ---- laddr_from_ss ----
s() { printf '%s\n' "$1" >"$FX/ss.txt"; laddr_from_ss "$FX/ss.txt" 203.0.113.5; }
eq ss_wildcard4 "$(s 'LISTEN 0 128 0.0.0.0:22 0.0.0.0:* users:(("sshd",pid=1,fd=3))')" $'203.0.113.5\t22\twildcard_covers\t0.0.0.0:22'
eq ss_wildcard6 "$(s 'LISTEN 0 128 [::]:22 [::]:* users:(("sshd",pid=1,fd=4))')" $'203.0.113.5\t22\twildcard_covers\t[::]:22'
eq ss_star "$(s 'LISTEN 0 128 *:22 *:*')" $'203.0.113.5\t22\twildcard_covers\t*:22'
eq ss_exact "$(s 'LISTEN 0 128 203.0.113.5:22 0.0.0.0:*')" $'203.0.113.5\t22\texact\t203.0.113.5:22'
eq ss_specific "$(s 'LISTEN 0 128 10.0.0.9:2222 0.0.0.0:*')" $'10.0.0.9\t2222\tlistener_specific\t10.0.0.9:2222'
: >"$FX/ss.txt"; v=$(laddr_from_ss "$FX/ss.txt" 203.0.113.5); r=$?
eq ss_none_rc "$r" 1; eq ss_none "$v" $'203.0.113.5\t22\tNO_LISTENER\t-'

# ---- keysrc_in_match ----
printf 'AuthorizedKeysFile .ssh/authorized_keys\nMatch User x\n  AuthorizedKeysCommand /bin/true\n' >"$FX/m1.conf"
printf 'AuthorizedKeysFile .ssh/authorized_keys\nMatch User x\n  ForceCommand /bin/false\n' >"$FX/m2.conf"
printf 'Match all\n  Include other.conf\n' >"$FX/m3.conf"
keysrc_in_match "$FX/m1.conf" >/dev/null; eq kim_hit $? 3
keysrc_in_match "$FX/m2.conf" >/dev/null; eq kim_clean $? 0
keysrc_in_match "$FX/m3.conf" >/dev/null; eq kim_include_in_match $? 3
keysrc_in_match "$FX/m1.conf" "$FX/m2.conf" >/dev/null; eq kim_multi_file $? 3
# Match context resets per file: m2 first, then a file with only a top-level keyword
printf 'AuthorizedKeysFile x\n' >"$FX/m4.conf"
keysrc_in_match "$FX/m2.conf" "$FX/m4.conf" >/dev/null; eq kim_per_file_reset $? 0

# ---- lab ----
eq lab_sanitize "$(lab 'a b/c:d@e.f-g_h')" 'a_b_c_d_e.f-g_h'

# ---- host-dependent: sshd positive controls, setcap sequence, setid assert ----
if [ "$(id -u)" = 0 ] && [ -x /usr/sbin/sshd ]; then
  printf 'Include /etc/ssh/sshd_config\nMatch User kd139pcuser\n  ForceCommand /bin/false\n  AllowGroups kd139pcgroup\n' >"$FX/pc.conf"
  /usr/sbin/sshd -T -f "$FX/pc.conf" -C user=kd139pcuser,host=192.0.2.12,addr=192.0.2.12,laddr=127.0.0.1,lport=22 >"$FX/pc.out" 2>"$FX/pc.err"
  grep -qx 'forcecommand /bin/false' "$FX/pc.out" && grep -qx 'allowgroups kd139pcgroup' "$FX/pc.out" && ok sshd_pc_a || bad sshd_pc_a "$(grep -E '^(forcecommand|allowgroups)' "$FX/pc.out" | tr '\n' ' ') err_bytes=$(stat -c %s "$FX/pc.err")"
  printf 'Include /etc/ssh/sshd_config\nMatch User nobody\n  ForceCommand /nonexistent/kd139_sentinel_fc\n  AllowGroups kd139sentinelgrp\n' >"$FX/pcb.conf"
  /usr/sbin/sshd -T -f "$FX/pcb.conf" -C user=nobody,host=192.0.2.13,addr=192.0.2.13,laddr=127.0.0.1,lport=22 >"$FX/pcb.out" 2>"$FX/pcb.err"
  grep -qx 'forcecommand /nonexistent/kd139_sentinel_fc' "$FX/pcb.out" && grep -qx 'allowgroups kd139sentinelgrp' "$FX/pcb.out" && ok sshd_pc_b || bad sshd_pc_b "$(grep -E '^(forcecommand|allowgroups)' "$FX/pcb.out" | tr '\n' ' ')"
  # negative control: a Match for another user must NOT carry the sentinel
  /usr/sbin/sshd -T -f "$FX/pcb.conf" -C user=root,host=192.0.2.13,addr=192.0.2.13,laddr=127.0.0.1,lport=22 >"$FX/pcn.out" 2>/dev/null
  grep -q kd139_sentinel_fc "$FX/pcn.out" && bad sshd_pc_negative "sentinel leaked to root" || ok sshd_pc_negative
else SKIP=$((SKIP + 3)); echo "SKIP sshd controls (not root or no sshd)"; fi
if [ "$(id -u)" = 0 ] && command -v setcap >/dev/null && command -v getcap >/dev/null; then
  cp -- /bin/true "$FX/pc_cap_true"
  setcap cap_net_raw+p "$FX/pc_cap_true"; eq cap_set_rc $? 0
  getcap -r "$FX" >"$FX/caps.out" 2>/dev/null
  grep -qF -- "$FX/pc_cap_true" "$FX/caps.out" && ok cap_seen_by_recursive_getcap || bad cap_seen_by_recursive_getcap "$(cat "$FX/caps.out")"
  setcap -r "$FX/pc_cap_true"; eq cap_remove_rc $? 0
  eq cap_after_remove_bytes "$(getcap "$FX/pc_cap_true" 2>/dev/null | wc -c)" 0
else SKIP=$((SKIP + 4)); echo "SKIP setcap sequence"; fi
if [ -u /usr/bin/sudo ]; then
  find /usr/bin -maxdepth 1 -xdev -type f -perm /6000 -printf '%p\t%M\t%u:%g\n' >"$FX/setid.out"
  grep -qF -- $'/usr/bin/sudo\t' "$FX/setid.out" && ok setid_sudo_in_fixture_census || bad setid_sudo_in_fixture_census missing
else SKIP=$((SKIP + 1)); echo "SKIP setid (no setuid sudo)"; fi

printf 'RESULT pass=%d fail=%d skip=%d\n' "$PASS" "$FAIL" "$SKIP"
[ "$FAIL" = 0 ]
