// Local preview server for CI screenshots: serves public/ and reads GET /api/* from the live site.
// Writes are refused, so the live database is never changed.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const ROOT = process.argv[2] || new URL("../public/", import.meta.url).pathname;
const PORT = +(process.argv[3] || 8080);
const LIVE = "https://zadcsc.com";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname.startsWith("/api/")) {
      if (req.method !== "GET") { res.writeHead(403, { "content-type": "application/json" }); return res.end('{"error":"preview_read_only"}'); }
      const r = await fetch(LIVE + url.pathname + url.search);
      res.writeHead(r.status, { "content-type": r.headers.get("content-type") || "application/json" });
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
    if (p === "/" || !extname(p)) p = "/index.html";
    const body = await readFile(join(ROOT, p));
    res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream" });
    res.end(body);
  } catch (e) {
    res.writeHead(404); res.end("not found");
  }
}).listen(PORT, () => console.log("preview on :" + PORT));
