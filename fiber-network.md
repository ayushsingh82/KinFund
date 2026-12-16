# Fiber Network: what it is and what it provides

Sources: https://www.fiber.world/ , https://www.fiber.world/docs , https://github.com/nervosnetwork/fiber
Docs were v0.10.1 (updated 16 Nov 2026). Check live docs before relying on version-specific commands.

## What it is
Peer-to-peer payment and swap network on Nervos CKB. It is the Lightning-style layer for CKB: fast, low-cost off-chain payments via payment channels. Reference node is `fnn` (Rust).

## How it works
| Piece | What it does |
|---|---|
| Payment channels | Funds locked in a shared on-chain script, off-chain signed state updates, final state settles on L1 at close |
| Multi-hop routing | No direct channel needed. Intermediaries forward payments (and earn fees) if liquidity exists |
| HTLCs | Hash-locked conditional transfers, claimable only with the secret within a time window. PTLCs are future work |
| Invoices | BOLT-11-style (testnet prefix `fibt...`). Ordinary invoices auto-settle. **Hold invoices** (explicit settle/cancel) supported |
| Watchtowers | Monitor channels while a user is offline |
| Privacy | Only peers on the path see a payment. Onion packets via fiber-sphinx |
| On-chain scripts | Funding Lock and Commitment Lock: https://github.com/nervosnetwork/fiber-scripts |

## Supported assets
| Asset | Notes |
|---|---|
| CKB | Native |
| UDT on CKB | User-defined tokens |
| RGB++ | Bitcoin-ledger assets |
| Stablecoins | Testnet RUSD (faucet below, min 20 RUSD for public peers) |
| BTC <-> CKB | Cross-chain hub (CCH) module, needs config. Testnet cWBTC faucet |

## Build tools
| Tool | What it gives you |
|---|---|
| `fnn` node | Runs on Linux, macOS, Windows. Config in `config.yml` |
| `fnn-cli` | Official CLI with REPL |
| `ckb-cli` | Exports keys for fnn |
| JSON-RPC 2.0 | `POST http://127.0.0.1:8227`. Default modules: cch, channel, graph, info, invoice, payment, peer. Off by default: admin, pubsub, dev, prof |
| RPC auth | Biscuit bearer tokens. Local binds need none. Public binds require `rpc.biscuit_public_key` |
| `@ckb-ccc/fiber` | Official JS/TS SDK (recommended): https://www.fiber.world/docs/build/sdk/js |
| `@nervosnetwork/fiber-js` | Browser WASM node (Web Worker + IndexedDB). Not a full fnn replacement |
| `@ckb-ccc/ccc` | Wallets and transactions: https://docs.ckbccc.com/ |
| `@fiber-pay/sdk`, `/react`, `/cli` | Community: https://github.com/RetricSu/fiber-pay |
| `fiber-ffi` | C ABI for Android/iOS/C++ (personal repo, not official) |
| Any language | HTTP JSON-RPC |

Install fnn (testnet):
```
curl -sSfL https://raw.githubusercontent.com/nervosnetwork/fiber/v0.10.1/tools/install/install.sh | INSTALL_REF=v0.10.1 FNN_VERSION=0.10.1 bash
```

Example call:
```
curl -X POST http://127.0.0.1:8227 -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","method":"node_info","params":[],"id":1}'
```
Only `node_info`, `send_payment` and `open_channel` were confirmed by name. Other method names are unverified: check https://www.fiber.world/docs/api-reference.

## Testnet
| Item | Link or value |
|---|---|
| CKB faucet | https://faucet.nervos.org |
| cWBTC faucet | https://faucet-cwbtc.ckb.dev |
| RUSD faucet | https://testnet0815.stablepp.xyz/faucet |
| Public testnet peers | `bottle.fiber.channel`, `bracer.fiber.channel` (TCP 8119, WSS 443). Min funding 500 CKB or 20 RUSD |
| Mainnet peers | `ca.fiber.channel`, `tokyo.fiber.channel`. Min 500 CKB |
| Explorer | https://explorer.nervos.org/aggron |
| Dashboard | https://dashboard.fiber.channel/ |

## Interactive tutorials
https://www.fiber.world/docs/build/interactive-tutorials
- connect-wasm-node
- open-channel-payment
- unidirectional-channel
- close-channel
- multi-hop-invoice
- hold-invoice
- verified-result-payment
- encrypted-data-payment
- rusd-payment

## Existing demos (Showcase: https://www.fiber.world/showcase)
Avoid cloning these, since only **new** projects qualify.

| Category | Demos |
|---|---|
| Payments / commerce | Fiber Checkout, Fiber Link, Fiber Pay, Fiber Studio |
| Media / metered | Fiber Audio Player, Fiber L402 (paywall) |
| Games | Fiber Game, Micro-payment Game, FiberQuest |
| Escrow | Fiber Escrow (Rust, hold invoices) |
| Social | Fiber Chat, Echo |
| Agents | Agent Pay, FiberAgentPay, Fiber Pilot (MCP), Fiber402, PactAgent, CKB Alpha Agent |
| Other | EV charging sim, BlackBox, Omniflow, SliceStream, Fiber Simulator |
| Dev tooling | Fiber Node Installer, Fiber Demo Startup (Docker), Fiber Quickstart, Python testnet demo |

## Hackathon starter
https://github.com/RetricSu/fiber-hackathon-docs (files: `resources.md`, `onboarding.md`, `tutorials/fiber-game.md`, `tutorials/fiber-l402.md`). Reading order: resources, onboarding, then a tutorial. Not read yet: `onboarding.md` and the tutorials.

## Limitations to design around
| Limitation | Detail |
|---|---|
| Liquidity | Every route needs capacity on each hop |
| Channel reserve | Each side reserves 100 CKB per V2 CKB channel, not spendable off-chain |
| Public peers | May not support 0.10.x V2 channels even when connected |
| Force close | About 4-hour timelock. Cooperative close is cheap |
| Online requirement | Both peers must be online. Watchtowers mitigate |
| Privacy | Limited to path peers. HTLC only for now |
| Fees | Docs give no per-transaction fee figures |
| Roadmap | Hold invoices, MPP, liquidity management and cross-network transfers: completion status unclear |
| LSP | No dedicated LSP page found. Hackathon says no shared public LSP, so run your own node |

## Unverified
- Method names beyond the three above.
- The role of `fiber-js` (docs disagree).
- LSP details.
