# Kinfund: backend

Relatives pledge toward one bill. Each pledge is a Fiber hold payment. Goal reached: all are released to the family. Goal missed or cancelled: all go back.

## Run (from the project folder)
1. `./testnet/start-nodes.sh` (leave running)
2. `cd backend && node server.mjs` (leave running)
3. `python3 demo.py` (in another terminal) checks release, cancel, expiry and bad input end to end.

| Node | RPC | P2P | Role |
|---|---|---|---|
| family | 8237 | 8238 | receives |
| relative-a | 8247 | 8248 | pays |
| relative-b | 8257 | 8258 | pays |

## Tests
`cd backend && node --test` needs no testnet (7 tests with a fake node).

## First-time setup (done on this machine)
1. `./testnet/setup.sh`, then `./testnet/start-nodes.sh`.
2. `cd testnet && python3 fund.py`, wait for the funds, then `python3 hold_test.py` (opens the CKB channels).
3. Test dollars: see Tokens below.

Channels run low as relatives pay. Refill with `cd testnet && python3 refill.py relative-a CKB 20`.
Hosting: see `../DEPLOY.md`.

## API
| Call | Body | Notes |
|---|---|---|
| `POST /campaigns` | `{"title","goalUsd","minutes","beneficiary","description"}` | max 120 minutes. Returns `organiserKey` once |
| `GET /campaigns` | | list |
| `GET /campaigns/:id` | | status, amount raised, pledges |
| `POST /campaigns/:id/pledges` | `{"name","token","amount"}` | returns an invoice. Max per pledge: CKB 100, TUSD 20, RUSD 20 |
| `POST /campaigns/:id/pledges/:pid/pay` | `{"node":"relative-a"}` | demo payer. Needs header `x-demo-key` (see `backend/.demo-key`) |
| `POST /campaigns/:id/cancel` | `{"organiserKey"}` | refunds everyone |
| `GET /rates` | | demo exchange rates |
| `GET /health` | | nodes up, channel balances |

## Tokens
- **CKB:** tested. https://faucet.nervos.org
- **TUSD:** our own test dollar token (xUDT), a stand-in for RUSD. Tested. Say this in the submission.
  Setup (done): `cd testnet/token && npm install && node issue.mjs`, restart nodes, then
  `cd .. && python3 open_token_channel.py relative-a TUSD` (and `relative-b`).
- **RUSD:** not tested. On 2026-12-14 the faucet claim failed with script error 26. If you get some:
  1. Send it to the relative node's `ckt1...` address (printed by `fund.py`).
  2. `cd testnet && python3 open_token_channel.py relative-a RUSD 20`
  3. Pledge with `"token":"RUSD"`.
- Fiber does not swap tokens. The family receives whatever each relative paid.

## Mocked or limited
- Exchange rates are fixed demo values in `fiber.mjs` (CKB $0.005, RUSD $1).
- Cash-out to local currency is not built.
- Relatives' nodes run on our server; in the demo we pay on their behalf.
- The app holds the preimages, so users trust it to release or refund.
- Release is not one atomic step across pledges; it retries if one fails.
- No user accounts. Cancelling needs the organiser key, the demo `pay` route needs the demo key, and posts are limited to 60 a minute per address.
- Anyone can create campaigns and invoices, up to 50 open campaigns.
