# Commit plan: next 12 commits

Commits 1-4 pushed. Commit under the user's own name, with no co-author line. Do not commit this file.

| # | Commit message | Files | Status |
|---|---|---|---|
| 1 | Add one-command node setup | `testnet/setup.sh` | Done 14 Dec |
| 2 | Add channel refill script | `testnet/refill.py` | Done 14 Dec |
| 3 | Add test dollar token issuer | `testnet/token/issue.mjs`, `testnet/token/package.json`, `testnet/token/package-lock.json`, `testnet/token/.gitignore` | Done 14 Dec |
| 4 | Record the issued test dollar token | `testnet/token/tusd.json` | Done 14 Dec |
| 5 | Make node addresses and rates configurable | `backend/fiber.mjs` | Pending |
| 6 | Add campaign storage | `backend/store.mjs`, `backend/.gitignore`, `.gitignore` | Pending |
| 7 | Add all-or-nothing campaign rules | `backend/campaigns.mjs` | Pending |
| 8 | Add HTTP API | `backend/server.mjs` | Pending |
| 9 | Add offline tests | `backend/campaigns.test.mjs` | Pending |
| 10 | Add end-to-end testnet check | `backend/demo.py` | Pending |
| 11 | Add backend guide | `backend/README.md` | Pending |
| 12 | Add hosting notes and update README | `DEPLOY.md`, `README.md` (needs updating first) | Pending |

## Left out of git
- Research notes: `overview.md`, `fiber-network.md`, `ideas.md`, `rpc-reference.md`, `starter-repo-and-ideas.md`, `testnet-endpoints.md`, `cross-border.md`, `pending.md`
- Secrets and local state (already ignored): `testnet/.env`, `testnet/nodes/`, `testnet/token/issuer.key`, `backend/data.json`, `backend/.demo-key`
