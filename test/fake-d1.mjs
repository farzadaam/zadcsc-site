// Test helpers: Node's built-in SQLite as a stand-in for D1, and a way to call the worker. (No tests in this file.)
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.js";

const schema = readFileSync(new URL("../schema.sql", import.meta.url), "utf8");

/* a small D1 look-alike over SQLite: prepare().bind().first/all/run and batch */
export function fakeD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(schema);
  // the live "tires" table predates schema.sql; this is its shape as the worker uses it
  db.exec(`CREATE TABLE tires (id INTEGER PRIMARY KEY AUTOINCREMENT, in_stock INTEGER DEFAULT 1, brand TEXT, pattern TEXT, sizeText TEXT, width TEXT, profile TEXT, rim TEXT, system TEXT, utqg TEXT, warranty TEXT, rating REAL, reviews INTEGER, dotYear TEXT, oeType TEXT, sku TEXT, vehicles TEXT, images TEXT, desc_fa TEXT, desc_ar TEXT, desc_en TEXT, origin TEXT, treadwear TEXT, traction TEXT, temperature TEXT, lbl_fuel TEXT, lbl_wet TEXT, lbl_noise TEXT, label_img TEXT, spec_src TEXT, price REAL, offer TEXT)`);
  const fix = a => a.map(v => (v === undefined ? null : v instanceof ArrayBuffer ? new Uint8Array(v) : v));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...fix(args)) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...fix(args)) }),
    run: async () => { const r = db.prepare(sql).run(...fix(args)); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
  });
  return { raw: db, prepare: sql => stmt(sql), batch: async list => { const out = []; for (const s of list) out.push(await s.run()); return out; } };
}

export function setup(extra = {}) {
  const DB = fakeD1();
  return { DB, env: { DB, ASSETS: { fetch: async () => new Response("[]") }, ...extra } };
}
export function call(env, path, { method = "GET", body, cookie, ip = "1.1.1.1", origin } = {}) {
  const headers = { "cf-connecting-ip": ip, "content-type": "application/json" };
  if (cookie) headers.cookie = "zad_session=" + cookie;
  if (origin) headers.origin = origin;
  return worker.fetch(new Request("https://zadcsc.com" + path, { method, headers, body: body ? JSON.stringify(body) : undefined }), env);
}
export const tokenOf = res => (res.headers.get("set-cookie") || "").match(/zad_session=([^;]+)/)?.[1];


export function addTyre(DB, t) {
  const r = { id: 1, brand: "Continental", pattern: "PremiumContact 6", sizeText: "285/50R20", width: "285", profile: "50", rim: "R20", price: 77, in_stock: 2, dotYear: "2026", offer: null, images: "[]", ...t };
  DB.raw.prepare("INSERT INTO tires (id,brand,pattern,sizeText,width,profile,rim,price,in_stock,dotYear,offer,images) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
    .run(r.id, r.brand, r.pattern, r.sizeText, r.width, r.profile, r.rim, r.price, r.in_stock, r.dotYear, r.offer, r.images);
  return r;
}
