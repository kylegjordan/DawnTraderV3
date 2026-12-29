#!/bin/bash
# REHEARSAL COPY of launch_hold.sh (Langston 1587186696448118835 item 1): same take gate (a') read and the same decision
# lines, run once on a live window before Jan 4. The 7.4 pre-clear check is dropped and the hold.sql exec is an echo:
# no lock, no hold, no edit to the real launcher. Output: rehearse_DAY.out. Every other line is the launcher's.
# The hold-end standing read (section 7.7) runs here too, writing to rehearse_DAY.out only (never to a preclear .ok).
# KD-183: launch the 270 s hold off the staging box clock (section 5.12 condition 2). Never a keystroke.
# Sleeps to 14:44:51Z on DAY ($1, default today), runs the take gate (a') (section 7.2, Langston 1587155609399066625),
# then sleeps to 14:44:58Z and runs hold.sql once; output to hold.out.
# (a') sum(accepted_input_frames) over [DAY 14:39:50, DAY 14:44:50); The volume gate advances at F >= 2745; F <= 2744 is NO-GO.
# Unreadable, below 2745, or past 14:45:08Z at exec => NO lock is taken.
# Section 7.4: no lock unless /root/kd183/preclear_DAY.ok exists at the take gate (preclear.sh left 0 xStock rail rows open by 14:10Z).
# The 7.4 check runs AFTER the (a') verdict lines, so (a') is always logged (Langston 1587186696448118835 item 1).
DAY="${1:-$(date -u +%F)}"; O=/root/kd183/rehearse_$DAY.out
G=$(date -u -d "$DAY 14:44:51" +%s); T=$(date -u -d "$DAY 14:44:58" +%s); X=$(date -u -d "$DAY 14:45:08" +%s); N=$(date -u +%s)
[ "$G" -le "$N" ] && { echo "LAUNCH REFUSED: 14:44:51Z already passed on $DAY" > $O; exit 1; }
echo "LAUNCHER armed at $(date -u +%T.%N), sleeping $((G-N)) s to $DAY 14:44:51Z (take gate)" > $O
sleep $((G-N)); echo "TAKE GATE at $(date -u +%T.%N)" >> $O
F=$(dt-sql --csv -c "select coalesce(sum(accepted_input_frames),0) from xstock_bar_projection_flush_admission where admitted_at >= timestamptz '$DAY 14:39:50+00' and admitted_at < timestamptz '$DAY 14:44:50+00'" 2>>$O | tail -1)
echo "(a') F=$F threshold=2745 read-done $(date -u +%T.%N)" >> $O
case "$F" in ''|*[!0-9]*) echo "NO-GO (a') unreadable: no lock taken" >> $O; exit 3;; esac
[ "$F" -lt 2745 ] && { echo "NO-GO (a') F<2745: no lock taken" >> $O; exit 3; }
N=$(date -u +%s); [ "$T" -gt "$N" ] && sleep $((T-N))
[ "$(date -u +%s)" -gt "$X" ] && { echo "NO-GO: past 14:45:08Z after the take gate, no lock taken" >> $O; exit 3; }
echo "EXEC at $(date -u +%T.%N)" >> $O
echo "REHEARSAL: would run dt-sql < /root/kd183/hold.sql here; no lock taken" >> $O; echo "EXIT 0 at $(date -u +%T.%N)" >> $O
echo "(7.4 END) $(date -u +%T) $(/root/kd183/standing.sh "${DAY}T14:44:50Z" 2>&1)" >> $O
