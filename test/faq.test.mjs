// node --test test/*.test.mjs  (no packages needed)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { faqPage, faqLd, faqLangOf, priceLines, FAQ_PATHS, PH } from "../src/faq.js";
import { shopLd, HOURS } from "../src/shop.js";

const TYRES = [
  { id: 528, brand: "Bridgestone", pattern: "Turanza ER33", size: "235/45R18", price: 65, offer: null },
  { id: 527, brand: "Nexen", pattern: "N'FERA Supreme", size: "235/45R18", price: 43, offer: "3+1" },
  { id: 805, brand: "MatraX", pattern: "DOMEC", size: "265/55R20", price: 62.5, offer: null },
];
const ldBlocks = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const visible = html => html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");

test("FAQ paths: one page per language, nothing else matches", () => {
  assert.equal(faqLangOf("/faq"), "ar");
  assert.equal(faqLangOf("/faq/"), "ar");
  assert.equal(faqLangOf("/en/faq"), "en");
  assert.equal(faqLangOf("/fa/faq"), "fa");
  for (const p of ["/", "/build", "/faqx", "/de/faq", "/api/faq", "/faq/../admin"]) assert.equal(faqLangOf(p), null, p);
});

test("every language has the same 12 questions, with real text", () => {
  for (const l of ["ar", "en", "fa"]) {
    const html = faqPage(l, TYRES);
    assert.equal((html.match(/<section class="q">/g) || []).length, 12, l);
    assert.ok(html.includes(`<html lang="${l}" dir="${l === "en" ? "ltr" : "rtl"}">`), l);
    assert.ok(html.includes(`<link rel="canonical" href="https://zadcsc.com${FAQ_PATHS[l]}">`), l);
    for (const x of ["ar", "en", "fa", "x-default"]) assert.ok(html.includes(`hreflang="${x}"`), l + x);
    assert.ok(!/undefined|null|NaN|\{[A-Z]+\}/.test(visible(html)), l);
  }
});

test("prices come only from the site's tyre list, with fitting + balancing wording", () => {
  const ar = faqPage("ar", TYRES);
  assert.ok(ar.includes("43.000") && ar.includes("65.000") && ar.includes("62.500"));
  assert.ok(ar.includes("ترصيص الإطار") && ar.includes("(ضبط الميزان غير مشمول)"));
  // "الميزان" (alignment in Oman) is never used for balancing: every mention is "ضبط الميزان"
  assert.equal((visible(ar).match(/الميزان/g) || []).length, (visible(ar).match(/ضبط الميزان/g) || []).length);
  assert.ok(ar.indexOf("عرض 3+1") > 0); // the Nexen has the 3+1 offer
  assert.ok(faqPage("fa", TYRES).includes("۴۳.۰۰۰"));
  // no tyres (or the database is down): no price at all, a pointer to the tyre pages instead
  const none = faqPage("en", []);
  assert.ok(!/\d+\.\d{3}/.test(visible(none)));
  assert.ok(none.includes("Prices are shown on each tyre"));
  // unpriced or broken rows never show
  assert.deepEqual(priceLines([{ size: "1/1R1", price: 0 }, { price: 9 }, null, ...TYRES]).map(l => l.price), ["43.000", "65.000", "62.500"]);
});

test("structured data: shop + FAQPage parse, match the visible answers, carry no placeholder", () => {
  for (const l of ["ar", "en", "fa"]) {
    const [shop, faq] = ldBlocks(faqPage(l, TYRES));
    assert.deepEqual(shop, shopLd());
    assert.equal(faq["@type"], "FAQPage");
    for (const q of faq.mainEntity) {
      assert.ok(q.name && q.acceptedAnswer.text.length > 20, q.name);
      assert.ok(!/\[|waiting|بانتظار|منتظر|\{[A-Z]+\}/.test(q.acceptedAnswer.text), q.acceptedAnswer.text);
    }
    // questions whose answer still waits on Zaad (payment, oil price) stay out until he answers
    const waiting = ["pay", "oil"].filter(k => !PH[k][l]).length;
    assert.equal(faq.mainEntity.length, 12 - waiting, l);
  }
  assert.ok(JSON.stringify(faqLd("ar", TYRES)).includes("43.000"));
  // Zaad's answers are in: no orange placeholder box left on any page
  for (const l of ["ar", "en", "fa"]) assert.ok(!faqPage(l, TYRES).includes('class="ph"'), l);
});

test("shop data: hours as Zaad gave them, address, phone, map", () => {
  const s = shopLd();
  assert.deepEqual(s["@type"], ["TireShop", "AutoRepair"]);
  assert.equal(s.telephone, "+96896569646");
  assert.equal(s.hasMap, "https://maps.app.goo.gl/rAVxtum4hyQSAJ4B7");
  assert.match(s.address.streetAddress, /صناعية صحلنوت/);
  assert.deepEqual(s.openingHoursSpecification.map(h => [h.dayOfWeek.length, h.opens, h.closes]), [[6, "09:00", "23:30"], [1, "17:00", "23:30"]]);
  assert.equal(HOURS[1].days[0], "Friday");
  for (const l of ["ar", "en", "fa"]) assert.ok(PH.hours[l], l);
});

test("home page carries the same shop data and links to the FAQ", () => {
  const home = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  assert.deepEqual(ldBlocks(home)[0], shopLd());
  assert.ok(home.includes('<a href="/faq" id="faqLink">'));
  const sm = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  for (const p of ["/faq", "/en/faq", "/fa/faq", "/build"]) assert.ok(sm.includes(`<loc>https://zadcsc.com${p}</loc>`), p);
  const wr = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  for (const p of ["/faq", "/en/faq", "/fa/faq"]) assert.ok(wr.includes(`"${p}"`), p);
});

test("safety: text that looks like HTML can't break the page or the JSON", () => {
  const evil = [{ size: "235/45R18", price: 10, brand: "<script>alert(1)</script>", pattern: "</script><b>x" }];
  const html = faqPage("en", evil);
  assert.ok(!html.includes("<script>alert(1)"));
  assert.ok(!html.includes("</script><b>x"));
  assert.equal(ldBlocks(html).length, 2); // both JSON blocks still parse
  assert.ok(!/href="javascript:/i.test(html));
  for (const m of html.matchAll(/href="([^"]+)"/g)) assert.ok(/^(https:\/\/|\/|tel:\+968)/.test(m[1]), m[1]);
});
