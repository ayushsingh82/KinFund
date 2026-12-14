"""Claim testnet CKB for each local node's funding address."""
import json, urllib.request
C = "qpzry9x8gf2tvdw0s3jn54khce6mua7l"
def polymod(v):
    c = 1
    for x in v:
        b = c >> 25; c = (c & 0x1ffffff) << 5 ^ x
        for i, g in enumerate((0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3)):
            if b >> i & 1: c ^= g
    return c
def address(script):
    data = b"\x00" + bytes.fromhex(script["code_hash"][2:]) + b"\x01" + bytes.fromhex(script["args"][2:])
    acc = bits = 0; d = []
    for byte in data:
        acc = acc << 8 | byte; bits += 8
        while bits >= 5: bits -= 5; d.append(acc >> bits & 31)
    if bits: d.append(acc << (5 - bits) & 31)
    hrp = "ckt"
    e = [ord(x) >> 5 for x in hrp] + [0] + [ord(x) & 31 for x in hrp]
    p = polymod(e + d + [0]*6) ^ 0x2bc830a3
    return hrp + "1" + "".join(C[x] for x in d + [p >> 5*(5-i) & 31 for i in range(6)])
def post(url, body):
    r = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type":"application/json","Accept":"application/json","User-Agent":"testnet-setup"})
    return json.load(urllib.request.urlopen(r, timeout=30))
for name, port in (("family",8237),("relative-a",8247),("relative-b",8257)):
    s = post(f"http://127.0.0.1:{port}", {"jsonrpc":"2.0","method":"node_info","params":[],"id":1})["result"]["default_funding_lock_script"]
    a = address(s); print(name, a)
    try:
        print("  ", post("https://faucet-api.nervos.org/claim_events", {"claim_event":{"address_hash":a,"amount":"10000"}})["data"]["attributes"]["status"])
    except urllib.error.HTTPError as err:
        print("  faucet error", err.code, err.read()[:200])
