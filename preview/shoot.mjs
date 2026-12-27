// Phone screenshots of tyre cards, before (live main) and after (this branch).
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const OUT = process.argv[2] || "shots";
await mkdir(OUT, { recursive: true });
const b = await chromium.launch();
const sites = [{ n: "before", url: "http://localhost:8081" }, { n: "after", url: "http://localhost:8080" }];
const sizes = [{ n: "390", w: 390, h: 844 }, { n: "360", w: 360, h: 740 }];
const report = [];
async function cardInfo(p, sel) {
  return p.$eval(sel, el => { const r = el.getBoundingClientRect(); const im = el.querySelector(".img").getBoundingClientRect(); return { cardH: Math.round(r.height), imgW: Math.round(im.width), imgH: Math.round(im.height), vh: innerHeight }; }).catch(e => ({ err: String(e) }));
}
async function showCard(p, sel) {
  await p.$eval(sel, el => { document.documentElement.style.scrollBehavior = "auto"; scrollTo({ top: el.getBoundingClientRect().top + scrollY - 76, behavior: "instant" }); }).catch(() => {});
  await p.waitForTimeout(700);
}
for (const s of sites) for (const z of sizes) for (const lang of ["fa", "ar", "en"]) {
  if (z.n === "360" && lang !== "fa") continue;
  const ctx = await b.newContext({ viewport: { width: z.w, height: z.h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  p.on("pageerror", e => console.log(`[${s.n}/${lang}] page error:`, e.message));
  await p.route(/cloudflareinsights|instagram\.com\/embed|google\.com\/maps/, r => r.abort());
  const tag = `${s.n}-${z.n}-${lang}`;
  await p.goto(`${s.url}/?lang=${lang}`, { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForTimeout(1500);
  await showCard(p, "#featGrid .pc");
  await p.screenshot({ path: `${OUT}/${tag}-home.png` });
  report.push({ tag, where: "home", ...(await cardInfo(p, "#featGrid .pc")) });
  await p.goto(`${s.url}/?lang=${lang}#/tires`, { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForTimeout(1200);
  await p.fill("#fq", "235/45R18").catch(() => {});
  await p.$eval("#fq", el => el.dispatchEvent(new Event("input", { bubbles: true }))).catch(() => {});
  await p.waitForTimeout(800);
  await showCard(p, "#tireGrid .pc");
  await p.screenshot({ path: `${OUT}/${tag}-list.png` });
  report.push({ tag, where: "list", ...(await cardInfo(p, "#tireGrid .pc")) });
  if (z.n === "390" && lang !== "en") {
    await p.click("#tireGrid .pc [data-open]").catch(() => {});
    await p.waitForTimeout(1200);
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; scrollTo({ top: 0, behavior: "instant" }); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${tag}-detail.png` });
  }
  await ctx.close();
}
await b.close();
await writeFile(`${OUT}/report.json`, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report));
