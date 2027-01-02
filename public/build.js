// Tyre builder page (/build): car -> size -> tyre -> quantity and extras -> summary -> WhatsApp.
// Data comes from GET /api/builder (only priced, in-stock tyres). No writes: booking happens in WhatsApp.
import { esc, thumbOf, money, quote, waText, waOrderText, waURL, pickLang, QTYS, parseSize, digits } from "./build-core.js";

const TX = {
  ar: {
    title: "ابنِ طلب تواير سيارتك | زاد للإطارات صلالة", loading: "لحظة…", load_err: "ما قدرنا نحمّل القائمة. حدّث الصفحة أو اسألنا واتساب.",
    s0: "السيارة", s1: "المقاس", s2: "الإطار", s3: "الإضافات", s4: "الطلب",
    car_h: "اختر سيارتك", car_p: "اختر سيارتك ونعرض لك كل مقاساتها، واللي سعرها على الموقع يطلع أول.", know_size: "أعرف مقاس الإطار",
    car_none: "سيارتك مو في القائمة؟ اسألنا واتساب", years: "موديل",
    search_ph: "اكتب سيارتك: كامري، باترول، تاهو…", popular: "الأكثر طلباً", brands: "أو اختر الشركة", no_match: "ما لقينا سيارة بهذا الاسم.", sizes_hit: "مقاسات",
    size_h: "اختر المقاس", size_p: "المقاس مكتوب على جنب الإطار، مثل 235/45R18.", size_car: "المقاسات المناسبة لسيارتك", all_sizes: "عرض كل المقاسات",
    more_h: "مقاسات أخرى لسيارتك", more_p: "ما عندنا سعرها على الموقع الحين. اسألنا واتساب عن السعر والتوفر.", ask_price: "اسأل عن السعر", find_h: "اكتب مقاس إطارك", ask_h: "اسأل عن هذا المقاس", find_p: "اكتبه مثل ما هو على جنب الإطار، أو اختر العرض والارتفاع والقطر.", find_ph: "مثلاً 265/65R17", w_l: "العرض", p_l: "الارتفاع", r_l: "القطر", priced_h: "مقاسات بسعر على الموقع", find_hint: "اكتب المقاس كامل مثل 265/65R17 أو 2656517.", ask_p: "سعرها مو على الموقع الحين. اسألنا واتساب.",
    from: "من", tyres_n: n => n === 1 ? "إطار واحد" : n === 2 ? "إطاران" : `${n} إطارات`,
    tyre_h: "اختر الإطار", tyre_p: "السعر للإطار الواحد، شامل التركيب والترصيص.", warranty: "ضمان", made: "صنع",
    offer: "3+1 مجاناً", tag_war: n => `ضمان ${n} ${n === 1 ? "سنة" : n === 2 ? "سنتين" : "سنوات"}`, qty_bar: "العدد", picked: "مختار",
    x_h: "خدمات إضافية", qty_l: "كم إطار تحتاج؟", qty_n: n => n === 1 ? "إطار" : n === 2 ? "إطاران" : "إطارات",
    bal: "ترصيص الإطارات", bal_s: "توزين الإطار على الجنط", included: "مشمول في السعر",
    align: "ضبط الميزان", align_s: "ضبط زوايا العجلات بعد التركيب",
    tpms: "حساس ضغط الهواء (TPMS)", tpms_s: "حساس جديد لكل إطار تختاره", tpms_n: "العدد",
    on_request: "السعر عند الاستفسار", x_note: "سعر الإضافات نأكده لك على واتساب قبل التركيب.",
    sum_h: "طلبك", sum_p: "راجع الطلب واحجز التركيب عبر واتساب.", car: "السيارة", size: "المقاس", tyre: "الإطار", qty: "العدد",
    free_line: "إطار مجاني (عرض 3+1)", extras: "الإضافات", none: "بدون", total: "المجموع",
    book: "احجز عبر واتساب", next: "التالي", pick_hint: "اختر الإطار وشوف السعر", per: "للإطار", omr: "ر.ع.",
    plus_ext: "+ الإضافات عند الاستفسار", total_l: "المجموع",
    wa_order: "رقم الطلب", wa_link: "تفاصيل الطلب والسعر", wa_hi: "مرحبا، أبغى أحجز تركيب تواير:", wa_car: "السيارة", wa_size: "المقاس", wa_tyre: "الإطار", wa_qty: "العدد", wa_extras: "الإضافات",
    wa_total: "المجموع", wa_extras_after: "سعر الإضافات", wa_from: "الطلب من صفحة zadcsc.com/build", wa_q: "مرحبا، أبحث عن تواير لسيارتي:", sep: "، ",
  },
  fa: {
    title: "سفارش تایر قدم‌به‌قدم | زاد، صلاله", loading: "یک لحظه…", load_err: "فهرست بار نشد. صفحه را تازه کنید یا در واتساپ بپرسید.",
    s0: "ماشین", s1: "سایز", s2: "تایر", s3: "اضافه‌ها", s4: "سفارش",
    car_h: "ماشینت را انتخاب کن", car_p: "ماشینت را انتخاب کن تا همه سایزهایش را ببینی؛ سایزهای قیمت‌دار اول می‌آیند.", know_size: "سایز تایر را می‌دانم",
    car_none: "ماشینت در فهرست نیست؟ در واتساپ بپرس", years: "مدل",
    search_ph: "اسم ماشین را بنویس: کمری، پاترول، تاهو…", popular: "پرطرفدار", brands: "یا شرکت را انتخاب کن", no_match: "ماشینی با این اسم پیدا نشد.", sizes_hit: "سایزها",
    size_h: "سایز را انتخاب کن", size_p: "سایز روی دیواره‌ی تایر نوشته شده، مثل 235/45R18.", size_car: "سایزهای مناسب ماشینت", all_sizes: "همه‌ی سایزها",
    more_h: "سایزهای دیگر ماشینت", more_p: "قیمتشان هنوز روی سایت نیست. قیمت و موجودی را در واتساپ بپرس.", ask_price: "قیمت را بپرس", find_h: "سایز تایرت را بنویس", ask_h: "این سایز را بپرس", find_p: "همان‌طور که روی بغل تایر نوشته بنویس، یا عرض و ارتفاع و رینگ را انتخاب کن.", find_ph: "مثلاً 265/65R17", w_l: "عرض", p_l: "ارتفاع", r_l: "رینگ", priced_h: "سایزهای قیمت‌دار روی سایت", find_hint: "سایز را کامل بنویس، مثل 265/65R17 یا 2656517.", ask_p: "قیمتش هنوز روی سایت نیست. در واتساپ بپرس.",
    from: "از", tyres_n: n => `${n.toLocaleString("fa")} تایر`,
    tyre_h: "تایر را انتخاب کن", tyre_p: "قیمت هر حلقه، با نصب و بالانس.", warranty: "ضمانت", made: "ساخت",
    offer: "\u2066۳+۱\u2069 رایگان", tag_war: n => `ضمانت ${n.toLocaleString("fa")} سال`, qty_bar: "تعداد", picked: "انتخاب شد",
    x_h: "خدمات اضافه", qty_l: "چند حلقه لازم داری؟", qty_n: () => "حلقه",
    bal: "بالانس چرخ", bal_s: "وزنه‌گذاری تایر روی رینگ", included: "در قیمت حساب شده",
    align: "تنظیم فرمان (میزان)", align_s: "تنظیم زاویه‌ی چرخ‌ها بعد از نصب",
    tpms: "سنسور باد تایر (TPMS)", tpms_s: "سنسور نو برای هر تایری که انتخاب می‌کنی", tpms_n: "تعداد",
    on_request: "قیمت با استعلام", x_note: "قیمت اضافه‌ها را قبل از نصب در واتساپ به شما می‌گوییم.",
    sum_h: "سفارش شما", sum_p: "سفارش را ببین و نصب را با واتساپ رزرو کن.", car: "ماشین", size: "سایز", tyre: "تایر", qty: "تعداد",
    free_line: "تایر رایگان (پیشنهاد \u2066۳+۱\u2069)", extras: "اضافه‌ها", none: "هیچ", total: "جمع",
    book: "رزرو با واتساپ", next: "بعدی", pick_hint: "تایر را انتخاب کن و قیمت را ببین", per: "هر حلقه", omr: "ریال",
    plus_ext: "+ اضافه‌ها با استعلام", total_l: "جمع",
    wa_order: "شماره‌ی سفارش", wa_link: "جزئیات سفارش و قیمت", wa_hi: "سلام، می‌خواهم نصب تایر رزرو کنم:", wa_car: "ماشین", wa_size: "سایز", wa_tyre: "تایر", wa_qty: "تعداد", wa_extras: "اضافه‌ها",
    wa_total: "جمع", wa_extras_after: "قیمت اضافه‌ها", wa_from: "سفارش از صفحه‌ی zadcsc.com/build", wa_q: "سلام، دنبال تایر برای ماشینم هستم:", sep: "، ",
  },
  en: {
    title: "Build your tyre order | Zad Tires Salalah", loading: "One moment…", load_err: "We couldn't load the list. Refresh the page or ask us on WhatsApp.",
    s0: "Car", s1: "Size", s2: "Tyre", s3: "Extras", s4: "Order",
    car_h: "Choose your car", car_p: "Pick your car to see all its sizes; sizes priced on the site come first.", know_size: "I know my tyre size",
    car_none: "Car not listed? Ask us on WhatsApp", years: "Years",
    search_ph: "Type your car: Camry, Patrol, Tahoe…", popular: "Most asked", brands: "Or pick the brand", no_match: "No car found with that name.", sizes_hit: "Sizes",
    size_h: "Choose the size", size_p: "The size is printed on the tyre's side, like 235/45R18.", size_car: "Sizes that fit your car", all_sizes: "Show all sizes",
    more_h: "Other sizes for your car", more_p: "Not priced on the site yet. Ask us on WhatsApp for price and stock.", ask_price: "Ask for price", find_h: "Type your tyre size", ask_h: "Ask about this size", find_p: "Type it as written on the tyre wall, or pick width, profile and rim.", find_ph: "e.g. 265/65R17", w_l: "Width", p_l: "Profile", r_l: "Rim", priced_h: "Priced on the site", find_hint: "Type the full size, like 265/65R17 or 2656517.", ask_p: "Not priced on the site yet. Ask us on WhatsApp.",
    from: "from", tyres_n: n => `${n} tyre${n === 1 ? "" : "s"}`,
    tyre_h: "Choose your tyre", tyre_p: "Price per tyre, fitting and balancing included.", warranty: "Warranty", made: "Made in",
    offer: "3+1 free", tag_war: n => `${n}-year warranty`, qty_bar: "Qty", picked: "Chosen",
    x_h: "Extra services", qty_l: "How many tyres?", qty_n: n => n === 1 ? "tyre" : "tyres",
    bal: "Wheel balancing", bal_s: "Weights fitted on the rim", included: "Included in the price",
    align: "Wheel alignment", align_s: "Wheel angles set after fitting",
    tpms: "Tyre pressure sensor (TPMS)", tpms_s: "A new sensor for each tyre you choose", tpms_n: "How many",
    on_request: "Price on request", x_note: "We confirm the price of extras on WhatsApp before fitting.",
    sum_h: "Your order", sum_p: "Check your order and book the fitting on WhatsApp.", car: "Car", size: "Size", tyre: "Tyre", qty: "Quantity",
    free_line: "Free tyre (3+1 offer)", extras: "Extras", none: "None", total: "Total",
    book: "Book on WhatsApp", next: "Next", pick_hint: "Choose a tyre to see the price", per: "per tyre", omr: "OMR",
    plus_ext: "+ extras on request", total_l: "Total",
    wa_order: "Order number", wa_link: "Order details and price", wa_hi: "Hello, I'd like to book a tyre fitting:", wa_car: "Car", wa_size: "Size", wa_tyre: "Tyre", wa_qty: "Quantity", wa_extras: "Extras",
    wa_total: "Total", wa_extras_after: "extras price", wa_from: "Order from zadcsc.com/build", wa_q: "Hello, I'm looking for tyres for my car:", sep: ", ",
  },
};

const $ = s => document.querySelector(s);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const qs = new URLSearchParams(location.search);
let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
let L = pickLang(qs.get("lang"), store.get("zad_lang"), navigator.languages || [navigator.language], tz);
const t = k => TX[L][k] ?? TX.ar[k] ?? k;

let D = { tyres: [], sizes: [], cars: [], known: [] };
const S = { step: 0, q: "", make: null, car: null, size: null, allSizes: false, tyre: null, qty: 4, align: false, tpms: false, tpmsN: 4, sq: "" };

const WA_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>';
const TYRE_SVG = size => `<svg viewBox="0 0 200 200" role="img" aria-label="tyre"><defs><radialGradient id="tg" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#2b2b2b"/><stop offset="1" stop-color="#0c0c0c"/></radialGradient></defs>
<circle cx="100" cy="100" r="94" fill="url(#tg)" stroke="#333" stroke-width="2"/>
${Array.from({ length: 36 }, (_, i) => `<rect x="97" y="4" width="6" height="14" rx="2" fill="#1d1d1d" transform="rotate(${i * 10} 100 100)"/>`).join("")}
<circle cx="100" cy="100" r="58" fill="#151515" stroke="#FF8000" stroke-width="3"/>
<circle cx="100" cy="100" r="44" fill="none" stroke="#2c2c2c" stroke-width="8"/>
${Array.from({ length: 5 }, (_, i) => `<path d="M100 100 L100 60" stroke="#3a3a3a" stroke-width="9" stroke-linecap="round" transform="rotate(${i * 72} 100 100)"/>`).join("")}
<circle cx="100" cy="100" r="13" fill="#FF8000"/>
${size ? `<path id="arc" d="M30 100 A70 70 0 0 1 170 100" fill="none"/><text font-family="Rubik,sans-serif" font-weight="900" font-size="17" fill="#FF8000" letter-spacing="2"><textPath href="#arc" startOffset="50%" text-anchor="middle">${esc(size)}</textPath></text>` : ""}
</svg>`;
const ICON = {
  bal: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3"/></svg>',
  align: '<svg viewBox="0 0 24 24"><path d="M4 12h16M7 8l-3 4 3 4M17 8l3 4-3 4"/></svg>',
  tpms: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 12l5-5"/><circle cx="12" cy="12" r="1.5"/></svg>',
};

const country = c => { try { return new Intl.DisplayNames([L], { type: "region" }).of(c); } catch { return c; } };
const num = n => L === "en" ? money(n) : L === "fa" ? Number(money(n)).toLocaleString("fa", { minimumFractionDigits: 3 }) : money(n);
// "5 Years Bahwan / ٥ سنوات بهوان" -> "ضمان 5 سنوات (بهوان)" in the page language
function warranty(w) {
  const m = /(\d+)\s*year/i.exec(String(w || ""));
  if (!m) return "";
  const n = +m[1], dealer = /bahwan/i.test(w) ? (L === "en" ? " (Bahwan)" : " (بهوان)") : "";
  const yrs = L === "en" ? `${n} year${n === 1 ? "" : "s"}` : L === "fa" ? `${n.toLocaleString("fa")} سال` : `${n} ${n === 1 ? "سنة" : n === 2 ? "سنتين" : n <= 10 ? "سنوات" : "سنة"}`;
  return `${t("warranty")} ${yrs}${dealer}`;
}
const carName = c => `${c.make} ${c.model}`;
const carYears = c => c.y1 && c.y2 ? `${c.y1}–${c.y2}` : "";
const sizesNow = () => (S.car && !S.allSizes ? D.sizes.filter(s => S.car.sizes.includes(s.size)) : D.sizes);
const tyresNow = () => D.tyres.filter(x => x.size === S.size);
const valid = [() => true, () => !!S.size, () => !!S.tyre, () => true, () => !!S.tyre];

function photo(src, cls, alt) {
  if (!src) return null;
  const im = new Image();
  im.decoding = "async"; im.alt = alt || ""; if (cls) im.className = cls;
  im.src = src;
  return im;
}

/* ---------- stage (the big picture that follows every pick) ---------- */
let lastImg = null;
function stage() {
  const box = $("#stImg"), st = $("#stage");
  const want = S.tyre && S.tyre.img ? S.tyre.img : null;
  const key = want || "svg:" + (S.size || "");
  if (key !== lastImg) {
    st.classList.add("swap");
    setTimeout(() => {
      box.textContent = "";
      const im = want && photo(want, "", `${S.tyre.brand} ${S.tyre.pattern}`);
      if (im) { im.onerror = () => { box.innerHTML = TYRE_SVG(S.size); }; box.appendChild(im); }
      else box.innerHTML = TYRE_SVG(S.size);
      box.insertAdjacentHTML("beforeend", '<span class="qbadge" id="qb" hidden></span><div class="xchips" id="xc"></div>');
      badges();
      requestAnimationFrame(() => st.classList.remove("swap"));
    }, lastImg === null ? 0 : 160);
    lastImg = key;
  } else badges();
  $("#stSize").textContent = S.size || "— / — R—";
  $("#stName").textContent = S.tyre ? `${S.tyre.brand} ${S.tyre.pattern}` : "";
  $("#stCar").textContent = S.car ? `${carName(S.car)} ${carYears(S.car)}` : "";
}
function badges() {
  const qb = $("#qb"), xc = $("#xc");
  if (!qb) return;
  qb.hidden = !S.tyre || S.step < 3;
  qb.textContent = `×${S.qty}`;
  const chips = [];
  if (S.tyre && S.step >= 3) {
    chips.push(t("bal"));
    if (S.align) chips.push(t("align"));
    if (S.tpms) chips.push(`${t("tpms")} ×${S.tpmsN}`);
  }
  xc.innerHTML = chips.map(c => `<span>${esc(c)}</span>`).join("");
}

/* ---------- steps ---------- */
function stepsBar() {
  $("#steps").innerHTML = [0, 1, 2, 3, 4].map(i => {
    const cls = i === S.step ? "on" : i < S.step ? "done" : "";
    const reach = i < S.step || valid.slice(0, i).every(f => f());
    return `<li class="${cls}"><button data-go="${i}" ${reach ? "" : "disabled"} aria-current="${i === S.step ? "step" : "false"}"><span class="dot">${i < S.step ? "✓" : i + 1}</span><span class="lb">${esc(t("s" + i))}</span></button></li>`;
  }).join("");
}

/* car search: Latin, Arabic and Persian names (typed any way) */
const AL = {
  toyota: "تويوتا تويتا", landcruiser: "لاندكروزر لندكروز لندكروزر لاندكروز", land: "لاند", cruiser: "كروزر", camry: "كامري كمري", avalon: "افالون اوالون",
  lexus: "لكزس لكسوس", nissan: "نيسان", patrol: "باترول پاترول", altima: "التيما", armada: "ارمادا", infiniti: "انفينيتي انفينيتي",
  hyundai: "هيونداي هيوندا", sonata: "سوناتا", kona: "كونا", kia: "كيا", optima: "اوبتيما اپتيما", seltos: "سيلتوس سلتوس", soul: "سول",
  honda: "هوندا", accord: "اكورد", chevrolet: "شفروليه شيفروليه شفر شورلت شورولت", tahoe: "تاهو", suburban: "سوبربان سابربن", silverado: "سلفرادو سيلفرادو سيلورادو",
  gmc: "جمس جي ام سي جيام سي", yukon: "يوكن", sierra: "سييرا سيرا", ford: "فورد", f150: "اف150", fusion: "فيوجن فيوژن",
  volkswagen: "فولكس فاجن فولكس", passat: "باسات پاسات", tank: "تانك", jetour: "جيتور جتور", dodge: "دودج دوج", ram: "رام",
  porsche: "بورش پورشه", cayman: "كايمن كيمن", boxster: "بوكستر باكستر", volvo: "فولفو ولوو", peugeot: "بيجو پژو", renault: "رينو رنو",
  talisman: "تاليسمان", skoda: "سكودا اشكودا", superb: "سوبيرب", tesla: "تسلا", hongqi: "هونشي هونگچي"
};
function norm(v) {
  return String(v || "").toLowerCase()
    .replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, d => d.charCodeAt(0) - 0x6F0)
    .replace(/[أإآٱ]/g, "ا").replace(/[ىیئ]/g, "ي").replace(/ک/g, "ك").replace(/ة/g, "ه").replace(/ؤ/g, "و")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[^\p{L}\p{N}]/gu, "");
}
const hayCache = new Map();
function hay(c) {
  if (!hayCache.has(c)) {
    const words = `${c.make} ${c.model}`.toLowerCase().split(/[\s\-]+/);
    words.push(norm(c.model), norm(c.make + c.model));
    hayCache.set(c, norm(`${c.make} ${c.model} ${words.map(w => AL[norm(w)] || "").join(" ")}`) + "|" + words.map(w => norm(AL[norm(w)] || "")).join("|"));
  }
  return hayCache.get(c);
}
const POPULAR = ["Land Cruiser", "Patrol", "Camry", "Tahoe", "Yukon", "LX", "Altima", "Sonata"];
const carRow = c => `<button class="crow${S.car === c ? " on" : ""}" data-car="${D.cars.indexOf(c)}"><span class="cm"><b dir="ltr">${esc(c.make)} ${esc(c.model)}</b><small><span class="ltr">${esc(carYears(c))}</span></small></span><span class="cs">${[...c.sizes.map(esc), ...(c.more || []).slice(0, 4 - Math.min(c.sizes.length, 3)).map(s => `<span class="mo">${esc(s)}</span>`)].join("<br>")}${c.sizes.length + (c.more || []).length > 4 ? `<br><span class="mo">+${c.sizes.length + (c.more || []).length - Math.max(4, c.sizes.length)}</span>` : ""}</span></button>`;
// after a brand: its models as chips, then the chosen model's generations
function modelPick() {
  const mine = D.cars.filter(c => c.make === S.make);
  const models = [...new Set(mine.map(c => c.model))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  if (models.length === 1) S.model = models[0];
  if (!models.includes(S.model)) S.model = S.car && S.car.make === S.make ? S.car.model : null;
  return `<div class="makes wrap mdl">${models.map(m => `<button class="chip${m === S.model ? " on" : ""}" data-model="${esc(m)}" dir="ltr">${esc(m)}</button>`).join("")}</div>
  ${S.model ? `<div class="clist">${mine.filter(c => c.model === S.model).sort((a, b) => b.y2 - a.y2 || b.y1 - a.y1).map(carRow).join("")}</div>` : ""}`;
}
function carList() {
  const q = norm(S.q);
  if (q) {
    const out = [];
    if (/^\d{2,}/.test(q)) {
      const hit = D.sizes.filter(z => norm(z.size).startsWith(q));
      if (hit.length) out.push(`<p class="lbl2">${esc(t("sizes_hit"))}</p><div class="clist">${hit.map(z => `<button class="crow" data-size="${esc(z.size)}"><span class="cm"><b dir="ltr">${esc(z.size)}</b><small>${esc(t("tyres_n")(z.count))}</small></span><span class="cs">${esc(t("from"))} <span class="ltr">${esc(num(z.from))}</span></span></button>`).join("")}</div>`);
    }
    const cars = D.cars.filter(c => hay(c).includes(q))
      .sort((a, b) => (norm(b.model).startsWith(q) - norm(a.model).startsWith(q)) || a.model.localeCompare(b.model)).slice(0, 14);
    if (cars.length) out.push(`<div class="clist">${cars.map(carRow).join("")}</div>`);
    if (!out.length) out.push(`<p class="empty">${esc(t("no_match"))}</p><div class="alt"><button class="lnk" data-skip>${esc(t("know_size"))}</button><a class="lnk wa" target="_blank" rel="noopener" href="${esc(waURL(t("wa_q")))}">${esc(t("car_none"))}</a></div>`);
    return out.join("");
  }
  const makes = [...new Set(D.cars.map(c => c.make))];
  const pick = m => { const g = D.cars.filter(c => c.model === m); return g.filter(c => c.sizes.length).pop() || g.sort((a, b) => a.y2 - b.y2).pop(); };
  const pop = POPULAR.map(pick).filter(Boolean).slice(0, 6);
  if (!S.make || !makes.includes(S.make)) S.make = S.car ? S.car.make : null;
  return `${pop.length ? `<p class="lbl2">${esc(t("popular"))}</p><div class="clist">${pop.map(carRow).join("")}</div>` : ""}
  <p class="lbl2">${esc(t("brands"))}</p>
  <div class="makes wrap">${makes.map(m => `<button class="chip${m === S.make ? " on" : ""}" data-make="${esc(m)}" dir="ltr">${esc(m)}</button>`).join("")}</div>
  ${S.make ? modelPick() : ""}
  <div class="alt"><a class="lnk wa" target="_blank" rel="noopener" href="${esc(waURL(t("wa_q")))}">${esc(t("car_none"))}</a></div>`;
}
function vCar() {
  if (!D.cars.length) return `<h1>${esc(t("car_h"))}</h1><p class="sub">${esc(t("car_p"))}</p><div class="alt"><button class="lnk" data-skip>${esc(t("know_size"))}</button></div>`;
  return `<h1>${esc(t("car_h"))}</h1>
  <div class="srch"><label class="sb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="carQ" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="${esc(t("search_ph"))}" aria-label="${esc(t("search_ph"))}" value="${esc(S.q)}"></label></div>
  <button class="skip" data-skip>${esc(t("know_size"))} ›</button>
  <div id="carList">${carList()}</div>`;
}

function vSize() {
  const list = sizesNow();
  return `<h2>${esc(t("size_h"))}</h2><p class="sub">${esc(S.car && !S.allSizes ? t("size_car") + ": " + carName(S.car) : t("size_p"))}</p>
  ${S.car && !S.allSizes ? `<div class="sizes">${list.map(pricedCard).join("")}</div>` : finder()}
  ${moreSizes()}
  ${S.car && !S.allSizes && D.sizes.length > list.length ? `<div class="alt"><button class="lnk" data-all>${esc(t("all_sizes"))}</button></div>` : ""}`;
}
const pricedCard = s => `<button class="card${S.size === s.size ? " on" : ""}" data-size="${esc(s.size)}"><div class="s">${esc(s.size)}</div><div class="p">${esc(t("from"))} <span class="ltr">${esc(num(s.from))}</span> ${esc(t("omr"))}</div><small>${esc(t("tyres_n")(s.count))}</small></button>`;
const askCard = sz => `<a class="card ask" target="_blank" rel="noopener" href="${esc(waURL(`${t("wa_q")}\n${t("wa_size")}: ${sz}\n\n${t("wa_from")}`))}"><div class="s">${esc(sz)}</div><div class="p">${esc(t("ask_price"))}</div></a>`;
const uniq = a => [...new Set(a)];
// "I know my size": type it, or pick width / profile / rim; priced sizes first, any other size goes to a WhatsApp "ask for price" card
function finder() {
  const p = parseSize(S.sq) ? parseSize(S.sq).match(/^(\d{3})\/(\d{2})R(\d{2}(?:\.5)?)$/) : null;
  const [w, pr, r] = p ? [p[1], p[2], p[3]] : [S.pw || "", S.pp || "", S.pr || ""];
  const all = uniq([...D.known, ...D.sizes.map(s => s.size)]);
  const ws = uniq(all.map(k => k.slice(0, 3))).sort();
  const ps = uniq(all.filter(k => k.startsWith(w + "/")).map(k => k.slice(4, 6))).sort();
  const rs = uniq(all.filter(k => k.startsWith(`${w}/${pr}R`)).map(k => k.split("R")[1])).sort((a, b) => parseFloat(a) - parseFloat(b));
  const row = (key, lab, opts, v, dis) => `<div class="pkc${dis ? " off" : ""}"><span class="pl">${esc(t(lab))}</span><div class="chrow" dir="ltr">${dis ? `<span class="pdash">—</span>` : uniq(v && !opts.includes(v) ? [v, ...opts] : opts).map(o => `<button class="pc2${o === v ? " on" : ""}" data-${key}="${esc(o)}" aria-pressed="${o === v}">${esc(o)}</button>`).join("")}</div></div>`;
  return `<p class="lbl2">${esc(t("find_h"))}</p><p class="sub">${esc(t("find_p"))}</p>
  <div class="sb"><input id="sizeQ" type="search" dir="ltr" autocomplete="off" inputmode="text" maxlength="20" placeholder="${esc(t("find_ph"))}" value="${esc(S.sq)}"></div>
  <div class="pks2">${row("pw", "w_l", ws, w)}${row("pp", "p_l", ps, pr, !w)}${row("pr", "r_l", rs, r, !w || !pr)}</div>
  <div id="sizeRes">${sizeRes()}</div>`;
}
function sizeRes() {
  const full = parseSize(S.sq), dg = digits(S.sq);
  const priced = D.sizes.filter(s => !dg || digits(s.size).startsWith(dg));
  let ask = [];
  if (full) ask = D.sizes.some(s => s.size === full) ? [] : [full];
  else if (dg.length >= 3) ask = D.known.filter(k => digits(k).startsWith(dg) && !D.sizes.some(s => s.size === k)).slice(0, 6);
  let out = "";
  if (priced.length) out += `<p class="lbl2">${esc(t("priced_h"))}</p><div class="sizes">${priced.map(pricedCard).join("")}</div>`;
  if (ask.length) out += `<p class="lbl2">${esc(t("ask_h"))}</p><p class="sub">${esc(t("ask_p"))}</p><div class="sizes">${ask.map(askCard).join("")}</div>`;
  if (!priced.length && !ask.length) out += `<p class="empty">${esc(t("find_hint"))}</p>`;
  return out;
}
// the car's sizes that have no priced tyre on the site: offered with a WhatsApp question, not a price
function moreSizes() {
  const more = S.car && !S.allSizes ? (S.car.more || []) : [];
  if (!more.length) return "";
  const ask = sz => waURL(`${t("wa_q")}\n${t("wa_car")}: ${carName(S.car)} ${carYears(S.car)}\n${t("wa_size")}: ${sz}\n\n${t("wa_from")}`);
  return `<p class="lbl2">${esc(t("more_h"))}</p><p class="sub">${esc(t("more_p"))}</p>
  <div class="sizes">${more.map(sz => `<a class="card ask" target="_blank" rel="noopener" href="${esc(ask(sz))}"><div class="s">${esc(sz)}</div><div class="p">${esc(t("ask_price"))}</div></a>`).join("")}</div>`;
}

function vTyre() {
  const list = tyresNow();
  if (!list.length) return `<h2>${esc(t("tyre_h"))}</h2><p class="empty">${esc(t("load_err"))}</p>`;
  return `<h2>${esc(t("tyre_h"))}</h2><p class="sub">${esc(t("tyre_p"))}</p>
  <div class="tyres">${list.map(x => {
    const meta = x.origin ? `${t("made")} ${country(x.origin)}` : "";
    const yrs = warYears(x.warranty);
    // tags only from real data: the 3+1 offer and the warranty years (nothing invented)
    const tags = [x.offer ? `<span class="tg of">${esc(t("offer"))}</span>` : "", yrs ? `<span class="tg wr">${esc(t("tag_war")(yrs))}${/bahwan/i.test(x.warranty) ? (L === "en" ? " (Bahwan)" : " (بهوان)") : ""}</span>` : ""].join("");
    const on = S.tyre && S.tyre.id === x.id;
    return `<button class="ty${on ? " on" : ""}" data-tyre="${x.id}" aria-pressed="${on}">
      <span class="ph" data-ph="${x.id}"></span>
      ${on ? `<span class="ck" aria-hidden="true">✓</span>` : ""}
      <span class="tb">
        ${tags ? `<span class="tags">${tags}</span>` : ""}
        <span class="r2"><span class="nm"><span class="br">${esc(x.brand)}</span><span class="pt" dir="ltr">${esc(x.pattern)}</span>${meta ? `<span class="mt">${esc(meta)}</span>` : ""}</span>
        <span class="pr"><b>${esc(num(x.price))}</b><small>${esc(t("omr"))} / ${esc(t("per"))}</small></span></span>
      </span>
    </button>`;
  }).join("")}</div>`;
}
const warYears = w => { const m = /(\d+)\s*year/i.exec(String(w || "")); return m ? +m[1] : 0; };

function vExtras() {
  return `<h2>${esc(t("x_h"))}</h2>
  <div class="xs">
    <div class="x lock on"><span class="ic">${ICON.bal}</span><span><b>${esc(t("bal"))}</b><small>${esc(t("bal_s"))}</small></span><span class="inc">${esc(t("included"))}</span></div>
    <button class="x${S.align ? " on" : ""}" data-x="align" role="switch" aria-checked="${S.align}"><span class="ic">${ICON.align}</span><span><b>${esc(t("align"))}</b><small>${esc(t("align_s"))} · ${esc(t("on_request"))}</small></span><span class="tg"></span></button>
    <div><button class="x${S.tpms ? " on" : ""}" data-x="tpms" role="switch" aria-checked="${S.tpms}"><span class="ic">${ICON.tpms}</span><span><b>${esc(t("tpms"))}</b><small>${esc(t("tpms_s"))} · ${esc(t("on_request"))}</small></span><span class="tg"></span></button>
    <div class="tpn" ${S.tpms ? "" : "hidden"}><small>${esc(t("tpms_n"))}</small><button data-tp="-1" aria-label="-">−</button><output>${S.tpmsN}</output><button data-tp="1" aria-label="+">+</button></div></div>
  </div>
  <p class="note">${esc(t("x_note"))}</p>`;
}

function vSum() {
  const q = quote(S.tyre, S.qty);
  const ex = [S.align ? t("align") : "", S.tpms ? `${t("tpms")} ×${S.tpmsN}` : ""].filter(Boolean);
  const rows = [
    S.car ? [t("car"), `<span dir="ltr">${esc(carName(S.car))} ${esc(carYears(S.car))}</span>`] : null,
    [t("size"), `<span class="ltr">${esc(S.size)}</span>`],
    [t("tyre"), `<span dir="ltr">${esc(S.tyre.brand)} ${esc(S.tyre.pattern)}</span>`],
    [t("qty"), `<span class="ltr">${q.qty} × ${esc(num(S.tyre.price))}</span> ${esc(t("omr"))}`],
    q.free ? [t("free_line"), `<span class="ltr">${q.free}</span>`] : null,
    [t("bal"), esc(t("included"))],
    [t("extras"), ex.length ? `${esc(ex.join(t("sep")))}<br><small style="color:var(--y)">${esc(t("on_request"))}</small>` : esc(t("none"))],
  ].filter(Boolean);
  return `<h2>${esc(t("sum_h"))}</h2><p class="sub">${esc(t("sum_p"))}</p>
  <div class="sum">${rows.map(([a, b]) => `<div class="r"><span>${esc(a)}</span><b>${b}</b></div>`).join("")}
  <div class="r tot"><span>${esc(t("total"))}</span><b><span class="ltr">${esc(num(q.total))}</span> ${esc(t("omr"))}</b></div></div>
  <a class="btn wa" id="waBtn" target="_blank" rel="noopener" href="${esc(waURL(waText(waState(), TX[L])))}">${WA_SVG}<span>${esc(t("book"))}</span></a>`;
}
const waState = () => ({ car: S.car ? `${carName(S.car)} ${carYears(S.car)}` : "", size: S.size, tyre: S.tyre, qty: S.qty, align: S.align, tpms: S.tpms, tpmsN: S.tpmsN });

function render() {
  stepsBar();
  document.body.dataset.step = S.step;
  $("#body").innerHTML = `<div class="step on">${[vCar, vSize, vTyre, vExtras, vSum][S.step]()}</div>`;
  if (S.step === 2) {
    for (const x of tyresNow()) {
      const holder = document.querySelector(`[data-ph="${x.id}"]`);
      const im = photo(thumbOf(x.img), "", "");
      if (!holder) continue;
      if (im) { im.loading = "lazy"; im.onerror = () => { im.onerror = () => { holder.innerHTML = TYRE_SVG(""); }; im.src = x.img; }; holder.appendChild(im); }
      else holder.innerHTML = TYRE_SVG("");
    }
  }
  bar(); stage();
}

function bar() {
  const q = quote(S.tyre, S.qty);
  const showQ = !!S.tyre && S.step >= 2;
  $("#back").hidden = S.step === 0;
  document.body.classList.toggle("hasq", showQ);
  $("#qseg").hidden = !showQ;
  $("#qseg").innerHTML = showQ ? `<span class="ql">${esc(t("qty_bar"))}</span>` + QTYS.map(n => `<button data-qty="${n}" class="${S.qty === n ? "on" : ""}" aria-pressed="${S.qty === n}">${n}</button>`).join("") : "";
  const nx = $("#next");
  if (S.tyre) {
    $("#totL").textContent = `${t("total_l")} (${t("tyres_n")(q.qty)})`;
    $("#totV").innerHTML = `<span class="ltr">${esc(num(q.total))}</span><span class="c">${esc(t("omr"))}</span>`;
    $("#totX").textContent = S.step >= 3 && (S.align || S.tpms) ? t("plus_ext") : "";
  } else {
    $("#totL").textContent = "";
    $("#totV").innerHTML = `<span style="font-size:14px;font-weight:700;color:#ccc">${esc(t("pick_hint"))}</span>`;
    $("#totX").textContent = "";
  }
  if (S.step === 4) {
    nx.className = "nx wa"; nx.disabled = false; nx.innerHTML = `${WA_SVG}<span>${esc(t("book"))}</span>`;
  } else {
    nx.className = "nx"; nx.disabled = !valid[S.step](); nx.textContent = t("next");
  }
}

function go(i) {
  S.step = Math.max(0, Math.min(4, i));
  render();
  const top = innerWidth <= 860 ? 0 : null;
  if (top !== null) scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/* ---------- events ---------- */
$("#body").addEventListener("click", e => {
  const b = e.target.closest("button,a");
  if (!b) return;
  if (b.id === "waBtn") { e.preventDefault(); sendOrder(); return; }
  const d = b.dataset;
  if (d.make) { S.make = S.make === d.make ? null : d.make; S.model = null; $("#carList").innerHTML = carList(); return; }
  if (d.model) { S.model = S.model === d.model ? null : d.model; $("#carList").innerHTML = carList(); return; }
  if (d.car !== undefined) {
    const c = D.cars[+d.car]; if (!c) return;
    S.car = c; S.allSizes = false;
    const one = c.sizes.length === 1 && !(c.more || []).length;
    if (!c.sizes.includes(S.size)) { S.size = one ? c.sizes[0] : null; S.tyre = null; }
    go(one ? 2 : 1); return;
  }
  if (d.skip !== undefined) { S.car = null; S.allSizes = true; go(1); return; }
  if (d.all !== undefined) { S.allSizes = true; render(); return; }
  if (d.size) {
    if (S.step === 0) { S.car = null; S.allSizes = true; }
    if (S.size !== d.size) { S.size = d.size; S.tyre = null; }
    go(2); return;
  }
  if (d.pw !== undefined) { pickPart("pw", d.pw); return; }
  if (d.pp !== undefined) { pickPart("pp", d.pp); return; }
  if (d.pr !== undefined) { pickPart("pr", d.pr); return; }
  if (d.tyre) { S.tyre = D.tyres.find(x => x.id === +d.tyre) || null; render(); return; }
  if (d.qty) { S.qty = +d.qty; if (S.tpms) S.tpmsN = S.qty; render(); return; }
  if (d.x === "align") { S.align = !S.align; render(); return; }
  if (d.x === "tpms") { S.tpms = !S.tpms; S.tpmsN = S.qty; render(); return; }
  if (d.tp) { S.tpmsN = Math.min(4, Math.max(1, S.tpmsN + +d.tp)); render(); return; }
});
$("#body").addEventListener("input", e => {
  if (e.target.id === "sizeQ") {
    S.sq = e.target.value.slice(0, 20); S.pw = S.pp = S.pr = "";
    const res = $("#sizeRes"); if (res) res.innerHTML = sizeRes();
    if (parseSize(S.sq)) { const at = e.target.selectionStart; render(); const i = $("#sizeQ"); if (i) { i.focus(); i.setSelectionRange(at, at); } }
    return;
  }
  if (e.target.id !== "carQ") return;
  S.q = e.target.value.slice(0, 40);
  $("#carList").innerHTML = carList();
});
// width / profile / rim chips: one tap each
function pickPart(key, v) {
  const p = (parseSize(S.sq) || "").match(/^(\d{3})\/(\d{2})R(\d{2}(?:\.5)?)$/);
  if (p) { S.pw = p[1]; S.pp = p[2]; S.pr = p[3]; }
  if (key === "pw") { S.pw = S.pw === v ? "" : v; S.pp = ""; S.pr = ""; }
  if (key === "pp") { S.pp = S.pp === v ? "" : v; S.pr = ""; }
  if (key === "pr") S.pr = S.pr === v ? "" : v;
  S.sq = S.pw ? S.pw + (S.pp ? "/" + S.pp + (S.pr ? "R" + S.pr : "") : "") : "";
  render();
  // keep each chosen chip in view inside its row (rows scroll sideways)
  document.querySelectorAll(".chrow").forEach(row => {
    const on = row.querySelector(".pc2.on");
    row.scrollLeft = on ? on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 : 0;
  });
}

$("#steps").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b && !b.disabled) go(+b.dataset.go); });
$("#back").onclick = () => go(S.step - 1);
/* Save the order on the site first (the server sets the price), then open WhatsApp with its number and link.
   If saving fails, WhatsApp still opens with the plain message, so no customer is lost. */
let sending = false;
function sendOrder() {
  if (sending || !S.tyre) return;
  sending = true;
  const st = waState();
  const w = window.open("about:blank", "_blank");
  if (w) w.opener = null;
  const go = order => {
    const url = waURL(waOrderText(st, TX[L], order));
    if (w) w.location.href = url; else location.href = url;
    sending = false;
  };
  fetch("/api/orders/build", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ tyre_id: S.tyre.id, qty: S.qty, align: S.align, tpms: S.tpms, tpms_n: S.tpmsN, car: st.car, lang: L }),
  }).then(r => (r.ok ? r.json() : null)).catch(() => null).then(go);
}
$("#qseg").addEventListener("click", e => {
  const b = e.target.closest("[data-qty]"); if (!b) return;
  S.qty = +b.dataset.qty; if (S.tpms) S.tpmsN = S.qty; render();
});
$("#next").onclick = () => {
  if (S.step === 4) { sendOrder(); return; }
  if (valid[S.step]()) go(S.step + 1);
};
document.querySelectorAll("#lang button").forEach(b => b.onclick = () => {
  L = b.dataset.l; store.set("zad_lang", L);
  try { document.cookie = "zad_lang=" + L + ";path=/;max-age=31536000;samesite=lax"; } catch {}
  applyLang();
});

function applyLang() {
  document.documentElement.lang = L;
  document.documentElement.dir = L === "en" ? "ltr" : "rtl";
  document.title = t("title");
  document.querySelectorAll("#lang button").forEach(b => b.classList.toggle("on", b.dataset.l === L));
  $("#home").href = "/?lang=" + L;
  render();
}

/* ---------- start ---------- */
document.documentElement.lang = L;
document.documentElement.dir = L === "en" ? "ltr" : "rtl";
document.querySelectorAll("[data-t]").forEach(el => (el.textContent = t(el.dataset.t)));
stage();
fetch("/api/builder", { headers: { accept: "application/json" } })
  .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
  .then(d => {
    D = { tyres: Array.isArray(d.tyres) ? d.tyres : [], sizes: Array.isArray(d.sizes) ? d.sizes : [], cars: Array.isArray(d.cars) ? d.cars : [], known: Array.isArray(d.known) ? d.known.filter(k => /^\d{3}\/\d{2}R\d{2}(\.5)?$/.test(k)) : [] };
    const sz = qs.get("size");
    if (sz && D.sizes.some(s => s.size === sz)) { S.size = sz; S.allSizes = true; S.step = 2; }
    applyLang();
  })
  .catch(() => {
    applyLang();
    $("#body").innerHTML = `<p class="empty">${esc(t("load_err"))}</p><a class="btn wa" target="_blank" rel="noopener" href="${esc(waURL(t("wa_q")))}">${WA_SVG}<span>WhatsApp</span></a>`;
  });
