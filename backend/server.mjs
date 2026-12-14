// HTTP API for the family chip-in app.
import http from "node:http";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createService, fail, sameSecret } from "./campaigns.mjs";
import { fileStore } from "./store.mjs";
import { rpc, tokenOf, fromUnits, TOKENS, NODES } from "./fiber.mjs";

const POSTS_PER_MINUTE = 60;

export function createApp(service, { demoKey, allowedOrigin, trustProxy = false }) {
  const hits = new Map();
  const limit = (req) => {
    const ip = (trustProxy && req.headers["x-forwarded-for"]?.split(",").at(-1).trim()) || req.socket.remoteAddress;
    const minute = Math.floor(Date.now() / 60_000);
    const seen = hits.get(ip);
    if (!seen || seen.minute !== minute) {
      if (hits.size > 10_000) hits.clear();
      hits.set(ip, { minute, count: 1 });
    } else if (++seen.count > POSTS_PER_MINUTE) throw fail(429, "too many requests, try again in a minute");
  };

  const health = async () => Object.fromEntries(await Promise.all(Object.keys(NODES).map(async (n) => {
    try {
      const { channels } = await rpc(n, "list_channels", {});
      return [n, { up: true, channels: channels.map((c) => ({ token: tokenOf(c.funding_udt_type_script), ready: c.state.state_name === "ChannelReady", canSend: fromUnits(c.local_balance, c.funding_udt_type_script), canReceive: fromUnits(c.remote_balance, c.funding_udt_type_script) })) }];
    } catch {
      return [n, { up: false }];
    }
  })));

  const routes = [
    ["GET", /^\/health$/, health],
    ["GET", /^\/rates$/, async () => ({ mocked: true, tokens: Object.fromEntries(Object.entries(TOKENS).map(([k, t]) => [k, { usd: t.usd, maxPledge: t.max }])) })],
    ["GET", /^\/campaigns$/, async () => service.list()],
    ["POST", /^\/campaigns$/, (_, body) => service.create(body)],
    ["GET", /^\/campaigns\/(\w+)$/, ([id]) => service.get(id)],
    ["POST", /^\/campaigns\/(\w+)\/pledges$/, ([id], body) => service.pledge(id, body)],
    // Spends our own nodes' funds, so it needs the demo key.
    ["POST", /^\/campaigns\/(\w+)\/pledges\/(\w+)\/pay$/, ([id, pid], body, req) => {
      if (!sameSecret(req.headers["x-demo-key"], demoKey)) throw fail(401, "x-demo-key header is wrong or missing");
      return service.pay(id, pid, body.node);
    }],
    ["POST", /^\/campaigns\/(\w+)\/cancel$/, ([id], body) => service.cancel(id, body.organiserKey)],
  ];

  return http.createServer(async (req, res) => {
    const headers = { "Content-Type": "application/json", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" };
    if (allowedOrigin) Object.assign(headers, { "Access-Control-Allow-Origin": allowedOrigin, "Access-Control-Allow-Headers": "content-type, x-demo-key", "Access-Control-Allow-Methods": "GET, POST" });
    const send = (status, body) => res.writeHead(status, headers).end(JSON.stringify(body));
    try {
      if (req.method === "OPTIONS") return res.writeHead(204, headers).end();
      const path = req.url.split("?")[0];
      const route = routes.find(([m, re]) => m === req.method && re.test(path));
      if (!route) throw fail(404, "not found");
      let body = {};
      if (req.method === "POST") {
        limit(req);
        // Requiring JSON stops other web pages from posting here without a CORS preflight.
        if (!req.headers["content-type"]?.startsWith("application/json")) throw fail(415, "send application/json");
        let raw = "";
        for await (const chunk of req) if ((raw += chunk).length > 10_000) throw fail(413, "too large");
        try { body = raw ? JSON.parse(raw) : {}; } catch { throw fail(400, "bad JSON"); }
        if (typeof body !== "object" || body === null || Array.isArray(body)) throw fail(400, "body must be a JSON object");
      }
      send(200, await route[2](path.match(route[1]).slice(1), body, req));
    } catch (e) {
      if (!e.status) console.error(e.message);
      send(e.status ?? 502, { error: e.status ? e.message : "could not reach or use the Fiber node" });
    }
  });
}

// The key for the demo payment route: from DEMO_KEY, or generated once into .demo-key.
function loadDemoKey() {
  if (process.env.DEMO_KEY) return process.env.DEMO_KEY;
  const path = new URL("./.demo-key", import.meta.url);
  if (!existsSync(path)) writeFileSync(path, randomBytes(16).toString("hex"), { mode: 0o600 });
  return readFileSync(path, "utf8").trim();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const store = fileStore(process.env.DATA_FILE ?? fileURLToPath(new URL("./data.json", import.meta.url)));
  const service = createService({ rpc, store });
  const host = process.env.HOST ?? "127.0.0.1";
  const port = Number(process.env.PORT ?? 3000);
  createApp(service, { demoKey: loadDemoKey(), allowedOrigin: process.env.ALLOWED_ORIGIN, trustProxy: process.env.TRUST_PROXY === "1" })
    .listen(port, host, () => console.log(`backend on http://${host}:${port}`));
  setInterval(() => service.tick().catch((e) => console.error(e.message)), 5000);
}
