// Phone screenshots + basic checks for the new product page and /build look.
// This branch is served on :8080, current live code (main) on :8081 for "before"; API is read-only from live.
import { chromium } from "playwright";
import { mkdir, writeFile, rm } from "node:fs/promises";

const OUT = process.argv[2] || "shots";
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const NEW = "http://localhost:8080", OLD = "http://localhost:8081";
const b = await chromium.launch();
const report = { errors: [], checks: [] };

async function page(w, h, mobile) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  p.on("pageerror", e => report.errors.push(`${w}: ${e.message}`));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) report.errors.push(`${w} console: ${m.text()}`); });
  await p.route(/cloudflareinsights|instagram\.com\/embed|google\.com\/maps|wa\.me/, r => r.abort());
  return { ctx, p };
}
const wait = (p, ms) => p.waitForTimeout(ms);
async function go(p, url, ms = 1500) { await p.goto(url, { waitUntil: "networkidle" }).catch(() => {}); await wait(p, ms); }
const top = p => p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; scrollTo({ top: 0, behavior: "instant" }); });
const shot = (p, name, full = false) => p.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
async function check(p, tag) {
  report.checks.push({ tag, ...(await p.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth - innerWidth,
    bar: (() => { const e = document.querySelector("#bbar .go, .bar"); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height), vh: innerHeight }; })(),
    waHref: (document.querySelector("#bbar .go") || {}).href || null,
    fakeTag: /پرفروش|الأكثر مبيع|best ?seller/i.test(document.body.innerText),
    ratingShown: !!document.querySelector(".rt2"),
  }))) });
}

for (const lang of ["fa", "ar", "en"]) {
  const { ctx, p } = await page(390, 844, true);
  // tyre list: tags + big price by the name
  await go(p, `${NEW}/?lang=${lang}#/tires`, 1200);
  await p.fill("#fq", "235/45R18").catch(() => {});
  await p.$eval("#fq", el => el.dispatchEvent(new Event("input", { bubbles: true }))).catch(() => {});
  await wait(p, 800);
  await p.$eval("#tireGrid .pc", el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 76, behavior: "instant" })).catch(() => {});
  await wait(p, 500);
  await shot(p, `${lang}-1-list`);
  // product page, priced with 3+1 (Continental 285/50R20) and priced 235/45R18 (Bridgestone)
  for (const [id, nm] of [[806, "conti"], [528, "bridgestone"]]) {
    if (lang === "en" && nm === "bridgestone") continue;
    await go(p, `${NEW}/?lang=${lang}#/tire/${id}`, 1500); await top(p); await wait(p, 300);
    await shot(p, `${lang}-2-product-${nm}`);
    await check(p, `${lang}-product-${id}`);
    if (nm === "conti" && lang !== "en") {
      await p.evaluate(() => scrollTo({ top: innerHeight * 0.75, behavior: "instant" })); await wait(p, 300);
      await shot(p, `${lang}-3-product-${nm}-options`);
      await p.click("[data-qp='2']").catch(() => {}); await wait(p, 400);
      await p.click("[data-ix='al']").catch(() => {}); await wait(p, 400);
      await shot(p, `${lang}-4-product-${nm}-qty2-alignment`);
      await check(p, `${lang}-product-${id}-qty2`);
      await top(p); await shot(p, `${lang}-2-product-${nm}-full`, true);
    }
  }
  // an unpriced tyre: "ask for price" in the bar, no price, no rating
  const uid = await p.evaluate(() => (TIRES.find(x => !(+x.price > 0) && !x.out && (x.images || []).length) || TIRES.find(x => !(+x.price > 0)) || {}).id);
  if (uid && lang !== "en") { await go(p, `${NEW}/?lang=${lang}#/tire/${uid}`, 1400); await top(p); await shot(p, `${lang}-5-product-unpriced`); await check(p, `${lang}-product-unpriced-${uid}`); }
  // before: same page on the live code
  if (lang !== "en") { await go(p, `${OLD}/?lang=${lang}#/tire/806`, 1500); await top(p); await shot(p, `${lang}-0-before-product-conti`); }

  // /build
  await go(p, `${NEW}/build?lang=${lang}`, 1800);
  await shot(p, `${lang}-6-build-car`);
  await p.click("[data-skip]").catch(() => {}); await wait(p, 600);
  for (const [k, v] of [["pw", "235"], ["pp", "45"], ["pr", "18"]]) { await p.click(`[data-${k}="${v}"]`).catch(() => {}); await wait(p, 350); }
  await top(p); await shot(p, `${lang}-7-build-size-chips`);
  await check(p, `${lang}-build-size`);
  await p.click(`[data-size="235/45R18"]`).catch(() => {}); await wait(p, 900);
  await top(p); await shot(p, `${lang}-8-build-tyres`);
  await p.click("[data-tyre]").catch(() => {}); await wait(p, 600);
  await shot(p, `${lang}-9-build-tyre-picked`);
  await check(p, `${lang}-build-tyre`);
  if (lang !== "en") await shot(p, `${lang}-8-build-tyres-full`, true);
  await p.click("#next").catch(() => {}); await wait(p, 900);
  await top(p); await shot(p, `${lang}-10-build-extras`);
  await p.click("#qseg [data-qty='2']").catch(() => {}); await wait(p, 400);
  await p.click("[data-x='align']").catch(() => {}); await wait(p, 400);
  await shot(p, `${lang}-11-build-extras-qty2`);
  await check(p, `${lang}-build-extras`);
  report.checks.push({ tag: `${lang}-build-total`, total: await p.$eval("#totV", e => e.innerText).catch(() => null), label: await p.$eval("#totL", e => e.innerText).catch(() => null) });
  await p.click("#next").catch(() => {}); await wait(p, 900);
  await top(p); await shot(p, `${lang}-12-build-summary`);
  await ctx.close();
}
// small phone + desktop
{
  const { ctx, p } = await page(360, 740, true);
  await go(p, `${NEW}/?lang=ar#/tire/806`, 1500); await top(p); await shot(p, "ar-360-product"); await check(p, "ar-360-product");
  await go(p, `${NEW}/build?lang=ar`, 1500); await p.click("[data-skip]").catch(() => {}); await wait(p, 500);
  await p.click(`[data-size="285/50R20"]`).catch(() => {}); await wait(p, 800);
  await p.click("[data-tyre]").catch(() => {}); await wait(p, 500); await shot(p, "ar-360-build-tyre"); await check(p, "ar-360-build-tyre");
  await ctx.close();
}
{
  const { ctx, p } = await page(1440, 900, false);
  await go(p, `${NEW}/?lang=ar#/tire/806`, 1500); await top(p); await shot(p, "desktop-ar-product"); await check(p, "desktop-ar-product");
  await go(p, `${NEW}/build?lang=ar`, 1500); await p.click("[data-skip]").catch(() => {}); await wait(p, 500);
  await p.click(`[data-size="235/45R18"]`).catch(() => {}); await wait(p, 800); await p.click("[data-tyre]").catch(() => {}); await wait(p, 500);
  await shot(p, "desktop-ar-build-tyres"); await check(p, "desktop-ar-build");
  await ctx.close();
}
await b.close();
await writeFile(`${OUT}/report.json`, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
