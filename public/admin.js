const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fa=d=>{if(!d)return"";try{return new Date(d.replace(" ","T")).toLocaleDateString("fa-IR")}catch(e){return d}};
const WA="96896569646";
const wa=(phone,msg)=>`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
const ST={new:"جدید",confirmed:"تأییدشده",processing:"در حال انجام",done:"انجام‌شده",delivered:"تحویل‌شده",cancelled:"لغوشده"};
const SV={tire:"تایر",oil:"روغن",balance:"بالانس و تنظیم",check:"بازدید",other:"سایر"};
const pill=s=>`<span class="pill ${esc(s)}">${esc(ST[s]||s)}</span>`;
let tt;const toast=m=>{const e=$("#toast");e.textContent=m;e.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("on"),1800)};
async function api(path,opt={}){
  const r=await fetch("/api/admin"+path,{credentials:"same-origin",headers:{"content-type":"application/json"},...opt,body:opt.body?JSON.stringify(opt.body):undefined});
  let j={};try{j=await r.json()}catch(e){}
  if(!r.ok){toast("خطا: "+(j.error||r.status));throw new Error(j.error)}
  return j;
}
const form=f=>Object.fromEntries(new FormData(f).entries());
function fields(defs,v={}){return `<div class="grid">${defs.map(([k,label,type="text",opts])=>{
  const val=v[k]??"";
  if(type==="select")return `<div class="fld"><label>${label}</label><select name="${k}">${opts.map(([ov,ol])=>`<option value="${esc(ov)}"${String(ov)===String(val)?" selected":""}>${esc(ol)}</option>`).join("")}</select></div>`;
  if(type==="textarea")return `<div class="fld" style="grid-column:1/-1"><label>${label}</label><textarea name="${k}">${esc(typeof val==="object"?JSON.stringify(val):val)}</textarea></div>`;
  return `<div class="fld"><label>${label}</label><input name="${k}" type="${type}"${type==="number"?' step="any"':""} value="${esc(val)}"${type==="text"&&/vin|phone|size|grade|sizes/i.test(k)?' class="ltr"':""}></div>`}).join("")}</div>`}
function openDlg(title,html,onSubmit){
  const d=$("#dlg");
  d.innerHTML=`<form method="dialog" id="dlgF"><h3 style="margin-bottom:12px">${title}</h3>${html}<div class="row" style="margin-top:14px"><button class="btn y" value="ok">ذخیره</button><button class="btn" value="cancel" formnovalidate>انصراف</button></div></form>`;
  d.showModal();
  const im=d.querySelector('[name=images]');if(im)addUploader(im);
  const li=d.querySelector('[name=label_img]');if(li)addUploader(li,true);
  $("#dlgF").onsubmit=async e=>{if(e.submitter&&e.submitter.value==="cancel")return;e.preventDefault();try{await onSubmit(form(e.target));d.close()}catch(er){}};
}

/* ---------- tabs ---------- */
const TABS={dash,customers,bookings,orders,tires,fitments,oils,reviews,insta};
let cur="dash";
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>{cur=b.dataset.tab;document.querySelectorAll("#tabs button").forEach(x=>x.classList.toggle("on",x===b));TABS[cur]()});

/* ---------- dashboard ---------- */
async function dash(){
  const s=await api("/stats");
  $("#main").innerHTML=`<div class="cards">
    <div class="card"><b>${s.customers}</b><span>مشتری</span></div>
    <div class="card"><b>${s.openOrders}</b><span>سفارش باز</span></div>
    <div class="card"><b>${s.upcomingBookings}</b><span>نوبت پیش رو</span></div>
    <div class="card"><b>${s.services30}</b><span>سرویس در ۳۰ روز اخیر</span></div>
    <div class="card"><b>${s.dueSoon}</b><span>سرویس با موعد ۱۴ روز آینده</span></div></div>
  <div class="panel"><h3>نوبت‌های پیش رو</h3>${s.upcoming.length?`<table><tr><th>تاریخ</th><th>ساعت</th><th>نام</th><th>تلفن</th><th>خدمت</th><th>خودرو</th><th>وضعیت</th></tr>${s.upcoming.map(b=>`<tr><td>${fa(b.date)}</td><td class="ltr">${esc(b.time)}</td><td>${esc(b.name)}</td><td class="ltr"><a href="${wa(b.phone,"")}" target="_blank">+${esc(b.phone)}</a></td><td>${esc(SV[b.service]||b.service)}</td><td>${esc(b.vehicle||"")}</td><td>${pill(b.status)}</td></tr>`).join("")}</table>`:`<p class="muted">نوبتی نیست.</p>`}</div>
  <div class="panel"><h3>یادآور سرویس (موعد گذشته یا تا ۱۴ روز آینده)</h3>${s.reminders.length?`<table><tr><th>مشتری</th><th>خدمت قبلی</th><th>موعد</th><th></th></tr>${s.reminders.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(SV[r.type]||r.type)} — ${fa(r.date)}</td><td>${fa(r.next_due_date)}${r.next_due_km?` · ${r.next_due_km} km`:""}</td><td><a class="btn g s" target="_blank" href="${wa(r.phone,`سلام ${r.name} عزیز، موعد سرویس ${SV[r.type]||r.type} خودروی شما نزدیک است. برای رزرو نوبت: https://zadcsc.com/#/booking — زاد CSC`)}">ارسال یادآوری</a></td></tr>`).join("")}</table>`:`<p class="muted">موردی نیست.</p>`}</div>`;
}

/* ---------- customers ---------- */
async function customers(q=""){
  const list=await api("/customers?q="+encodeURIComponent(q));
  $("#main").innerHTML=`<div class="panel"><h3><span>مشتریان (${list.length})</span><span class="row"><input class="search" id="cq" placeholder="جستجو: نام، تلفن، VIN، پلاک" value="${esc(q)}"><button class="btn y" id="addC">+ مشتری جدید</button></span></h3>
  <table><tr><th>#</th><th>نام</th><th>تلفن</th><th>خودرو</th><th>آخرین سرویس</th><th>نقش</th><th>عضویت</th></tr>
  ${list.map(u=>`<tr class="click" data-u="${u.id}"><td>${u.id}</td><td>${esc(u.name)}</td><td class="ltr">+${esc(u.phone)}</td><td>${u.vehicles}</td><td>${fa(u.last_service)}</td><td>${u.role==="admin"?"مدیر":"مشتری"}</td><td>${fa(u.created_at)}</td></tr>`).join("")}</table></div>`;
  let to;$("#cq").oninput=e=>{clearTimeout(to);to=setTimeout(()=>customers(e.target.value),350)};
  $("#addC").onclick=()=>openDlg("مشتری جدید",fields([["name","نام"],["phone","موبایل"],["email","ایمیل"],["notes","یادداشت","textarea"]]),async b=>{const r=await api("/customers",{method:"POST",body:b});toast(r.existed?"این شماره قبلاً ثبت شده بود":"ثبت شد");customer(r.id)});
  document.querySelectorAll("[data-u]").forEach(tr=>tr.onclick=()=>customer(tr.dataset.u));
}
async function customer(id){
  const d=await api("/customers/"+id), u=d.user;
  const vname=vid=>{const v=d.vehicles.find(x=>x.id==vid);return v?[v.make,v.model,v.year].filter(Boolean).join(" ")+(v.plate?` (${v.plate})`:""):""};
  const vopts=[["",""],...d.vehicles.map(v=>[v.id,vname(v.id)])];
  $("#main").innerHTML=`<p style="margin-bottom:10px"><a href="#" id="back">→ بازگشت به مشتریان</a></p>
  <div class="panel"><h3><span>${esc(u.name)} <span class="ltr muted">+${esc(u.phone)}</span></span><span class="row">
    <a class="btn g s" target="_blank" href="${wa(u.phone,"")}">واتساپ</a><button class="btn s" id="editU">ویرایش</button><button class="btn s" id="pwU">رمز جدید</button><button class="btn r s" id="delU">حذف</button></span></h3>
    <p class="muted">${u.email?esc(u.email)+" · ":""}عضویت: ${fa(u.created_at)} · ${u.has_password?"حساب آنلاین فعال":"هنوز ثبت‌نام آنلاین نکرده"} · ${u.role==="admin"?"مدیر":"مشتری"}</p>${u.notes?`<p style="margin-top:6px">${esc(u.notes)}</p>`:""}</div>
  <div class="panel"><h3><span>خودروها</span><button class="btn y s" id="addV">+ خودرو</button></h3>${d.vehicles.length?`<table><tr><th>خودرو</th><th>VIN</th><th>پلاک</th><th>کیلومتر</th><th></th></tr>${d.vehicles.map(v=>`<tr><td>${esc([v.make,v.model,v.year].filter(Boolean).join(" "))}</td><td class="ltr">${esc(v.vin||"")}</td><td>${esc(v.plate||"")}</td><td>${v.mileage??""}</td><td><button class="btn s" data-ev="${v.id}">ویرایش</button> <button class="btn r s" data-dv="${v.id}">حذف</button></td></tr>`).join("")}</table>`:`<p class="muted">خودرویی ثبت نشده.</p>`}</div>
  <div class="panel"><h3><span>سابقه‌ی سرویس</span><button class="btn y s" id="addS">+ ثبت سرویس</button></h3>${d.services.length?`<table><tr><th>تاریخ</th><th>خودرو</th><th>نوع</th><th>کیلومتر</th><th>جزئیات</th><th>مبلغ</th><th>موعد بعدی</th><th></th></tr>${d.services.map(s=>`<tr><td>${fa(s.date)}</td><td>${esc(vname(s.vehicle_id))}</td><td>${esc(SV[s.type]||s.type)}</td><td>${s.mileage??""}</td><td>${esc(s.details||"")}</td><td>${s.price??""}</td><td>${fa(s.next_due_date)}${s.next_due_km?` / ${s.next_due_km} km`:""}</td><td><button class="btn r s" data-ds="${s.id}">حذف</button></td></tr>`).join("")}</table>`:`<p class="muted">سرویسی ثبت نشده.</p>`}</div>
  <div class="panel"><h3>سفارش‌ها</h3>${d.orders.length?ordersTable(d.orders):`<p class="muted">سفارشی نیست.</p>`}</div>
  <div class="panel"><h3>نوبت‌ها</h3>${d.bookings.length?bookingsTable(d.bookings):`<p class="muted">نوبتی نیست.</p>`}</div>`;
  $("#back").onclick=e=>{e.preventDefault();customers()};
  $("#pwU").onclick=()=>openDlg("تعیین رمز جدید برای مشتری",fields([["password","رمز جدید (حداقل ۶ حرف)"]]),async b=>{await api("/customers/"+id+"/password",{method:"POST",body:b});toast("رمز عوض شد — رمز را در واتساپ برای مشتری بفرستید")});
  $("#editU").onclick=()=>openDlg("ویرایش مشتری",fields([["name","نام"],["phone","موبایل"],["email","ایمیل"],["role","نقش","select",[["customer","مشتری"],["admin","مدیر"]]],["notes","یادداشت","textarea"]],u),async b=>{await api("/users/"+id,{method:"PUT",body:b});toast("ذخیره شد");customer(id)});
  $("#delU").onclick=async()=>{if(!confirm("مشتری و همه‌ی خودروها و سرویس‌هایش حذف شود؟ این کار برگشت‌پذیر نیست."))return;await api("/users/"+id,{method:"DELETE"});toast("حذف شد");customers()};
  const vdefs=[["vin","VIN"],["make","برند"],["model","مدل"],["year","سال","number"],["plate","پلاک"],["mileage","کیلومتر","number"]];
  $("#addV").onclick=()=>openDlg("خودروی جدید",fields(vdefs),async b=>{b.user_id=id;await api("/vehicles",{method:"POST",body:b});customer(id)});
  document.querySelectorAll("[data-ev]").forEach(x=>x.onclick=()=>{const v=d.vehicles.find(y=>y.id==x.dataset.ev);openDlg("ویرایش خودرو",fields(vdefs,v),async b=>{await api("/vehicles/"+v.id,{method:"PUT",body:b});customer(id)})});
  document.querySelectorAll("[data-dv]").forEach(x=>x.onclick=async()=>{if(confirm("خودرو حذف شود؟")){await api("/vehicles/"+x.dataset.dv,{method:"DELETE"});customer(id)}});
  document.querySelectorAll("[data-ds]").forEach(x=>x.onclick=async()=>{if(confirm("سرویس حذف شود؟")){await api("/services/"+x.dataset.ds,{method:"DELETE"});customer(id)}});
  const today=new Date().toISOString().slice(0,10);
  $("#addS").onclick=()=>openDlg("ثبت سرویس",fields([["vehicle_id","خودرو","select",vopts],["date","تاریخ","date"],["type","نوع","select",Object.entries(SV)],["mileage","کیلومتر فعلی","number"],["details","جزئیات (مثلاً: ۴ حلقه Bridgestone 275/50R21 / روغن 0W-20)","textarea"],["price","مبلغ (ریال عمان)","number"],["next_due_date","موعد سرویس بعدی","date"],["next_due_km","کیلومتر سرویس بعدی","number"]],{date:today}),async b=>{b.user_id=id;await api("/services",{method:"POST",body:b});
    if(b.vehicle_id&&b.mileage){await api("/vehicles/"+b.vehicle_id,{method:"PUT",body:{mileage:b.mileage}}).catch(()=>{})}
    toast("ثبت شد");customer(id)});
  bindStatus(()=>customer(id));
}

/* ---------- bookings / orders ---------- */
const stOpts=keys=>keys.map(k=>`<option value="${k}">${ST[k]}</option>`).join("");
function bookingsTable(list){return `<table><tr><th>#</th><th>تاریخ</th><th>ساعت</th><th>نام</th><th>تلفن</th><th>خدمت</th><th>خودرو</th><th>توضیح</th><th>وضعیت</th><th></th></tr>${list.map(b=>`<tr><td>${b.id}</td><td>${fa(b.date)}</td><td class="ltr">${esc(b.time)}</td><td>${esc(b.name)}</td><td class="ltr">+${esc(b.phone)}</td><td>${esc(SV[b.service]||b.service)}</td><td>${esc(b.vehicle||"")}</td><td>${esc(b.note||"")}</td><td><select data-st="bookings/${b.id}" style="width:auto">${stOpts(["new","confirmed","done","cancelled"]).replace(`value="${b.status}"`,`value="${b.status}" selected`)}</select></td><td><a class="btn g s" target="_blank" href="${wa(b.phone,`سلام ${b.name}، نوبت شما برای ${fa(b.date)} ساعت ${b.time} در زاد CSC تأیید شد.`)}">تأیید در واتساپ</a></td></tr>`).join("")}</table>`}
const OX={align:"تنظیم فرمان",tpms:"سنسور باد"};
const money3=n=>(Math.round(+n*1000)/1000).toFixed(3);
const oLink=o=>/^[a-f0-9]{32}$/.test(o.token||"")?`<a class="btn s" target="_blank" rel="noopener noreferrer" href="/o/${o.token}?lang=fa">صفحه‌ی سفارش</a>`:"";
const oExtras=o=>{let e={};try{e=typeof o.extras==="string"?JSON.parse(o.extras||"{}"):(o.extras||{})}catch(er){}return [e.align?OX.align:"",e.tpms?`${OX.tpms} ×${+e.tpms_n||1}`:""].filter(Boolean).join("، ")};
function ordersTable(list){return `<table><tr><th>#</th><th>تاریخ</th><th>مشتری</th><th>اقلام (قیمت سایت)</th><th>قیمت ثبت‌شده در سایت</th><th>مبلغ نهایی</th><th>وضعیت</th><th></th></tr>${list.map(o=>{const items=Array.isArray(o.items)?o.items:JSON.parse(o.items||"[]");const ex=oExtras(o);return `<tr data-oid="${+o.id}"><td><b>${+o.id}</b></td><td>${fa(o.created_at)}</td><td>${esc(o.name||"")}<div class="ltr muted">${o.phone?"+"+esc(o.phone):""}</div>${o.vehicle?`<div class="muted">${esc(o.vehicle)}</div>`:""}</td><td class="ltr">${items.map(i=>esc(`${i.name} ${i.size||""} ×${i.qty}`)+(i.price!=null&&+i.price>0?` <span class="muted">@ ${esc(money3(i.price))}</span>`:i.price===null?' <span class="muted">(استعلام)</span>':"")+(+i.free>0?` <span class="muted">(+${+i.free} رایگان)</span>`:"")).join("<br>")}${ex?`<div class="muted" dir="rtl">اضافه‌ها: ${esc(ex)}</div>`:""}</td><td>${o.quote_total!=null&&+o.quote_total>0?`<b>${esc(money3(o.quote_total))}</b>`:'<span class="muted">—</span>'}</td><td><input data-total="${+o.id}" type="number" step="0.001" value="${o.total??""}" style="width:90px"></td><td><select data-st="orders/${+o.id}" style="width:auto">${stOpts(["new","processing","delivered","cancelled"]).replace(`value="${esc(o.status)}"`,`value="${esc(o.status)}" selected`)}</select></td><td>${oLink(o)} ${o.phone?`<a class="btn g s" target="_blank" href="${wa(o.phone,`سلام، درباره‌ی سفارش #${o.id} از زاد CSC:`)}">واتساپ</a>`:""}</td></tr>`}).join("")}</table>`}
function bindStatus(after){
  document.querySelectorAll("[data-st]").forEach(s=>s.onchange=async()=>{await api("/"+s.dataset.st,{method:"PUT",body:{status:s.value}});toast("وضعیت ذخیره شد")});
  document.querySelectorAll("[data-total]").forEach(i=>i.onchange=async()=>{await api("/orders/"+i.dataset.total,{method:"PUT",body:{total:i.value}});toast("مبلغ ذخیره شد")});
}
async function bookings(){const l=await api("/bookings");$("#main").innerHTML=`<div class="panel"><h3>نوبت‌ها (${l.length})</h3>${l.length?bookingsTable(l):`<p class="muted">نوبتی نیست.</p>`}</div>`;bindStatus()}
async function orders(){const l=await api("/orders");
  $("#main").innerHTML=`<div class="panel"><h3><span>سفارش‌ها (${l.length})</span><input class="search" id="oq" inputmode="numeric" placeholder="شماره‌ی سفارش (از پیام واتساپ)"></h3><p class="muted" style="margin-bottom:8px">«قیمت ثبت‌شده در سایت» را خود سایت موقع سفارش حساب کرده و مشتری نمی‌تواند عوضش کند. اگر قیمت پیام واتساپ با این فرق داشت، این درست است.</p><div id="otab">${l.length?ordersTable(l):`<p class="muted">سفارشی نیست.</p>`}</div></div>`;
  bindStatus();
  $("#oq").oninput=e=>{const n=String(e.target.value).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g,"");document.querySelectorAll("#otab tr[data-oid]").forEach(tr=>tr.hidden=!!n&&tr.dataset.oid!==n)};
}

/* ---------- tires & fitments ---------- */
const TIRE_F=[["in_stock","موجودی","select",[["1","خودکار (بر اساس سال تولید)"],["2","موجود (حتی اگر قدیمی باشد)"],["0","اتمام موجودی"]]],["brand","برند"],["pattern","مدل آج"],["width","پهنا","number"],["profile","ارتفاع","number"],["rim","رینگ (مثلاً R21)"],["sizeText","عنوان کامل سایز (مثلاً 275/50R21 113V XL)"],["dotYear","سال تولید DOT"],["price","قیمت هر حلقه (ریال عمانی، مثلاً 62.500؛ خالی = قیمت نشان داده نمی‌شود)","number"],["offer","پیشنهاد ویژه","select",[["","—"],["3+1","۳ تا بخر، چهارمی رایگان"]]],["origin","کشور سازنده","select",[["","—"],["CN","چین"],["TH","تایلند"],["JP","ژاپن"],["KR","کره جنوبی"],["ID","اندونزی"],["MY","مالزی"],["VN","ویتنام"],["TW","تایوان"],["IN","هند"],["PH","فیلیپین"],["TR","ترکیه"],["DE","آلمان"],["FR","فرانسه"],["IT","ایتالیا"],["ES","اسپانیا"],["PL","لهستان"],["HU","مجارستان"],["RS","صربستان"],["RO","رومانی"],["CZ","چک"],["SK","اسلواکی"],["US","آمریکا"],["MX","مکزیک"],["BR","برزیل"],["ZA","آفریقای جنوبی"],["SA","عربستان"],["AE","امارات"],["OM","عمان"],["IR","ایران"],["RU","روسیه"]]],["treadwear","UTQG: Treadwear (عدد، مثلاً 600)"],["traction","UTQG: Traction","select",[["","—"],["AA","AA"],["A","A"],["B","B"],["C","C"]]],["temperature","UTQG: Temperature","select",[["","—"],["A","A"],["B","B"],["C","C"]]],["lbl_fuel","برچسب GSO: مصرف سوخت","select",[["","—"],["A","A"],["B","B"],["C","C"],["D","D"],["E","E"],["F","F"]]],["lbl_wet","برچسب GSO: چسبندگی خیس","select",[["","—"],["A","A"],["B","B"],["C","C"],["D","D"],["E","E"],["F","F"]]],["lbl_noise","برچسب GSO: صدا (dB، مثلاً 73)","number"],["label_img","عکس برچسب لاستیک (با دکمه‌ی آپلود زیر)"],["spec_src","منبع مشخصات (لینک https)"],["warranty","ضمانت"],["utqg","بار / تأییدیه"],["oeType","دسته","select",[["Passenger / SUV","سواری و شاسی‌بلند"],["Light truck / Van","وانت و ون"],["Off-road","آفرود"],["Truck & Bus","کامیون و اتوبوس"],["OTR / Industrial","صنعتی و معدنی"]]],["sku","کد کالا (SKU)"],["rating","امتیاز","number"],["reviews","تعداد نظر","number"],["vehicles","خودروهای مناسب (JSON، مثلاً [\"Lexus LX600\"])","textarea"],["images","عکس‌ها (با دکمه‌ی آپلود زیر اضافه کنید)","textarea"],["desc_fa","توضیح فارسی","textarea"],["desc_ar","توضیح عربی","textarea"],["desc_en","توضیح انگلیسی","textarea"]];
const FIT_F=[["make","برند"],["model","مدل"],["year_from","از سال","number"],["year_to","تا سال","number"],["engine","موتور"],["oil_grade","گرید روغن"],["oil_capacity_l","حجم روغن (لیتر)","number"],["tire_sizes","سایز تایرها (JSON، مثلاً [\"265/65R18\"])","textarea"],["notes","یادداشت"]];
async function tires(){
  const [all,st]=await Promise.all([api("/tires"),api("/settings")]),tq=(window.__tq||"").toLowerCase();
  const cut=st.stock_max_age>0?st.year-st.stock_max_age:0;
  const ny=d=>{const m=String(d||"").match(/\d{4}/g);return m?Math.max(...m.map(Number)):0};
  const stk=x=>{const s=x.in_stock==null?1:+x.in_stock;if(s===0)return '<span style="color:#c62828;font-weight:700">اتمام</span>';if(s===2)return "موجود (دستی)";const y=ny(x.dotYear);return cut&&y&&y<=cut?'<span style="color:#c62828;font-weight:700">اتمام (خودکار)</span>':"موجود"};
  const l=tq?all.filter(x=>[x.brand,x.pattern,x.sizeText,x.sku].join(" ").toLowerCase().includes(tq)):all;
  $("#main").innerHTML=`<div class="panel"><h3><span>تایرهای سایت (${l.length})</span><span class="row"><input class="search" id="tq" placeholder="جستجو: سایز، برند، کد کالا" value="${esc(window.__tq||"")}"><button class="btn y" id="addT">+ تایر جدید</button></span></h3>
  <div class="row" style="margin-bottom:10px;gap:8px;align-items:center;background:#FFF1E3;padding:10px;border-radius:10px">تایرهایی که سال تولیدشان <b>${st.stock_max_age} سال</b> یا بیشتر از امسال قدیمی‌تر است (${cut?cut+" و قبل‌تر":"غیرفعال"}) خودکار «اتمام موجودی» می‌شوند. <button class="btn s" id="stAge">تغییر</button></div>
  <table><tr><th>#</th><th>کد کالا</th><th>برند</th><th>مدل</th><th>سایز</th><th>DOT</th><th>موجودی</th><th>ضمانت</th><th></th></tr>${l.map(x=>`<tr><td>${x.id}</td><td class="ltr">${esc(x.sku||"")}</td><td>${esc(x.brand)}</td><td>${esc(x.pattern||"")}</td><td class="ltr">${esc(x.profile&&x.width?x.width+"/"+x.profile+x.rim:(x.sizeText||""))}</td><td>${esc(x.dotYear||"")}</td><td>${stk(x)}</td><td>${esc(x.warranty||"")}</td><td><a class="btn s" target="_blank" href="/#/tire/${x.id}">مشاهده</a> <button class="btn s" data-et="${x.id}">ویرایش</button> <button class="btn r s" data-dt="${x.id}">حذف</button></td></tr>`).join("")}</table></div>`;
  let tto;$("#tq").oninput=e=>{clearTimeout(tto);tto=setTimeout(()=>{window.__tq=e.target.value;tires().then(()=>{const i=$("#tq");i.focus();i.setSelectionRange(i.value.length,i.value.length)})},350)};
  $("#stAge").onclick=()=>openDlg("قانون خودکار اتمام موجودی",fields([["stock_max_age","چند سال قدیمی‌تر از امسال؟ (۰ = خاموش)"]],{stock_max_age:st.stock_max_age}),async b=>{await api("/settings",{method:"PUT",body:b});toast("ذخیره شد");tires()});
  $("#addT").onclick=()=>openDlg("تایر جدید",fields(TIRE_F,{in_stock:1,system:"metric",rating:5,reviews:0,vehicles:"[]",images:"[]"}),async b=>{await api("/tires",{method:"POST",body:b});toast("اضافه شد — روی سایت هم نمایش داده می‌شود");tires()});
  document.querySelectorAll("[data-et]").forEach(x=>x.onclick=()=>{const v=l.find(y=>y.id==x.dataset.et);openDlg("ویرایش تایر",fields(TIRE_F,v),async b=>{await api("/tires/"+v.id,{method:"PUT",body:b});tires()})});
  document.querySelectorAll("[data-dt]").forEach(x=>x.onclick=async()=>{if(confirm("این تایر از سایت حذف شود؟")){await api("/tires/"+x.dataset.dt,{method:"DELETE"});tires()}});
}
async function fitments(){
  const l=await api("/fitments");
  $("#main").innerHTML=`<div class="panel"><h3><span>مشخصات روغن و تایر خودروها (${l.length})</span><button class="btn y" id="addF">+ خودرو</button></h3>
  <p class="muted" style="margin-bottom:8px">این اطلاعات در جستجوی VIN و مدل به مشتری نمایش داده می‌شود. لطفاً موارد را بررسی و حجم روغن را کامل کنید.</p>
  <table><tr><th>برند</th><th>مدل</th><th>سال</th><th>موتور</th><th>روغن</th><th>حجم</th><th>تایرها</th><th></th></tr>${l.map(f=>`<tr><td>${esc(f.make)}</td><td>${esc(f.model)} <span class="muted">${esc(f.notes||"")}</span></td><td>${f.year_from}–${f.year_to}</td><td>${esc(f.engine||"")}</td><td class="ltr">${esc(f.oil_grade||"")}</td><td>${f.oil_capacity_l??""}</td><td class="ltr">${esc((()=>{try{return JSON.parse(f.tire_sizes||"[]").join(", ")}catch(e){return f.tire_sizes}})())}</td><td><button class="btn s" data-ef="${f.id}">ویرایش</button> <button class="btn r s" data-df="${f.id}">حذف</button></td></tr>`).join("")}</table></div>`;
  $("#addF").onclick=()=>openDlg("خودروی جدید",fields(FIT_F,{tire_sizes:"[]"}),async b=>{await api("/fitments",{method:"POST",body:b});fitments()});
  document.querySelectorAll("[data-ef]").forEach(x=>x.onclick=()=>{const v=l.find(y=>y.id==x.dataset.ef);openDlg("ویرایش",fields(FIT_F,v),async b=>{await api("/fitments/"+v.id,{method:"PUT",body:b});fitments()})});
  document.querySelectorAll("[data-df]").forEach(x=>x.onclick=async()=>{if(confirm("حذف شود؟")){await api("/fitments/"+x.dataset.df,{method:"DELETE"});fitments()}});
}

/* ---------- image upload (resized in browser, stored on site) ---------- */
function addUploader(ta,single){
  const box=document.createElement("div");box.style.cssText="grid-column:1/-1;margin-top:-4px";
  box.innerHTML=`<div id="upPrev" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"></div><label class="btn s" style="cursor:pointer">📷 آپلود عکس<input type="file" accept="image/*" multiple hidden></label> <span class="muted" id="upSt"></span>`;
  ta.closest(".fld").after(box);
  const list=()=>{if(single)return ta.value?[ta.value]:[];try{const v=JSON.parse(ta.value||"[]");return Array.isArray(v)?v:[]}catch(e){return []}};
  const save=l=>{ta.value=single?(l[l.length-1]||""):JSON.stringify(l)};
  const draw=()=>{box.querySelector("#upPrev").innerHTML=list().map((u,i)=>`<div style="position:relative"><img src="${esc(u)}" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid #ddd"><button type="button" data-rm="${i}" style="position:absolute;top:-6px;left:-6px;border:0;border-radius:50%;width:22px;height:22px;background:#c00;color:#fff;cursor:pointer">×</button>${i===0?'<small style="position:absolute;bottom:2px;right:4px;background:#000;color:#fff;font-size:10px;padding:0 4px;border-radius:4px">اصلی</small>':""}</div>`).join("");
    box.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{const l=list();l.splice(+b.dataset.rm,1);save(l);draw()})};
  ta.addEventListener("input",draw);draw();
  box.querySelector("input").onchange=async e=>{
    const st=box.querySelector("#upSt");
    for(const f of e.target.files){
      st.textContent="در حال آپلود "+f.name+"…";
      try{
        const bmp=await createImageBitmap(f);const s=Math.min(1,1400/Math.max(bmp.width,bmp.height));
        const c=document.createElement("canvas");c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
        const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);
        let q=.85,blob;do{blob=await new Promise(r=>c.toBlob(r,"image/jpeg",q));q-=.1}while(blob.size>1400000&&q>.3);
        const r=await fetch("/api/admin/upload",{method:"POST",credentials:"same-origin",headers:{"content-type":"image/jpeg"},body:blob});
        const j=await r.json();if(!r.ok)throw new Error(j.error);
        const l=list();l.push(j.url);save(l);draw();st.textContent="آپلود شد ✓";
      }catch(er){st.textContent="خطا در آپلود: "+(er.message||"")}
    }
    e.target.value="";
  };
}

/* ---------- oils ---------- */
const OIL_F=[["brand","برند"],["name","نام محصول (مثلاً Mobil 1 ESP)"],["grade","گرید (مثلاً 5W-30)"],["spec","استانداردها (مثلاً API SP, ACEA C3, MB 229.51)"],["type","نوع","select",[["Full synthetic","تمام‌سنتتیک"],["Synthetic blend","نیمه‌سنتتیک"],["Mineral","معدنی"],["Diesel","دیزل"],["Gear / ATF","گیربکس / ATF"]]],["sizes","حجم‌های بسته (با کاما، مثلاً 1L, 4L, 5L)"],["sku","کد کالا"],["images","عکس‌ها (با دکمه‌ی آپلود زیر اضافه کنید)","textarea"],["desc_fa","توضیح فارسی","textarea"],["desc_ar","توضیح عربی","textarea"],["desc_en","توضیح انگلیسی","textarea"]];
async function oils(){
  const l=await api("/oils");
  $("#main").innerHTML=`<div class="panel"><h3><span>روغن‌های فروشگاه (${l.length})</span><button class="btn y" id="addO">+ روغن جدید</button></h3>
  <p class="muted" style="margin-bottom:8px">هر روغنی اینجا اضافه شود، در صفحه‌ی «روغن‌ها» با صفحه‌ی جزئیات، عکس و نظرات نمایش داده می‌شود.</p>
  <table><tr><th>#</th><th>عکس</th><th>برند</th><th>نام</th><th>گرید</th><th>حجم‌ها</th><th>امتیاز</th><th></th></tr>${l.map(x=>{let im=[];try{im=JSON.parse(x.images||"[]")}catch(e){}return `<tr><td>${x.id}</td><td>${im[0]?`<img src="${esc(im[0])}" style="width:40px;height:40px;object-fit:cover;border-radius:6px">`:""}</td><td>${esc(x.brand)}</td><td>${esc(x.name)}</td><td class="ltr">${esc(x.grade||"")}</td><td class="ltr">${esc(x.sizes||"")}</td><td>${x.reviews?x.rating+" ("+x.reviews+")":"—"}</td><td><a class="btn s" target="_blank" href="/#/oil/${x.id}">مشاهده</a> <button class="btn s" data-eo="${x.id}">ویرایش</button> <button class="btn r s" data-do="${x.id}">حذف</button></td></tr>`}).join("")}</table></div>`;
  $("#addO").onclick=()=>openDlg("روغن جدید",fields(OIL_F,{images:"[]",type:"Full synthetic"}),async b=>{await api("/oils",{method:"POST",body:b});toast("اضافه شد");oils()});
  document.querySelectorAll("[data-eo]").forEach(x=>x.onclick=()=>{const v=l.find(y=>y.id==x.dataset.eo);openDlg("ویرایش روغن",fields(OIL_F,v),async b=>{await api("/oils/"+v.id,{method:"PUT",body:b});oils()})});
  document.querySelectorAll("[data-do]").forEach(x=>x.onclick=async()=>{if(confirm("این روغن از سایت حذف شود؟")){await api("/oils/"+x.dataset.do,{method:"DELETE"});oils()}});
}

/* ---------- reviews ---------- */
async function reviews(){
  const [l,tl,ol]=await Promise.all([api("/reviews"),api("/tires"),api("/oils")]);
  const nm=r=>{const x=r.item_type==="oil"?ol.find(y=>y.id==r.item_id):tl.find(y=>y.id==r.item_id);return x?(r.item_type==="oil"?x.brand+" "+x.name:x.brand+" "+(x.pattern||"")+" "+(x.sizeText||"")):"#"+r.item_id};
  const pend=l.filter(r=>r.status!=="approved").length;
  $("#main").innerHTML=`<div class="panel"><h3><span>نظرات مشتریان — ${pend} در انتظار تأیید</span></h3>
  <p class="muted" style="margin-bottom:8px">نظرها تا وقتی تأیید نکنید روی سایت نمایش داده نمی‌شوند. امتیاز محصول از روی نظرهای تأییدشده حساب می‌شود.</p>
  <table><tr><th>محصول</th><th>نام</th><th>امتیاز</th><th>متن</th><th>تاریخ</th><th>وضعیت</th><th></th></tr>${l.map(r=>`<tr><td><a target="_blank" href="/#/${r.item_type}/${r.item_id}">${esc(nm(r))}</a></td><td>${esc(r.name)}</td><td style="color:#FF8000">${"★".repeat(r.rating)}</td><td style="max-width:320px">${esc(r.text||"")}</td><td>${esc((r.created_at||"").slice(0,10))}</td><td>${r.status==="approved"?"✅ تأیید شده":"⏳ در انتظار"}</td><td>${r.status!=="approved"?`<button class="btn y s" data-ar="${r.id}">تأیید</button> `:`<button class="btn s" data-hr="${r.id}">مخفی</button> `}<button class="btn r s" data-dr="${r.id}">حذف</button></td></tr>`).join("")||'<tr><td colspan="7" class="muted">هنوز نظری ثبت نشده.</td></tr>'}</table></div>`;
  document.querySelectorAll("[data-ar]").forEach(x=>x.onclick=async()=>{await api("/reviews/"+x.dataset.ar,{method:"PUT",body:{status:"approved"}});reviews()});
  document.querySelectorAll("[data-hr]").forEach(x=>x.onclick=async()=>{await api("/reviews/"+x.dataset.hr,{method:"PUT",body:{status:"pending"}});reviews()});
  document.querySelectorAll("[data-dr]").forEach(x=>x.onclick=async()=>{if(confirm("نظر حذف شود؟")){await api("/reviews/"+x.dataset.dr,{method:"DELETE"});reviews()}});
}

/* ---------- instagram ---------- */
async function insta(){
  const l=await api("/insta");
  $("#main").innerHTML=`<div class="panel"><h3><span>پست‌های اینستاگرام روی صفحه‌ی اول (${l.length})</span><button class="btn y" id="addI">+ پست</button></h3>
  <p class="muted" style="margin-bottom:8px">در اینستاگرام روی ⋯ پست بزنید، «Copy link» را بزنید و اینجا بچسبانید. ۶ پست آخر روی صفحه‌ی اول سایت نشان داده می‌شود.</p>
  <table><tr><th>#</th><th>لینک</th><th>تاریخ</th><th></th></tr>${l.map(x=>`<tr><td>${x.id}</td><td class="ltr"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.url)}</a></td><td>${esc((x.created_at||"").slice(0,10))}</td><td><button class="btn r s" data-di="${x.id}">حذف</button></td></tr>`).join("")}</table></div>`;
  $("#addI").onclick=()=>openDlg("افزودن پست اینستاگرام",fields([["url","لینک پست یا ریلز"]]),async b=>{try{await api("/insta",{method:"POST",body:b});toast("اضافه شد");insta()}catch(e){toast("لینک درست نیست؛ لینک پست یا ریلز اینستاگرام را بچسبانید")}});
  document.querySelectorAll("[data-di]").forEach(x=>x.onclick=async()=>{if(confirm("از سایت حذف شود؟")){await api("/insta/"+x.dataset.di,{method:"DELETE"});insta()}});
}

/* ---------- gate ---------- */
(async()=>{
  let me=null;try{const r=await fetch("/api/me",{credentials:"same-origin"});if(r.ok)me=(await r.json()).user}catch(e){}
  if(!me||me.role!=="admin"){
    $("#tabs").style.display="none";
    $("#main").innerHTML=`<div class="gate panel"><h3 style="justify-content:center">دسترسی مدیریت</h3><p class="muted">${me?"حساب شما دسترسی مدیر ندارد.":"ابتدا با حساب مدیر وارد شوید."}</p><p style="margin-top:12px"><a class="btn y" href="/#/account">ورود</a></p></div>`;
    return;
  }
  $("#who").textContent=me.name;
  dash();
})();
