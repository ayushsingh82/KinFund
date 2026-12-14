# Family chip-in

Relatives in different countries pay toward one bill at home, such as a school or hospital fee.
Each pledge is a hold payment on [Fiber Network](https://www.fiber.world) (Nervos CKB): released to the
family when the goal is reached, refunded otherwise.

Built for the Nervos "Show Me the Use Case" hackathon. **Work in progress, testnet only.**

## Here so far
- Scripts to run three local testnet nodes and fund them with test CKB
- A small Fiber JSON-RPC client with token definitions
- A test of hold payments: one released, one refunded

## Setup
1. Download [fnn v0.10.1](https://github.com/nervosnetwork/fiber/releases/tag/v0.10.1) into `testnet/release/`.
2. For `family`, `relative-a` and `relative-b`, create `testnet/nodes/<name>/` with a copy of the release's
   testnet `config.yml` and a new private key (hex) in `ckb/key`.
3. Give each node its own local ports: RPC 8237, 8247, 8257 and P2P 8238, 8248, 8258.
4. Put `FIBER_SECRET_KEY_PASSWORD=<your password>` in `testnet/.env`.
5. `./testnet/start-nodes.sh`, then from `testnet/`: `python3 fund.py`, wait for the funds, `python3 hold_test.py`.
