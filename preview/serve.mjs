// Local preview server for CI screenshots (branch only, never deployed).
// Serves public/, reads GET /api/* from the live site, refuses writes.
// /api/builder is new on this branch, so it is built here with src/builder.js from live read-only data.
import http from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { builderData } from "../src/builder.js";

const ROOT = process.argv[2] || new URL("../public/", import.meta.url).pathname;
const PORT = +(process.argv[3] || 8080);
const LIVE = "https://zadcsc.com";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2" };

let builder = null;
async function getBuilder() {
  if (builder) return builder;
  const tires = await (await fetch(LIVE + "/api/tires")).json();
  const makes = [...new Set((await (await fetch(LIVE + "/api/makes")).json()).map(r => r.make))];
  const fits = [];
  for (const m of makes) fits.push(...(await (await fetch(LIVE + "/api/fitments?make=" + encodeURIComponent(m))).json()));
  builder = builderData(tires, fits, t => +t.in_stock === 1);
  await mkdir("preview/shots", { recursive: true });
  await writeFile("preview/shots/builder.json", JSON.stringify(builder, null, 1));
  return builder;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname.startsWith("/api/")) {
      if (req.method !== "GET") { res.writeHead(403, { "content-type": "application/json" }); return res.end('{"error":"preview_read_only"}'); }
      if (url.pathname === "/api/builder") { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify(await getBuilder())); }
      const r = await fetch(LIVE + url.pathname + url.search);
      res.writeHead(r.status, { "content-type": r.headers.get("content-type") || "application/json" });
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
    if (p === "/build") p = "/build.html";
    if (p === "/" || !extname(p)) p = "/index.html";
    const body = await readFile(join(ROOT, p));
    res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream" });
    res.end(body);
  } catch (e) {
    res.writeHead(404); res.end("not found");
  }
}).listen(PORT, () => console.log("preview on :" + PORT));
