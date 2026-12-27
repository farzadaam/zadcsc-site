// Screenshots + basic checks for the brand redesign (this branch, served locally, API read-only from live).
import { chromium } from "playwright";
import { mkdir, writeFile, rm } from "node:fs/promises";

const OUT = process.argv[2] || "shots";
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const URL0 = "http://localhost:8080";
const b = await chromium.launch();
const report = { errors: [], checks: [] };

async function page(w, h, mobile) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  p.on("pageerror", e => report.errors.push(`${w}: ${e.message}`));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) report.errors.push(`${w} console: ${m.text()}`); });
  p.on("requestfailed", r => { const u = r.url(); if (!/cloudflareinsights|instagram|google/.test(u)) report.errors.push(`${w} failed: ${u}`); });
  await p.route(/cloudflareinsights|instagram\.com\/embed|google\.com\/maps/, r => r.abort());
  await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  return { ctx, p };
}
async function check(p, tag) {
  const r = await p.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth - innerWidth,
    cls: Math.round(window.__cls * 1000) / 1000,
    font: getComputedStyle(document.body).fontFamily,
    rubikLoaded: [...document.fonts].filter(f => f.family.replace(/"/g, "") === "Rubik" && f.status === "loaded").map(f => f.weight),
  }));
  report.checks.push({ tag, ...r });
}
async function go(p, path, wait = 1500) {
  await p.goto(URL0 + path, { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForTimeout(wait);
}
const top = p => p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; scrollTo({ top: 0, behavior: "instant" }); });

// phone 390
for (const lang of ["fa", "ar", "en"]) {
  const { ctx, p } = await page(390, 844, true);
  await go(p, `/?lang=${lang}`);
  await p.screenshot({ path: `${OUT}/phone-${lang}-home-top.png` });
  await check(p, `phone-${lang}-home`);
  if (lang !== "en") await p.screenshot({ path: `${OUT}/phone-${lang}-home-full.png`, fullPage: true });
  await go(p, `/?lang=${lang}#/tires`, 1200);
  await p.fill("#fq", "235/45R18").catch(() => {});
  await p.$eval("#fq", el => el.dispatchEvent(new Event("input", { bubbles: true }))).catch(() => {});
  await p.waitForTimeout(800);
  await p.$eval("#tireGrid .pc", el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 76, behavior: "instant" })).catch(() => {});
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${OUT}/phone-${lang}-list-235-45R18.png` });
  report.checks.push({ tag: `phone-${lang}-list`, results: await p.$$eval("#tireGrid .pc", l => l.length), firstCardH: await p.$eval("#tireGrid .pc", el => Math.round(el.getBoundingClientRect().height)).catch(() => 0) });
  await check(p, `phone-${lang}-list`);
  if (lang !== "en") {
    await p.click("#tireGrid .pc [data-open]").catch(() => {});
    await p.waitForTimeout(1200);
    await top(p); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/phone-${lang}-details.png` });
    await p.screenshot({ path: `${OUT}/phone-${lang}-details-full.png`, fullPage: true });
    await check(p, `phone-${lang}-details`);
  }
  if (lang === "fa") {
    for (const r of ["car", "contact", "booking", "account", "news", "oils", "brands", "services"]) {
      await go(p, `/?lang=fa#/${r}`, 1000); await top(p); await p.waitForTimeout(200);
      await p.screenshot({ path: `${OUT}/extra-phone-fa-${r}.png` });
      await check(p, `phone-fa-${r}`);
    }
    await go(p, `/?lang=fa#/tires`, 1000);
    await p.click("#tireGrid [data-add]").catch(() => {});
    await p.waitForTimeout(400);
    await p.click("#cartOpen").catch(() => {});
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/extra-phone-fa-cart.png` });
    await go(p, `/?lang=fa#/news`, 1000);
    await p.click("#newsGrid .ac").catch(() => {});
    await p.waitForTimeout(800); await top(p);
    await p.screenshot({ path: `${OUT}/extra-phone-fa-article.png` });
    await go(p, `/?lang=fa`, 1000);
    await p.fill("#qsHome", "لندکروزر").catch(() => {});
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/extra-phone-fa-quicksearch.png` });
  }
  await ctx.close();
}
// phone 360 width check
{
  const { ctx, p } = await page(360, 740, true);
  await go(p, `/?lang=fa`);
  await p.screenshot({ path: `${OUT}/extra-phone360-fa-home.png` });
  await check(p, "phone360-fa-home");
  await ctx.close();
}
// desktop
for (const lang of ["ar", "en"]) {
  const { ctx, p } = await page(1440, 900, false);
  await go(p, `/?lang=${lang}`);
  await p.screenshot({ path: `${OUT}/desktop-${lang}-home.png` });
  await check(p, `desktop-${lang}-home`);
  if (lang === "ar") {
    await p.screenshot({ path: `${OUT}/desktop-ar-home-full.png`, fullPage: true });
    await go(p, `/?lang=ar#/tires`, 1200);
    await p.fill("#fq", "235/45R18").catch(() => {});
    await p.$eval("#fq", el => el.dispatchEvent(new Event("input", { bubbles: true }))).catch(() => {});
    await p.waitForTimeout(800);
    await p.screenshot({ path: `${OUT}/extra-desktop-ar-list.png` });
    await p.click("#tireGrid .pc [data-open]").catch(() => {});
    await p.waitForTimeout(1200); await top(p);
    await p.screenshot({ path: `${OUT}/extra-desktop-ar-details.png` });
  }
  await ctx.close();
}
await b.close();
await writeFile(`${OUT}/report.json`, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
