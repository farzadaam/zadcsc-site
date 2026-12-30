// Data for the step-by-step tyre builder page (/build).
// Only tyres that have a price and are in stock; cars only when one of their sizes has such a tyre.

// "235/45R18", "235/45ZR18", "235/45 R18" -> "235/45R18"; anything else -> null
export function sizeKey(s) {
  const m = String(s || "").toUpperCase().match(/(\d{3})\s*\/\s*(\d{2})\s*Z?\s*R\s*(\d{2})/);
  return m ? `${m[1]}/${m[2]}R${m[3]}` : null;
}

// only site-relative image paths such as /tyres/x.jpg or an admin upload /api/media/12 (no other hosts, no javascript: links)
export function safeImg(p) {
  const s = String(p || "");
  if (/^\/api\/media\/\d{1,9}$/.test(s)) return s;
  return /^\/[A-Za-z0-9_\-][A-Za-z0-9_\-./]*\.(jpe?g|png|webp)$/i.test(s) && !s.includes("..") && !s.includes("//") ? s : null;
}

const list = v => {
  if (Array.isArray(v)) return v;
  try { const a = JSON.parse(v || "[]"); return Array.isArray(a) ? a : []; } catch { return []; }
};
const text = (v, max = 80) => (v == null ? "" : String(v).trim().slice(0, max));

export function builderData(tires, fits, inStock = () => true) {
  const tyres = [];
  for (const t of tires || []) {
    const price = +t.price;
    const size = sizeKey(t.sizeText) || sizeKey(`${t.width}/${t.profile}${t.rim}`);
    if (!(price > 0) || !size || !inStock(t)) continue;
    tyres.push({
      id: +t.id,
      brand: text(t.brand, 40),
      pattern: text(t.pattern, 60),
      size,
      price: Math.round(price * 1000) / 1000,
      offer: t.offer === "3+1" ? "3+1" : null,
      warranty: text(t.warranty, 60),
      origin: /^[A-Z]{2}$/.test(String(t.origin || "")) ? t.origin : "",
      img: list(t.images).map(safeImg).find(Boolean) || null,
    });
  }
  tyres.sort((a, b) => a.price - b.price || a.id - b.id);

  const priced = new Set(tyres.map(t => t.size));
  const sizes = [...priced].map(s => {
    const ts = tyres.filter(t => t.size === s);
    return { size: s, count: ts.length, from: Math.min(...ts.map(t => t.price)) };
  }).sort((a, b) => +a.size.slice(-2) - +b.size.slice(-2) || a.size.localeCompare(b.size));

  const cars = new Map();
  for (const f of fits || []) {
    const ss = [...new Set(list(f.tire_sizes).map(sizeKey).filter(s => s && priced.has(s)))].sort();
    if (!ss.length) continue;
    const make = text(f.make, 40), model = text(f.model, 60);
    if (!make || !model) continue;
    const key = `${make.toLowerCase()}|${model.toLowerCase()}|${ss.join(",")}`;
    const y1 = +f.year_from || 0, y2 = +f.year_to || 0;
    const c = cars.get(key);
    if (c) { c.y1 = Math.min(c.y1, y1); c.y2 = Math.max(c.y2, y2); }
    else cars.set(key, { make, model, y1, y2, sizes: ss });
  }
  const carList = [...cars.values()].sort((a, b) => a.make.localeCompare(b.make) || a.model.localeCompare(b.model) || a.y1 - b.y1);
  return { tyres, sizes, cars: carList };
}
