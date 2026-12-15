"""End-to-end check: a mixed-token campaign released, one cancelled, one that expires, and bad input."""
import json, os, pathlib, time, urllib.request, urllib.error
KEY = os.environ.get("DEMO_KEY") or pathlib.Path(__file__).with_name(".demo-key").read_text().strip()
def call(method, path, body=None):
    data = None if method == "GET" else json.dumps({} if body is None else body).encode()
    r = urllib.request.Request("http://127.0.0.1:3000" + path, data, {"Content-Type": "application/json", "x-demo-key": KEY}, method=method)
    try: return 200, json.load(urllib.request.urlopen(r, timeout=90))
    except urllib.error.HTTPError as e: return e.code, json.load(e)
def api(method, path, body=None):
    code, out = call(method, path, body)
    assert code == 200, f"{method} {path}: {code} {out}"
    return out
def pledge(cid, name, node, token, amount):
    p = api("POST", f"/campaigns/{cid}/pledges", {"name": name, "token": token, "amount": amount})
    api("POST", f"/campaigns/{cid}/pledges/{p['id']}/pay", {"node": node})
def wait(cid, state, raised, statuses):
    for _ in range(50):
        c = api("GET", f"/campaigns/{cid}")
        got = (c["state"], c["raisedUsd"], [p["status"] for p in c["pledges"]])
        if got == (state, raised, statuses): break
        time.sleep(3)
    print(" ", got)
    assert got == (state, raised, statuses), f"expected {(state, raised, statuses)}"
    assert "preimage" not in json.dumps(c) and "organiserKey" not in json.dumps(c)

print("mixed tokens reach the goal: release")
a = api("POST", "/campaigns", {"title": "School fee", "goalUsd": 5.05})["id"]
pledge(a, "Asha", "relative-a", "TUSD", 5); wait(a, "open", 5, ["Received"])
pledge(a, "Ravi", "relative-b", "CKB", 10); wait(a, "released", 5.05, ["Paid", "Paid"])
print("organiser cancels: refund")
made = api("POST", "/campaigns", {"title": "Hospital bill", "goalUsd": 100}); b = made["id"]
pledge(b, "Asha", "relative-a", "TUSD", 3); wait(b, "open", 3, ["Received"])
assert call("POST", f"/campaigns/{b}/cancel", {"organiserKey": "wrong"})[0] == 403
api("POST", f"/campaigns/{b}/cancel", {"organiserKey": made["organiserKey"]}); wait(b, "refunded", 0, ["Cancelled"])
print("deadline passes: refund")
d = api("POST", "/campaigns", {"title": "Roof repair", "goalUsd": 100, "minutes": 0.5})["id"]
pledge(d, "Ravi", "relative-b", "TUSD", 2); wait(d, "refunded", 0, ["Cancelled"])
print("bad input is refused")
for code, method, path, body in [
    (400, "POST", "/campaigns", {"title": "x", "goalUsd": 1, "minutes": "soon"}),
    (400, "POST", "/campaigns", [1]),
    (404, "GET", "/campaigns/constructor", None),
    (409, "POST", f"/campaigns/{a}/pledges", {"name": "x", "token": "CKB", "amount": 1}),
]:
    assert call(method, path, body)[0] == code, (method, path, body)
e = api("POST", "/campaigns", {"title": "x", "goalUsd": 1, "minutes": 1})["id"]
for body in [{"name": "x", "token": "constructor", "amount": 1}, {"name": "x", "token": "CKB", "amount": 10**9}, {"name": "x", "token": "CKB", "amount": -1}]:
    assert call("POST", f"/campaigns/{e}/pledges", body)[0] == 400, body
h = api("GET", "/health")
print("channels:", {n: [(c["token"], c["canSend"]) for c in v["channels"]] for n, v in h.items()})
print("PASS")
