# Cross-border payments: chosen focus

Decided 2026-12-14: build a simple cross-border payment app. Deadline 18 Dec 2026, 23:59 UTC.
Docs fetched 2026-12-14 via a web-fetch agent (docs pages paraphrased; config.yml read verbatim).

## Proposed scope (not yet confirmed)
- One corridor, sender to family, paid in testnet RUSD.
- Own nodes on one server: sender and recipient, with a direct RUSD channel opened by the sender. No dependence on public relays.
- Web app plus backend; backend calls both nodes' JSON-RPC on localhost. Never expose RPC publicly.
- Mocked and labelled as such: FX rate, local cash-out, fiat deposit, user custody (server holds the nodes).

## Stack
- `fnn` v0.10.1. v0.11.0-rc2 exists but is a release candidate with breaking changes: skip it.
- SDK: `npm install @ckb-ccc/fiber@0.0.0-canary-20260505020844`
- `new FiberSDK({ endpoint: "http://127.0.0.1:8227", timeout: 5000 })`
- Methods: `connectPeer`, `openChannel`, `newInvoice`, `parseInvoice`, `sendPayment`, `getPayment`, `getInvoice`, `listChannels`
- UDT over RPC: `open_channel` takes `funding_udt_type_script`, `new_invoice` takes `udt_type_script`, `send_payment` takes `invoice`.
- Second local node example uses RPC 8237.

## RUSD (testnet, from v0.10.1 config.yml)
- code_hash `0x1142755a044bf2ee358cba9f2da187ce928c91cd4dc8692ded0337efa677d21a`, hash_type `type`
- args `0x878fcc6f1f08d48e87bb1c3b3d5083f23f8a39c5d5c764f253b55b998526439b`
- cell dep type_id args `0x97d30b723c0b2c66e9cb8d4d0df4ab5d7222cbb00d4a9a2055ce2e5d7f0d8b0f`
- `auto_accept_amount: 1000000000` (raw units; RUSD decimals not found)
- Config source: https://raw.githubusercontent.com/nervosnetwork/fiber/v0.10.1/config/testnet/config.yml
- Faucet: https://testnet0815.stablepp.xyz/faucet

## Unverified, test first
- A RUSD channel opens between two own nodes and an invoice gets paid.
- CKB needed per side for a RUSD channel (the cWBTC docs say 185 CKB per side).
- Whether bottle/bracer route RUSD (the 2026-12-01 docs listed a 20 RUSD minimum; no RUSD routing example found).
- No RUSD tutorial exists. Closest: https://www.fiber.world/docs/quick-start/transfer-stablecoin (uses cWBTC).

## Update 2026-12-14: idea chosen and backend working
- Idea (approved): family chip-in from abroad, all-or-nothing with hold invoices, pledges in CKB or RUSD. This replaces the direct-send scope above.
- User wants backend only for now, no UI.
- Tested on testnet with CKB: settle, cancel and both backend flows. RUSD untested. See `backend/README.md`.
- Indonesian remittance already taken on GitHub: KirimKilat, KirimFiber, Nyebrang.
- 2026-12-14 later: backend hardened; TUSD (own xUDT) tested end to end; RUSD faucet claim failing (error 26).
- 2026-12-14 evening: backend split (campaigns/store/server), 7 offline tests, setup.sh, refill.py, DEPLOY.md (untried). Not yet committed.
