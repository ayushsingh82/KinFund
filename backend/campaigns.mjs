// Campaign rules: all-or-nothing pledges held as Fiber hold invoices.
import { randomBytes, randomUUID, createHash, timingSafeEqual } from "node:crypto";
import { toUnits, fromUnits, tokenOf, TOKENS, NODES } from "./fiber.mjs";

// Hold payments expire (node default minimum is 160 min), so campaigns must close well before that.
export const LIMITS = { minutes: 120, pledges: 20, openCampaigns: 50 };
// Invoices outlive the campaign a little, so a payment held at the deadline is not reported as expired.
const INVOICE_GRACE_SECONDS = 1800;

export const fail = (status, message) => Object.assign(new Error(message), { status });
const sha256 = (v) => createHash("sha256").update(v).digest();
export const sameSecret = (a, b) => typeof a === "string" && typeof b === "string" && timingSafeEqual(sha256(a), sha256(b));

const positive = (n) => Number.isFinite(n) && n > 0;
const text = (v, max = 100) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const money = (n) => Math.round(n * 1e4) / 1e4;
const isOpen = (c) => !["released", "refunded"].includes(c.state);

export function createService({ rpc, store, now = Date.now, log = console.error }) {
  const db = store.load();
  const save = () => store.save(db);

  // One operation at a time, so two refreshes never settle or cancel the same pledge together.
  let queue = Promise.resolve();
  const serial = (fn) => (queue = queue.then(fn, fn));

  const find = (id) => {
    if (!Object.hasOwn(db.campaigns, id)) throw fail(404, "no such campaign");
    return db.campaigns[id];
  };
  const findPledge = (c, pid) => {
    const p = c.pledges.find((p) => p.id === pid);
    if (!p) throw fail(404, "no such pledge");
    return p;
  };

  const view = (c) => {
    const { organiserKeyHash, pledges, ...rest } = c;
    const byToken = {};
    for (const p of pledges.filter((p) => ["Received", "Paid"].includes(p.status))) byToken[p.token] = money((byToken[p.token] ?? 0) + p.amount);
    return {
      ...rest,
      progressPercent: Math.min(100, Math.floor((c.raisedUsd / c.goalUsd) * 100)),
      secondsLeft: c.state === "open" ? Math.max(0, Math.round((c.deadline - now()) / 1000)) : 0,
      byToken,
      pledges: pledges.map(({ preimage, ...p }) => p),
    };
  };

  // Runs `action` for each pledge. One failure is recorded and does not stop the rest; the next tick retries.
  async function each(c, statuses, action, done) {
    for (const p of c.pledges.filter((p) => statuses.includes(p.status))) {
      try {
        await action(p);
        p.status = done;
        delete p.error;
      } catch (e) {
        p.error = e.message;
        log(`campaign ${c.id} pledge ${p.id}: ${e.message}`);
      }
    }
  }
  const settle = (p) => rpc("family", "settle_invoice", { payment_hash: p.paymentHash, payment_preimage: p.preimage });
  const cancelInvoice = (p) => rpc("family", "cancel_invoice", { payment_hash: p.paymentHash });

  async function refresh(c) {
    if (!isOpen(c)) return c;
    for (const p of c.pledges.filter((p) => !["Paid", "Cancelled"].includes(p.status))) {
      p.status = (await rpc("family", "get_invoice", { payment_hash: p.paymentHash })).status;
    }
    const total = () => money(c.pledges.filter((p) => ["Received", "Paid"].includes(p.status)).reduce((s, p) => s + p.usd, 0));
    c.raisedUsd = total();
    if (c.state === "open" && c.raisedUsd >= c.goalUsd) c.state = "releasing";
    else if (c.state === "open" && now() >= c.deadline) c.state = "refunding";
    save(); // record the decision before moving money

    if (c.state === "releasing") {
      await each(c, ["Received"], settle, "Paid");
      // Anything not held when the goal was reached is turned away.
      await each(c, ["Open", "Expired"], cancelInvoice, "Cancelled");
      if (!c.pledges.some((p) => ["Open", "Received", "Expired"].includes(p.status))) c.state = "released";
    } else if (c.state === "refunding") {
      await each(c, ["Open", "Received", "Expired"], cancelInvoice, "Cancelled");
      if (!c.pledges.some((p) => ["Open", "Received", "Expired"].includes(p.status))) c.state = "refunded";
    }
    c.raisedUsd = total();
    save();
    return c;
  }

  return {
    list: () => Object.values(db.campaigns).map(view).map(({ pledges, ...c }) => c),

    get: (id) => serial(async () => view(await refresh(find(id)))),

    create: (b) => serial(async () => {
      const minutes = b.minutes ?? 60;
      if (!text(b.title) || !positive(b.goalUsd)) throw fail(400, "title and a positive goalUsd are required");
      if (!positive(minutes) || minutes > LIMITS.minutes) throw fail(400, `minutes must be between 0 and ${LIMITS.minutes}`);
      for (const [key, max] of [["beneficiary", 100], ["description", 500]]) {
        if (b[key] !== undefined && !text(b[key], max)) throw fail(400, `${key} must be text up to ${max} characters`);
      }
      if (Object.values(db.campaigns).filter(isOpen).length >= LIMITS.openCampaigns) throw fail(429, "too many open campaigns");
      const organiserKey = randomBytes(16).toString("hex"); // shown once
      const c = {
        id: randomUUID().slice(0, 8), title: b.title, beneficiary: b.beneficiary, description: b.description,
        goalUsd: b.goalUsd, raisedUsd: 0, state: "open", createdAt: now(), deadline: now() + minutes * 60_000,
        pledges: [], organiserKeyHash: sha256(organiserKey).toString("hex"),
      };
      db.campaigns[c.id] = c;
      save();
      return { ...view(c), organiserKey };
    }),

    pledge: (id, b) => serial(async () => {
      const c = find(id);
      if (c.state !== "open" || now() >= c.deadline) throw fail(409, "campaign is closed");
      if (!Object.hasOwn(TOKENS, b.token) || !positive(b.amount) || !text(b.name)) throw fail(400, `name, amount and token (${Object.keys(TOKENS).join(", ")}) are required`);
      const token = TOKENS[b.token];
      if (b.amount > token.max) throw fail(400, `at most ${token.max} ${b.token} per pledge`);
      const units = toUnits(b.amount, b.token);
      if (units === "0x0") throw fail(400, "amount is too small");
      if (c.pledges.length >= LIMITS.pledges) throw fail(429, "too many pledges");
      const preimage = randomBytes(32);
      const paymentHash = "0x" + sha256(preimage).toString("hex");
      const inv = await rpc("family", "new_invoice", {
        amount: units,
        currency: "Fibt",
        payment_hash: paymentHash,
        hash_algorithm: "sha256",
        description: c.title,
        expiry: "0x" + (Math.ceil((c.deadline - now()) / 1000) + INVOICE_GRACE_SECONDS).toString(16),
        ...(token.script && { udt_type_script: token.script }),
      });
      const p = { id: randomUUID().slice(0, 8), name: b.name, token: b.token, amount: b.amount, usd: money(b.amount * token.usd), invoice: inv.invoice_address, paymentHash, preimage: "0x" + preimage.toString("hex"), status: "Open" };
      c.pledges.push(p);
      save();
      const { preimage: _, ...pub } = p;
      return pub;
    }),

    // Demo only: pays a pledge from one of our own relative nodes.
    pay: (id, pid, node) => serial(async () => {
      const c = await refresh(find(id));
      const p = findPledge(c, pid);
      if (c.state !== "open") throw fail(409, "campaign is closed");
      if (p.status !== "Open") throw fail(409, `pledge is already ${p.status}`);
      if (!Object.hasOwn(NODES, node) || node === "family") throw fail(400, "node must be relative-a or relative-b");
      const { channels } = await rpc(node, "list_channels", {});
      const enough = channels.some((ch) => ch.state.state_name === "ChannelReady" && tokenOf(ch.funding_udt_type_script) === p.token && fromUnits(ch.local_balance, ch.funding_udt_type_script) >= p.amount);
      if (!enough) throw fail(409, `${node} has no ready ${p.token} channel with ${p.amount} available`);
      const r = await rpc(node, "send_payment", { invoice: p.invoice });
      return { status: r.status, paymentHash: r.payment_hash };
    }),

    cancel: (id, organiserKey) => serial(async () => {
      const c = find(id);
      if (!sameSecret(sha256(String(organiserKey)).toString("hex"), c.organiserKeyHash)) throw fail(403, "organiserKey is wrong or missing");
      await refresh(c);
      if (c.state === "open") c.state = "refunding";
      return view(await refresh(c));
    }),

    // Releases or refunds whatever is due. One failing campaign does not stop the others.
    tick: () => serial(async () => {
      for (const c of Object.values(db.campaigns).filter(isOpen)) await refresh(c).catch((e) => log(`campaign ${c.id}: ${e.message}`));
    }),
  };
}
