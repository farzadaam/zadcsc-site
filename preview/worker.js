// Preview copy of zadcsc.com for reviewing design changes before they go live.
// It serves this branch's public/ files, reads data (GET /api/*) from the live site,
// and refuses every write, so nothing here can change the live database.
import { homePage } from "../src/lang.js";

const LIVE = "https://zadcsc.com";

const PHONE = (lang) => `<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>phone preview</title><style>html,body{margin:0;background:#d9d6cc}
.f{width:390px;height:844px;margin:24px auto;border:0;border-radius:28px;box-shadow:0 0 0 10px #111;display:block;background:#fff}</style></head>
<body><iframe class="f" src="/?lang=${lang}"></iframe></body></html>`;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    let res;
    if (url.pathname === "/__phone") {
      const l = ["ar", "fa", "en"].includes(url.searchParams.get("lang")) ? url.searchParams.get("lang") : "ar";
      res = new Response(PHONE(l), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    } else if (url.pathname.startsWith("/api/")) {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res = new Response(JSON.stringify({ error: "preview_read_only" }), { status: 403, headers: { "content-type": "application/json" } });
      } else {
        const r = await fetch(LIVE + url.pathname + url.search, { headers: { accept: req.headers.get("accept") || "*/*" } });
        res = new Response(r.body, r);
      }
    } else if ((url.pathname === "/" || url.pathname === "/index.html") && (req.method === "GET" || req.method === "HEAD")) {
      try { res = await homePage(req, env, url); } catch (e) { res = await env.ASSETS.fetch(req); }
      // keep preview visits out of the live site's analytics
      res = new HTMLRewriter().on('script[src*="cloudflareinsights"]', { element(e) { e.remove(); } }).transform(res);
    } else {
      res = await env.ASSETS.fetch(req);
    }
    res = new Response(res.body, res);
    res.headers.set("x-robots-tag", "noindex, nofollow");
    return res;
  }
};
