// Runs without testnet: `node --test`. A fake node stands in for Fiber.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createService } from "./campaigns.mjs";
import { createApp } from "./server.mjs";

function setup() {
  const invoices = new Map(); // payment hash -> status
  const node = { failSettle: 0, balance: "0x" + (1000n * 10n ** 8n).toString(16) };
  const rpc = async (_, method, p) => {
    if (method === "new_invoice") { invoices.set(p.payment_hash, "Open"); return { invoice_address: "fibt" + p.payment_hash }; }
    if (method === "get_invoice") return { status: invoices.get(p.payment_hash) };
    if (method === "settle_invoice") {
      if (node.failSettle-- > 0) throw new Error("node busy");
      invoices.set(p.payment_hash, "Paid"); return {};
    }
    if (method === "cancel_invoice") { invoices.set(p.payment_hash, "Cancelled"); return {}; }
    if (method === "list_channels") return { channels: [{ state: { state_name: "ChannelReady" }, funding_udt_type_script: null, local_balance: node.balance }] };
    if (method === "send_payment") { invoices.set(p.invoice.slice(4), "Received"); return { status: "Created", payment_hash: p.invoice.slice(4) }; }
    throw new Error(method);
  };
  let saved = { campaigns: {} };
  const store = { load: () => structuredClone(saved), save: (db) => (saved = structuredClone(db)) };
  const clock = { t: 1_000_000 };
  const make = () => createService({ rpc, store, now: () => clock.t, log: () => {} });
  return { service: make(), make, invoices, node, clock };
}
const pledge = async (s, id, amount = 10) => {
  const p = await s.pledge(id, { name: "Asha", token: "CKB", amount });
  await s.pay(id, p.id, "relative-a");
  return p;
};

test("releases every pledge once the goal is reached", async () => {
  const { service } = setup();
  const { id } = await service.create({ title: "Fee", goalUsd: 0.1 });
  await pledge(service, id);
  assert.equal((await service.get(id)).state, "open");
  await pledge(service, id);
  const c = await service.get(id);
  assert.equal(c.state, "released");
  assert.deepEqual(c.pledges.map((p) => p.status), ["Paid", "Paid"]);
});

test("refunds everything when the deadline passes", async () => {
  const { service, clock } = setup();
  const { id } = await service.create({ title: "Fee", goalUsd: 100, minutes: 1 });
  await pledge(service, id);
  clock.t += 61_000;
  await service.tick();
  const c = await service.get(id);
  assert.equal(c.state, "refunded");
  assert.equal(c.raisedUsd, 0);
});

test("cancels an invoice the node reports as expired", async () => {
  const { service, invoices, clock } = setup();
  const { id } = await service.create({ title: "Fee", goalUsd: 100, minutes: 1 });
  const p = await pledge(service, id);
  invoices.set(p.paymentHash, "Expired");
  clock.t += 61_000;
  assert.equal((await service.get(id)).state, "refunded");
  assert.equal(invoices.get(p.paymentHash), "Cancelled");
});

test("retries a release that failed, even after a restart and past the deadline", async () => {
  const { service, make, node, clock } = setup();
  const { id } = await service.create({ title: "Fee", goalUsd: 0.05, minutes: 1 });
  await pledge(service, id);
  node.failSettle = 1;
  assert.equal((await service.get(id)).state, "releasing");
  clock.t += 3_600_000;
  const restarted = make();
  await restarted.tick();
  assert.equal((await restarted.get(id)).state, "released");
});

test("only the organiser can cancel", async () => {
  const { service } = setup();
  const made = await service.create({ title: "Fee", goalUsd: 100 });
  await pledge(service, made.id);
  await assert.rejects(service.cancel(made.id, "wrong"), { status: 403 });
  assert.equal((await service.cancel(made.id, made.organiserKey)).state, "refunded");
});

test("never exposes preimages or key hashes, and refuses bad input", async () => {
  const { service, node } = setup();
  const { id } = await service.create({ title: "Fee", goalUsd: 100 });
  const p = await pledge(service, id);
  assert.doesNotMatch(JSON.stringify([await service.get(id), service.list(), p]), /preimage|organiserKeyHash/);
  await assert.rejects(service.pay(id, p.id, "relative-a"), { status: 409 });
  await assert.rejects(service.create({ title: "x", goalUsd: 1, minutes: 9999 }), { status: 400 });
  await assert.rejects(service.pledge(id, { name: "x", token: "constructor", amount: 1 }), { status: 400 });
  await assert.rejects(service.pledge(id, { name: "x", token: "CKB", amount: 1e-12 }), { status: 400 });
  await assert.rejects(service.get("__proto__"), { status: 404 });
  node.balance = "0x0";
  const q = await service.pledge(id, { name: "x", token: "CKB", amount: 1 });
  await assert.rejects(service.pay(id, q.id, "relative-a"), { status: 409 });
});

test("HTTP: the pay route needs the demo key, and posts are rate limited", async (t) => {
  const { service } = setup();
  const app = createApp(service, { demoKey: "k" }).listen(0, "127.0.0.1");
  t.after(() => app.close());
  await new Promise((r) => app.on("listening", r));
  const post = (path, body) => fetch(`http://127.0.0.1:${app.address().port}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
  assert.equal((await post("/campaigns/a/pledges/b/pay", "{}")).status, 401);
  assert.equal((await post("/campaigns", "[1]")).status, 400);
  let last;
  for (let i = 0; i < 61; i++) last = await post("/campaigns", "{}");
  assert.equal(last.status, 429);
});
