// Phone screenshots of the FAQ pages and the home footer link (review only).
import { chromium } from "playwright";
import { mkdir, writeFile, rm } from "node:fs/promises";

const OUT = process.argv[2] || "preview/shots";
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const U = "http://localhost:8080";
const b = await chromium.launch();
const report = { errors: [], checks: [] };
for (const [lang, path] of [["ar", "/faq"], ["fa", "/fa/faq"], ["en", "/en/faq"]]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  p.on("pageerror", e => report.errors.push(`${lang}: ${e.message}`));
  await p.route(/cloudflareinsights/, r => r.abort());
  await p.goto(U + path, { waitUntil: "networkidle" });
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${OUT}/${lang}-faq-top.png` });
  await p.evaluate(() => { const e = document.querySelector(".prices"); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 200); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/${lang}-faq-prices.png` });
  await p.screenshot({ path: `${OUT}/${lang}-faq-full.png`, fullPage: true });
  report.checks.push({ lang, ...(await p.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth - innerWidth,
    questions: document.querySelectorAll("section.q").length,
    prices: [...document.querySelectorAll(".prices li")].map(li => li.innerText.replace(/\s+/g, " ")),
    placeholders: [...document.querySelectorAll("mark.ph")].map(m => m.innerText),
    ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { const j = JSON.parse(s.textContent); return j["@type"] + (j.mainEntity ? ":" + j.mainEntity.length : ""); } catch (e) { return "BAD " + e.message; } }),
  }))) });
  await ctx.close();
}
// home page footer shows the FAQ link in each language
for (const lang of ["ar", "en"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  p.on("pageerror", e => report.errors.push(`home ${lang}: ${e.message}`));
  await p.route(/cloudflareinsights|instagram\.com\/embed|google\.com\/maps/, r => r.abort());
  await p.goto(`${U}/?lang=${lang}`, { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForTimeout(1500);
  const fl = await p.$("#faqLink");
  if (fl) { await fl.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); }
  await p.screenshot({ path: `${OUT}/${lang}-home-footer.png` });
  report.checks.push({ lang, home: true, faqLink: fl ? await fl.evaluate(a => [a.getAttribute("href"), a.textContent]) : null });
  await ctx.close();
}
await b.close();
await writeFile(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
