# Hosting the backend

**Not yet tried on a server.** Steps for a small Linux VPS with Node 22+.

## Move the nodes
Copy the project, including `testnet/nodes/`, `testnet/.env` and `testnet/token/tusd.json`, over SSH.
These hold the keys and channel state.
**Stop the local nodes first and never run the same node in two places**: stale channel state can lose channel funds.
Then run `testnet/setup.sh` (it downloads the Linux `fnn` and keeps existing keys and configs).
Delete any copied `testnet/release/` first, so the Mac binary is not reused.

## Run as services
`/etc/systemd/system/fiber-nodes.service`:
```
[Unit]
After=network-online.target
[Service]
User=kinfund
ExecStart=/srv/kinfund/testnet/start-nodes.sh
Restart=always
[Install]
WantedBy=multi-user.target
```
`/etc/systemd/system/kinfund.service`: the same, with `After=fiber-nodes.service` and
```
WorkingDirectory=/srv/kinfund/backend
ExecStart=/usr/bin/node server.mjs
Environment=TRUST_PROXY=1
```

## Expose only the backend
Put a TLS reverse proxy (Caddy or nginx) in front of `127.0.0.1:3000`, and have it set `X-Forwarded-For`.
Keep node RPC ports 8237, 8247 and 8257 closed: anyone who reaches them controls the funds.

## Settings
| Variable | Default | Use |
|---|---|---|
| `HOST`, `PORT` | `127.0.0.1`, `3000` | where the API listens |
| `DEMO_KEY` | generated in `backend/.demo-key` | needed for the demo pay route |
| `ALLOWED_ORIGIN` | none | the web page allowed to call the API |
| `TRUST_PROXY` | off | rate limit by the visitor's address behind a proxy |
| `DATA_FILE` | `backend/data.json` | back it up: it holds the preimages |
| `CKB_USD` | 0.005 | demo exchange rate |
| `FAMILY_RPC`, `RELATIVE_A_RPC`, `RELATIVE_B_RPC` | local ports | node addresses |

## Hackathon setup actually used (temporary)
Not the server setup above. The nodes and backend ran on a laptop:
1. Frontend on Vercel: root directory `frontend`, env `BACKEND=<public backend address>`, redeploy after any change. Vercel cannot host the nodes or the backend.
2. `./testnet/start-nodes.sh`, then `cd backend && PORT=3001 TRUST_PROXY=1 node server.mjs`.
3. `cloudflared tunnel --url http://127.0.0.1:3001` prints a `trycloudflare.com` address. Put it in `BACKEND`.
4. The address changes whenever the tunnel restarts, and the demo is down whenever the laptop sleeps. Use the server setup above for anything longer-lived.
