<p align="center"><img src="frontend/public/logo.svg" width="120" alt="Kinfund logo"></p>

<h1 align="center">Kinfund</h1>

Relatives in different countries pay toward one bill at home, such as a school or hospital fee, each in the token they already hold.
Every pledge is a hold payment on [Fiber Network](https://www.fiber.world) (Nervos CKB). If the goal is reached in time, all payments are
released to the family. If not, all of them are returned.

Built for the Nervos "Show Me the Use Case" hackathon. **Work in progress, testnet only.**

Hosted demo: https://kinfund-fibre.vercel.app/ · Demo video: https://youtu.be/aj9T-f7pM8Q · Submission notes and testing steps: [SUBMISSION.md](SUBMISSION.md)

## What works
- `testnet/`: scripts to set up, start and fund three local Fiber testnet nodes (family, relative-a, relative-b), open channels in CKB and a test dollar token (TUSD), and top them up
- `backend/`: a small HTTP API for all-or-nothing campaigns, with storage that survives restarts, 7 offline tests and an end-to-end check against the testnet (`demo.py`: release, cancel, expiry and bad input all pass)
- `frontend/`: Next.js web app (landing page, dashboard, new pot, pot page with pledges, channels view). It forwards `/api/*` to the backend, so no CORS setup is needed
- `ui/`: a smaller dependency-free version of the same screens (`node ui/serve.mjs`)
- Mixed-token pots: a pot can collect CKB and TUSD together. Fiber does not swap tokens, so the family receives what each relative paid

Last full run (17 Dec 2026, testnet, through the web app's `/api`): a $3 pot took 200 CKB from relative-a and 2 TUSD from relative-b, reached its goal, and released. The family received both.

## Hosted demo
- **Frontend:** Vercel, project root `frontend`, framework Next.js. Needs one environment variable, `BACKEND`, set to the public address of the backend (no trailing slash). It is baked in at build time, so redeploy after changing it.
- **Backend and the three Fiber nodes:** they are long-running processes, so they cannot run on Vercel. For the hackathon they run on the developer's laptop, and a Cloudflare quick tunnel gives the backend a public HTTPS address:
  1. `./testnet/start-nodes.sh`
  2. `cd backend && PORT=3001 TRUST_PROXY=1 node server.mjs`
  3. `cloudflared tunnel --url http://127.0.0.1:3001`, then set `BACKEND` in Vercel to the address it prints and redeploy.
- Node RPC ports (8237, 8247, 8257) are never exposed. Only the backend is.
- **This is temporary.** The demo works only while that laptop is on, and a quick tunnel's address changes when it restarts. If the page shows the nodes as offline, the laptop is off. A proper server setup is in [DEPLOY.md](DEPLOY.md).
- The demo payer needs the demo key. It is given to judges with the submission, not stored in this repo.

## Run it
1. `./testnet/setup.sh` downloads `fnn` v0.10.1 and creates the node folders (macOS arm64 and Linux).
2. Put `FIBER_SECRET_KEY_PASSWORD=<your password>` in `testnet/.env`.
3. `./testnet/start-nodes.sh` (leave running), then once from `testnet/`: `python3 fund.py`, wait for the funds, `python3 hold_test.py`. Token channels: see [backend/README.md](backend/README.md).
4. `cd backend && node server.mjs` (port 3000, leave running), then `python3 demo.py` for a full check.
5. `cd frontend && npm install && npm run build && npm start` and open http://127.0.0.1:4173. If the backend is not on port 3000, put `BACKEND=http://127.0.0.1:<port>` in `frontend/.env.local`.
6. To pay from a demo node in the web app, paste the contents of `backend/.demo-key` under "Demo key" on a pot page.

Details, API and limits: [backend/README.md](backend/README.md). Hosting notes: [DEPLOY.md](DEPLOY.md).

## Honest limits
- The app holds the keys that release or refund each payment, so users trust it.
- Exchange rates are fixed demo values.
- Cash-out to local currency is not built.
- RUSD is not tested. TUSD is our own stand-in token.
- The hosted demo runs from a laptop through a temporary tunnel, so it can be offline.
