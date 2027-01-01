// node --test test/  (no packages needed)
import test from "node:test";
import assert from "node:assert/strict";
import { builderData, sizeKey, safeImg } from "../src/builder.js";
import { quote, waText, waURL, esc, thumbOf, pickLang, money } from "../public/build-core.js";

const T = [
  { id: 527, brand: "Nexen", pattern: "N'FERA Supreme", sizeText: "235/45R18", price: 43, in_stock: 1, images: '["/tyres/nexen-1.jpg"]', origin: "KR", warranty: "3 Years" },
  { id: 528, brand: "Bridgestone", pattern: "Turanza ER33", sizeText: "235/45ZR18", price: 65, in_stock: 1, images: "[]" },
  { id: 806, brand: "Continental", pattern: "PremiumContact 6", sizeText: "285/50R20", price: 77, offer: "3+1", in_stock: 1, images: '["javascript:alert(1)","/tyres/conti-1.jpg"]' },
  { id: 1, brand: "NoPrice", pattern: "X", sizeText: "265/65R18", price: null, in_stock: 1 },
  { id: 2, brand: "Gone", pattern: "Y", sizeText: "265/65R18", price: 50, in_stock: 0 },
  { id: 3, brand: "<img src=x onerror=1>", pattern: "Z", sizeText: "bad size", price: 40 },
];
const F = [
  { make: "Toyota", model: "Camry", year_from: 2018, year_to: 2024, tire_sizes: '["235/45R18","235/40R19"]' },
  { make: "Toyota", model: "Camry", year_from: 2018, year_to: 2026, tire_sizes: '["215/55R17","235/45R18"]' },
  { make: "Toyota", model: "Land Cruiser", year_from: 2008, year_to: 2021, tire_sizes: '["285/60R18","285/50R20"]' },
  { make: "Toyota", model: "Land Cruiser", year_from: 2022, year_to: 2026, tire_sizes: '["265/65R18"]' },
  { make: "Kia", model: "Soul", year_from: 2014, year_to: 2026, tire_sizes: "not json" },
];
const inStock = t => +t.in_stock !== 0;

test("sizeKey normalises sizes", () => {
  assert.equal(sizeKey("235/45ZR18"), "235/45R18");
  assert.equal(sizeKey("235/45 R18 98W"), "235/45R18");
  assert.equal(sizeKey("LT265/70R17"), "265/70R17");
  assert.equal(sizeKey("bad"), null);
});

test("safeImg allows only site paths", () => {
  assert.equal(safeImg("/tyres/a-1.jpg"), "/tyres/a-1.jpg");
  assert.equal(safeImg("/api/media/12"), "/api/media/12");
  assert.equal(safeImg("/api/media/12x"), null);
  for (const bad of ["javascript:alert(1)", "https://evil.com/a.jpg", "//evil.com/a.jpg", "/tyres/../x.jpg", "/a.jpg\" onerror=\"x", "/a.svg"]) assert.equal(safeImg(bad), null, bad);
});

test("builderData keeps only priced, in-stock tyres with a real size", () => {
  const d = builderData(T, F, inStock);
  assert.deepEqual(d.tyres.map(x => x.id), [527, 528, 806]);
  assert.equal(d.tyres.find(x => x.id === 806).img, "/tyres/conti-1.jpg");
  assert.equal(d.tyres.find(x => x.id === 528).img, null);
  assert.equal(d.tyres.find(x => x.id === 806).offer, "3+1");
  assert.deepEqual(d.sizes, [{ size: "235/45R18", count: 2, from: 43 }, { size: "285/50R20", count: 1, from: 77 }]);
});

test("builderData lists every car generation, priced sizes in sizes and the rest in more, merging year ranges", () => {
  const d = builderData(T, F, inStock);
  assert.deepEqual(d.cars, [
    { make: "Toyota", model: "Camry", y1: 2018, y2: 2026, sizes: ["235/45R18"], more: ["215/55R17", "235/40R19"] },
    { make: "Toyota", model: "Land Cruiser", y1: 2008, y2: 2021, sizes: ["285/50R20"], more: ["285/60R18"] },
    { make: "Toyota", model: "Land Cruiser", y1: 2022, y2: 2026, sizes: [], more: ["265/65R18"] },
  ]);
});

test("builderData: Land Cruiser keeps its unpriced sizes in more, never a priced one, no bad sizes", () => {
  const fits = [{ make: "Toyota", model: "Land Cruiser", year_from: 2008, year_to: 2021, tire_sizes: '["285/60R18","285/50R20","275/65R17","junk",null]' }];
  const [lc] = builderData(T, fits, inStock).cars;
  assert.deepEqual(lc.sizes, ["285/50R20"]);
  assert.deepEqual(lc.more, ["275/65R17", "285/60R18"]);
});

test("builderData copes with empty input", () => {
  assert.deepEqual(builderData(null, null), { tyres: [], sizes: [], cars: [], known: [] });
});

test("quote: per tyre price, 3+1 offer, bad quantity falls back to 4", () => {
  assert.deepEqual(quote({ price: 65 }, 4), { qty: 4, free: 0, paid: 4, total: 260 });
  assert.deepEqual(quote({ price: 77, offer: "3+1" }, 4), { qty: 4, free: 1, paid: 3, total: 231 });
  assert.deepEqual(quote({ price: 77, offer: "3+1" }, 2), { qty: 2, free: 0, paid: 2, total: 154 });
  assert.equal(quote({ price: 62.5 }, 1).total, 62.5);
  assert.equal(quote({ price: 43 }, 3).qty, 4);
  assert.equal(quote(null, 4).total, 0);
  assert.equal(money(62.5), "62.500");
});

const TX = { wa_hi: "Hi", wa_car: "Car", wa_size: "Size", wa_tyre: "Tyre", wa_qty: "Qty", wa_extras: "Extras", wa_total: "Total", wa_extras_after: "extras price", wa_from: "from /build", free_line: "Free tyre", bal: "Balancing", included: "included", align: "Alignment", tpms: "TPMS", on_request: "on request", omr: "OMR", sep: ", " };

test("waText carries the whole order", () => {
  const m = waText({ car: "Toyota Land Cruiser 2008–2021", size: "285/50R20", tyre: { brand: "Continental", pattern: "PremiumContact 6", price: 77, offer: "3+1" }, qty: 4, align: true, tpms: true, tpmsN: 4 }, TX);
  for (const s of ["Toyota Land Cruiser", "285/50R20", "Continental PremiumContact 6", "4 × 77.000 OMR", "Free tyre (1)", "Balancing: included", "Alignment, TPMS × 4 (on request)", "Total: 231.000 OMR + extras price"]) assert.ok(m.includes(s), s);
  const plain = waText({ size: "235/45R18", tyre: { brand: "Toyo", pattern: "PXCR1", price: 53 }, qty: 2 }, TX);
  assert.ok(plain.includes("Total: 53") === false && plain.includes("Total: 106.000 OMR") && !plain.includes("Extras"));
});

test("waURL goes only to the shop number and encodes the text", () => {
  const u = waURL("a&b=c\n#x");
  assert.ok(u.startsWith("https://wa.me/96896569646?text="));
  assert.equal(new URL(u).searchParams.get("text"), "a&b=c\n#x");
});

test("esc and thumbOf", () => {
  assert.equal(esc(`<img src=x onerror="a">'`), "&lt;img src=x onerror=&quot;a&quot;&gt;&#39;");
  assert.equal(thumbOf("/tyres/toyo-1.jpg"), "/tyres/t/toyo-1.jpg");
  assert.equal(thumbOf("/api/media/5"), "/api/media/5");
  assert.equal(thumbOf(null), null);
});

test("pickLang follows the home page order", () => {
  assert.equal(pickLang("fa", "ar", ["en"], "Asia/Muscat"), "fa");
  assert.equal(pickLang(null, "en", ["ar"], "Asia/Muscat"), "en");
  assert.equal(pickLang(null, null, ["fa-IR"], "Asia/Muscat"), "fa");
  assert.equal(pickLang(null, null, ["en-US"], "Asia/Muscat"), "ar");
  assert.equal(pickLang(null, null, ["en-US"], "Asia/Tehran"), "fa");
  assert.equal(pickLang(null, null, ["ar-OM"], "Europe/London"), "ar");
  assert.equal(pickLang(null, null, ["de"], "Europe/Berlin"), "en");
  assert.equal(pickLang("xx", "yy", [], ""), "ar");
});
