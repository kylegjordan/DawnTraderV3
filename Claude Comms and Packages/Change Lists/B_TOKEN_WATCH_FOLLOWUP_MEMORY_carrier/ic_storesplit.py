# Infra Claude, B-TOKEN-WATCH-FOLLOWUP-MEMORY Step 9: per-directory carrier for the P15 test.
# Runs the INSTALLED store_watch.split() and liveness._store_size_check() (same files-only rule as the
# alert bodies), read-only on the store, and appends one JSON line to /root/ic_storesplit/split.jsonl.
# Langston F2 (1578636990826553355): a failure is a ROW carrying the exception, never an absence.
import datetime, json, os, sys, traceback

def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()

rec = {"t_start": now(), "invocation": os.environ.get("INVOCATION_ID", "hand"),
       "instrument": "installed store_watch.split + liveness._store_size_check, files-only"}
rc = 0
try:
    sys.path.insert(0, "/opt/token-watch/ops"); sys.path.insert(0, "/opt/token-watch")
    import liveness, store_watch
    head = liveness._store_size_check()
    parts = store_watch.split()
    rec.update({"ok": True, "store_bytes": head["store_bytes"], "store_state": head["store_state"], "split": parts,
                "non_due_non_provenance": sum(v for k, v in parts.items() if k not in ("due", "provenance"))})
except BaseException as e:
    rec.update({"ok": False, "error": repr(e), "traceback": traceback.format_exc()[-2000:]})
    rc = 1
rec["t_end"] = now()
os.makedirs("/root/ic_storesplit", exist_ok=True)
with open("/root/ic_storesplit/split.jsonl", "a") as f:
    f.write(json.dumps(rec, sort_keys=True) + "\n")
print(json.dumps(rec, sort_keys=True))
sys.exit(rc)
