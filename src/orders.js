// Orders saved before the WhatsApp message goes out (Jan 2027).
// The server reads every price from D1, saves the order with a random link token, and the WhatsApp
// message ends with a link to /o/<token>. The shop trusts that page (and the admin panel), never the
// text of the message, which the customer can edit.
import { quote, money, QTYS } from "../public/build-core.js";
import { builderData } from "./builder.js";

export const TOKEN_RE = /^[a-f0-9]{32}$/;
export const newOrderToken = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");
const text = (v, max) => (v == null ? "" : String(v).trim().slice(0, max));
const round3 = n => Math.round(n * 1000) / 1000;

// one tyre from D1, only when it has a price and is in stock, in the builder's own shape
export function pricedTyre(row, inStock) {
  return row ? builderData([row], [], inStock).tyres[0] || null : null;
}

/* The /build order: b = { tyre_id, qty, align, tpms, tpms_n, car, lang }. Returns the row to save, or { error }. */
export function buildOrder(b, tyre) {
  const qty = +b.qty;
  if (!QTYS.includes(qty)) return { error: "invalid_qty" };
  if (!tyre) return { error: "not_available" };
  const q = quote(tyre, qty);
  const tpms = !!b.tpms;
  const extras = { align: !!b.align, tpms, tpms_n: tpms ? Math.min(4, Math.max(1, Math.round(+b.tpms_n) || qty)) : 0 };
  const items = [{ id: tyre.id, kind: "tyre", name: `${tyre.brand} ${tyre.pattern}`.trim(), size: tyre.size, qty: q.qty, price: tyre.price, free: q.free }];
  return { items, extras, vehicle: text(b.car, 120) || null, quote_total: q.total, lang: ["ar", "fa", "en"].includes(b.lang) ? b.lang : "ar" };
}

/* Home-page cart: items = [{ id, type: "tire"|"oil", qty }]. Names, sizes and prices come from D1;
   a line with no price (oils, unpriced tyres) is kept with price null, "price on request". */
export function cartOrder(raw, tyresById, oilsById) {
  const items = [];
  for (const i of (Array.isArray(raw) ? raw : []).slice(0, 50)) {
    const id = Math.round(+i.id), qty = Math.max(1, Math.min(99, Math.round(+i.qty) || 1));
    if (!(id > 0)) continue;
    if (i.type === "oil") {
      const o = oilsById.get(id);
      if (o) items.push({ id, kind: "oil", name: text(`${o.brand || ""} ${o.name || ""}`, 200), size: [text(o.grade, 30), text(i.size, 20)].filter(Boolean).join(" · "), qty, price: null, free: 0 });
    } else {
      const t = tyresById.get(id);
      if (!t) continue;
      const p = t.priced; // builder shape when priced and in stock, else null
      const free = p && p.offer === "3+1" ? Math.floor(qty / 4) : 0;
      items.push({ id, kind: "tyre", name: text(`${t.brand || ""} ${t.pattern || ""}`, 200), size: p ? p.size : text(t.sizeText, 60), qty, price: p ? p.price : null, free });
    }
  }
  const priced = items.filter(x => x.price != null);
  const quote_total = priced.length ? round3(priced.reduce((s, x) => s + (x.qty - x.free) * x.price, 0)) : null;
  return { items, quote_total, partial: priced.length !== items.length };
}

/* ---------------- the order page /o/<token> ---------------- */
const T = {
  ar: { dir: "rtl", title: "طلب", order: "رقم الطلب", date: "التاريخ", car: "السيارة", item: "المنتج", size: "المقاس", qty: "العدد", price: "سعر الوحدة", free: "مجاني (عرض 3+1)", total: "المجموع", ask: "السعر عند الاستفسار", extras: "الإضافات", align: "ضبط الميزان", tpms: "حساس ضغط الهواء", on_req: "السعر عند الاستفسار", bal: "التركيب والترصيص مشمولة", status: "الحالة", st: { new: "جديد", processing: "قيد التنفيذ", delivered: "تم التسليم", cancelled: "ملغى" }, note: "هذه الأسعار محفوظة في موقع zadcsc.com وقت الطلب، وهي المعتمدة.", print: "طباعة أو حفظ PDF", omr: "ر.ع.", partial: "+ المنتجات التي سعرها عند الاستفسار", wa: "تواصل عبر واتساب", nf: "لم نجد هذا الطلب." },
  fa: { dir: "rtl", title: "سفارش", order: "شماره‌ی سفارش", date: "تاریخ", car: "ماشین", item: "کالا", size: "سایز", qty: "تعداد", price: "قیمت هر عدد", free: "رایگان (پیشنهاد ۳+۱)", total: "جمع", ask: "قیمت با استعلام", extras: "اضافه‌ها", align: "تنظیم فرمان (میزان)", tpms: "سنسور باد تایر", on_req: "قیمت با استعلام", bal: "نصب و بالانس رایگان", status: "وضعیت", st: { new: "جدید", processing: "در حال انجام", delivered: "تحویل شد", cancelled: "لغو شد" }, note: "این قیمت‌ها هنگام سفارش در سایت zadcsc.com ذخیره شده‌اند و ملاک همین‌هاست.", print: "چاپ یا ذخیره‌ی PDF", omr: "ریال", partial: "+ کالاهایی که قیمتشان با استعلام است", wa: "پیام در واتساپ", nf: "این سفارش پیدا نشد." },
  en: { dir: "ltr", title: "Order", order: "Order number", date: "Date", car: "Car", item: "Item", size: "Size", qty: "Qty", price: "Unit price", free: "Free (3+1 offer)", total: "Total", ask: "Price on request", extras: "Extras", align: "Wheel alignment", tpms: "Tyre pressure sensor", on_req: "price on request", bal: "Fitting and balancing included", status: "Status", st: { new: "New", processing: "In progress", delivered: "Delivered", cancelled: "Cancelled" }, note: "These prices were saved on zadcsc.com when the order was placed, and they are the ones that count.", print: "Print or save as PDF", omr: "OMR", partial: "+ items priced on request", wa: "Message us on WhatsApp", nf: "We couldn't find this order." },
};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const list = v => { if (Array.isArray(v)) return v; try { const a = JSON.parse(v || "[]"); return Array.isArray(a) ? a : []; } catch { return []; } };
const obj = v => { try { const o = typeof v === "string" ? JSON.parse(v) : v; return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch { return {}; } };

export const ORDER_CSP = "default-src 'none'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

export function orderPage(order, lang) {
  const t = T[lang] || T.ar;
  const L = T[lang] ? lang : "ar";
  const head = `<!doctype html><html lang="${L}" dir="${t.dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="icon" href="/icon.svg">`;
  const style = `<style>
@font-face{font-family:Rubik;src:url(/fonts/rubik-bold.woff2) format("woff2");font-weight:700}
@font-face{font-family:Rubik;src:url(/fonts/rubik-black.woff2) format("woff2");font-weight:900}
*{box-sizing:border-box}body{margin:0;background:#0d0d0d;color:#111;font:16px/1.5 Rubik,system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}
.pg{max-width:640px;margin:0 auto;padding:16px}.top{display:flex;align-items:center;gap:12px;color:#fff;padding:8px 0 16px}.top img{width:48px;height:48px}.top b{font-weight:900;font-size:20px}.top span{color:#FF8000}
.card{background:#fff;border-radius:16px;padding:18px;border-top:6px solid #FF8000}h1{margin:0 0 4px;font-size:22px;font-weight:900}.muted{color:#666;font-size:14px}
table{width:100%;border-collapse:collapse;margin:14px 0}td,th{padding:8px 4px;border-bottom:1px solid #eee;text-align:start;vertical-align:top}th{font-size:13px;color:#666;font-weight:700}
.ltr{direction:ltr;unicode-bidi:isolate;display:inline-block}.tot{display:flex;justify-content:space-between;align-items:center;background:#111;color:#fff;border-radius:12px;padding:12px 14px;font-weight:900;font-size:20px}.tot b{color:#FF8000}
.pill{display:inline-block;background:#FFF1E3;color:#b35900;border-radius:99px;padding:2px 10px;font-size:13px}.note{font-size:13px;color:#555;margin:12px 0 0}
.btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.btn{border:0;border-radius:12px;padding:12px 16px;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}.y{background:#FF8000;color:#111}.k{background:#111;color:#fff}
@media print{body{background:#fff}.top{color:#111}.btns{display:none}.card{border:1px solid #ddd}}
</style>`;
  const brand = `<div class="top"><img src="/mark.svg" alt=""><div><b>ZAD <span>CSC</span></b><div class="muted" style="color:#aaa">zadcsc.com</div></div></div>`;
  if (!order) return `${head}<title>${esc(t.nf)}</title>${style}</head><body><div class="pg">${brand}<div class="card"><h1>${esc(t.nf)}</h1></div></div></body></html>`;

  const items = list(order.items);
  const ex = obj(order.extras);
  const rows = items.map(i => {
    const price = i.price != null && +i.price > 0 ? `<span class="ltr">${esc(money(+i.price))}</span> ${esc(t.omr)}` : esc(t.ask);
    const free = +i.free > 0 ? `<div class="muted">${esc(t.free)}: <span class="ltr">${+i.free}</span></div>` : "";
    return `<tr><td><span dir="ltr">${esc(i.name)}</span>${free}</td><td><span class="ltr">${esc(i.size || "")}</span></td><td><span class="ltr">${Math.max(1, Math.round(+i.qty) || 1)}</span></td><td>${price}</td></tr>`;
  }).join("");
  const extras = [ex.align ? t.align : "", ex.tpms ? `${t.tpms} × ${Math.min(4, Math.max(1, +ex.tpms_n || 1))}` : ""].filter(Boolean);
  const hasQuote = order.quote_total != null && +order.quote_total > 0;
  const partial = items.some(i => i.price == null);
  const when = String(order.created_at || "").slice(0, 16).replace("T", " ");
  const st = t.st[order.status] || t.st.new;
  return `${head}<title>${esc(t.title)} #${+order.id} · ZAD CSC</title>${style}</head><body><div class="pg">${brand}<div class="card">
<h1>${esc(t.title)} <span class="ltr">#${+order.id}</span></h1>
<div class="muted">${esc(t.date)}: <span class="ltr">${esc(when)}</span> · ${esc(t.status)}: <span class="pill">${esc(st)}</span></div>
${order.vehicle ? `<div style="margin-top:6px">${esc(t.car)}: <span dir="ltr">${esc(order.vehicle)}</span></div>` : ""}
<table><tr><th>${esc(t.item)}</th><th>${esc(t.size)}</th><th>${esc(t.qty)}</th><th>${esc(t.price)}</th></tr>${rows}</table>
${items.some(i => i.kind === "tyre") ? `<div class="muted">${esc(t.bal)}</div>` : ""}
${extras.length ? `<div style="margin-top:6px">${esc(t.extras)}: ${esc(extras.join("، "))} <span class="muted">(${esc(t.on_req)})</span></div>` : ""}
${hasQuote ? `<div class="tot" style="margin-top:14px"><span>${esc(t.total)}</span><b><span class="ltr">${esc(money(+order.quote_total))}</span> ${esc(t.omr)}</b></div>${partial || extras.length ? `<div class="muted" style="margin-top:6px">${esc(t.partial)}</div>` : ""}` : ""}
<p class="note">${esc(t.note)}</p>
<div class="btns"><button class="btn y" id="pr" type="button">${esc(t.print)}</button><a class="btn k" href="https://wa.me/96896569646?text=${encodeURIComponent(`${t.order}: #${+order.id}`)}" target="_blank" rel="noopener noreferrer">${esc(t.wa)}</a></div>
</div></div><script src="/order.js"></script></body></html>`;
}

