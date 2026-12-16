# Fiber / CKB testnet endpoints

Fetched 2026-12-01 from fiber.world and docs.nervos.org docs (Fiber v0.10.1). Re-check before relying on any value. Faucet limits and some module methods were not on the pages.

## Public Fiber testnet peers
Source: https://www.fiber.world/docs/quick-start/network-resources and https://www.fiber.world/docs/operate/connect-nodes

| Peer | Pubkey | Native TCP | Browser WSS | Min funding |
|---|---|---|---|---|
| bottle | `02b6d4e3ab86a2ca2fad6fae0ecb2e1e559e0b911939872a90abdda6d20302be71` | `/dns4/bottle.fiber.channel/tcp/8119/p2p/QmXen3eUHhywmutEzydCsW4hXBoeVmdET2FJvMX69XJ1Eo` | `/dns4/bottle.fiber.channel/tcp/443/wss/p2p/QmXen3eUHhywmutEzydCsW4hXBoeVmdET2FJvMX69XJ1Eo` | 500 CKB or 20 RUSD |
| bracer | `0291a6576bd5a94bd74b27080a48340875338fff9f6d6361fe6b8db8d0d1912fcc` | `/dns4/bracer.fiber.channel/tcp/8119/p2p/QmbKyzq9qUmymW2Gi8Zq7kKVpPiNA1XUJ6uMvsUC4F3p89` | `/dns4/bracer.fiber.channel/tcp/443/wss/p2p/QmbKyzq9qUmymW2Gi8Zq7kKVpPiNA1XUJ6uMvsUC4F3p89` | 500 CKB or 20 RUSD |

Note: the docs say a 499 CKB request stays pending while 500 CKB is accepted.

### Testnet bootnodes (for `config.yml`)
- `/ip4/54.179.226.154/tcp/8228/p2p/Qmes1EBD4yNo9Ywkfe6eRw9tG1nVNGLDmMud1xJMsoYFKy`
- `/ip4/16.163.7.105/tcp/8228/p2p/QmdyQWjPtbK4NWWsvy8s69NGJaQULwgeQDT5ZpNDrTNaeV`

## Faucets
| Asset | URL | Limit |
|---|---|---|
| CKB testnet | https://faucet.nervos.org | Not stated |
| RUSD | https://testnet0815.stablepp.xyz/faucet (claim via a wallet, then transfer to the node address) | Not stated |
| cWBTC | https://faucet-cwbtc.ckb.dev | Not stated |

## CKB testnet RPC
Source: https://docs.nervos.org/docs/getting-started/rpcs and https://docs.nervos.org/docs/getting-started/ckb-networks

| Item | Value |
|---|---|
| Public RPC | https://testnet.ckbapp.dev/ and https://testnet.ckb.dev/ (community run, may be unstable) |
| Indexer | Same URL as the RPC (CKB v0.105.0+ includes the indexer) |
| Public CKB WebSocket | Not found. Only a local example at `127.0.0.1:18115` |
| Local CKB ports | RPC 8114, TCP 18114, WS 18115 |
| Explorers | https://pudge.explorer.nervos.org/ (current CKB docs) and https://explorer.nervos.org/aggron (Fiber docs). They differ, so check which works. |
| Fiber dashboard | https://dashboard.fiber.channel/nodes |

## Minimal fnn testnet `config.yml`
Source: https://www.fiber.world/docs/operate/config-reference ("Example: Minimal Testnet Config")

```yaml
fiber:
  listening_addr: "/ip4/0.0.0.0/tcp/8228"
  bootnode_addrs:
    - "/ip4/54.179.226.154/tcp/8228/p2p/Qmes1EBD4yNo9Ywkfe6eRw9tG1nVNGLDmMud1xJMsoYFKy"
    - "/ip4/16.163.7.105/tcp/8228/p2p/QmdyQWjPtbK4NWWsvy8s69NGJaQULwgeQDT5ZpNDrTNaeV"
  announce_listening_addr: true
  chain: testnet
  scripts:
    - name: FundingLock
      script: {code_hash: 0x6c67887fe201ee0c7853f1682c0b77c0e6214044c156c7558269390a8afa6d7c, hash_type: type, args: 0x}
      cell_deps:
        - type_id: {code_hash: 0x00000000000000000000000000000000000000000000000000545950455f4944, hash_type: type, args: 0x3cb7c0304fe53f75bb5727e2484d0beae4bd99d979813c6fc97c3cca569f10f6}
        - cell_dep: {out_point: {tx_hash: 0x12c569a258dd9c5bd99f632bb8314b1263b90921ba31496467580d6b79dd14a7, index: 0x0}, dep_type: code}
    - name: CommitmentLock
      script: {code_hash: 0x740dee83f87c6f309824d8fd3fbdd3c8380ee6fc9acc90b1a748438afcdf81d8, hash_type: type, args: 0x}
      cell_deps:
        - type_id: {code_hash: 0x00000000000000000000000000000000000000000000000000545950455f4944, hash_type: type, args: 0xf7e458887495cf70dd30d1543cad47dc1dfe9d874177bf19291e4db478d5751b}
        - cell_dep: {out_point: {tx_hash: 0x12c569a258dd9c5bd99f632bb8314b1263b90921ba31496467580d6b79dd14a7, index: 0x0}, dep_type: code}
rpc:
  listening_addr: "127.0.0.1:8227"
ckb:
  rpc_url: "https://testnet.ckbapp.dev/"
services:
  - fiber
  - rpc
  - ckb
```
The snippet has no `udt_whitelist`. Use the release configs at https://github.com/nervosnetwork/fiber/tree/v0.10.1/config (not fetched).

Env vars: `CKB_NODE_RPC_URL` overrides `ckb.rpc_url`. `FIBER_SECRET_KEY_PASSWORD` is required to decrypt `ckb/key`.

## RUSD UDT script
From the config-reference "UDT Configuration" example. The page does not label the network, so **confirm it is testnet before using**.
- `code_hash`: `0x1142755a044bf2ee358cba9f2da187ce928c91cd4dc8692ded0337efa677d21a`
- `hash_type`: `type`
- `args`: `0x878fcc6f1f08d48e87bb1c3b3d5083f23f8a39c5d5c764f253b55b998526439b`
- cell_deps `type_id` args: `0x97d30b723c0b2c66e9cb8d4d0df4ab5d7222cbb00d4a9a2055ce2e5d7f0d8b0f`

cWBTC script: not found.

## Ports
| Service | Port |
|---|---|
| Fiber P2P (documented convention) | 8228 |
| Public relay native TCP (bottle and bracer) | 8119 |
| Fiber RPC (bundled configs) | `127.0.0.1:8227` |
| Public WSS | 443 |
| CCH LND default | `https://127.0.0.1:10009` |

## Fiber RPC
Endpoint: `POST http://<host>:<port>/` (one socket, no per-module path). Default modules: cch, channel, graph, info, invoice, payment, peer. Off by default: admin, pubsub, dev, prof.

| Module | Confirmed methods |
|---|---|
| info | `node_info` (no params) |
| peer | `connect_peer` (address or pubkey, optional `save`, `addr_type` tcp/ws/wss), `disconnect_peer` (pubkey), `list_peers` |
| pubsub (WebSocket, auth required) | `subscribe_store_changes`, `unsubscribe_store_changes` |
| admin | `backup` |
| payment / channel | `send_payment` (target_pubkey, amount, keysend), `open_channel`. Method pages not fetched |
| invoice, graph, cch, watchtower, dev, prof | Names not fetched |

The game tutorial also uses `new_invoice`, `settle_invoice`, `cancel_invoice` and `list_channels`.

Reference pages: https://www.fiber.world/docs/api-reference, `/node/info`, `/node/peer`.

## Missing
- cWBTC type script and contract addresses.
- Faucet limits.
- Method names and params for channel, payment, invoice, graph and cch.
- A public Fiber RPC WebSocket URL and a public CKB WebSocket URL.
- Release config files with the testnet `udt_whitelist`.
- The CKB "run testnet node" page (`/docs/node/run-testnet-node`, not fetched; `/docs/node/run-ckb-node` returns 404).
