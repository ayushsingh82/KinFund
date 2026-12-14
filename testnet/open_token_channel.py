"""Usage: python3 open_token_channel.py relative-a TUSD [amount]   (that node must already hold the token)."""
import json, re, sys, time, urllib.request
PORTS = {"family": 8237, "relative-a": 8247, "relative-b": 8257}
def rpc(node, method, params=None):
    body = {"jsonrpc":"2.0","method":method,"params":[params] if params is not None else [],"id":1}
    r = urllib.request.Request(f"http://127.0.0.1:{PORTS[node]}", json.dumps(body).encode(), {"Content-Type":"application/json"})
    out = json.load(urllib.request.urlopen(r, timeout=60))
    if "error" in out: raise SystemExit(f"{method}: {out['error']['message']}")
    return out["result"]
node, token, amount = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 100
info = rpc("family", "node_info")
script = next(u for u in info["udt_cfg_infos"] if u["name"] == token)["script"]
peer = re.search(r"Qm[1-9A-HJ-NP-Za-km-z]{44}", open("nodes/family/fnn.log").read()).group(0)
def mine():
    return [c for c in rpc(node, "list_channels", {"pubkey": info["pubkey"]})["channels"] if (c["funding_udt_type_script"] or {}).get("args") == script["args"]]
rpc(node, "connect_peer", {"address": f"/ip4/127.0.0.1/tcp/8238/p2p/{peer}"}); time.sleep(3)
if not mine():
    rpc(node, "open_channel", {"pubkey": info["pubkey"], "funding_amount": hex(int(amount * 10**8)), "funding_udt_type_script": script, "public": True})
for _ in range(96):
    if any(c["state"]["state_name"] == "ChannelReady" for c in mine()): sys.exit(f"{node}: {token} channel ready")
    time.sleep(5)
sys.exit(f"{node}: {token} channel not ready yet, check nodes/*/fnn.log")
