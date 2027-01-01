// Local preview server for CI screenshots (review only, removed before going live).
// Serves public/, the new FAQ pages rendered by src/faq.js with the live site's priced tyres,
// and reads GET /api/* from the live site. Writes are refused, so the live database is never changed.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { faqPage, faqLangOf } from "../src/faq.js";

const ROOT = new URL("../public/", import.meta.url).pathname;
const PORT = +(process.argv[2] || 8080);
const LIVE = "https://zadcsc.com";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    const fl = faqLangOf(url.pathname);
    if (fl) {
      const b = await (await fetch(LIVE + "/api/builder")).json();
      res.writeHead(200, { "content-type": TYPES[".html"] });
      return res.end(faqPage(fl, b.tyres || []));
    }
    if (url.pathname.startsWith("/api/")) {
      if (req.method !== "GET") { res.writeHead(403); return res.end('{"error":"preview_read_only"}'); }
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
  } catch (e) { res.writeHead(404); res.end("not found"); }
}).listen(PORT, () => console.log("preview on :" + PORT));
