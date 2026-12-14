"""Sends test funds from the family node back to a relative, so demo channels do not run dry.
Usage: python3 refill.py relative-a CKB 20"""
import json, sys, time, urllib.request
PORTS = {"family": 8237, "relative-a": 8247, "relative-b": 8257}
def rpc(node, method, params=None):
    body = {"jsonrpc":"2.0","method":method,"params":[params] if params is not None else [],"id":1}
    r = urllib.request.Request(f"http://127.0.0.1:{PORTS[node]}", json.dumps(body).encode(), {"Content-Type":"application/json"})
    out = json.load(urllib.request.urlopen(r, timeout=60))
    if "error" in out: raise SystemExit(f"{method}: {out['error']['message']}")
    return out["result"]
node, token, amount = sys.argv[1], sys.argv[2], float(sys.argv[3])
pay = {"target_pubkey": rpc(node, "node_info")["pubkey"], "amount": hex(int(amount * 10**8)), "keysend": True}
if token != "CKB":
    pay["udt_type_script"] = next(u for u in rpc("family", "node_info")["udt_cfg_infos"] if u["name"] == token)["script"]
h = rpc("family", "send_payment", pay)["payment_hash"]
for _ in range(30):
    status = rpc("family", "get_payment", {"payment_hash": h})["status"]
    if status in ("Success", "Failed"): sys.exit(None if status == "Success" else "refill failed")
    time.sleep(2)
sys.exit("refill still in flight")
