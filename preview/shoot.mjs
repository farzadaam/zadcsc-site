// Screenshots of the home page in each language, phone and desktop.
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const OUT = process.argv[2] || "shots";
await mkdir(OUT, { recursive: true });
const b = await chromium.launch();
const views = [
  { n: "phone", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  { n: "desktop", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
];
for (const v of views) {
  for (const lang of ["ar", "fa", "en"]) {
    const ctx = await b.newContext({ viewport: v.viewport, deviceScaleFactor: v.deviceScaleFactor, isMobile: !!v.isMobile, hasTouch: !!v.hasTouch });
    const p = await ctx.newPage();
    p.on("pageerror", e => console.log(`[${v.n}/${lang}] page error:`, e.message));
    await p.route(/cloudflareinsights|instagram\.com\/embed/, r => r.abort());
    await p.goto(`http://localhost:8080/?lang=${lang}`, { waitUntil: "networkidle" }).catch(() => {});
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/${v.n}-${lang}-top.png` });
    await p.screenshot({ path: `${OUT}/${v.n}-${lang}-full.png`, fullPage: true });
    if (lang === "ar") {
      await p.fill("#qsHome", "235/45R18").catch(() => {});
      await p.waitForTimeout(600);
      await p.screenshot({ path: `${OUT}/${v.n}-${lang}-search.png` });
      const n = await p.$$eval("#featGrid .pc", els => els.length).catch(() => -1);
      console.log(`[${v.n}/${lang}] featured cards: ${n}`);
    }
    await ctx.close();
  }
}
await b.close();
