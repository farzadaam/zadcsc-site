// Pure logic for the tyre builder page (/build): prices, the WhatsApp message, safe text.
// No DOM here, so it is tested with node (test/builder.test.mjs).

export const WA = "96896569646";
export const QTYS = [1, 2, 4];

export function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// small card photo: /tyres/x.jpg -> /tyres/t/x.jpg (the page falls back to the full photo if it is missing)
export function thumbOf(img) {
  const m = /^\/tyres\/([A-Za-z0-9_\-.]+\.jpe?g)$/i.exec(String(img || ""));
  return m ? `/tyres/t/${m[1]}` : img || null;
}

export const money = n => (Math.round(n * 1000) / 1000).toFixed(3);

// qty tyres at price each; "3+1" = every 4th tyre is free
export function quote(tyre, qty) {
  const q = QTYS.includes(+qty) ? +qty : 4;
  if (!tyre || !(+tyre.price > 0)) return { qty: q, free: 0, paid: 0, total: 0 };
  const free = tyre.offer === "3+1" ? Math.floor(q / 4) : 0;
  const paid = q - free;
  return { qty: q, free, paid, total: Math.round(paid * tyre.price * 1000) / 1000 };
}

// The message that opens in WhatsApp. s = { car, size, tyre, qty, align, tpms, tpmsN }, t = text for the page language
export function waText(s, t) {
  const q = quote(s.tyre, s.qty);
  const L = [t.wa_hi, ""];
  if (s.car) L.push(`${t.wa_car}: ${s.car}`);
  if (s.size) L.push(`${t.wa_size}: ${s.size}`);
  if (s.tyre) {
    L.push(`${t.wa_tyre}: ${s.tyre.brand} ${s.tyre.pattern}`.trim());
    L.push(`${t.wa_qty}: ${q.qty} × ${money(s.tyre.price)} ${t.omr}`);
    if (q.free) L.push(`${t.free_line} (${q.free})`);
    L.push(`${t.bal}: ${t.included}`);
  }
  const ex = [];
  if (s.align) ex.push(t.align);
  if (s.tpms) ex.push(`${t.tpms} × ${Math.min(4, Math.max(1, +s.tpmsN || q.qty))}`);
  if (ex.length) L.push(`${t.wa_extras}: ${ex.join(t.sep || ", ")} (${t.on_request})`);
  if (s.tyre) L.push(`${t.wa_total}: ${money(q.total)} ${t.omr}${ex.length ? " + " + t.wa_extras_after : ""}`);
  L.push("", t.wa_from);
  return L.join("\n");
}

// the same message with the saved order's number and link at the end; the shop trusts the link, not the text
export function waOrderText(s, t, order) {
  const m = waText(s, t);
  if (!order || !order.id || !/^https:\/\/[^\s]+\/o\/[a-f0-9]{32}$/.test(String(order.link || ""))) return m;
  return `${m}\n\n${t.wa_order}: #${+order.id}\n${t.wa_link}: ${order.link}`;
}

export const waURL = msg => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

// page language, in the same order as the home page (src/lang.js): ?lang=, the visitor's saved choice,
// a Persian phone, the visitor's region (by time zone), an Arabic phone, any other phone language -> English, else Arabic
const ARAB_TZ = /^(Asia\/(Muscat|Dubai|Riyadh|Qatar|Kuwait|Bahrain|Aden|Baghdad|Amman|Beirut|Damascus|Gaza|Hebron)|Africa\/(Cairo|Tripoli|Tunis|Algiers|Casablanca|Khartoum|Nouakchott|Mogadishu|Djibouti)|Indian\/Comoro)$/;
export function pickLang(param, saved, navLangs, tz) {
  const ok = l => (["ar", "fa", "en"].includes(l) ? l : null);
  if (ok(param)) return param;
  if (ok(saved)) return saved;
  const phone = (navLangs || []).map(n => String(n || "").toLowerCase().split("-")[0]).find(Boolean) || null;
  if (phone === "fa" || phone === "prs") return "fa";
  if (ARAB_TZ.test(tz || "")) return "ar";
  if (/^Asia\/(Tehran|Kabul)$/.test(tz || "")) return "fa";
  if (phone === "ar") return "ar";
  if (phone) return "en";
  return "ar";
}

// "2656517", "265/65R17", "265 65 17", "265/65/r17", "265/65ZR17" -> "265/65R17"; "215/75R17.5" stays; anything else -> null
export const parseSize = q => {
  const m = String(q || "").toUpperCase().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).match(/^\s*(\d{3})\s*[\/\-\s]?\s*(\d{2})\s*[\/\-\s]?\s*Z?R?\s*[\/\-\s]?\s*(\d{2}(?:\.5)?)\s*$/);
  return m ? `${m[1]}/${m[2]}R${m[3]}` : null;
};
export const digits = q => String(q || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");
