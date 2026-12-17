# Kinfund: submission

Show Me the Use Case: Fiber Network Product Hackathon. Testnet only.

| | |
|---|---|
| Hosted demo | https://kinfund-fibre.vercel.app/ |
| Demo video | https://youtu.be/aj9T-f7pM8Q |
| Repo | https://github.com/ayushsingh82/KinFund (private; judges need access) |

## 1. Project pitch

**Kinfund lets relatives in different countries pay toward one bill back home, each in the token they already hold. The money moves only if the whole goal is met. If it isn't, every payment goes back.**

**The problem.** A family abroad often needs to cover one lump-sum cost at home: a school fee, a hospital deposit. Relatives in different countries each send what they can, separately, in different currencies, through different channels. Nobody knows if the total will be enough before money has left their account. If it falls short, the cost is not covered and the money is already gone.

**Who it is for.** Families with members working abroad who support relatives at home. The person at home creates a pot for one named need; relatives abroad chip in.

**How Fiber makes it possible.** Each pledge is a Fiber hold payment: the relative's funds are locked on the way but not taken. When the goal is met, every held payment is settled to the family. When the deadline passes or the pot is cancelled, every one is cancelled and returned. Fiber channels carry CKB and UDT tokens, so each relative pays in the token they hold. Fiber does not swap tokens, so the family receives what each relative paid.

**Market and revenue (to complete before submitting).**
- Market size: TODO add your own sourced figures for remittance volume on the corridors you target.
- Onboarding: TODO (how a relative joins a pot from a shared link, and how the family gets their node).
- Revenue (proposed, not built): a small fee taken only when a pot is released.

## 2. Demo video

3 minutes. Shows the full journey: open a pot, relatives chip in in CKB and TUSD, the pot reaches its goal and releases to the family, the refund paths, the Fiber channels, and the architecture. The closing section lists what is mocked.

## 3. Hosted demo and testing instructions

Desktop browser. Open https://kinfund-fibre.vercel.app/.

How it is hosted: the web app is on Vercel. The backend and the three Fiber nodes run on the developer's laptop behind a temporary Cloudflare tunnel (nodes' RPC ports are not exposed). If the page shows the nodes as offline, the laptop is off: tell us and we will start it. See `DEPLOY.md`.

1. **Check the backend.** The top right should say "3 of 3 nodes online". If it does not, the nodes are offline: tell us and we will start them.
2. **Open a pot.** Click "New pot". Enter what it is for, who receives it, a goal (for example $3) and a time (for example 10 minutes). Click "Open the pot".
3. **Chip in.** On the pot page choose CKB or TUSD, enter an amount (max 100 CKB or 20 TUSD per pledge), and click "Get my invoice". The invoice is a real Fiber testnet invoice.
4. **Pay from a demo node.** Open "Demo key" on the pot page, paste the demo key, pick a relative node and pay. The key is given in the submission form, not in this repo.
5. **Watch it fill.** The pledge shows "Held". Pay enough to reach the goal (for example 2 TUSD plus 200 CKB for a $3 goal).
6. **See the release.** When the goal is reached, the pot turns to "Sent" and the family node's channel balance goes up (see "Channels").
7. **Try the refund.** Open a second pot, pay part of it, then cancel it with the organiser key shown when the pot was created. Every pledge goes back. A pot that passes its deadline also refunds.

Repo run instructions are in `README.md`.

## 4. What works now and what's next

**Works now (testnet)**
- Three Fiber nodes (family, relative A, relative B) with real channels in CKB and a test dollar token (TUSD).
- All-or-nothing pots: hold payment per pledge, release on goal, refund on cancel or expiry. Mixed-token pots.
- Backend API with persistent storage, 7 offline tests, and an end-to-end check against the testnet (release, cancel, expiry, bad input).
- Web app: landing page, dashboard, new pot, pot page, channels view.
- Last full run: a $3 pot took 200 CKB and 2 TUSD, reached its goal and released to the family.

**Mocked or limited (said plainly in the video)**
- TUSD is our own test token, standing in for RUSD. The RUSD faucet claim failed with script error 26, so RUSD is untested.
- Exchange rates are fixed demo values.
- The app holds the keys that release or refund each payment, so users trust it.
- Relatives' nodes run on our server; the demo payer pays on their behalf.
- Cash-out to local currency is not built. There are no user accounts.
- The hosted demo depends on a laptop and a temporary tunnel, so it can be offline.

**Progress since Quest 2:** TODO (write what changed since your Quest 2 submission).

**What's next**
- RUSD channels once the faucet works.
- Relatives pay from their own node or wallet, not a demo payer.
- Cash-out to local currency.
- Hosted, always-on nodes.
