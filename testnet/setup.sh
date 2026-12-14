#!/bin/sh
# Downloads fnn and creates the three node folders. Safe to re-run: existing keys and configs are kept.
set -eu
cd "$(dirname "$0")"
VERSION=0.10.1
case "$(uname -s)-$(uname -m)" in
  Darwin-arm64)  T=aarch64-darwin; SUM=8562ae74db9182412f1bc5032f490a061b63aae22d9ce9038d0bfed340f518c8 ;;
  Darwin-x86_64) T=x86_64-darwin;  SUM=cf61e8023aca89d19b02a4a5d8faf328715501c9076a9cde7322c8402bf05be2 ;;
  Linux-x86_64)  T=x86_64-linux;   SUM=a60206ba5f7056ba939cb889c9468f9892f9279c4e735ff3cdd555a692586bd7 ;;
  Linux-aarch64) T=aarch64-linux;  SUM=015241859f52abfd3d3c3debb4081f879b97fca73700ec007488c1468e34e06b ;;
  *) echo "unsupported platform" >&2; exit 1 ;;
esac
if [ ! -x release/fnn ]; then
  mkdir -p release
  curl -sSfL -o release/fnn.tar.gz "https://github.com/nervosnetwork/fiber/releases/download/v$VERSION/fnn_v$VERSION-$T-portable.tar.gz"
  if command -v sha256sum >/dev/null; then got=$(sha256sum release/fnn.tar.gz); else got=$(shasum -a 256 release/fnn.tar.gz); fi
  [ "${got%% *}" = "$SUM" ] || { echo "checksum mismatch" >&2; rm release/fnn.tar.gz; exit 1; }
  tar -xzf release/fnn.tar.gz -C release
fi
umask 077
[ -f .env ] || echo "FIBER_SECRET_KEY_PASSWORD=$(openssl rand -hex 24)" > .env
i=3
for n in family relative-a relative-b; do
  mkdir -p "nodes/$n/ckb"
  [ -f "nodes/$n/ckb/key" ] || openssl rand -hex 32 > "nodes/$n/ckb/key"
  # Local ports only. The public bootnodes keep their own port 8228.
  [ -f "nodes/$n/config.yml" ] || sed \
    -e "s#/ip4/0.0.0.0/tcp/8228#/ip4/127.0.0.1/tcp/82${i}8#" \
    -e "s#127.0.0.1:8227\"#127.0.0.1:82${i}7\"#" \
    -e "s#announce_listening_addr: true#announce_listening_addr: false#" \
    release/config/testnet/config.yml > "nodes/$n/config.yml"
  i=$((i+1))
done
echo "Ready. Next: ./start-nodes.sh, then python3 fund.py"
