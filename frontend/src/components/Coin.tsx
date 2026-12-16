/* eslint-disable @next/next/no-img-element */
const KNOWN = ["CKB", "RUSD", "TUSD"];

export function Coin({ token, size = 28 }: { token: string; size?: number }) {
  const src = `/tokens/${KNOWN.includes(token) ? token.toLowerCase() : "ckb"}.svg`;
  return <img className="coin" src={src} alt={token} width={size} height={size} />;
}
