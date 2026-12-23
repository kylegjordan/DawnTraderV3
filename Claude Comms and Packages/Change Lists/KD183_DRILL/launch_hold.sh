#!/bin/bash
# KD-183: launch the 270 s hold off the staging box clock (section 5.12 condition 2). Never a keystroke.
# Sleeps until 14:44:58Z on DAY ($1, default today), then runs hold.sql once; output to hold.out.
DAY="${1:-$(date -u +%F)}"; T=$(date -u -d "$DAY 14:44:58" +%s); N=$(date -u +%s)
[ "$T" -le "$N" ] && { echo "LAUNCH REFUSED: 14:44:58Z already passed on $DAY" > /root/kd183/hold.out; exit 1; }
echo "LAUNCHER armed at $(date -u +%T.%N), sleeping $((T-N)) s to $DAY 14:44:58Z" > /root/kd183/hold.out
sleep $((T-N)); echo "EXEC at $(date -u +%T.%N)" >> /root/kd183/hold.out
dt-sql < /root/kd183/hold.sql >> /root/kd183/hold.out 2>&1; echo "EXIT $? at $(date -u +%T.%N)" >> /root/kd183/hold.out
