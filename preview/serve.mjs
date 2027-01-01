// Local preview server for CI screenshots: serves public/ and reads GET /api/* from the live site.
// /api/builder is built here from live tyres + this branch's fitments_v5.json (not yet in D1).
// Writes are refused, so the live database is never changed.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { builderData } from "../src/builder.js";

const ROOT = process.argv[2] || new URL("../public/", import.meta.url).pathname;
const PORT = +(process.argv[3] || 8080);
const LIVE = "https://zadcsc.com";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2" };
let fits = null;

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname.startsWith("/api/")) {
      if (req.method !== "GET") { res.writeHead(403, { "content-type": "application/json" }); return res.end('{"error":"preview_read_only"}'); }
      if (url.pathname === "/api/builder") {
        try { fits ??= JSON.parse(await readFile(join(ROOT, "data/fitments_v5.json"), "utf8")); } catch { fits = null; }
        if (fits) {
          const tires = await (await fetch(LIVE + "/api/tires")).json();
          res.writeHead(200, { "content-type": "application/json" });
          return res.end(JSON.stringify(builderData(tires, fits, t => +t.in_stock === 1)));
        }
      }
      const r = await fetch(LIVE + url.pathname + url.search);
      res.writeHead(r.status, { "content-type": r.headers.get("content-type") || "application/json" });
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
    if (p === "/" || !extname(p)) p = p.startsWith("/build") ? "/build.html" : "/index.html";
    let body;
    try { body = await readFile(join(ROOT, p)); }
    catch { const r = await fetch(LIVE + p); if (!r.ok) throw new Error("404"); body = Buffer.from(await r.arrayBuffer()); }
    res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream" });
    res.end(body);
  } catch (e) {
    res.writeHead(404); res.end("not found");
  }
}).listen(PORT, () => console.log("preview on :" + PORT));
