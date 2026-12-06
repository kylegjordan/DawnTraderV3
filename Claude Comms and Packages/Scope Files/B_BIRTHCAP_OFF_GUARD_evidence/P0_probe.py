# P0 probe for B-BIRTHCAP-OFF-GUARD. Modes: usage | list. Appends one JSON line to argv[2].
import sys, os, json, datetime
sys.path.insert(0, "/opt/token-watch")
import providers
from config import HELIUS_WEBHOOKS_BASE
mode, out = sys.argv[1], sys.argv[2]
now = datetime.datetime.now(datetime.timezone.utc)
day = now.strftime("%Y-%m-%d")
st = json.load(open("/var/lib/token-watch/state/birthcap.json"))
bp = f"/var/lib/token-watch/births/{day}.jsonl"
births = sum(1 for _ in open(bp)) if os.path.exists(bp) else None
rec = {"at": now.isoformat(), "mode": mode, "applied": st.get("applied"), "off_at": st.get("off_at"), "births_lines": births}
if mode == "usage":
    u = providers.helius_usage()
    rec["usage"] = {k: v for k, v in u.items() if not isinstance(v, (dict, list)) and "key" not in k.lower()}
elif mode == "list":
    try:
        r = providers._helius_admin("GET", HELIUS_WEBHOOKS_BASE)
        rec["status"] = "ok"
        items = r if isinstance(r, list) else r.get("webhooks", r)
        rec["count"] = len(items)
        rec["webhooks"] = [{"id": w.get("webhookID"), "url": w.get("webhookURL"), "active": w.get("active"),
                            "type": w.get("webhookType"), "txtypes": w.get("transactionTypes"),
                            "n_addresses": len(w.get("accountAddresses") or []),
                            "auth_set": bool(w.get("authHeader"))} for w in items]
    except Exception as e:
        rec["status"] = "error"
        rec["error"] = f"{type(e).__name__}: {getattr(e, 'code', '')}"
    rec["responded_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
with open(out, "a") as f:
    f.write(json.dumps(rec) + "\n")
