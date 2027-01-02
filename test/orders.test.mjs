// node --test test/*.mjs — orders saved with server prices, the order page, and the WhatsApp code check
import test from "node:test";
import assert from "node:assert/strict";
import { setup, call, tokenOf, addTyre } from "./fake-d1.mjs";
import { waOrderText } from "../public/build-core.js";

const LINK = /^https:\/\/zadcsc\.com\/o\/([a-f0-9]{32})$/;
const tokenFrom = link => link.match(LINK)[1];

/* ---------------- /build orders ---------------- */
test("/build order: the server sets the price; the phone's price is ignored", async () => {
  const { DB, env } = setup();
  addTyre(DB, { id: 7, price: 77, offer: "3+1" });
  const r = await call(env, "/api/orders/build", { method: "POST", body: { tyre_id: 7, qty: 4, price: 1, total: 1, align: true, tpms: true, tpms_n: 4, car: "Toyota Land Cruiser 2008–2021", lang: "fa" } });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.ok(j.id > 0);
  assert.match(j.link, LINK);
  assert.equal(j.quote_total, 231, "3 paid × 77, the 4th free");
  const o = DB.raw.prepare("SELECT * FROM orders WHERE id=?").get(j.id);
  assert.equal(o.quote_total, 231);
  assert.equal(o.total, null, "the final amount stays the shop's to set");
  assert.deepEqual(JSON.parse(o.items), [{ id: 7, kind: "tyre", name: "Continental PremiumContact 6", size: "285/50R20", qty: 4, price: 77, free: 1 }]);
  assert.deepEqual(JSON.parse(o.extras), { align: true, tpms: true, tpms_n: 4 });
  assert.equal(o.vehicle, "Toyota Land Cruiser 2008–2021");
});

test("/build order: refused for a bad quantity, an unpriced tyre or one out of stock", async () => {
  const { DB, env } = setup();
  addTyre(DB, { id: 1, price: 50 });
  addTyre(DB, { id: 2, price: null });
  addTyre(DB, { id: 3, price: 60, in_stock: 0 });
  const post = b => call(env, "/api/orders/build", { method: "POST", body: b });
  assert.equal((await post({ tyre_id: 1, qty: 3 })).status, 400);
  assert.equal((await post({ tyre_id: 2, qty: 4 })).status, 400);
  assert.equal((await post({ tyre_id: 3, qty: 4 })).status, 400);
  assert.equal((await post({ tyre_id: 99, qty: 4 })).status, 400);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM orders").get().n, 0);
});

/* ---------------- the order page ---------------- */
test("order page shows the saved price, even after the tyre's price changes", async () => {
  const { DB, env } = setup();
  addTyre(DB, { id: 7, price: 65 });
  const j = await (await call(env, "/api/orders/build", { method: "POST", body: { tyre_id: 7, qty: 2, lang: "en" } })).json();
  DB.raw.prepare("UPDATE tires SET price=99 WHERE id=7").run();
  const r = await call(env, "/o/" + tokenFrom(j.link));
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /130\.000/);
  assert.match(html, /65\.000/);
  assert.doesNotMatch(html, /99\.000/);
  assert.match(html, new RegExp(`#${j.id}`));
  assert.equal(r.headers.get("cache-control"), "private, no-store");
  assert.match(r.headers.get("content-security-policy"), /script-src 'self'/);
  assert.equal(r.headers.get("referrer-policy"), "no-referrer");
  assert.match(r.headers.get("x-robots-tag"), /noindex/);
});

test("order page: no customer name or phone, the car text is escaped, languages work", async () => {
  const { DB, env } = setup();
  addTyre(DB, { id: 7, price: 65 });
  const j = await (await call(env, "/api/orders/build", { method: "POST", body: { tyre_id: 7, qty: 4, car: '<img src=x onerror=alert(1)>', name: "Secret Name", phone: "91234567", lang: "ar" } })).json();
  const tok = tokenFrom(j.link);
  const ar = await (await call(env, "/o/" + tok)).text();
  assert.doesNotMatch(ar, /<img src=x/);
  assert.match(ar, /&lt;img src=x/);
  assert.doesNotMatch(ar, /Secret Name|91234567/);
  assert.match(ar, /dir="rtl"/);
  assert.match(ar, /رقم الطلب|طلب/);
  const fa = await (await call(env, "/o/" + tok + "?lang=fa")).text();
  assert.match(fa, /سفارش/);
  const en = await (await call(env, "/o/" + tok + "?lang=en")).text();
  assert.match(en, /dir="ltr"/);
});

test("order page: a made-up or malformed link finds nothing", async () => {
  const { env } = setup();
  assert.equal((await call(env, "/o/" + "a".repeat(32))).status, 404);
  assert.equal((await call(env, "/o/1")).status, 404);
  assert.equal((await call(env, "/o/' OR 1=1 --")).status, 404);
});

/* ---------------- home-page cart and product page ---------------- */
test("cart order: names, sizes and prices come from the database, not the phone", async () => {
  const { DB, env } = setup();
  addTyre(DB, { id: 1, brand: "Toyo", pattern: "Proxes", sizeText: "235/45R18", width: "235", profile: "45", rim: "R18", price: 53, offer: "3+1" });
  addTyre(DB, { id: 2, brand: "Kumho", pattern: "X", sizeText: "205/65R15", price: null });
  DB.raw.prepare("INSERT INTO oils (id, brand, name, grade) VALUES (5, 'Mobil', 'Super', '5W-30')").run();
  const r = await call(env, "/api/orders", { method: "POST", body: { items: [
    { id: 1, type: "tire", qty: 8, name: "FAKE 0.001 OMR", size: "x" },
    { id: 2, type: "tire", qty: 2 },
    { id: 5, type: "oil", qty: 1, size: "4L" },
    { id: 404, type: "tire", qty: 1 },
  ], extras: { align: true } } });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.quote_total, 318, "8 Toyo with 3+1 = 6 paid × 53");
  const items = JSON.parse(DB.raw.prepare("SELECT items FROM orders").get().items);
  assert.equal(items.length, 3, "an unknown id is dropped");
  assert.deepEqual(items[0], { id: 1, kind: "tyre", name: "Toyo Proxes", size: "235/45R18", qty: 8, price: 53, free: 2 });
  assert.equal(items[1].price, null);
  assert.deepEqual(items[2], { id: 5, kind: "oil", name: "Mobil Super", size: "5W-30 · 4L", qty: 1, price: null, free: 0 });
  const page = await (await call(env, "/o/" + tokenFrom(j.link) + "?lang=en")).text();
  assert.match(page, /318\.000/);
  assert.match(page, /Price on request/);
  assert.match(page, /items priced on request/);
  assert.doesNotMatch(page, /FAKE/);
});

/* ---------------- WhatsApp message ---------------- */
test("the WhatsApp message keeps its text and ends with the order number and link", () => {
  const t = { wa_hi: "Hi", wa_car: "Car", wa_size: "Size", wa_tyre: "Tyre", wa_qty: "Qty", omr: "OMR", free_line: "Free", bal: "Bal", included: "incl", wa_total: "Total", wa_from: "from", wa_order: "Order number", wa_link: "Order details and price" };
  const s = { car: "", size: "285/50R20", tyre: { brand: "C", pattern: "P", price: 77 }, qty: 4 };
  const link = "https://zadcsc.com/o/" + "b".repeat(32);
  const m = waOrderText(s, t, { id: 12, link });
  assert.match(m, /Total: 308\.000 OMR/);
  assert.ok(m.endsWith(`Order number: #12\nOrder details and price: ${link}`));
  assert.ok(!waOrderText(s, t, { id: 12, link: "https://evil.example/x" }).includes("evil"), "only a real order link is added");
  assert.ok(!waOrderText(s, t, null).includes("Order number"), "if saving failed, the plain message still goes");
});

/* ---------------- admin ---------------- */
test("admin sees the saved price and link; the saved price can't be edited", async () => {
  const { DB, env } = setup();
  addTyre(DB, { id: 7, price: 65 });
  DB.raw.prepare("INSERT INTO users (id, phone, name, role) VALUES (1, '96890000000', 'Boss', 'admin')").run();
  DB.raw.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES ('admintoken', 1, datetime('now','+1 day'))").run();
  const j = await (await call(env, "/api/orders/build", { method: "POST", body: { tyre_id: 7, qty: 4 } })).json();
  const list = await (await call(env, "/api/admin/orders", { cookie: "admintoken" })).json();
  assert.equal(list[0].quote_total, 260);
  assert.equal(list[0].token, tokenFrom(j.link));
  await call(env, "/api/admin/orders/" + j.id, { method: "PUT", cookie: "admintoken", body: { quote_total: 1, token: "x", items: "[]", total: 250 } });
  const o = DB.raw.prepare("SELECT quote_total, token, total FROM orders").get();
  assert.equal(o.quote_total, 260);
  assert.equal(o.token, tokenFrom(j.link));
  assert.equal(o.total, 250, "the final amount is the shop's");
});

/* ---------------- WhatsApp code for signup and password reset ---------------- */
const WA_ENV = { WA_TOKEN: "test-token", WA_PHONE_ID: "123456" };
function captureWhatsApp(ok = true) {
  const sent = [];
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, opt) => { sent.push({ url: String(url), opt, body: JSON.parse(opt.body) }); return new Response("{}", { status: ok ? 200 : 400 }); };
  return { sent, restore: () => { globalThis.fetch = orig; }, code: () => sent.at(-1).body.template.components[0].parameters[0].text };
}
const pass = db => db.raw.prepare("UPDATE codes SET created_at=datetime('now','-2 minutes')").run(); // skip the 1-a-minute wait

test("without the WhatsApp secrets, signup works as before and no code is asked", async () => {
  const { env } = setup();
  assert.deepEqual(await (await call(env, "/api/auth/config")).json(), { verify: null });
  assert.equal((await call(env, "/api/auth/code", { method: "POST", body: { phone: "91234567" } })).status, 503);
  assert.equal((await call(env, "/api/auth/register", { method: "POST", body: { phone: "91234567", name: "A", password: "secret12" } })).status, 200);
});

test("with the secrets: signup needs the code sent to that WhatsApp number", async t => {
  const { DB, env } = setup(WA_ENV);
  const wa = captureWhatsApp(); t.after(wa.restore);
  assert.deepEqual(await (await call(env, "/api/auth/config")).json(), { verify: "whatsapp" });
  const reg = b => call(env, "/api/auth/register", { method: "POST", body: { phone: "91234567", name: "A", password: "secret12", ...b } });
  assert.equal((await (await reg({})).json()).error, "code_required");
  assert.equal((await call(env, "/api/auth/code", { method: "POST", body: { phone: "91234567" } })).status, 200);
  const m = wa.sent[0];
  assert.equal(m.url, "https://graph.facebook.com/v21.0/123456/messages");
  assert.equal(m.opt.headers.authorization, "Bearer test-token");
  assert.equal(m.body.to, "96891234567");
  assert.equal(m.body.template.name, "zad_code");
  assert.match(wa.code(), /^\d{6}$/);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM codes WHERE hash LIKE ?").get("%" + wa.code() + "%").n, 0, "the code itself is never stored");
  const wrong = wa.code() === "000000" ? "111111" : "000000";
  assert.equal((await reg({ code: wrong })).status, 403);
  const ok = await reg({ code: wa.code() });
  assert.equal(ok.status, 200);
  assert.ok(tokenOf(ok));
  assert.equal((await reg({ code: wa.code() })).status, 409, "the number now has an account");
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM codes").get().n, 0, "a used code is gone");
});

test("code: 5 wrong tries end it, it expires after 10 minutes, one a minute per number", async t => {
  const { DB, env } = setup(WA_ENV);
  const wa = captureWhatsApp(); t.after(wa.restore);
  const send = () => call(env, "/api/auth/code", { method: "POST", body: { phone: "92222222" } });
  let n = 0; // a new address each try, so the per-address signup limit doesn't hide the code limit
  const reg = code => call(env, "/api/auth/register", { method: "POST", body: { phone: "92222222", name: "A", password: "secret12", code }, ip: "10.0.0." + (++n) });
  await send();
  assert.equal((await send()).status, 429, "a second code within a minute");
  const right = wa.code(), wrong = right === "000000" ? "111111" : "000000";
  for (let i = 0; i < 5; i++) assert.equal((await reg(wrong)).status, 403);
  assert.equal((await reg(right)).status, 403, "after 5 wrong tries the right code no longer works");
  pass(DB);
  await send();
  DB.raw.prepare("UPDATE codes SET expires_at=datetime('now','-1 second')").run();
  assert.equal((await reg(wa.code())).status, 403, "an expired code doesn't work");
});

test("a customer the shop added can claim the number with the code (and only with it)", async t => {
  const { DB, env } = setup(WA_ENV);
  const wa = captureWhatsApp(); t.after(wa.restore);
  DB.raw.prepare("INSERT INTO users (phone, name) VALUES ('96893333333', 'Shop customer')").run();
  assert.equal((await call(env, "/api/auth/register", { method: "POST", body: { phone: "93333333", name: "X", password: "secret12", code: "123456" } })).status, 403);
  await call(env, "/api/auth/code", { method: "POST", body: { phone: "93333333" } });
  const r = await call(env, "/api/auth/register", { method: "POST", body: { phone: "93333333", name: "X", password: "secret12", code: wa.code() } });
  assert.equal(r.status, 200);
  const u = DB.raw.prepare("SELECT name, pass_hash FROM users").get();
  assert.equal(u.name, "Shop customer");
  assert.ok(u.pass_hash);
});

test("password reset by WhatsApp code signs out every device; unknown numbers get no message", async t => {
  const { DB, env } = setup(WA_ENV);
  const wa = captureWhatsApp(); t.after(wa.restore);
  await call(env, "/api/auth/code", { method: "POST", body: { phone: "94444444" } });
  const first = tokenOf(await call(env, "/api/auth/register", { method: "POST", body: { phone: "94444444", name: "A", password: "oldpass1", code: wa.code() } }));
  const n = wa.sent.length;
  assert.equal((await call(env, "/api/auth/code", { method: "POST", body: { phone: "95555555", purpose: "reset" }, ip: "5.5.5.5" })).status, 200);
  assert.equal(wa.sent.length, n, "no message to a number without an account");
  await call(env, "/api/auth/code", { method: "POST", body: { phone: "94444444", purpose: "reset" }, ip: "5.5.5.5" });
  assert.equal(wa.sent.length, n + 1);
  assert.equal((await call(env, "/api/auth/reset", { method: "POST", body: { phone: "94444444", code: "000001", password: "newpass1" } })).status, 403);
  const r = await call(env, "/api/auth/reset", { method: "POST", body: { phone: "94444444", code: wa.code(), password: "newpass1" } });
  assert.equal(r.status, 200);
  assert.equal((await call(env, "/api/me", { cookie: first })).status, 401, "old devices are signed out");
  assert.equal((await call(env, "/api/auth/login", { method: "POST", body: { phone: "94444444", password: "newpass1" } })).status, 200);
});

test("if WhatsApp refuses to send, the code is dropped and the customer is told", async t => {
  const { DB, env } = setup(WA_ENV);
  const wa = captureWhatsApp(false); t.after(wa.restore);
  const r = await call(env, "/api/auth/code", { method: "POST", body: { phone: "96666666" } });
  assert.equal(r.status, 502);
  assert.equal((await r.json()).error, "code_not_sent");
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM codes").get().n, 0);
});

test("code requests: 5 an hour from one address", async t => {
  const { env } = setup(WA_ENV);
  const wa = captureWhatsApp(); t.after(wa.restore);
  for (let i = 0; i < 5; i++) assert.equal((await call(env, "/api/auth/code", { method: "POST", body: { phone: "9700000" + i } })).status, 200);
  assert.equal((await call(env, "/api/auth/code", { method: "POST", body: { phone: "97000009" } })).status, 429);
});

test("codes go only to allowed countries (Oman by default), so nobody can run up the WhatsApp bill abroad", async t => {
  const wa = captureWhatsApp(); t.after(wa.restore);
  const { env } = setup(WA_ENV);
  assert.equal((await call(env, "/api/auth/code", { method: "POST", body: { phone: "+44 7700 900123" } })).status, 400);
  assert.equal(wa.sent.length, 0);
  const more = setup({ ...WA_ENV, WA_COUNTRIES: "968, 98" });
  assert.equal((await call(more.env, "/api/auth/code", { method: "POST", body: { phone: "00989121234567" } })).status, 200);
  assert.equal(wa.sent.length, 1);
});
