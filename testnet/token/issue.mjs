// Issues TUSD (our own testnet xUDT, a stand-in for RUSD), sends it to the relative nodes,
// and adds it to every node's token whitelist. Restart the nodes afterwards.
import { ccc } from "@ckb-ccc/core";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";

const here = (p) => new URL(p, import.meta.url);
if (existsSync(here("./tusd.json"))) throw new Error("TUSD was already issued (tusd.json exists)");
if (!existsSync(here("./issuer.key"))) writeFileSync(here("./issuer.key"), "0x" + randomBytes(32).toString("hex"), { mode: 0o600 });

const client = new ccc.ClientPublicTestnet();
const signer = new ccc.SignerCkbPrivateKey(client, readFileSync(here("./issuer.key"), "utf8").trim());
const address = await signer.getRecommendedAddress();
const issuer = (await signer.getRecommendedAddressObj()).script;

if ((await client.getBalance([issuer])) === 0n) {
  const res = await fetch("https://faucet-api.nervos.org/claim_events", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ claim_event: { address_hash: address, amount: "10000" } }),
  });
  if (!res.ok) throw new Error(`faucet: ${res.status}`);
  console.log("claimed CKB for issuer", address);
  for (let i = 0; (await client.getBalance([issuer])) === 0n; i++) {
    if (i > 60) throw new Error("faucet claim not confirmed; run again");
    await new Promise((r) => setTimeout(r, 5000));
  }
}

const locks = [];
for (const port of [8247, 8257]) {
  const res = await fetch(`http://127.0.0.1:${port}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "node_info", params: [] }),
  });
  const s = (await res.json()).result.default_funding_lock_script;
  locks.push({ codeHash: s.code_hash, hashType: s.hash_type, args: s.args });
}

const type = await ccc.Script.fromKnownScript(client, ccc.KnownScript.XUdt, issuer.hash());
const amount = 1000n * 10n ** 8n;
const tx = ccc.Transaction.from({
  outputs: locks.map((lock) => ({ lock, type })),
  outputsData: locks.map(() => ccc.hexFrom(ccc.numLeToBytes(amount, 16))),
});
await tx.addCellDepsOfKnownScripts(client, ccc.KnownScript.XUdt);
await tx.completeInputsByCapacity(signer);
await tx.completeFeeBy(signer);
const txHash = await signer.sendTransaction(tx);
console.log("mint tx", txHash);
await client.waitTransaction(txHash, 1, 300_000);

const script = { code_hash: type.codeHash, hash_type: type.hashType, args: type.args };
const info = await client.getKnownScript(ccc.KnownScript.XUdt);
const deps = info.cellDeps.map(({ cellDep }) => `        - cell_dep:
            out_point:
              tx_hash: ${cellDep.outPoint.txHash}
              index: ${ccc.numToHex(cellDep.outPoint.index)}
            dep_type: ${cellDep.depType === "depGroup" ? "dep_group" : "code"}`);
const entry = `    - name: TUSD
      script:
        code_hash: ${script.code_hash}
        hash_type: ${script.hash_type}
        args: ${script.args}
      cell_deps:
${deps.join("\n")}
      auto_accept_amount: 1000000000
`;
for (const node of ["family", "relative-a", "relative-b"]) {
  const file = here(`../nodes/${node}/config.yml`);
  const yml = readFileSync(file, "utf8");
  if (!yml.includes("name: TUSD")) writeFileSync(file, yml.replace("  udt_whitelist:\n", "  udt_whitelist:\n" + entry));
}
writeFileSync(here("./tusd.json"), JSON.stringify({ script, txHash }, null, 2));
console.log("TUSD issued. Restart the nodes.");
process.exit(0); // the CKB client keeps a connection open otherwise
