"""Open a CKB channel from each relative to the family, then test hold invoices: settle and cancel."""
import json, re, time, hashlib, secrets, urllib.request
FAMILY, A, B = 8237, 8247, 8257
CKB = 10**8
def rpc(port, method, params=None):
    body = {"jsonrpc":"2.0","method":method,"params":[params] if params is not None else [],"id":1}
    r = urllib.request.Request(f"http://127.0.0.1:{port}", json.dumps(body).encode(), {"Content-Type":"application/json"})
    out = json.load(urllib.request.urlopen(r, timeout=60))
    if "error" in out: raise RuntimeError(f"{method}: {out['error']}")
    return out["result"]
def wait(label, fn, limit=420):
    end = time.time() + limit
    while time.time() < end:
        v = fn()
        if v: print("ok:", label, flush=True); return v
        time.sleep(5)
    raise SystemExit(f"timed out: {label}")
def channels(port, pubkey):
    return rpc(port, "list_channels", {"pubkey": pubkey})["channels"]
def state(c): return json.dumps(c["state"])
fam = rpc(FAMILY, "node_info")
peer_id = re.search(r"Qm[1-9A-HJ-NP-Za-km-z]{44}", json.dumps(fam["addresses"]) + open("nodes/family/fnn.log").read()).group(0)
addr = f"/ip4/127.0.0.1/tcp/8238/p2p/{peer_id}"
for port in (A, B):
    if not channels(port, fam["pubkey"]):
        rpc(port, "connect_peer", {"address": addr}); time.sleep(3)
        def opened(port=port):
            try: return rpc(port, "open_channel", {"pubkey": fam["pubkey"], "funding_amount": hex(500*CKB), "public": True})
            except RuntimeError as e: print("  not yet:", str(e)[:200], flush=True)
        wait(f"open requested from {port}", opened, 300)
for port in (A, B):
    wait(f"channel ready {port}", lambda: any("ready" in state(c).lower().replace("_","") for c in channels(port, fam["pubkey"])), 600)
for port, settle in ((A, True), (B, False)):
    pre = secrets.token_bytes(32); h = "0x" + hashlib.sha256(pre).hexdigest()
    inv = rpc(FAMILY, "new_invoice", {"amount": hex(10*CKB), "currency": "Fibt", "payment_hash": h, "hash_algorithm": "sha256", "description": "school fee", "expiry": "0xe10"})
    rpc(port, "send_payment", {"invoice": inv["invoice_address"]})
    wait(f"payment held {port}", lambda: rpc(FAMILY, "get_invoice", {"payment_hash": h})["status"] == "Received", 90)
    print("  payer sees:", rpc(port, "get_payment", {"payment_hash": h})["status"])
    if settle: rpc(FAMILY, "settle_invoice", {"payment_hash": h, "payment_preimage": "0x" + pre.hex()})
    else: rpc(FAMILY, "cancel_invoice", {"payment_hash": h})
    want = "Success" if settle else "Failed"
    wait(f"{'released' if settle else 'refunded'} {port}: payer status {want}", lambda: rpc(port, "get_payment", {"payment_hash": h})["status"] == want, 120)
for port in (A, B):
    c = channels(port, fam["pubkey"])[0]
    print(port, "local", int(c["local_balance"],16)/CKB, "remote", int(c["remote_balance"],16)/CKB)
