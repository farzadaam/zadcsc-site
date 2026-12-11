/* Quick search: type a car name (Arabic, Persian or English) or a tyre size.
   Cars come from /api/makes (the shop's fitment table); picking one opens the car finder,
   which now also lists the tyres in stock for that car. */
(function(){
const AD="٠١٢٣٤٥٦٧٨٩", PD="۰۱۲۳۴۵۶۷۸۹";
const digits=s=>String(s||"").replace(/[٠-٩]/g,d=>AD.indexOf(d)).replace(/[۰-۹]/g,d=>PD.indexOf(d));
/* one spelling for Arabic and Persian letters, no spaces or dashes */
function nrm(s){
  return digits(s).toLowerCase()
    .replace(/[ًٌٍَُِّْٰـ]/g,"")
    .replace(/[ىیئ]/g,"ي").replace(/[کګ]/g,"ك").replace(/ة/g,"ه").replace(/[أإآٱ]/g,"ا").replace(/ؤ/g,"و")
    .replace(/پ/g,"ب").replace(/[چگ]/g,"ج").replace(/ژ/g,"ز").replace(/ڤ/g,"ف").replace(/ق/g,"ج")
    .replace(/[^a-z0-9ء-ي]/g,"");
}

/* make names people type */
const MAKE_AL={toyota:["تويوتا","تيوتا"],nissan:["نيسان"],lexus:["لكزس","لكسس"],mitsubishi:["ميتسوبيشي","متسوبيشي"],honda:["هوندا"],
hyundai:["هيونداي","هيوندا"],kia:["كيا"],chevrolet:["شفروليه","شيفروليه","شفرليت","شورلت","شيفي"],gmc:["جمس","جي ام سي"],ford:["فورد"],mazda:["مازدا"],
suzuki:["سوزوكي"],isuzu:["ايسوزو"],mercedesbenz:["مرسيدس","بنز","مرسدس"],bmw:["بي ام دبليو","بي ام","بي ام و"],audi:["اودي","ائودي"],
volkswagen:["فولكس","فولكس واجن"],landrover:["لاند روفر","لندرور"],jeep:["جيب"],dodge:["دودج","دوج"],infiniti:["انفينيتي"],genesis:["جينيسيس"],
subaru:["سوبارو"],mg:["ام جي"],changan:["شانجان","جانجان"],geely:["جيلي"],haval:["هافال"],chery:["شيري"],jetour:["جيتور"],porsche:["بورش","پورشه"],
cadillac:["كاديلاك"],lincoln:["لينكولن"],ram:["رام"],peugeot:["بيجو","پژو"],renault:["رينو"],tesla:["تسلا"],byd:["بي واي دي"],tank:["تانك"],
greatwall:["جريت وول"],volvo:["فولفو","ولوو"]};
/* model names people type: "make|start of the English model name" */
const MODEL_AL={
"toyota|landcruiser":["لاندكروزر","لاند كروزر","لندكروزر","لنكروز","لاندكروز"],"toyota|landcruiser70":["شاص"],"toyota|landcruiser79":["شاص"],
"toyota|landcruiserprado":["برادو","پرادو"],"toyota|hilux":["هايلوكس","هايلكس","هيلوكس"],"toyota|hiace":["هايس","هاي اس"],"toyota|camry":["كامري","كمري"],
"toyota|corolla":["كورولا","كرولا"],"toyota|yaris":["يارس","ياريس"],"toyota|fortuner":["فورتشنر","فورتونر","فورچونر"],"toyota|fjcruiser":["اف جي","اف جي كروزر"],
"toyota|rav4":["راف فور","راف4","راو4"],"toyota|avalon":["افالون","اوالون"],"toyota|sequoia":["سيكويا"],"toyota|tundra":["تندرا"],"toyota|rush":["راش"],
"toyota|innova":["انوفا"],"toyota|highlander":["هايلاندر"],"toyota|4runner":["فوررنر","فور رنر"],"toyota|coaster":["كوستر"],"toyota|crown":["كراون"],
"toyota|raize":["رايز"],"toyota|veloz":["فيلوز"],"toyota|previa":["بريفيا"],
"lexus|lx":["ال اكس","ال ايكس"],"lexus|gx":["جي اكس"],"lexus|es":["اي اس"],"lexus|rx":["ار اكس"],"lexus|nx":["ان اكس"],
"nissan|patrol":["باترول","پاترول"],"nissan|patrolsafari":["سفاري"],"nissan|sunny":["صني","سني","ساني"],"nissan|altima":["التيما"],
"nissan|xtrail":["اكس تريل","ايكس تريل"],"nissan|navara":["نافارا","نفارا"],"nissan|pathfinder":["باثفايندر","باثفندر"],"nissan|kicks":["كيكس"],
"nissan|maxima":["ماكسيما"],"nissan|sentra":["سنترا"],"nissan|armada":["ارمادا"],"nissan|urvan":["اورفان"],"nissan|xterra":["اكستيرا"],
"mitsubishi|pajero":["باجيرو","باجرو","پاجرو"],"mitsubishi|l200":["ال 200"],"mitsubishi|lancer":["لانسر"],"mitsubishi|outlander":["اوتلاندر"],
"mitsubishi|attrage":["اتراج"],"mitsubishi|xpander":["اكسباندر"],"mitsubishi|montero":["مونتيرو"],
"hyundai|accent":["اكسنت","اكسينت"],"hyundai|elantra":["النترا","الانترا"],"hyundai|sonata":["سوناتا"],"hyundai|tucson":["توسان","توكسون"],
"hyundai|santafe":["سنتافي","سانتافي","سانتافه"],"hyundai|creta":["كريتا"],"hyundai|azera":["ازيرا"],"hyundai|palisade":["باليسيد"],"hyundai|h1":["اتش وان"],
"hyundai|grandeur":["جراندير"],
"kia|sportage":["سبورتاج","اسبورتاج","اسپورتیج"],"kia|sorento":["سورينتو","سورنتو"],"kia|cerato":["سيراتو"],"kia|picanto":["بيكانتو"],"kia|rio":["ريو"],
"kia|optima":["اوبتيما"],"kia|carnival":["كرنفال","كارنفال"],"kia|mohave":["موهافي"],"kia|pegas":["بيجاس"],"kia|seltos":["سيلتوس"],
"chevrolet|tahoe":["تاهو"],"chevrolet|suburban":["سوبربان","سبربن"],"chevrolet|silverado":["سلفرادو","سيلفرادو"],"chevrolet|malibu":["ماليبو"],
"chevrolet|captiva":["كابتيفا"],"chevrolet|camaro":["كمارو","كامارو"],"chevrolet|traverse":["ترافيرس"],"chevrolet|groove":["جروف"],
"gmc|yukon":["يوكن","يوكون"],"gmc|sierra":["سييرا","سيرا"],"gmc|acadia":["اكاديا"],"gmc|terrain":["تيرين"],
"ford|explorer":["اكسبلورر","اكسبلورار"],"ford|expedition":["اكسبديشن"],"ford|f150":["اف 150"],"ford|ranger":["رينجر","رنجر"],"ford|edge":["ايدج"],
"ford|mustang":["موستنج","موستانج"],"ford|taurus":["توروس"],"ford|everest":["افرست"],"ford|bronco":["برونكو"],
"jeep|wrangler":["رانجلر","رانقلر"],"jeep|grandcherokee":["جراند شيروكي","قراند شيروكي"],"jeep|cherokee":["شيروكي"],"jeep|compass":["كومباس"],"jeep|gladiator":["جلاديتور"],
"honda|accord":["اكورد","آکورد"],"honda|civic":["سيفيك","سيويك"],"honda|crv":["سي ار في"],"honda|pilot":["بايلوت","پایلوت"],"honda|city":["سيتي"],"honda|odyssey":["اوديسي"],
"isuzu|dmax":["ديماكس","دي ماكس"],"isuzu|mux":["ام يو اكس"],
"landrover|rangerover":["رنج روفر","رينج روفر","رنج"],"landrover|defender":["ديفندر"],"landrover|discovery":["ديسكفري","ديسكافري"],
"mercedesbenz|gclass":["جي كلاس"],"mercedesbenz|sclass":["اس كلاس"],"mercedesbenz|eclass":["اي كلاس"],"mercedesbenz|cclass":["سي كلاس"],
"suzuki|jimny":["جيمني"],"suzuki|swift":["سويفت"],"suzuki|dzire":["ديزاير"],"suzuki|ciaz":["سياز"],"suzuki|vitara":["فيتارا"],"suzuki|ertiga":["ارتيجا"],
"dodge|charger":["تشارجر","شارجر"],"dodge|challenger":["تشالنجر"],"dodge|durango":["دورانجو"],
"cadillac|escalade":["اسكاليد","اسكاليد"],"lincoln|navigator":["نافيجيتور"],
"geely|coolray":["كولراي"],"geely|emgrand":["امجراند"],"geely|monjaro":["مونجارو"],"geely|tugella":["توجيلا"],"geely|okavango":["اوكافانجو"],
"chery|tiggo":["تيجو","تيقو"],"volkswagen|touareg":["طوارق","طوارج"],"volkswagen|tiguan":["تيجوان"],"volkswagen|teramont":["تيرامونت"],
"volkswagen|passat":["باسات"],"volkswagen|golf":["جولف"],"porsche|cayenne":["كايين"]};

let CARS=null, loading=null;
function prep(list){
  return list.map(c=>{
    const mk=nrm(c.make), md=nrm(c.model);
    const makes=[mk,...(MAKE_AL[mk]||[]).map(nrm)];
    const models=[md];
    Object.keys(MODEL_AL).forEach(k=>{const [m,b]=k.split("|");if(m===mk&&md.startsWith(b))MODEL_AL[k].forEach(a=>models.push(nrm(a)+md.slice(b.length)))});
    const keys=new Set(models);
    makes.forEach(a=>models.forEach(b=>keys.add(a+b)));
    return {...c,keys:[...keys],makes};
  });
}
function loadCars(){
  if(CARS)return Promise.resolve(CARS);
  if(!loading)loading=fetch("/api/makes").then(r=>r.ok?r.json():[]).catch(()=>[]).then(j=>CARS=prep(Array.isArray(j)?j:[]));
  return loading;
}

/* tyre sizes: 265/65R17, 265 65 17, 2656517, ٢٦٥/٦٥ر١٧, 31x10.50R15, 7.50R16 */
function parseSize(q){
  const s=digits(q).toUpperCase().replace(/ر/g,"R").replace(/[×*]/g,"X").replace(/^LT\s*/,"");
  let m=s.match(/(?:^|[^\d])(\d{3})\s*[\/\s.\-]?\s*(\d{2})\s*(?:Z?R|[\/\s.\-])?\s*(\d{2}(?:\.5)?)(?!\d)/);
  if(m&&+m[1]%10===5&&+m[1]>=125&&+m[1]<=395&&+m[2]%5===0&&+m[2]>=25&&+m[2]<=85&&+m[3]>=10&&+m[3]<=26)return {w:m[1],p:m[2],r:m[3],label:`${m[1]}/${m[2]}R${m[3]}`};
  m=s.match(/(\d{2})\s*X\s*(\d{1,2}(?:\.\d{1,2})?)\s*R?\s*(\d{2})/);if(m)return {label:`${m[1]}X${m[2]}R${m[3]}`};
  m=s.match(/(\d{1,2}\.\d{1,2})\s*[R\-\s\/]\s*(\d{2})/);if(m)return {label:`${m[1]}R${m[2]}`};
  m=s.match(/(\d{3})\s*R\s*(\d{2})/);if(m)return {label:`${m[1]}R${m[2]}`};
  return null;
}
const sizeKey=s=>String(s||"").toUpperCase().replace(/^LT\s*/,"").replace(/-/g,"R").replace(/[^0-9.XR]/g,"").replace(/ZR/g,"R");
function tiresFor(size){const k=sizeKey(size);return TIRES.filter(x=>sizeKey(x.sizeText)===k)}

function findCars(q){
  let raw=digits(q);let year=null;
  const ym=raw.match(/(?:^|[^\d])((?:19[89]|20[0-4])\d)(?!\d)/);
  if(ym){year=+ym[1];raw=raw.replace(ym[1]," ")}
  const n=nrm(raw);if(n.length<2)return {year,list:[]};
  const out=[];
  CARS.forEach(c=>{
    let sc=0;
    c.keys.forEach(k=>{
      let v=0;
      if(k===n)v=100;else if(k.startsWith(n))v=80-Math.min(20,(k.length-n.length)*.5);else if(k.includes(n))v=60;else if(k.length>=4&&n.includes(k))v=50+Math.min(30,k.length);
      if(v>sc)sc=v;
    });
    if(!sc)return;
    if(year){if(year>=c.y1&&year<=c.y2)sc+=5;else sc-=30}
    if(sc>0)out.push({c,sc});
  });
  out.sort((a,b)=>b.sc-a.sc||a.c.model.length-b.c.model.length||a.c.model.localeCompare(b.c.model));
  return {year,list:out.slice(0,7).map(x=>x.c)};
}

function goCar(c,year){
  window.__carPrefill={make:c.make,model:c.model,year:year||""};
  if(location.hash.startsWith("#/car"))initCar();else location.hash="#/car";
}
function goSize(sz){
  ["#fq","#fb","#fv","#fc"].forEach(s=>{const e=$(s);if(e)e.value=""});
  buildSelects();
  if(sz.w){setFilterSize(sz.w,sz.p,"R"+sz.r);if(!($("#fw").value==sz.w&&$("#fp").value==sz.p&&$("#fr").value=="R"+sz.r)){["#fw","#fp","#fr"].forEach(s=>$(s).value="");buildSelects();$("#fq").value=sz.label}}
  else $("#fq").value=sz.label;
  location.hash="#/tires";renderTires();window.scrollTo(0,0);
}

function attach(inp){
  const box=inp.parentNode.querySelector(".qsl");let items=[],hi=-1;
  const close=()=>{box.classList.remove("on");hi=-1};
  async function show(){
    const q=inp.value.trim();
    if(q.length<2){close();return}
    await loadCars();
    if(inp.value.trim()!==q)return;
    const sz=parseSize(q), {year,list}=findCars(q);
    items=[];let h="";
    if(sz){const n=tiresFor(sz.label).filter(x=>!x.out).length;items.push(()=>goSize(sz));
      h+=`<button type="button" class="sz"><span>${t("qs_size")} <b>${esc(sz.label)}</b></span><small>${n?n+" "+t("in_stock"):""}</small></button>`}
    list.forEach(c=>{items.push(()=>goCar(c,year));
      h+=`<button type="button"><span style="direction:ltr;unicode-bidi:isolate">${esc(c.make+" "+c.model)}${year?" "+year:""}</span><small style="direction:ltr">${c.y1&&c.y2?c.y1+"–"+c.y2:""}</small></button>`});
    if(!items.length)h=`<span class="nm">${t("qs_none")}</span><a class="waLink" target="_blank" rel="noopener" href="${waURL(t("wa_hi")+" "+q)}" style="color:#1FAF55;font-weight:700">WhatsApp</a>`;
    box.innerHTML=h;box.classList.add("on");hi=-1;
    [...box.querySelectorAll("button")].forEach((b,i)=>b.onclick=()=>{close();inp.blur();items[i]()});
  }
  let tm;
  inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(show,120)});
  inp.addEventListener("focus",()=>{loadCars();if(inp.value.trim().length>=2)show()});
  inp.addEventListener("keydown",e=>{
    const bs=[...box.querySelectorAll("button")];
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){if(!bs.length)return;e.preventDefault();hi=(hi+(e.key==="ArrowDown"?1:-1)+bs.length)%bs.length;bs.forEach((b,i)=>b.classList.toggle("hi",i===hi))}
    else if(e.key==="Enter"){e.preventDefault();clearTimeout(tm);show().then(()=>{const b=box.querySelectorAll("button")[Math.max(hi,0)];if(b)b.click()})}
    else if(e.key==="Escape")close();
  });
  document.addEventListener("click",e=>{if(!inp.parentNode.contains(e.target))close()});
}
document.querySelectorAll(".qsin").forEach(attach);

/* car finder: show the tyres in stock for the car's sizes */
window.afterShowCar=function(car,fits){
  const res=$("#carRes");if(!res||!fits||!fits.length)return;
  const sizes=[...new Set(fits.flatMap(f=>f.tire_sizes||[]))];if(!sizes.length)return;
  const found=sizes.map(s=>({s,list:tiresFor(s)})), stock=found.flatMap(f=>f.list.filter(x=>!x.out));
  const ranges=new Set(fits.map(f=>f.year_from+"-"+f.year_to));
  const box=document.createElement("div");box.className="box2 fitstock";
  box.innerHTML=`<h3>${t("fit_tires")}</h3>
    <div>${found.map(f=>`<span class="chipbtn" data-size="${esc(f.s)}">${esc(f.s)} <small>(${f.list.filter(x=>!x.out).length})</small></span>`).join("")}</div>
    ${!car.year&&ranges.size>1?`<p class="disclaim">${t("fit_year")}</p>`:""}
    ${stock.length?`<div class="grid">${stock.slice(0,12).map(card).join("")}</div>`
      :`<p class="empty2">${t("fit_nostock")}</p><a class="btn wa" target="_blank" rel="noopener" href="${waURL(t("wa_size")+" "+sizes.join(" / ")+" — "+[car.make,car.model,car.year].filter(Boolean).join(" "))}">${t("ask_size")}</a>`}`;
  const first=res.firstElementChild;res.insertBefore(box,first?first.nextSibling:null);
  box.querySelectorAll("[data-size]").forEach(b=>b.addEventListener("click",()=>{const sz=parseSize(b.dataset.size)||{label:b.dataset.size};goSize(sz)}));
};
})();
