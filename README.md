<p align="center"><img src="frontend/public/logo.svg" width="120" alt="Kinfund logo"></p>

<h1 align="center">Kinfund</h1>

<p align="center"><b>Many hands. Many tokens. One goal.</b><br>
Family chip-in for one bill back home, on <a href="https://www.fiber.world">Fiber Network</a> (Nervos CKB).<br>
The money moves only if the whole goal is met. If not, every payment goes back.</p>

<p align="center">
  <img alt="Fiber Network" src="https://img.shields.io/badge/Fiber%20Network-v0.10.1-05c92f?style=for-the-badge&labelColor=0f0f0f">
  <img alt="CKB testnet" src="https://img.shields.io/badge/CKB-testnet-fbe74e?style=for-the-badge&labelColor=0f0f0f">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-9dc4f5?style=for-the-badge&labelColor=0f0f0f">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-backend-ffcadc?style=for-the-badge&labelColor=0f0f0f">
</p>

<p align="center">
  <a href="https://kinfund-fibre.vercel.app/"><b>Hosted demo</b></a> ·
  <a href="https://youtu.be/aj9T-f7pM8Q"><b>Demo video</b></a> ·
  <a href="SUBMISSION.md"><b>Submission notes and testing steps</b></a>
</p>

Built for the Nervos hackathon *Show Me the Use Case: Fiber Network Product Hackathon*. **Testnet only.**

![Kinfund landing page](docs/screens/landing.png)

---

## The problem

A family abroad often has to cover one lump-sum cost back home: a school fee, a hospital deposit. Relatives in different countries each send what they can, separately, in different currencies, through different channels.

- Nobody knows whether the total will be enough **before** their money has left their account.
- If the total falls short, the bill is still unpaid and the money is already gone.
- Every relative has to coordinate, convert, and pay fees on their own.

## The solution

Kinfund turns that into one shared pot with one rule: **all in, or all back.**

| | | |
|---|---|---|
| **1. Open a pot** | **2. Everyone chips in** | **3. All or nothing** |
| Name the need, who receives it, a goal in dollars and a deadline. | Each relative gets a Fiber invoice and pays in the token they already hold (CKB, or a stable token). Their payment is **held**, not taken. | Goal met: every held payment is released to the family. Goal missed or cancelled: every one goes back. |

## Why Fiber Network

- **Hold payments.** A Fiber hold invoice locks the payment on its way and settles only when the receiver reveals a secret. Kinfund reveals it only when the goal is met, and cancels the invoice otherwise. That is the all-or-nothing rule, enforced by the payment itself.
- **Many tokens in one network.** Fiber channels carry CKB and UDT tokens, so each relative pays in what they hold. Fiber does not swap tokens, so the family receives exactly what each relative paid.
- **Fast and cheap.** Payments move over channels off-chain; only opening and closing channels touch the chain.

## How it works

![Pledge lifecycle: open a pot, chip in, release or refund](docs/diagrams/sequence.png)

<sub>Diagram source: [`docs/diagrams/sequence.mmd`](docs/diagrams/sequence.mmd)</sub>

A pot moves through three states:

![A pot moves from Open to Released or Refunded](docs/diagrams/states.png)

<sub>Diagram source: [`docs/diagrams/states.mmd`](docs/diagrams/states.mmd)</sub>

## Architecture

![Kinfund architecture: browser, backend, Fiber nodes, CKB testnet](docs/diagrams/architecture.png)

<sub>Diagram source: [`docs/diagrams/architecture.mmd`](docs/diagrams/architecture.mmd)</sub>

| Part | Folder | What it does |
|---|---|---|
| Web app | `frontend/` | Next.js app: landing page, dashboard, new pot, pot page, channels view. Forwards `/api/*` to the backend, so no CORS setup is needed. |
| Static UI | `ui/` | A smaller dependency-free version of the same screens (`node ui/serve.mjs`). |
| Backend | `backend/` | HTTP API, all-or-nothing campaign rules, persistent storage, and the only code that talks to the nodes. It holds the secrets that release or refund payments. |
| Fiber nodes | `testnet/` | Scripts to set up, start and fund three local nodes (family, relative-a, relative-b), open channels in CKB and a test dollar token (TUSD), and top them up. |

Node RPC ports (8237, 8247, 8257) are never exposed. Only the backend is.

## Screens

| Dashboard | A released pot |
|---|---|
| ![Dashboard](docs/screens/dashboard.png) | ![A released pot](docs/screens/pot_released.png) |

![Fiber channels](docs/screens/channels.png)

## What works now

- Three Fiber nodes with real channels in CKB and TUSD.
- All-or-nothing pots: a hold payment per pledge, release on goal, refund on cancel or expiry.
- Mixed-token pots: one pot can collect CKB and TUSD together.
- Backend with storage that survives restarts, 7 offline tests, and an end-to-end check against the testnet (`demo.py`: release, cancel, expiry and bad input all pass).
- Last full run (17 Dec 2026, testnet, through the web app): a $3 pot took 200 CKB from relative-a and 2 TUSD from relative-b, reached its goal, and released. The family received both.

## Run it

1. `./testnet/setup.sh` downloads `fnn` v0.10.1 and creates the node folders (macOS arm64 and Linux).
2. Put `FIBER_SECRET_KEY_PASSWORD=<your password>` in `testnet/.env`.
3. `./testnet/start-nodes.sh` (leave running), then once from `testnet/`: `python3 fund.py`, wait for the funds, `python3 hold_test.py`. Token channels: see [backend/README.md](backend/README.md).
4. `cd backend && node server.mjs` (port 3000, leave running), then `python3 demo.py` for a full check. Offline tests: `cd backend && node --test`.
5. `cd frontend && npm install && npm run build && npm start` and open http://127.0.0.1:4173. If the backend is not on port 3000, put `BACKEND=http://127.0.0.1:<port>` in `frontend/.env.local`.
6. To pay from a demo node in the web app, paste the contents of `backend/.demo-key` under "Demo key" on a pot page.

Details, API and limits: [backend/README.md](backend/README.md). Hosting notes: [DEPLOY.md](DEPLOY.md).

## Hosted demo

- **Frontend:** Vercel, project root `frontend`, framework Next.js. It needs one environment variable, `BACKEND`, set to the public address of the backend (no trailing slash). It is baked in at build time, so redeploy after changing it.
- **Backend and the three Fiber nodes:** they are long-running processes, so they cannot run on Vercel. For the hackathon they run on the developer's laptop, and a Cloudflare quick tunnel gives the backend a public HTTPS address:
  1. `./testnet/start-nodes.sh`
  2. `cd backend && PORT=3001 TRUST_PROXY=1 node server.mjs`
  3. `cloudflared tunnel --url http://127.0.0.1:3001`, then set `BACKEND` in Vercel to the address it prints and redeploy.
- **This is temporary.** The demo works only while that laptop is on, and a quick tunnel's address changes when it restarts. If the page shows the nodes as offline, the laptop is off. A proper server setup is in [DEPLOY.md](DEPLOY.md).
- The demo payer needs the demo key. It is given to judges with the submission, not stored in this repo.

## Contributing

Issues and pull requests are welcome. Run `cd backend && node --test` and `cd frontend && npm run typecheck` before opening one.

## License

Released under the [MIT License](LICENSE).

---

<p align="center"><img src="frontend/public/logo.svg" width="48" alt=""></p>
<p align="center"><b>Kinfund</b> · Many hands. Many tokens. One goal.</p>
<p align="center">
  <a href="https://kinfund-fibre.vercel.app/">Hosted demo</a> ·
  <a href="https://youtu.be/aj9T-f7pM8Q">Demo video</a> ·
  <a href="https://github.com/ayushsingh82/KinFund">Source</a> ·
  <a href="https://www.fiber.world">Fiber Network</a>
</p>
<p align="center"><sub>© 2026 ayushsingh82 · MIT License · Built on Fiber Network, CKB testnet</sub></p>
