import { readFileSync, existsSync } from "node:fs";
// Thin JSON-RPC client for the local fnn nodes, plus token definitions.
export const NODES = {
  family: process.env.FAMILY_RPC ?? "http://127.0.0.1:8237",
  "relative-a": process.env.RELATIVE_A_RPC ?? "http://127.0.0.1:8247",
  "relative-b": process.env.RELATIVE_B_RPC ?? "http://127.0.0.1:8257",
};

// usd is a fixed DEMO rate (mocked). RUSD uses 8 decimals (checked on the testnet explorer, 2026-12-14).
export const TOKENS = {
  CKB: { decimals: 8, usd: Number(process.env.CKB_USD ?? 0.005), max: 100, script: null },
  RUSD: {
    decimals: 8,
    usd: 1,
    max: 20,
    script: {
      code_hash: "0x1142755a044bf2ee358cba9f2da187ce928c91cd4dc8692ded0337efa677d21a",
      hash_type: "type",
      args: "0x878fcc6f1f08d48e87bb1c3b3d5083f23f8a39c5d5c764f253b55b998526439b",
    },
  },
};

export const toUnits = (amount, token) => "0x" + BigInt(Math.round(amount * 10 ** TOKENS[token].decimals)).toString(16);

// TUSD is our own stand-in dollar token, present once testnet/token/issue.mjs has run.
const tusd = new URL("../testnet/token/tusd.json", import.meta.url);
if (existsSync(tusd)) TOKENS.TUSD = { decimals: 8, usd: 1, max: 20, script: JSON.parse(readFileSync(tusd, "utf8")).script };

export const tokenOf = (script) => (script ? Object.keys(TOKENS).find((k) => TOKENS[k].script?.args === script.args) ?? "unknown" : "CKB");
export const fromUnits = (hex, script) => Number(BigInt(hex)) / 10 ** (TOKENS[tokenOf(script)]?.decimals ?? 8);

export async function rpc(node, method, params) {
  const res = await fetch(NODES[node], {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: params ? [params] : [] }),
    signal: AbortSignal.timeout(20_000),
  });
  const out = await res.json();
  if (out.error) throw new Error(`${node} ${method}: ${out.error.message}`);
  return out.result;
}
