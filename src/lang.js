// Picks the page language for a visitor and rewrites the home page head for it.
// Order: ?lang= in the link, the visitor's own choice (cookie), a Persian phone,
// the visitor's country (Arab countries -> Arabic, Iran/Afghanistan -> Persian),
// an Arabic phone, search engines -> Arabic, anything else -> English.

export const LANGS = ["ar", "fa", "en"];
const ARAB = new Set("OM AE SA QA KW BH YE IQ JO LB SY PS EG LY TN DZ MA SD MR SO DJ KM".split(" "));
const PERSIAN = new Set(["IR", "AF"]);
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|twitter|linkedin|preview/i;

const ok = l => (LANGS.includes(String(l || "").toLowerCase()) ? String(l).toLowerCase() : null);

export function phoneLang(acceptLanguage) {
  const list = String(acceptLanguage || "")
    .split(",")
    .map((s, i) => {
      const [tag, ...ps] = s.trim().split(";");
      const q = ps.map(p => p.trim()).find(p => p.startsWith("q="));
      return { l: tag.trim().toLowerCase().split("-")[0], q: q ? parseFloat(q.slice(2)) || 0 : 1, i };
    })
    .filter(x => x.l && x.l !== "*")
    .sort((a, b) => b.q - a.q || a.i - b.i);
  const l = list[0] && list[0].l;
  return l === "prs" ? "fa" : l || null;
}

export function cookieLang(cookie) {
  const m = String(cookie || "").match(/(?:^|;\s*)zad_lang=([a-z]{2})/);
  return m ? ok(m[1]) : null;
}

export function pickLang({ param, cookie, country, acceptLanguage, userAgent }) {
  if (ok(param)) return ok(param);
  const c = cookieLang(cookie);
  if (c) return c;
  const phone = phoneLang(acceptLanguage);
  if (phone === "fa") return "fa";
  const cc = String(country || "").toUpperCase();
  if (ARAB.has(cc)) return "ar";
  if (PERSIAN.has(cc)) return "fa";
  if (phone === "ar") return "ar";
  if (BOT.test(userAgent || "")) return "ar";
  if (phone) return "en";
  return "ar";
}

// Titles and descriptions for search engines and link previews.
export const SEO = {
  ar: {
    title: "زاد للإطارات صلالة | تواير وجنوط وزيوت – صناعية صحلنوت",
    desc: "محل إطارات في صلالة بصناعية صحلنوت: تواير أصلية بضمان الوكيل من بريدجستون ويوكوهاما وتويو ونكسن، جنوط، زيوت وتبديل زيت، ميزان وترصيص. ابحث بمقاس الإطار أو باسم سيارتك واطلب عبر واتساب.",
    og: "زاد للإطارات – تواير وجنوط وزيوت في صلالة",
    locale: "ar_OM",
    dir: "rtl",
  },
  fa: {
    title: "زاد | تایر، رینگ و روغن در صلاله – صنعیه صحلنوت",
    desc: "فروش تایرهای اصلی با ضمانت نمایندگی (بریجستون، یوکوهاما، تویو، نکسن)، رینگ، روغن و تعویض روغن، تنظیم فرمان و بالانس در صلاله. جستجو با سایز تایر یا اسم ماشین و سفارش با واتساپ.",
    og: "زاد – تایر، رینگ و روغن در صلاله",
    locale: "fa_IR",
    dir: "rtl",
  },
  en: {
    title: "Zad Tires Salalah | Tyres, Rims & Oil – Sahalnoot Industrial Area",
    desc: "Genuine tyres with dealer warranty (Bridgestone, Yokohama, Toyo, Nexen), rims, engine oil and oil change, alignment and balancing in Salalah, Oman. Search by tyre size or by your car and order on WhatsApp.",
    og: "Zad Tires – tyres, rims and oil in Salalah",
    locale: "en_US",
    dir: "ltr",
  },
};

const ORIGIN = "https://zadcsc.com";

// Serves the home page with <html lang>, title, description and preview tags in the chosen language.
export async function homePage(req, env, url) {
  const lang = pickLang({
    param: url.searchParams.get("lang"),
    cookie: req.headers.get("cookie"),
    country: req.cf && req.cf.country,
    acceptLanguage: req.headers.get("accept-language"),
    userAgent: req.headers.get("user-agent"),
  });
  const s = SEO[lang];
  const param = ok(url.searchParams.get("lang"));
  const canonical = param ? `${ORIGIN}/?lang=${param}` : `${ORIGIN}/`;

  // Fetch the page without conditional headers; the ETag below is per language.
  const h = new Headers(req.headers);
  h.delete("if-none-match");
  h.delete("if-modified-since");
  const res = await env.ASSETS.fetch(new Request(`${url.origin}/`, { method: req.method === "HEAD" ? "HEAD" : "GET", headers: h }));
  if (res.status !== 200) return res;

  const base = (res.headers.get("etag") || "").replace(/^W\//, "").replace(/"/g, "");
  const etag = base ? `"${base}-${lang}${param ? "-p" : ""}"` : null;
  const vary = "Accept-Language, Cookie";
  const inm = req.headers.get("if-none-match");
  if (etag && inm && inm.split(",").map(x => x.trim().replace(/^W\//, "")).includes(etag)) {
    return new Response(null, { status: 304, headers: { etag, vary, "cache-control": "no-cache" } });
  }

  const out = new HTMLRewriter()
    .on("html", { element(e) { e.setAttribute("lang", lang); e.setAttribute("dir", s.dir); e.setAttribute("data-lang", lang); } })
    .on("title", { element(e) { e.setInnerContent(s.title); } })
    .on('meta[name="description"]', { element(e) { e.setAttribute("content", s.desc); } })
    .on('meta[property="og:title"]', { element(e) { e.setAttribute("content", s.og); } })
    .on('meta[property="og:description"]', { element(e) { e.setAttribute("content", s.desc); } })
    .on('meta[property="og:locale"]', { element(e) { e.setAttribute("content", s.locale); } })
    .on('meta[property="og:url"]', { element(e) { e.setAttribute("content", canonical); } })
    .on('link[rel="canonical"]', { element(e) { e.setAttribute("href", canonical); } })
    .transform(res);

  const r = new Response(out.body, out);
  r.headers.set("content-language", lang);
  r.headers.set("vary", vary);
  r.headers.set("cache-control", "no-cache");
  r.headers.delete("content-length");
  if (etag) r.headers.set("etag", etag); else r.headers.delete("etag");
  return r;
}
