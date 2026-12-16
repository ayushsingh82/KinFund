# Fiber starter repo notes and product ideas

Starter repo: https://github.com/RetricSu/fiber-hackathon-docs (docs generated 2026-06-18). All five files read: README, resources, onboarding, tutorials/fiber-game, tutorials/fiber-l402. The repo has **no judging criteria or submission rules**. Those are in the announcement (see `overview.md`).

## Setup path (from onboarding.md)
| Stage | Time | Do |
|---|---|---|
| 0. Concepts | 10–15 min | Read fiber.world overview, how-it-works, light paper, glossary |
| 1. Run a node | 30–60 min | https://www.fiber.world/docs/quick-start/run-a-node. Use the prebuilt binary. Needs `ckb-cli` for keys and testnet funds. Optional 3-node Docker network: https://github.com/HappySonnyDev/fiber-demo-startup (branch `demo-0.8`) |
| 2. First payment | 1–2 h | Connect to peer, open channel, create and pay an invoice |
| 3. SDK | 2–4 h | `@ckb-ccc/fiber`: `new FiberSDK({endpoint})`, `getNodeInfo()`, then channels, invoices, payments |
| 4. Production | | Liquidity, channel lifecycle, backups, key security |

Handy CLI: `./fnn-cli info`, `peer list_peers`, `channel list_channels`.

## Two tutorials
| | fiber-game | fiber-l402 |
|---|---|---|
| Repo | https://github.com/quake/fiber-demo | https://github.com/RetricSu/fiber-l402 |
| Builds | Two-player rock-paper-scissors / guess-number with CKB stakes | Pay-per-view blog behind an HTTP 402 paywall |
| Stack | Rust (Axum), browser JS | Node 20+, pnpm 9+, Express, Astro + React, `@fiber-pay/sdk` |
| Fiber features | Hold invoices, oracle, commitments | Invoices, macaroons, L402 middleware |
| Quick start | `./scripts/setup-fiber-testnet.sh` (two nodes on :8227 and :8229, 500 CKB channel) then `cargo run` | `pnpm install`, copy `.env.example`, set `L402_ROOT_KEY`, `pnpm dev` |
| RPC methods used | `new_invoice`, `send_payment`, `settle_invoice`, `cancel_invoice`, `list_channels` | Not named in the doc |
| Known gaps | Adaptor signatures not wired into payout. No timeout or dispute handling | Keep the root key secret. Rate-limit the 402 endpoint. Verify payment server-side |

Pitfalls:
- The game script installs fnn v0.7.0, while `fnn-cli` needs v0.8.0+. Docs elsewhere say v0.10.1. Pick one version and test it.
- Browser apps need WASM size and COOP/COEP headers planned.
- The L402 demo points at port 8229 but doesn't say how to start that node.

## Product ideas
Rules to keep in mind: **new projects only** (the showcase already has checkout, L402 paywall, games, escrow, chat, EV charging and many agent-pay demos), **no infrastructure**, judged on market viability and a working demo.

| # | Idea | Audience | Fiber feature | Why it scores |
|---|---|---|---|---|
| 1 | **All-or-nothing pledge pool**: backers lock funds in hold invoices. If the goal is met the organiser settles them, otherwise everything is cancelled and refunded. No platform custody | Community fundraisers, school trips, local events, DAOs | Hold invoices | Clear problem, uses a distinctive Fiber feature, easy to demo |
| 2 | **Pay-per-minute tutoring / consulting**: payment streams in small chunks while a call runs and stops when it ends | Language tutors and freelance experts in emerging markets | Many micro-payments | A real metered-service case that fixed fees can't serve |
| 3 | **Pay-for-verified-result bounty board**: payer locks funds, release happens only when an automated check passes (tests, data match) | Open-source maintainers, data labelling | Hold invoices, verified-result tutorial | Real market, builds on an official tutorial |
| 4 | **Metered Wi-Fi / hotspot sharing**: guests pay per megabyte or per minute with no account | Cafes, co-working spaces, travellers | Micropayments, QR invoices | Easy to explain, easy to demo with a video |
| 5 | **Remittance corridor app** for one named route, such as a family sending small recurring amounts in stablecoin | Migrant workers and their families | RUSD / stablecoin channels | Large market. Off-ramp has to be mocked, and liquidity is the weak spot |
| 6 | **Live-stream tipping by the second**: viewers stream tiny amounts to a creator while watching | Small streamers, educators | Micropayments | Social payments. Crowded space in other chains |
| 7 | **Indie game pay-per-play arcade**: a small web game takes a few cents per round and splits prize pools | Indie web-game developers | Invoices, hold invoices | Reuses the game tutorial, but overlaps with existing game demos |
| 8 | **Courier / delivery payment on proof of delivery**: payment is held until the receiver confirms | Local couriers, small online sellers | Hold invoices | Overlaps with the Fiber Escrow demo |

## Recommendation
Build **#1** or **#2**.
- **#1** is the safest to finish in two weeks. It needs only invoices, hold invoices and a small UI, and the all-or-nothing rule is easy to explain.
- **#2** has the strongest "only possible on Fiber" story.

Avoid #7 and #8: they sit too close to existing demos.

## Submission checklist (from the announcement)
- Project summary.
- Audience, market research, product-market fit, and how you'll reach users.
- Team name and members.
- Hosted interface plus a video showing Fiber-connected features.
- Technical breakdown of how Fiber is used.
- Roadmap and go-to-market plan.
- State clearly what is real and what is mocked.
- Submit through CKBoost by 18 Dec, 23:59 UTC.

## Open questions
- Which fnn version to build on (v0.7.0 in the game script, v0.10.1 in the docs)?
- Whether hold invoices work end-to-end on public testnet peers.
- Detailed hackathon setup instructions were promised before the hackathon but weren't on the page.
