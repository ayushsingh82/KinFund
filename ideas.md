# Fiber product ideas

Only new projects qualify, and the Fiber showcase already has checkout, paywalls, games, escrow, chat and many agent demos. These ideas avoid those. Infrastructure projects are not eligible.

| # | Idea | Audience | Fiber feature |
|---|---|---|---|
| 1 | **All-or-nothing pledge pool.** Backers lock funds in hold invoices. If the goal is met they settle, otherwise everything is refunded. | Community fundraisers, school trips, DAOs | Hold invoices |
| 2 | **Pay-per-minute tutoring.** Payments stream during a call and stop when it ends. | Tutors and freelance experts | Micro-payments |
| 3 | **Bounty paid only on a verified result.** Funds release when automated checks pass. | Open-source maintainers, data labelling | Hold invoices |
| 4 | **Metered Wi-Fi sharing.** Guests pay per minute or megabyte, with no account. | Cafes, co-working spaces | Micro-payments |
| 5 | **Remittance for one corridor**, paid in stablecoin. | Migrant workers and families | RUSD channels |
| 6 | **Per-second live-stream tipping.** | Small creators | Micro-payments |
| 7 | **Indie game pay-per-play arcade.** | Indie web-game developers | Invoices |
| 8 | **Courier payment on proof of delivery.** | Local couriers, small sellers | Hold invoices |

## Notes per idea
| # | Strength | Risk |
|---|---|---|
| 1 | Easy to explain, finishable in two weeks, distinctive Fiber feature | Needs hold invoices to work end-to-end on testnet peers |
| 2 | Strongest "only possible on Fiber" story | Streaming many small payments needs stable channel liquidity |
| 3 | Builds on the official verified-result tutorial | Needs a trustworthy automated check |
| 4 | Easy to demo on video | Hardware or network side may be hard to show |
| 5 | Large market | Off-ramp must be mocked. Liquidity is the weak spot |
| 6 | Social payments, simple pitch | Many small payments, UX of streaming |
| 7 | Reuses the game tutorial | Close to existing game demos |
| 8 | Clear real-world use | Close to the Fiber Escrow demo |

## Recommendation
Build **#1** or **#2**. Avoid #7 and #8 because they sit too close to existing demos.

## Test first
Check that hold invoices work end-to-end on public testnet peers before committing to #1, #3 or #8.
