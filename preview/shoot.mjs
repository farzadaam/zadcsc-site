// Screenshots + checks for the tyre builder (branch only). Walks the whole flow on a phone in ar and fa.
import { chromium } from "playwright";
import { mkdir, writeFile, rm } from "node:fs/promises";

const OUT = process.argv[2] || "shots";
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const U = "http://localhost:8080";
const b = await chromium.launch();
const report = { errors: [], checks: [], wa: {} };

async function page(w, h, mobile) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, locale: "ar-OM", timezoneId: "Asia/Muscat" });
  const p = await ctx.newPage();
  p.on("pageerror", e => report.errors.push(`${w}: ${e.message}`));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) report.errors.push(`${w} console: ${m.text()}`); });
  p.on("requestfailed", r => { const u = r.url(); if (!/cloudflareinsights|instagram|google/.test(u)) report.errors.push(`${w} failed: ${u}`); });
  await p.route(/cloudflareinsights|instagram\.com\/embed|google\.com\/maps/, r => r.abort());
  await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  return { ctx, p };
}
const check = async (p, tag) => report.checks.push({ tag, ...(await p.evaluate(() => ({
  overflowX: document.documentElement.scrollWidth - innerWidth,
  cls: Math.round(window.__cls * 1000) / 1000,
  lang: document.documentElement.lang, dir: document.documentElement.dir,
  rubik: [...document.fonts].some(f => f.family.replace(/"/g, "") === "Rubik" && f.status === "loaded"),
  next: document.querySelector("#next")?.textContent, total: document.querySelector("#totV")?.textContent,
}))) });
const shot = async (p, name, full) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: !!full }); };
const tap = async (p, sel) => { await p.click(sel, { timeout: 4000 }).catch(e => report.errors.push(`click ${sel}: ${e.message.split("\n")[0]}`)); await p.waitForTimeout(350); };

for (const lang of ["ar", "fa", "en"]) {
  const { ctx, p } = await page(390, 844, true);
  const t0 = Date.now();
  await p.goto(`${U}/build?lang=${lang}`, { waitUntil: "networkidle" }).catch(() => {});
  report.checks.push({ tag: `${lang}-load-ms`, ms: Date.now() - t0 });
  await p.waitForSelector(".cars .card, .empty", { timeout: 8000 }).catch(() => {});
  if (lang !== "en") await shot(p, `phone-${lang}-1-car`);
  await check(p, `${lang}-car`);
  // pick Toyota Land Cruiser (the older one fits 285/50R20 with the 3+1 offer) or the first car
  const lc = await p.$$eval(".cars .card", els => els.findIndex(e => /Land Cruiser/.test(e.textContent) && /285\/50R20/.test(e.textContent)));
  await tap(p, lc >= 0 ? `.cars .card:nth-child(${lc + 1})` : ".cars .card");
  if (lang !== "en") await shot(p, `phone-${lang}-2-size`);
  await check(p, `${lang}-size`);
  await tap(p, ".sizes .card.on, .sizes .card");
  await p.waitForTimeout(400);
  if (lang !== "en") await shot(p, `phone-${lang}-3-tyres`);
  await tap(p, ".tyres .ty");
  await p.waitForTimeout(500);
  if (lang !== "en") { await p.evaluate(() => scrollTo(0, 0)); await shot(p, `phone-${lang}-3b-tyre-picked`); }
  await check(p, `${lang}-tyre`);
  await tap(p, "#next");
  await tap(p, '.qty [data-qty="4"]');
  await tap(p, '[data-x="align"]');
  await tap(p, '[data-x="tpms"]');
  if (lang !== "en") { await shot(p, `phone-${lang}-4-extras`); await shot(p, `phone-${lang}-4-extras-full`, true); }
  await check(p, `${lang}-extras`);
  await tap(p, "#next");
  if (lang !== "en") { await shot(p, `phone-${lang}-5-summary`); await shot(p, `phone-${lang}-5-summary-full`, true); }
  await check(p, `${lang}-summary`);
  const href = await p.$eval("#waBtn", a => a.href).catch(() => "");
  report.wa[lang] = href ? new URL(href).searchParams.get("text") : null;
  report.checks.push({ tag: `${lang}-wa-host`, ok: href.startsWith("https://wa.me/96896569646?") });
  await ctx.close();
}
// straight to a size (?size=) and "I know my size"
{
  const { ctx, p } = await page(360, 740, true);
  await p.goto(`${U}/build?lang=ar`, { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForSelector(".cars .card", { timeout: 8000 }).catch(() => {});
  await tap(p, "[data-skip]");
  await shot(p, "phone360-ar-all-sizes");
  await check(p, "360-ar-all-sizes");
  await tap(p, '[data-size="235/45R18"]');
  await shot(p, "phone360-ar-235-45R18-tyres", true);
  report.checks.push({ tag: "235/45R18 tyres", n: await p.$$eval(".tyres .ty", l => l.length) });
  await ctx.close();
}
// desktop
{
  const { ctx, p } = await page(1440, 900, false);
  await p.goto(`${U}/build?lang=ar&size=285/50R20`, { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForSelector(".tyres .ty", { timeout: 8000 }).catch(() => {});
  await tap(p, ".tyres .ty");
  await tap(p, "#next");
  await tap(p, '[data-x="align"]');
  await shot(p, "desktop-ar-extras");
  await check(p, "desktop-ar-extras");
  await ctx.close();
}
// home page link to the builder
for (const lang of ["ar", "fa"]) {
  const { ctx, p } = await page(390, 844, true);
  await p.goto(`${U}/?lang=${lang}`, { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForTimeout(1200);
  await p.$eval("#buildLink", el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 420, behavior: "instant" })).catch(() => {});
  await shot(p, `phone-${lang}-home-link`);
  report.checks.push({ tag: `${lang}-home-link`, href: await p.$eval("#buildLink", a => a.getAttribute("href")).catch(() => null), text: await p.$eval("#buildLink", a => a.textContent).catch(() => null) });
  await check(p, `${lang}-home`);
  await ctx.close();
}
await b.close();
await writeFile(`${OUT}/report.json`, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
