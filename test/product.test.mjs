// Product page and /build look (Jan 2027): real-only tags, big price, quantity quote, WhatsApp order text.
// node --test test/*.mjs  (no packages needed)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const buildJs = readFileSync(new URL("../public/build.js", import.meta.url), "utf8");
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const TX = { tag_3p1: "3+1", in_stock: "in stock", tag_war: n => `${n}y`, wa_order: "ORDER", wa_ask: "ASK", qty_l: "Qty", u_tire: "tyre", omr_s: "OMR", free_w: "free", x_bal: "Balancing", x_incl: "included", opt_extras: "Extras", x_al: "Alignment", x_tp: "TPMS", x_req: "on request", total_w: "Total" };
const t = k => TX[k] ?? k;

const helpers = cut(html, "function warYears(", "let SHOWN=");
const waSrc = cut(html, "function tyreWa(", "function renderBar(");
const mk = new Function("esc", "t", "sizeOf", "ITEM", helpers + waSrc + "; return {warYears,tagRow,tyreQuote,tyreWa};");

test("tags come only from real data: 3+1 offer, in stock, warranty years", () => {
  const H = mk(esc, t, x => x.sizeText, { q: 4 });
  assert.equal(H.tagRow({ offer: "", out: 1, warranty: "" }, false), "");
  const full = H.tagRow({ offer: "3+1", out: 0, warranty: "5 years (Bahwan)" }, false);
  assert.match(full, /3\+1/); assert.match(full, /in stock/); assert.match(full, /5y/);
  const card = H.tagRow({ offer: "3+1", out: 0, warranty: "5 years" }, true);
  assert.match(card, /3\+1/); assert.doesNotMatch(card, /in stock|5y/);
  assert.equal(H.warYears("no warranty"), 0);
  assert.equal(H.warYears("3 Years"), 3);
});

test("no made-up 'best seller' tag or rating anywhere", () => {
  for (const src of [html, buildJs]) assert.doesNotMatch(src, /پرفروش|الأكثر مبيع|best ?seller|bestseller/i);
  // the rating next to the price shows only when the tyre has real reviews
  const main = cut(html, "function tireMain(", "function tyreWa(");
  assert.match(main, /<span class="rt2" id="rtp" hidden><\/span>/);
  assert.doesNotMatch(main, /x\.(reviews|rating)/); // the stored counts aren't real reviews
  assert.doesNotMatch(html.slice(html.indexOf("function card(x){"), html.indexOf("function card(x){") + 2500), /x\.reviews/);
  assert.doesNotMatch(main, /google/i);
});

test("quantity quote: 3+1 gives every 4th tyre free, unpriced tyre totals 0", () => {
  const H = mk(esc, t, x => x.sizeText, { q: 4 });
  assert.deepEqual(H.tyreQuote({ price: 77, offer: "3+1" }, 4), { p: 77, free: 1, total: 231 });
  assert.deepEqual(H.tyreQuote({ price: 77, offer: "3+1" }, 8), { p: 77, free: 2, total: 462 });
  assert.deepEqual(H.tyreQuote({ price: 43 }, 2), { p: 43, free: 0, total: 86 });
  assert.deepEqual(H.tyreQuote({ price: 62.5 }, 3), { p: 62.5, free: 0, total: 187.5 });
  assert.deepEqual(H.tyreQuote({ price: null }, 4), { p: 0, free: 0, total: 0 });
});

test("WhatsApp order text from the bottom bar carries tyre, quantity, free tyre, extras and total", () => {
  const x = { id: 806, brand: "Continental", pattern: "PremiumContact 6", sizeText: "285/50R20", price: 77, offer: "3+1" };
  const txt = mk(esc, t, y => y.sizeText, { q: 4, al: true, tp: false }).tyreWa(x);
  assert.deepEqual(txt.split("\n"), ["ORDER", "", "Continental PremiumContact 6 — 285/50R20", "Qty: 4 tyre", "4 × 77.000 OMR", "3+1: 1 free", "Balancing: included", "Extras: Alignment (on request)", "Total: 231.000 OMR + Extras", "", "zadcsc.com/#/tire/806"]);
  const ask = mk(esc, t, y => y.sizeText, { q: 2, al: false, tp: false }).tyreWa({ id: "7<x>", brand: "Sunny", pattern: "", sizeText: "205/55R16", price: 0 });
  assert.equal(ask.split("\n")[0], "ASK");
  assert.doesNotMatch(ask, /Total|OMR/);
  assert.match(ask, /#\/tire\/NaN$/); // a non-numeric id never reaches the link
});

test("tyre page output is escaped: brand, pattern and links from the data can't add markup", () => {
  const main = cut(html, "function tireMain(", "function tyreWa(");
  assert.doesNotMatch(main, /\$\{(x|y)\.(brand|pattern|sizeText|warranty|desc)\}/);
  assert.doesNotMatch(main, /href="#\/tire\/\$\{y\.id\}"/);
  const bar = cut(html, "function renderBar(", "function renderItem(");
  assert.match(bar, /href="\$\{waURL\(/);
});

test("/build: size drop-downs became one-tap chips, quantity sits in the bottom bar", () => {
  assert.doesNotMatch(buildJs, /<select/);
  assert.match(buildJs, /data-\$\{key\}=/);
  assert.match(buildJs, /\$\("#qseg"\)\.addEventListener\("click"/);
  const html2 = readFileSync(new URL("../public/build.html", import.meta.url), "utf8");
  assert.match(html2, /id="qseg"/);
  const vt = cut(buildJs, "function vTyre()", "function vExtras()");
  assert.doesNotMatch(vt, /\$\{x\.(brand|pattern|warranty)\}/);
});
