// Questions customers ask (Instagram DMs), as a page that works without JavaScript, so Google and
// AI assistants (ChatGPT, Gemini, Perplexity, Claude) can read it: /faq (Arabic), /en/faq, /fa/faq.
// The visible answers and the FAQPage structured data come from the same text below, so they never differ.
// Prices come only from the site's own tyre list (D1), never typed here.

import { ORIGIN, PHONE, PHONE_SHOWN, WA_NUMBER, MAP_URL, INSTAGRAM, shopLd, ldJson } from "./shop.js";

export const FAQ_PATHS = { ar: "/faq", en: "/en/faq", fa: "/fa/faq" };

export function faqLangOf(pathname) {
  const p = String(pathname || "").replace(/\/+$/, "");
  return Object.keys(FAQ_PATHS).find(l => FAQ_PATHS[l] === p) || null;
}

// PLACEHOLDERS waiting for Zaad. null = not known yet: the page shows a marked box and the question
// stays out of the structured data. Put his own words here when he answers.
export const PH = {
  hours: {                                   // opening hours, Zaad Jan 1 2027 (also HOURS in src/shop.js)
    ar: "نفتح كل يوم من الساعة 9 الصبح إلى 11:30 بالليل، ويوم الجمعة من الساعة 5 العصر إلى 11:30 بالليل (بتوقيت عُمان).",
    en: "We're open every day from 9:00 AM to 11:30 PM, and on Friday from 5:00 PM to 11:30 PM (Oman time).",
    fa: "هر روز از ساعت ۹ صبح تا ۱۱:۳۰ شب باز هستیم، و جمعه‌ها از ساعت ۵ عصر تا ۱۱:۳۰ شب (به وقت عمان).",
  },
  pay: {                                     // cash or card (card machines at Bank Sohar and Bank Dhofar), no instalments
    ar: "تقدر تدفع نقدًا أو بالبطاقة.",
    en: "You can pay cash or by card.",
    fa: "می‌توانی نقدی یا با کارت پرداخت کنی.",
  },
  oil: {                                     // 5 rial when the customer brings the oil; free with the shop's oil (Zaad)
    ar: "وإذا جبت الزيت معك، أجرة التبديل مع كل هذي الخدمات 5 ر.ع.",
    en: "If you bring your own oil, the oil change with all of this costs 5 OMR.",
    fa: "اگر روغن را خودت بیاوری، تعویض روغن با همه‌ی این خدمات ۵ ریال است.",
  },
};
const PH_LABEL = {
  hours: { ar: "ساعات الدوام: بانتظار تأكيد زاد", en: "Opening hours: waiting for Zaad", fa: "ساعت کاری: منتظر تأیید زاد" },
  pay: { ar: "نقدًا فقط أو بالبطاقة أيضًا: بانتظار تأكيد زاد", en: "Cash only, or card too: waiting for Zaad", fa: "فقط نقدی یا کارت هم: منتظر تأیید زاد" },
  oil: { ar: "سعر تبديل الزيت: بانتظار زاد", en: "Oil change price: waiting for Zaad", fa: "قیمت تعویض روغن: منتظر زاد" },
};

const T = {
  ar: {
    dir: "rtl",
    title: "الأسئلة الشائعة | زاد للإطارات صلالة – أسعار التواير والضمان والخدمات",
    desc: "أجوبة زاد للإطارات في صناعية صحلنوت، صلالة: أسعار التواير للمقاسات المتوفرة، تواير 2026، الضمان، الخدمات، الدفع والحجز عبر واتساب.",
    h1: "الأسئلة الشائعة",
    intro: "أجوبة أكثر الأسئلة اللي توصلنا على الإنستغرام والواتساب، من زاد للإطارات في صناعية صحلنوت، صلالة.",
    map: "خرائط جوجل", build: "zadcsc.com/build", wa: "واتساب",
    omr: "ر.ع.", per: "للإطار", offer: "عرض 3+1: اشترِ 3 واحصل على الرابع مجانًا",
    noPrices: "الأسعار مكتوبة في صفحة كل إطار على الموقع.",
    call: "اتصال", waBtn: "واتساب", mapBtn: "الموقع على الخريطة", home: "الصفحة الرئيسية",
    addr: "صناعية صحلنوت، صلالة، ظفار، سلطنة عُمان",
    waHi: "السلام عليكم، عندي سؤال",
    qa: [
      ["وين محل زاد للإطارات في صلالة؟",
        "محلنا في صناعية صحلنوت، صلالة، محافظة ظفار، سلطنة عُمان. الموقع على {MAP}. للاتصال أو واتساب: {TEL}."],
      ["متى أوقات الدوام؟", "{HOURS}"],
      ["كم أسعار التواير في صلالة؟ وهل مقاسي متوفر؟",
        "هذي أسعار التواير المعروضة الحين على موقعنا، للإطار الواحد شامل التركيب وترصيص الإطار (ضبط الميزان غير مشمول): {PRICES} لأي مقاس ثاني، اختر سيارتك أو اكتب مقاسك في {BUILD}، أو أرسل لنا صورة جنب الإطار على {WA} ونرد عليك بالسعر والتوفر."],
      ["عندكم تواير سنة 2026؟",
        "تواريخ إنتاج تواير زاد حديثة، 2025 و2026، وسنة الإنتاج مكتوبة في صفحة كل إطار على الموقع. إذا تبغى سنة معيّنة لمقاسك، اسألنا على {WA} قبل ما تجي ونأكد لك تاريخ الإنتاج (DOT)."],
      ["كم مدة الضمان؟",
        "التواير عليها ضمان الوكيل من سنة إلى 5 سنوات حسب الإطار، والمدة مكتوبة في صفحة كل إطار. كل البطاريات وحساسات ضغط الهواء (TPMS) عليها ضمان سنة."],
      ["هل التركيب والترصيص داخل في السعر؟",
        "نعم. سعر الإطار على الموقع يشمل التركيب وترصيص الإطار. ضبط الميزان غير مشمول، ونأكد لك سعره على واتساب قبل الشغل."],
      ["وش الخدمات اللي عندكم غير التواير؟",
        "تبديل زيت المحرك، تركيب التواير وترصيص الإطار، ضبط الميزان، البطاريات، كهرباء السيارات، التكييف، نظام التعليق (المساعدات والأذرعة)، زيت القير، تنظيف البخاخات، حساسات ضغط الهواء (TPMS)، إصلاح المكينة، فحمات البريك، خرط الديسكات والطنابير، تصليح الجنوط، وفحص شامل للسيارة. الصبغ والسمكرة نرسلها لورشة نتعامل معها."],
      ["وش يشمل تبديل الزيت عندكم؟",
        "مع تبديل الزيت نغسل المكينة بمنظف K2، ونكمّل زيت الدركسون وزيت البريك وماي الرديتر وماي المساحات إذا ناقصة، ونشحّم عمود الدفع (الكردان) في سيارات الدفع الرباعي إذا يحتاج، ونفحص زيت الدبل والدفرنس. وإذا الزيت من عندنا، هذي الخدمات كلها مجانًا. {OIL}"],
      ["كيف الدفع؟ عندكم تقسيط؟", "ما عندنا تقسيط، والدفع كامل عند التركيب. {PAY}"],
      ["كيف أطلب أو أحجز موعد؟",
        "اختر سيارتك ومقاسك وإطارك في {BUILD} وشوف السعر، وبعدين احجز التركيب على {WA}. أو كلّمنا مباشرة على {TEL}."],
      ["تسوّون فحص شامل للسيارة؟",
        "نعم. نفحص التعليق الأمامي والخلفي والمكينة والبودي والقير وباقي السيارة، ونقول لك وش فيه مشكلة ووش يحتاج تبديل."],
      ["تصلّحون الجنوط؟", "نعم، نصلّح الجنوط. أرسل لنا صورة الجنط على {WA} ونقول لك السعر."],
    ],
  },
  en: {
    dir: "ltr",
    title: "FAQ | Zad Tires Salalah – tyre prices, warranty and services",
    desc: "Answers from Zad Tires in Sahalnoot Industrial Area, Salalah: tyre prices for sizes on the site, 2026 tyres, warranty, services, payment and booking on WhatsApp.",
    h1: "Frequently asked questions",
    intro: "Answers to the questions we get most on Instagram and WhatsApp, from Zad Tires in Sahalnoot Industrial Area, Salalah, Oman.",
    map: "Google Maps", build: "zadcsc.com/build", wa: "WhatsApp",
    omr: "OMR", per: "per tyre", offer: "3+1 offer: buy 3, get the 4th free",
    noPrices: "Prices are shown on each tyre's page on the site.",
    call: "Call", waBtn: "WhatsApp", mapBtn: "Map", home: "Home page",
    addr: "Sahalnoot Industrial Area, Salalah, Dhofar, Oman",
    waHi: "Hello, I have a question",
    qa: [
      ["Where is Zad Tires in Salalah?",
        "Our shop is in Sahalnoot Industrial Area (صناعية صحلنوت), Salalah, Dhofar, Oman. Location on {MAP}. Call or WhatsApp: {TEL}."],
      ["What are your opening hours?", "{HOURS}"],
      ["How much are tyres in Salalah? Do you have my size?",
        "These are the tyre prices on our site right now, per tyre, including fitting and wheel balancing (wheel alignment not included): {PRICES} For any other size, choose your car or type your size at {BUILD}, or send a photo of the tyre's sidewall on {WA} and we'll reply with price and stock."],
      ["Do you have 2026 tyres?",
        "Our tyres have recent production dates, 2025 and 2026, and the production year is shown on each tyre's page. If you want a particular year for your size, ask us on {WA} before you come and we'll confirm the production date (DOT)."],
      ["What warranty do you give?",
        "Tyres carry the dealer warranty of 1 to 5 years depending on the tyre; each tyre's page shows its years. All batteries and tyre pressure sensors (TPMS) carry a 1-year warranty."],
      ["Are fitting and balancing included in the price?",
        "Yes. The tyre price on the site includes fitting and wheel balancing. Wheel alignment is not included; we confirm its price on WhatsApp before the work."],
      ["What services do you offer besides tyres?",
        "Oil change, tyre fitting and balancing, wheel alignment, batteries, auto electrics, AC, suspension, gear oil, injector cleaning, TPMS sensors, engine repair, brake pads, brake disc and drum machining, rim repair and full car inspection. Paint and bodywork go to a partner workshop we work with."],
      ["What does your oil change include?",
        "With the oil change we wash the engine with K2 cleaner, top up power-steering oil, brake fluid, radiator water and washer water if low, grease the propshaft on 4x4 cars when needed, and check transfer-case and differential oil. If you buy the oil from us, all of this is free. {OIL}"],
      ["How do I pay? Do you offer instalments?", "We don't offer instalments; payment is in full at fitting. {PAY}"],
      ["How do I order or book?",
        "Choose your car, size and tyre at {BUILD} to see the price, then book the fitting on {WA}. Or call us on {TEL}."],
      ["Do you do a full car inspection?",
        "Yes. We check the front and rear suspension, engine, body, gearbox and the rest of the car, then tell you what is wrong and what needs replacing."],
      ["Do you repair rims?", "Yes, we repair rims. Send a photo of the rim on {WA} and we'll tell you the price."],
    ],
  },
  fa: {
    dir: "rtl",
    title: "سؤال‌های رایج | زاد، تایر در صلاله – قیمت، ضمانت و خدمات",
    desc: "جواب سؤال‌های رایج از زاد در صنعیه صحلنوت صلاله: قیمت تایر سایزهای روی سایت، تایر ۲۰۲۶، ضمانت، خدمات، پرداخت و رزرو با واتساپ.",
    h1: "سؤال‌های رایج",
    intro: "جواب سؤال‌هایی که بیشتر در اینستاگرام و واتساپ از ما می‌پرسند، از زاد در صنعیه صحلنوت، صلاله، عمان.",
    map: "نقشه‌ی گوگل", build: "zadcsc.com/build", wa: "واتساپ",
    omr: "ریال", per: "هر حلقه", offer: "پیشنهاد ۳+۱: سه حلقه بخر، چهارمی رایگان",
    noPrices: "قیمت هر تایر در صفحه‌ی همان تایر روی سایت هست.",
    call: "تماس", waBtn: "واتساپ", mapBtn: "نقشه", home: "صفحه‌ی اصلی",
    addr: "صنعیه صحلنوت، صلاله، ظفار، عمان",
    waHi: "سلام، یک سؤال دارم",
    qa: [
      ["مغازه‌ی زاد در صلاله کجاست؟",
        "مغازه‌ی ما در صنعیه صحلنوت، صلاله، استان ظفار، عمان است. موقعیت روی {MAP}. تماس یا واتساپ: {TEL}."],
      ["ساعت کاری‌تان چیست؟", "{HOURS}"],
      ["قیمت تایر در صلاله چند است؟ سایز من را دارید؟",
        "این‌ها قیمت تایرهایی است که الان روی سایت ماست، هر حلقه با نصب و بالانس (تنظیم فرمان شامل نیست): {PRICES} برای سایزهای دیگر، ماشینت را انتخاب کن یا سایزت را در {BUILD} بنویس، یا عکس بغل تایر را در {WA} بفرست تا قیمت و موجودی را بگوییم."],
      ["تایر تولید ۲۰۲۶ دارید؟",
        "تاریخ تولید تایرهای زاد جدید است، ۲۰۲۵ و ۲۰۲۶، و سال تولید در صفحه‌ی هر تایر روی سایت نوشته شده. اگر سال خاصی برای سایزت می‌خواهی، قبل از آمدن در {WA} بپرس تا تاریخ تولید (DOT) را تأیید کنیم."],
      ["ضمانت چقدر است؟",
        "تایرها ضمانت نمایندگی دارند، از ۱ تا ۵ سال بسته به تایر، و مدتش در صفحه‌ی هر تایر نوشته شده. همه‌ی باتری‌ها و سنسورهای باد تایر (TPMS) یک سال ضمانت دارند."],
      ["نصب و بالانس در قیمت هست؟",
        "بله. قیمت تایر روی سایت با نصب و بالانس است. تنظیم فرمان شامل نیست و قیمتش را قبل از کار در واتساپ تأیید می‌کنیم."],
      ["غیر از تایر چه خدماتی دارید؟",
        "تعویض روغن موتور، نصب و بالانس تایر، تنظیم فرمان، باتری، برق خودرو، کولر، جلوبندی و سیستم تعلیق، روغن گیربکس، شستشوی انژکتور، سنسور باد تایر (TPMS)، تعمیر موتور، لنت ترمز، تراش دیسک و کاسه، تعمیر رینگ و معاینه‌ی کامل خودرو. صافکاری و رنگ را به تعمیرگاهی که با آن کار می‌کنیم می‌فرستیم."],
      ["تعویض روغن شما شامل چه چیزهایی است؟",
        "همراه تعویض روغن، موتور را با شوینده‌ی K2 می‌شوییم، روغن هیدرولیک فرمان، روغن ترمز، آب رادیاتور و آب شیشه‌شوی را اگر کم باشد پر می‌کنیم، گاردان ماشین‌های دودیفرانسیل را در صورت نیاز گریس می‌زنیم و روغن دبل و دیفرانسیل را چک می‌کنیم. اگر روغن را از ما بخری، همه‌ی این‌ها رایگان است. {OIL}"],
      ["پرداخت چطور است؟ قسطی دارید؟", "قسطی نداریم و پرداخت کامل موقع نصب است. {PAY}"],
      ["چطور سفارش بدهم یا وقت بگیرم؟",
        "ماشین، سایز و تایرت را در {BUILD} انتخاب کن تا قیمت را ببینی، بعد نصب را در {WA} رزرو کن. یا با {TEL} تماس بگیر."],
      ["معاینه‌ی کامل خودرو انجام می‌دهید؟",
        "بله. جلوبندی و عقب‌بندی، موتور، بدنه، گیربکس و بقیه‌ی ماشین را بررسی می‌کنیم و می‌گوییم چه ایرادی دارد و چه چیزی باید عوض شود."],
      ["رینگ تعمیر می‌کنید؟", "بله، رینگ تعمیر می‌کنیم. عکس رینگ را در {WA} بفرست تا قیمت را بگوییم."],
    ],
  },
};

export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const faNum = (s, lang) => (lang === "fa" ? String(s).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(s));
const money = n => (Math.round(n * 1000) / 1000).toFixed(3);
const waURL = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

// priced tyres from the site's own list -> one line each, cheapest first
export function priceLines(tyres) {
  return (tyres || [])
    .filter(t => t && +t.price > 0 && t.size)
    .sort((a, b) => a.size.localeCompare(b.size) || a.price - b.price)
    .slice(0, 30)
    .map(t => ({ size: String(t.size), name: `${t.brand || ""} ${t.pattern || ""}`.trim(), price: money(+t.price), offer: t.offer === "3+1" }));
}

// one answer: the {TOKENS} become links (html) or plain words (structured data)
function fill(text, lang, lines, html) {
  const t = T[lang];
  const link = (href, label, ext = true) => (html ? `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(label)}</a>` : label);
  const out = [];
  let rest = text;
  for (;;) {
    const m = rest.match(/\{([A-Z]+)\}/);
    if (!m) { out.push(html ? esc(rest) : rest); break; }
    out.push(html ? esc(rest.slice(0, m.index)) : rest.slice(0, m.index));
    rest = rest.slice(m.index + m[0].length);
    const k = m[1];
    if (k === "MAP") out.push(html ? link(MAP_URL, t.map) : `${t.map} (${MAP_URL})`);
    else if (k === "TEL") out.push(html ? `<a href="tel:${PHONE}" dir="ltr" class="ltr">${PHONE_SHOWN}</a>` : PHONE_SHOWN);
    else if (k === "WA") out.push(html ? link(waURL(t.waHi), t.wa) : `${t.wa} (${PHONE_SHOWN})`);
    else if (k === "BUILD") out.push(html ? link(`/build?lang=${lang}`, t.build, false) : `${ORIGIN}/build`);
    else if (k === "PRICES") {
      if (!lines.length) out.push(html ? esc(t.noPrices) : t.noPrices);
      else if (html) out.push(`</p><ul class="prices">${lines.map(l => `<li><b class="sz" dir="ltr">${esc(l.size)}</b><span class="nm" dir="ltr">${esc(l.name)}</span><span class="pr"><b dir="ltr">${esc(faNum(l.price, lang))}</b> ${esc(t.omr)} ${esc(t.per)}</span>${l.offer ? `<small>${esc(t.offer)}</small>` : ""}</li>`).join("")}</ul><p>`);
      else out.push(lines.map(l => `${l.size} ${l.name}: ${l.price} ${t.omr} ${t.per}${l.offer ? ` (${t.offer})` : ""}`).join("; ") + ".");
    } else {
      const key = k.toLowerCase();
      const v = PH[key] && PH[key][lang];
      if (v) out.push(html ? esc(v) : v);
      else out.push(html ? `<mark class="ph">[${esc(PH_LABEL[key][lang])}]</mark>` : null);
    }
  }
  if (out.includes(null)) return null; // an unanswered placeholder: not for structured data
  return out.join("").replace(/\s+$/, "");
}

export function faqLd(lang, tyres) {
  const lines = priceLines(tyres);
  const items = T[lang].qa
    .map(([q, a]) => [q, fill(a, lang, lines, false)])
    .filter(([, a]) => a)
    .map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }));
  return { "@context": "https://schema.org", "@type": "FAQPage", "@id": `${ORIGIN}${FAQ_PATHS[lang]}#faq`, inLanguage: lang, about: { "@id": `${ORIGIN}/#shop` }, mainEntity: items };
}

const CSS = `@font-face{font-family:"Rubik";src:url(/fonts/rubik-bold.woff2) format("woff2");font-weight:100 799;font-display:swap}
@font-face{font-family:"Rubik";src:url(/fonts/rubik-black.woff2) format("woff2");font-weight:800 1000;font-display:swap}
:root{--y:#FF8000;--ink:#0A0A0A;--ink2:#1A1A1A;--ink3:#262626;--line:#2A2A2A;--mut:#AAAAAA;--wa:#1FAF55}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{font-family:"Rubik",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;font-weight:700;background:var(--ink);color:#fff;line-height:1.75;-webkit-font-smoothing:antialiased}
a{color:var(--y)}
.ltr{direction:ltr;unicode-bidi:isolate;display:inline-block}
:focus-visible{outline:2px solid var(--y);outline-offset:2px}
header{position:sticky;top:0;z-index:5;background:rgba(14,14,14,.94);border-bottom:1px solid var(--line)}
.hbar{max-width:860px;margin:0 auto;padding:0 16px;height:60px;display:flex;align-items:center;gap:12px}
.logo{display:flex;align-items:center;gap:9px;font-weight:900;font-size:18px;white-space:nowrap;color:#fff;text-decoration:none}
.logo i{font-style:normal;color:var(--y);margin-inline-start:4px}
.lang{margin-inline-start:auto;display:flex;background:var(--ink3);border-radius:999px;padding:3px}
.lang a{padding:4px 11px;border-radius:999px;font-size:13px;color:#bbb;text-decoration:none}
.lang a.on{background:#fff;color:var(--ink)}
main{max-width:860px;margin:0 auto;padding:22px 16px 40px}
h1{font-weight:900;font-size:30px;line-height:1.3}
h1:after{content:"";display:block;width:56px;height:4px;background:var(--y);border-radius:4px;margin-top:10px}
.intro{color:var(--mut);margin:12px 0 22px;font-size:15px}
.q{background:var(--ink2);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin-bottom:12px}
.q h2{font-weight:900;font-size:18px;line-height:1.45;margin-bottom:6px}
.q p{color:#ddd;font-size:15px}
.prices{list-style:none;margin:10px 0;display:grid;gap:8px}
.prices li{background:var(--ink);border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}
.prices .sz{color:var(--y);font-weight:900;font-size:17px}
.prices .nm{color:#eee;font-size:14px;flex:1;min-width:140px;text-align:start}
.prices .pr{font-size:14px;color:var(--mut)}.prices .pr b{color:#fff;font-size:17px;font-weight:900}
.prices small{flex-basis:100%;color:var(--y);font-size:12px}
mark.ph{background:#3a2400;color:#FFB766;border:1px dashed var(--y);border-radius:6px;padding:1px 6px}
.contact{margin-top:22px;background:var(--ink2);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.contact p{color:var(--mut);font-size:14px;margin-bottom:12px}
.btns{display:flex;flex-wrap:wrap;gap:8px}
.btn{flex:1;min-width:110px;text-align:center;padding:11px 14px;border-radius:999px;font-weight:900;text-decoration:none;color:var(--ink);background:var(--y)}
.btn.wa{background:var(--wa);color:#fff}.btn.gh{background:var(--ink3);color:#fff}
footer{text-align:center;color:#777;font-size:13px;padding:10px 16px 30px}`;

// the whole page, ready to send; tyres = priced, in-stock tyres from the site (may be empty)
export function faqPage(lang, tyres) {
  const t = T[lang];
  const lines = priceLines(tyres);
  const url = `${ORIGIN}${FAQ_PATHS[lang]}`;
  const alt = Object.entries(FAQ_PATHS).map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}${p}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${ORIGIN}/faq">`;
  const langs = [["fa", "فا"], ["ar", "ع"], ["en", "EN"]].map(([l, n]) => `<a href="${FAQ_PATHS[l]}" hreflang="${l}"${l === lang ? ' class="on" aria-current="page"' : ""}>${n}</a>`).join("");
  const qs = t.qa.map(([q, a]) => `<section class="q"><h2>${esc(q)}</h2><p>${fill(a, lang, lines, true)}</p></section>`).join("\n").replace(/<p>\s*<\/p>/g, "");
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${url}">
${alt}
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#0A0A0A">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Zad Tires">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${ORIGIN}/og-image.png">
<link rel="preload" href="/fonts/rubik-bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/rubik-black.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${ldJson(shopLd())}</script>
<script type="application/ld+json">${ldJson(faqLd(lang, tyres))}</script>
<style>${CSS}</style>
</head>
<body>
<header><div class="hbar"><a class="logo" href="/?lang=${lang}" aria-label="Zad Tires"><img src="/mark.svg" width="34" height="34" alt=""><span dir="ltr">ZAD<i>TIRES</i></span></a><nav class="lang" aria-label="Language">${langs}</nav></div></header>
<main>
<h1>${esc(t.h1)}</h1>
<p class="intro">${esc(t.intro)}</p>
${qs}
<div class="contact"><p>${esc(t.addr)} · <span class="ltr" dir="ltr">${PHONE_SHOWN}</span></p><div class="btns"><a class="btn wa" href="${esc(waURL(t.waHi))}" target="_blank" rel="noopener">${esc(t.waBtn)}</a><a class="btn" href="tel:${PHONE}">${esc(t.call)}</a><a class="btn gh" href="${MAP_URL}" target="_blank" rel="noopener">${esc(t.mapBtn)}</a></div></div>
</main>
<footer><a href="/?lang=${lang}" style="color:#999">${esc(t.home)}</a> · <a href="${INSTAGRAM}" target="_blank" rel="noopener" style="color:#999">Instagram</a> · © Zad Tires, Salalah</footer>
<!-- Cloudflare Web Analytics --><script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "fe2c62442c214cc1b8090d02e72be106"}'></script>
</body>
</html>`;
}

export const FAQ_CSP = "default-src 'self'; script-src https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data:; style-src 'unsafe-inline'; font-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'; object-src 'none'";
