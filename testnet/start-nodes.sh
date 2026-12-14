#!/bin/sh
# Starts the three local testnet nodes. RPC: family 8237, relative-a 8247, relative-b 8257.
cd "$(dirname "$0")"
set -a; . ./.env; set +a
for n in family relative-a relative-b; do
  RUST_LOG=info ./release/fnn -c nodes/$n/config.yml -d nodes/$n > nodes/$n/fnn.log 2>&1 &
done
trap 'kill $(jobs -p)' INT TERM
wait
