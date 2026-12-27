// Compare layout shift (CLS) on first load: this branch (:8080) vs live main (:8081).
import { chromium } from "playwright";
import fs from "fs";
const out = process.argv[2] || "preview/shots";
const targets = { branch: "http://localhost:8080", main: "http://localhost:8081" };
const pages = [["fa-home", "/?lang=fa", "fa"], ["ar-home", "/?lang=ar", "ar"], ["ar-tires", "/?lang=ar#/tires", "ar"]];
const b = await chromium.launch();
const res = {};
for (const [name, base] of Object.entries(targets)) {
  for (const [pn, path, lang] of pages) {
    const vals = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: lang === "ar" ? "ar-OM" : "fa-IR" });
      const p = await ctx.newPage();
      await p.addInitScript((l) => { try { localStorage.setItem("lang", l); } catch (e) {} window.__cls = 0; window.__shifts = []; new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; window.__shifts.push({ v: Math.round(e.value * 1000) / 1000, t: Math.round(e.startTime), n: (e.sources || []).map(s => s.node ? (s.node.id || s.node.className || s.node.nodeName) : "?").slice(0, 3) }); } }).observe({ type: "layout-shift", buffered: true }); }, lang);
      await p.route(/google\.com\/maps|maps\.google|cloudflareinsights/, r => r.abort());
      await p.goto(base + path, { waitUntil: "networkidle" }).catch(() => {});
      await p.waitForTimeout(3000);
      vals.push(await p.evaluate(() => ({ cls: Math.round(window.__cls * 1000) / 1000, shifts: window.__shifts.slice(0, 8) })));
      await ctx.close();
    }
    res[`${name}:${pn}`] = vals;
  }
}
await b.close();
fs.writeFileSync(`${out}/cls.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, v.map(x => x.cls)])), null, 1));
