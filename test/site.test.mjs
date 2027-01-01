// node --test test/*.mjs  (no packages needed)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { builderData } from "../src/builder.js";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");

test("home size list: tyres with missing numbers add no 'null' or empty choice", () => {
  const src = html.slice(html.indexOf("const okNum="), html.indexOf("const numSort="));
  const allSizes = new Function("SIZES", "TIRES", src + "; return allSizes();");
  const out = allSizes([{ w: "235", p: "45", r: "R18" }], [
    { width: null, profile: null, rim: "" },
    { width: "null", profile: "55", rim: "R17" },
    { width: 265, profile: 65, rim: "r17" },
    { width: "", profile: "", rim: "R" },
    { width: "31", profile: "10.50", rim: "R15" },
  ]);
  assert.deepEqual(out.map(s => `${s.w}/${s.p}${s.r}`), ["235/45R18", "265/65R17", "31/10.50R15"]);
  for (const s of out) for (const v of [s.w, s.p, s.r]) assert.ok(v && !/null|undefined/i.test(v), v);
});

test("fitments_v4.json: every row has a real model, years and well-formed sizes", () => {
  const rows = JSON.parse(readFileSync(new URL("../public/data/fitments_v4.json", import.meta.url), "utf8"));
  assert.ok(rows.length > 1000);
  for (const r of rows) {
    assert.ok(r.make && r.model, JSON.stringify(r));
    assert.ok(r.year_from >= 1980 && r.year_to <= 2026 && r.year_from <= r.year_to, JSON.stringify(r));
    const sizes = JSON.parse(r.tire_sizes);
    assert.ok(sizes.length > 0 && sizes.every(s => /^\d{3}\/\d{2}R\d{2}(\.5)?$/.test(s)), r.tire_sizes);
    assert.equal(r.oil_grade, null);
  }
  const camry = rows.filter(r => r.make === "Toyota" && r.model === "Camry" && r.year_to >= 2018).flatMap(r => JSON.parse(r.tire_sizes));
  for (const s of ["215/55R17", "235/45R18", "235/40R19"]) assert.ok(camry.includes(s), s);
});

test("builderData joins overlapping rows of one generation, keeps model changes apart", () => {
  const T = [{ id: 1, brand: "A", pattern: "B", sizeText: "285/50R20", price: 77, in_stock: 1 }];
  const F = [
    { make: "Toyota", model: "Land Cruiser", year_from: 2007, year_to: 2015, tire_sizes: '["275/65R17","285/60R18","285/50R20"]' },
    { make: "Toyota", model: "Land Cruiser", year_from: 2008, year_to: 2021, tire_sizes: '["265/65R17","285/60R18"]' },
    { make: "Toyota", model: "Land Cruiser", year_from: 2015, year_to: 2021, tire_sizes: '["285/65R17"]' },
    { make: "Toyota", model: "Land Cruiser", year_from: 2021, year_to: 2026, tire_sizes: '["265/65R18","285/50R20"]' },
  ];
  const cars = builderData(T, F).cars;
  assert.deepEqual(cars.map(c => [c.y1, c.y2, c.sizes, c.more]), [
    [2007, 2021, ["285/50R20"], ["265/65R17", "275/65R17", "285/65R17", "285/60R18"]],
    [2021, 2026, ["285/50R20"], ["265/65R18"]],
  ]);
});

test("I know my size: typed sizes are read in any common way, and every known size is offered", async () => {
  const { parseSize } = await import("../public/build-core.js");
  for (const q of ["2656517", "265/65R17", "265 65 17", "265/65/r17", "265/65ZR17", "٢٦٥٦٥١٧", "۲۶۵/۶۵R۱۷"]) assert.equal(parseSize(q), "265/65R17", q);
  for (const q of ["26565", "abc", "", null, "265/65R17<script>"]) assert.equal(parseSize(q), null, String(q));
  const d = builderData(
    [{ id: 1, sizeText: "235/45R18", price: 43 }, { id: 2, sizeText: "265/65R17", price: 0 }, { id: 3, width: null, profile: null, rim: "R17" }],
    [{ make: "Toyota", model: "Camry", year_from: 2017, year_to: 2024, tire_sizes: '["235/45R18","215/55R17"]' }]
  );
  assert.deepEqual(d.known, ["215/55R17", "265/65R17", "235/45R18"]);
  assert.deepEqual(d.sizes.map(s => s.size), ["235/45R18"]);
});

test("truck sizes with .5 rims are read and sorted after the same whole rim", async () => {
  const { sizeKey, bySize } = await import("../src/builder.js");
  const { parseSize } = await import("../public/build-core.js");
  assert.equal(sizeKey("215/75R17.5 126/124M"), "215/75R17.5");
  assert.equal(sizeKey("315/80R22.5"), "315/80R22.5");
  assert.equal(sizeKey("235/45R18 94W"), "235/45R18");
  assert.equal(parseSize("215/75R17.5"), "215/75R17.5");
  assert.deepEqual(["315/80R22.5", "235/45R18", "215/75R17.5", "265/65R17"].sort(bySize), ["265/65R17", "215/75R17.5", "235/45R18", "315/80R22.5"]);
});
