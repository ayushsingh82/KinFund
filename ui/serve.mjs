// Serves the UI and forwards /api/* to the backend, so the browser needs no CORS setup.
import http from "node:http";
import { readFile } from "node:fs/promises";

const BACKEND = process.env.BACKEND ?? "http://127.0.0.1:3000";
const PORT = Number(process.env.UI_PORT ?? 4173);
const FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/styles.css": ["styles.css", "text/css; charset=utf-8"],
};

http.createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  try {
    if (path.startsWith("/api/")) {
      const headers = {};
      for (const h of ["content-type", "x-demo-key"]) if (req.headers[h]) headers[h] = req.headers[h];
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        if ((size += chunk.length) > 10_000) return res.writeHead(413).end();
        chunks.push(chunk);
      }
      const out = await fetch(BACKEND + path.slice(4), {
        method: req.method,
        headers,
        body: req.method === "POST" ? Buffer.concat(chunks) : undefined,
        signal: AbortSignal.timeout(90_000),
      });
      return res.writeHead(out.status, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(await out.text());
    }
    if (!Object.hasOwn(FILES, path)) return res.writeHead(404).end("not found");
    const [file, type] = FILES[path];
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" })
      .end(await readFile(new URL(file, import.meta.url)));
  } catch (e) {
    console.error(e.message);
    res.writeHead(502, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "the backend is not reachable" }));
  }
}).listen(PORT, "127.0.0.1", () => console.log(`ui on http://127.0.0.1:${PORT} -> ${BACKEND}`));
