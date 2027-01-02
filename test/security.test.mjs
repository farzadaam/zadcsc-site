// node --test test/*.mjs  (no packages needed; uses Node's built-in SQLite as a stand-in for D1)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.js";

const schema = readFileSync(new URL("../schema.sql", import.meta.url), "utf8");

/* a small D1 look-alike over SQLite: prepare().bind().first/all/run and batch */
function fakeD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(schema);
  const fix = a => a.map(v => (v === undefined ? null : v instanceof ArrayBuffer ? new Uint8Array(v) : v));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...fix(args)) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...fix(args)) }),
    run: async () => { const r = db.prepare(sql).run(...fix(args)); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
  });
  return { raw: db, prepare: sql => stmt(sql), batch: async list => { const out = []; for (const s of list) out.push(await s.run()); return out; } };
}

function setup() {
  const DB = fakeD1();
  return { DB, env: { DB, ASSETS: { fetch: async () => new Response("[]") } } };
}
function call(env, path, { method = "GET", body, cookie, ip = "1.1.1.1", origin } = {}) {
  const headers = { "cf-connecting-ip": ip, "content-type": "application/json" };
  if (cookie) headers.cookie = "zad_session=" + cookie;
  if (origin) headers.origin = origin;
  return worker.fetch(new Request("https://zadcsc.com" + path, { method, headers, body: body ? JSON.stringify(body) : undefined }), env);
}
const tokenOf = res => (res.headers.get("set-cookie") || "").match(/zad_session=([^;]+)/)?.[1];

// old-style hash (25000 iterations, bare salt), as stored before this change
async function oldHash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 25000 }, key, 256);
  const b = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  return { hash: b(bits), salt: b(salt) };
}

test("signup can't take over a shop customer's number that has no password yet", async () => {
  const { DB, env } = setup();
  DB.raw.prepare("INSERT INTO users (phone,name) VALUES ('96891234567','Real customer')").run();
  const r = await call(env, "/api/auth/register", { method: "POST", body: { phone: "91234567", name: "Someone else", password: "secret12" } });
  assert.equal(r.status, 409);
  assert.equal((await r.json()).error, "phone_taken");
  assert.equal(tokenOf(r), undefined);
  const u = DB.raw.prepare("SELECT name, pass_hash FROM users WHERE phone='96891234567'").get();
  assert.equal(u.pass_hash, null);
  assert.equal(u.name, "Real customer");
});

test("a new number can still sign up, and its hash records its rounds", async () => {
  const { DB, env } = setup();
  const r = await call(env, "/api/auth/register", { method: "POST", body: { phone: "91111111", name: "New", password: "secret12" } });
  assert.equal(r.status, 200);
  assert.ok(tokenOf(r));
  assert.match(DB.raw.prepare("SELECT pass_salt FROM users").get().pass_salt, /^\d{5,6}\$/);
  const login = await call(env, "/api/auth/login", { method: "POST", body: { phone: "91111111", password: "secret12" } });
  assert.equal(login.status, 200);
});

test("signup: at most 5 new accounts an hour from one address", async () => {
  const { env } = setup();
  for (let i = 0; i < 5; i++) {
    const r = await call(env, "/api/auth/register", { method: "POST", body: { phone: "9200000" + i, name: "n", password: "secret12" } });
    assert.equal(r.status, 200);
  }
  const r = await call(env, "/api/auth/register", { method: "POST", body: { phone: "92000009", name: "n", password: "secret12" } });
  assert.equal(r.status, 429);
  const other = await call(env, "/api/auth/register", { method: "POST", body: { phone: "92000008", name: "n", password: "secret12" }, ip: "2.2.2.2" });
  assert.equal(other.status, 200);
});

test("login: 30 tries per 15 minutes from one address, across any numbers", async () => {
  const { env } = setup();
  for (let i = 0; i < 30; i++) {
    const r = await call(env, "/api/auth/login", { method: "POST", body: { phone: "930000" + String(i).padStart(2, "0"), password: "x" } });
    assert.equal(r.status, 401);
  }
  const r = await call(env, "/api/auth/login", { method: "POST", body: { phone: "93000099", password: "x" } });
  assert.equal(r.status, 429);
});

test("login: 5 wrong passwords lock that number for 15 minutes", async () => {
  const { DB, env } = setup();
  const h = await oldHash("rightpass");
  DB.raw.prepare("INSERT INTO users (phone,name,pass_hash,pass_salt) VALUES ('96894444444','A',?,?)").run(h.hash, h.salt);
  for (let i = 0; i < 5; i++) assert.equal((await call(env, "/api/auth/login", { method: "POST", body: { phone: "94444444", password: "bad" }, ip: "9.9.9." + i })).status, 401);
  assert.equal((await call(env, "/api/auth/login", { method: "POST", body: { phone: "94444444", password: "rightpass" }, ip: "8.8.8.8" })).status, 429);
});

test("an old password still works and is rewritten in the new format", async () => {
  const { DB, env } = setup();
  const h = await oldHash("oldpass1");
  DB.raw.prepare("INSERT INTO users (phone,name,pass_hash,pass_salt) VALUES ('96895555555','Old',?,?)").run(h.hash, h.salt);
  const r = await call(env, "/api/auth/login", { method: "POST", body: { phone: "95555555", password: "oldpass1" } });
  assert.equal(r.status, 200);
  assert.match(DB.raw.prepare("SELECT pass_salt FROM users").get().pass_salt, /^\d{5,6}\$/);
  const again = await call(env, "/api/auth/login", { method: "POST", body: { phone: "95555555", password: "oldpass1" } });
  assert.equal(again.status, 200);
  assert.equal((await call(env, "/api/auth/login", { method: "POST", body: { phone: "95555555", password: "wrong1" } })).status, 401);
});

test("changing the password needs the current one and signs out other devices", async () => {
  const { DB, env } = setup();
  await call(env, "/api/auth/register", { method: "POST", body: { phone: "96666666", name: "C", password: "first11" } });
  const a = tokenOf(await call(env, "/api/auth/login", { method: "POST", body: { phone: "96666666", password: "first11" } }));
  const b = tokenOf(await call(env, "/api/auth/login", { method: "POST", body: { phone: "96666666", password: "first11" } }));
  const wrong = await call(env, "/api/me", { method: "PUT", cookie: a, body: { name: "Changed", new_password: "second22", current_password: "nope" } });
  assert.equal(wrong.status, 403);
  assert.equal(DB.raw.prepare("SELECT name FROM users").get().name, "C", "nothing is saved when the current password is wrong");
  const none = await call(env, "/api/me", { method: "PUT", cookie: a, body: { new_password: "second22" } });
  assert.equal(none.status, 403);
  const ok = await call(env, "/api/me", { method: "PUT", cookie: a, body: { name: "C", new_password: "second22", current_password: "first11" } });
  assert.equal(ok.status, 200);
  assert.equal((await call(env, "/api/me", { cookie: a })).status, 200, "this device stays signed in");
  assert.equal((await call(env, "/api/me", { cookie: b })).status, 401, "the other device is signed out");
  assert.equal((await call(env, "/api/auth/login", { method: "POST", body: { phone: "96666666", password: "second22" } })).status, 200);
  // a name-only change still works without any password
  assert.equal((await call(env, "/api/me", { method: "PUT", cookie: a, body: { name: "New name" } })).status, 200);
  assert.equal(DB.raw.prepare("SELECT name FROM users").get().name, "New name");
});

test("orders and bookings: 10 an hour from one address; an order never stores a client total", async () => {
  const { DB, env } = setup();
  for (let i = 0; i < 10; i++) {
    const r = await call(env, "/api/orders", { method: "POST", body: { items: [{ id: 1, name: "x", size: "235/45R18", qty: 4 }], total: 0.001 } });
    assert.equal(r.status, 200);
  }
  assert.equal((await call(env, "/api/orders", { method: "POST", body: { items: [{ id: 1, qty: 1 }] } })).status, 429);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM orders WHERE total IS NOT NULL").get().n, 0);
  const bk = { name: "N", phone: "91234567", date: "2027-01-10", time: "10:00", service: "tire" };
  for (let i = 0; i < 10; i++) assert.equal((await call(env, "/api/bookings", { method: "POST", body: bk })).status, 200);
  assert.equal((await call(env, "/api/bookings", { method: "POST", body: bk })).status, 429);
});

test("account and admin pages check the sign-in on the server", async () => {
  const { DB, env } = setup();
  assert.equal((await call(env, "/api/me")).status, 401);
  assert.equal((await call(env, "/api/admin/stats")).status, 401);
  assert.equal((await call(env, "/api/admin/orders")).status, 401);
  const c = tokenOf(await call(env, "/api/auth/register", { method: "POST", body: { phone: "97777777", name: "Cust", password: "secret12" } }));
  assert.equal((await call(env, "/api/admin/orders", { cookie: c })).status, 403);
  assert.equal((await call(env, "/api/admin/users/1", { method: "PUT", cookie: c, body: { role: "admin" } })).status, 403);
  assert.equal(DB.raw.prepare("SELECT role FROM users").get().role, "customer");
  assert.equal((await call(env, "/api/admin/orders", { cookie: "made-up-token" })).status, 401);
});

test("a write from another website is refused", async () => {
  const { env } = setup();
  const r = await call(env, "/api/orders", { method: "POST", origin: "https://evil.example", body: { items: [{ id: 1, qty: 1 }] } });
  assert.equal(r.status, 403);
});

test("a stored file that isn't a photo is never served as a page", async () => {
  const { DB, env } = setup();
  DB.raw.prepare("INSERT INTO media (mime, data) VALUES ('text/html', ?)").run(new TextEncoder().encode("<script>alert(1)</script>"));
  const r = await call(env, "/api/media/1");
  assert.equal(r.headers.get("content-type"), "application/octet-stream");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
});

test("admin page: no inline script, and a Content-Security-Policy that allows only our own scripts", () => {
  const html = readFileSync(new URL("../public/admin.html", import.meta.url), "utf8");
  assert.ok(!/<script>(?!<\/script>)/.test(html) && !/<script(?![^>]*\bsrc=)[^>]*>/.test(html), "admin.html has an inline <script>");
  assert.ok(!/\son[a-z]+="/.test(html), "admin.html has an inline on…= handler");
  const h = readFileSync(new URL("../public/_headers", import.meta.url), "utf8");
  for (const path of ["/admin", "/admin.html"]) {
    const block = h.split(/\n(?=\S)/).find(b => b.startsWith(path + "\n"));
    assert.ok(block, path);
    assert.match(block, /Content-Security-Policy: .*script-src 'self';/);
    assert.match(block, /frame-ancestors 'none'/);
  }
});

test("nothing that looks like a secret key is in the served files", () => {
  const files = ["admin.html", "admin.js", "app2.js", "build.js", "build-core.js", "finder.js", "index.html", "build.html"];
  const pattern = /(sk_live_|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|xox[bp]-|-----BEGIN [A-Z ]*PRIVATE KEY|user_key=[A-Za-z0-9]{16,}|api[_-]?key["']?\s*[:=]\s*["'][A-Za-z0-9_\-]{20,})/i;
  for (const f of files) assert.ok(!pattern.test(readFileSync(new URL("../public/" + f, import.meta.url), "utf8")), f);
});
