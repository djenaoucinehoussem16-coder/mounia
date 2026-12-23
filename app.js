const KEY="mounia-db";
let DB={};
const obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
const LISTS=["goals","deenGoals","sportLog","tasks"];
const clean=d=>{LISTS.forEach(k=>{if(k in d)d[k]=Array.isArray(d[k])?d[k].filter(g=>obj(g)&&typeof g.t==="string"):[]});if("times" in d&&!(obj(d.times)&&obj(d.times.v)))delete d.times;return d};
try{const d=JSON.parse(localStorage.getItem(KEY));if(obj(d))DB=clean(d)}catch(e){}
const get=(k,d)=>k in DB?DB[k]:d;
const set=(k,v)=>{DB[k]=v;try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){toast("تعذر الحفظ على هذا المتصفح")}};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const today=()=>new Date().toLocaleDateString("en-CA");
function toast(t){const e=$("#toast");e.textContent=t;e.style.display="block";setTimeout(()=>e.style.display="none",3500)}
const check=(id,label)=>`<label class="check"><input type="checkbox" data-k="${esc(id)}" ${get(id)?"checked":""}><span>${label}</span></label>`;
const tabs=(list,cur,act)=>`<div class="tabs">${list.map(x=>`<button class="${x===cur?"on":""}" data-a="${act}" data-v="${x}">${x}</button>`).join("")}</div>`;
const fold=(t,h)=>`<details data-t="${esc(t)}"><summary>${t}</summary>${h}</details>`;
let page="الرئيسية",sub={},card=0;
const PAGES={"الرئيسية":"🏠","التعلم":"📚","الديني":"🕌","الرياضة":"🎗️","العملي":"💼"};

function home(){
 return `<div class="grid">${Object.keys(PAGES).slice(1).map(p=>`<button class="tile" data-a="page" data-v="${p}">${PAGES[p]}<br>${p}</button>`).join("")}</div>
 <h2>أهدافي اليوم</h2>${listBox("goals","أضيفي هدفاً")}
 <h2>نسخة احتياطية</h2><div class="card"><p>بياناتك محفوظة على هذا الهاتف فقط. صدّريها من وقت لآخر.</p><div class="row"><button data-a="export">تصدير</button><button class="ghost" data-a="import">استيراد</button></div><input type="file" id="file" accept=".json" hidden></div>`;
}
function listBox(k,ph){
 return `<div class="card">${get(k,[]).map((g,i)=>`<div class="row between"><label class="check"><input type="checkbox" data-a="tick" data-v="${k}:${i}" ${g.d?"checked":""}><span>${esc(g.t)}</span></label><button class="ghost" data-a="del" data-v="${k}:${i}">حذف</button></div>`).join("")||"<p>لا يوجد شيء بعد. اكتبي أول واحد.</p>"}<div class="row"><input id="in-${k}" placeholder="${ph}"><button data-a="add" data-v="${k}">إضافة</button></div></div>`;
}
function learn(){
 const c=sub.learn||"اللغات";let h=tabs(["اللغات","العناية","البرمجة","المهارات"],c,"learn");
 if(c==="اللغات"){
  const l=sub.lang||"fr",L=LANG[l],w=L.words[card%L.words.length];
  h+=`<div class="row"><button data-a="lang" data-v="fr">فرنسي</button><button data-a="lang" data-v="en">إنجليزي</button></div>
  <div class="card"><div class="big" dir="ltr">${w[0]}</div><p class="big" style="font-size:1.4rem">${sub.show?w[1]:"؟"}</p><div class="row"><button data-a="show">أظهري المعنى</button><button data-a="say">استمعي</button><button data-a="next">التالية</button></div></div>
  ${fold("القواعد الأساسية",L.gram.map(x=>`<p>${x}</p>`).join(""))}${fold("حوارات",(L.talk||[]).map(x=>`<p dir="ltr">${x}</p>`).join(""))}${fold("كل الكلمات",L.words.map(x=>`<p><bdi>${x[0]}</bdi> : ${x[1]}</p>`).join(""))}
  <div class="card"><h3>اختبار: ما معنى <bdi>${w[0]}</bdi>؟</h3><input id="ans" placeholder="اكتبي بالعربية"><button data-a="quiz">تحققي</button></div>`;
 }
 if(c==="العناية")h+=Object.entries(CARE).map(([t,a])=>fold(t,a.map((x,i)=>check(`care-${t}-${i}`,x)).join(""))).join("");
 if(c==="البرمجة"){
  h+=CODE.map((x,i)=>fold(x[0],`<p>${x[1]}</p><textarea class="code" rows="4" id="code${i}">${esc(x[2])}</textarea><div class="row"><button data-a="run" data-v="${i}">شغّلي</button></div><iframe id="out${i}" sandbox="allow-scripts" title="النتيجة"></iframe>${check("code-"+i,"فهمت هذا الدرس")}`)).join("");
 }
 if(c==="المهارات"){
  const f=sub.field||Object.keys(SKILLS)[0];h+=tabs(Object.keys(SKILLS),f,"field");
  h+=SKILLS[f].map((s,i)=>fold(`${s[0]} (${s[3]} ساعة تقريباً)`,`<p>${s[1]}</p><p><b>جربي:</b> ${s[2]}</p><ol>${LEVELS.map(x=>`<li>${x}</li>`).join("")}</ol>
  <div class="row"><span>دقائق يومياً</span><input type="number" min="5" max="600" value="30" id="m${i}"></div><div class="row"><span>أيام في الأسبوع</span><input type="number" min="1" max="7" value="5" id="d${i}"></div>
  <button data-a="calc" data-v="${i}">احسبي المدة</button><p id="r${i}"></p>
  <textarea placeholder="اكتبي نتيجة تجربتك" data-k="note-${f}-${i}">${esc(get(`note-${f}-${i}`,""))}</textarea>${check(`sk-${f}-${i}`,"جربت التمرين")}`)).join("");
 }
 return h;
}
function deen(){
 const c=sub.deen||"الصلاة";let h=tabs(["الصلاة","الأذكار","العداد","أهدافي"],c,"deen");
 if(c==="الصلاة"){
  h+=`<div class="card"><div class="row"><input id="city" value="${esc(get("city","Alger"))}" placeholder="المدينة بالفرنسية"><button data-a="times">تحديث المواقيت</button></div><div id="times">${timesHtml()}</div><small>قارني المواقيت مع أذان مسجد حيّك.</small></div>
  <div class="card"><h3>صلاتي اليوم</h3>${["الفجر","الظهر","العصر","المغرب","العشاء"].map(p=>check(`pr-${today()}-${p}`,p)).join("")}</div>`;
 }
 if(c==="الأذكار")h+=Object.entries(ADHKAR).map(([t,a])=>fold(t,a.map(([x,n],i)=>{const k=`dh-${today()}-${t}-${i}`,v=get(k,0);return `<div class="card"><p class="ar">${x}</p><button data-a="dhikr" data-v="${k}|${n}">${v>=n?"تم ✓":v+" / "+n}</button></div>`}).join(""))).join("");
 if(c==="العداد"){
  const list=["أستغفر الله","اللهم صل وسلم على نبينا محمد","سبحان الله","الحمد لله","الله أكبر","لا إله إلا الله"],z=sub.z||list[0],k=`count-${today()}-${z}`;
  h+=tabs(list,z,"z")+`<p class="big" style="font-size:1.4rem">${z}</p><button class="round" data-a="count" data-v="${k}">${get(k,0)}</button><div class="row" style="justify-content:center"><button class="ghost" data-a="zero" data-v="${k}">تصفير</button></div>`;
 }
 if(c==="أهدافي")h+=`<h2>أهدافي الدينية</h2>${listBox("deenGoals","مثال: صفحة قرآن بعد الفجر")}
  <div class="card"><h3>وردي من القرآن</h3><p>آخر صفحة وصلت إليها</p><input type="number" min="0" max="604" data-k="quran" value="${get("quran",0)}"><div class="bar"><i style="width:${Math.min(100,get("quran",0)/6.04)}%"></i></div></div>
  <div class="card"><h3>تذكير يومي</h3><div class="row"><input type="time" data-k="remind" value="${get("remind","")}"><button data-a="notif">تفعيل</button></div><small>يعمل التذكير والتطبيق مفتوح فقط. للتنبيه المضمون اضبطي منبه الهاتف.</small></div>
  <div class="card"><h3>من الإضافات</h3>${["صدقة ولو بسيطة","صلاة الضحى","قراءة سورة الملك قبل النوم","الدعاء للوالدين","صلة الرحم"].map((x,i)=>check(`extra-${today()}-${i}`,x)).join("")}</div>`;
 return h;
}
function timesHtml(){
 const t=get("times");if(!t)return "<p>اضغطي تحديث (يحتاج إنترنت).</p>";
 return `<p>${esc(t.city)} — ${t.date}</p>`+[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]].map(([a,b])=>`<div class="row between"><b>${b}</b><span dir="ltr">${esc(t.v[a])}</span></div>`).join("");
}
function sport(){
 const c=sub.sport||"برنامجي";let h=tabs(["برنامجي","كاراتيه 🎗️","متابعتي"],c,"sport");
 if(c==="برنامجي")h+=`<div class="card">ابدئي بإحماء 10 دقائق. ${WARM} توقفي عند ألم أو دوخة، وإن كانت لديك إصابة أو حالة صحية استشيري طبيباً.</div>`+FIT.map(([d,t])=>`<div class="card"><h3>${d}</h3><p>${t}</p>${check(`fit-${today()}-${d}`,"أنجزتها")}</div>`).join("");
 if(c==="كاراتيه 🎗️")h+=`<div class="card big" style="font-size:1.4rem">🎗️ الحزام الأسود (شوتوكان)</div>`+Object.entries(KARATE).map(([t,a])=>fold(t,a.map((x,i)=>check(`ka-${t}-${i}`,x)).join(""))).join("")+
  `<div class="card"><h3>مؤقت الجولات</h3><div class="big" id="timer">${clock(left)}</div><div class="row"><button data-a="round" data-v="120">جولة دقيقتين</button><button data-a="round" data-v="30">راحة 30ث</button></div></div>`;
 if(c==="متابعتي")h+=listBox("sportLog","مثال: أتقنت Kanku Dai");
 return h;
}
function work(){
 const f=get("myField",Object.keys(WORK)[0]);
 return `<div class="card"><h3>اختاري مجالك</h3><select id="myField">${Object.keys(WORK).map(x=>`<option ${x===f?"selected":""}>${x}</option>`).join("")}</select></div>
 <div class="card"><h3>خطوات ${f}</h3>${WORK[f].map((x,i)=>check(`w-${f}-${i}`,x)).join("")}<div class="bar"><i style="width:${WORK[f].filter((_,i)=>get(`w-${f}-${i}`)).length/WORK[f].length*100}%"></i></div></div>
 <div class="card"><h3>حاسبة الربح (دج)</h3><input type="number" id="cost" placeholder="تكلفة القطعة"><input type="number" id="price" placeholder="سعر البيع"><input type="number" id="qty" placeholder="عدد القطع في الشهر"><input type="number" id="fixed" placeholder="مصاريف ثابتة شهرية"><button data-a="profit">احسبي</button><p id="pr"></p></div>
 <h2>مهامي</h2>${listBox("tasks","أضيفي مهمة")}`;
}
function render(){
 const keep={};document.querySelectorAll("#view input[id]:not([type=file]),#view textarea[id]").forEach(e=>keep[page+e.id]=e.value);const pg=$("#view").dataset.p;
 const open=[...document.querySelectorAll("#view details[open]")].map(d=>d.dataset.t);
 $("#view").innerHTML={"الرئيسية":home,"التعلم":learn,"الديني":deen,"الرياضة":sport,"العملي":work}[page]();
 document.querySelectorAll("#view details").forEach(d=>d.open=open.includes(d.dataset.t));
 if(pg===page)document.querySelectorAll("#view input[id]:not([type=file]),#view textarea[id]").forEach(e=>{if(page+e.id in keep&&e.id!=="ans")e.value=keep[page+e.id]});
 $("#view").dataset.p=page;
 $("#nav").innerHTML=Object.entries(PAGES).map(([p,i])=>`<button class="${p===page?"on":""}" data-a="page" data-v="${p}">${i}<br>${p}</button>`).join("");
 $("#sub").textContent=new Date().toLocaleDateString("ar-DZ",{weekday:"long",day:"numeric",month:"long"});
}
let tm,left=120;
const clock=l=>Math.floor(l/60)+":"+String(l%60).padStart(2,"0");
const ACT={
 page:v=>{page=v;scrollTo(0,0)},learn:v=>sub.learn=v,deen:v=>sub.deen=v,sport:v=>sub.sport=v,z:v=>sub.z=v,field:v=>sub.field=v,
 lang:v=>{sub.lang=v;card=0;sub.show=false},show:()=>sub.show=true,next:()=>{card++;sub.show=false},
 add:k=>{const t=$("#in-"+k).value.trim();if(!t)return toast("اكتبي شيئاً أولاً");set(k,[...get(k,[]),{t,d:false}]);$("#in-"+k).value=""},
 del:v=>{const[k,i]=v.split(":");set(k,get(k,[]).filter((_,j)=>j!=i))},
 tick:v=>{const[k,i]=v.split(":"),a=get(k,[]);a[i].d=!a[i].d;set(k,a)},
 count:k=>{set(k,get(k,0)+1);navigator.vibrate&&navigator.vibrate(20)},zero:k=>set(k,0),
 dhikr:v=>{const[k,n]=v.split("|");set(k,Math.min(+n,get(k,0)+1))}
};
const QUIET={
 say:()=>{if(!window.speechSynthesis)return toast("النطق غير مدعوم على هذا المتصفح");speechSynthesis.cancel();const L=LANG[sub.lang||"fr"],u=new SpeechSynthesisUtterance(L.words[card%L.words.length][0]);u.lang=L.code;speechSynthesis.speak(u)},
 quiz:()=>{const L=LANG[sub.lang||"fr"],w=L.words[card%L.words.length],n=s=>s.replace(/[؟…?ًٌٍَُِّْ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").trim().replace(/^ال/,"");toast(n($("#ans").value)===n(w[1])?"أحسنت 🤍":"الجواب: "+w[1])},
 run:i=>$("#out"+i).srcdoc='<meta charset="utf-8"><body dir="auto">'+$("#code"+i).value,
 calc:i=>{const s=SKILLS[sub.field||Object.keys(SKILLS)[0]][i],m=+$("#m"+i).value,d=+$("#d"+i).value;if(!(m>0&&d>0&&d<=7))return toast("أدخلي أرقاماً صحيحة");const w=Math.ceil(s[3]*60/(m*d)),month=Math.round(m*d*4/60);$("#r"+i).textContent=`تقدير: ${w} أسبوع للأساسيات. بعد 4 أسابيع: ${month} ساعة (${Math.min(100,Math.round(month/s[3]*100))}%).`},
 profit:()=>{const n=id=>+$("#"+id).value||0;if(["cost","price","qty","fixed"].some(id=>n(id)<0)||!$("#price").value)return toast("أدخلي سعر البيع وأرقاماً غير سالبة");const p=(n("price")-n("cost"))*n("qty")-n("fixed");$("#pr").textContent=`الربح المتوقع شهرياً: ${p} دج`+(n("price")>n("cost")?` — نقطة التعادل: ${Math.ceil(n("fixed")/(n("price")-n("cost")))} قطعة`:" — سعر البيع لا يغطي التكلفة")},
 times:async()=>{const city=$("#city").value.trim()||"Alger";set("city",city);try{const r=await(await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Algeria&method=19`)).json();if(r.code!==200)throw 0;set("times",{city,date:today(),v:r.data.timings});$("#times").innerHTML=timesHtml()}catch(e){toast("تعذر جلب المواقيت. تأكدي من الإنترنت واسم المدينة")}},
 notif:async()=>{if(!("Notification"in window))return toast("المتصفح لا يدعم التنبيهات");toast(await Notification.requestPermission()==="granted"?"تم التفعيل":"لم يُسمح بالتنبيهات")},
 round:s=>{clearInterval(tm);const end=Date.now()+s*1000;tm=setInterval(()=>{const l=left=Math.max(0,Math.round((end-Date.now())/1000)),e=$("#timer");if(e)e.textContent=clock(l);if(!l){clearInterval(tm);toast("انتهى الوقت");navigator.vibrate&&navigator.vibrate([300,100,300])}},250)},
 export:()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(DB)],{type:"application/json"}));a.download="mounia-backup.json";document.body.append(a);a.click();a.remove()},
 import:()=>$("#file").click()
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const{a,v}=b.dataset;if(QUIET[a])return QUIET[a](v);ACT[a](v);render()});
document.addEventListener("change",e=>{const t=e.target;
 if(t.dataset.k){set(t.dataset.k,t.type==="checkbox"?t.checked:t.type==="number"?Math.max(0,Math.min(604,+t.value||0)):t.value);if(page==="العملي"||t.dataset.k==="quran")render()}
 if(t.id==="myField"){set("myField",t.value);render()}
 if(t.id==="file"&&t.files[0])t.files[0].text().then(x=>{const d=JSON.parse(x);if(!d||typeof d!=="object"||Array.isArray(d))throw 0;Object.entries(clean(d)).forEach(([k,v])=>set(k,v));t.value="";render();toast("تم الاستيراد")}).catch(()=>toast("ملف غير صالح"));
});
/* المساعدة: ردود محلية بالكلمات المفتاحية */
const BOT=[
 [/سلام|مرحب|صباح|مساء/,"أهلاً مونيا 🤍 اسأليني عن الصلاة، الأذكار، اللغات، البرمجة، الكاراتيه، الرياضة أو العمل."],
 [/صلا|مواقيت|اذان|أذان/,"افتحي الديني ← الصلاة، اكتبي مدينتك ثم حدّثي المواقيت."],
 [/ذكر|اذكار|أذكار|استغفار|تسبيح/,"تجدين الأذكار والعداد في القسم الديني."],
 [/فرنس|انجليز|إنجليز|لغ/,"تعلمي 5 كلمات يومياً واستعملي كل كلمة في جملة. القسم: التعلم ← اللغات."],
 [/برمج|كود|html/i,"ابدئي بـ HTML ثم CSS ثم JavaScript. في التعلم ← البرمجة يمكنك تشغيل الكود."],
 [/كاتا|كاراتيه|كوميتيه/,"راجعي كاتا واحدة ببطء، ثم بقوة، ثم طبقي الـ Bunkai. القسم: الرياضة ← كاراتيه 🎗️"],
 [/رياض|تمرين|لياقة/,"برنامجك الأسبوعي في الرياضة ← برنامجي."],
 [/ربح|مشروع|عمل|شغل/,"اختاري مجالاً واحداً في القسم العملي واحسبي الربح قبل شراء السلع."],
 [/بشر|شعر|عناية/,"خطوات العناية في التعلم ← العناية. لأي مشكلة مستمرة استشيري طبيبة."],
 [/نوم|ارق|أرق/,"ثبتي وقت النوم وقللي الهاتف قبله. وتجدين أذكار النوم في القسم الديني."],
 [/نسخ|حفظ|استيراد|تصدير/,"في الرئيسية: تصدير لحفظ نسخة، واستيراد لاسترجاعها."],
 [/قرآن|قران|ورد/,"سجلي آخر صفحة في الديني ← أهدافي."],
 [/شكر/,"العفو 🤍"],
 [/تعب|حزين|قلق|زعل/,"أنا آسفة أنك تمرين بهذا. تكلمي مع شخص تثقين به، وإن استمر الأمر فمع مختص. وإذا كنت في خطر اتصلي بالطوارئ فوراً."]
];
function msg(t,me){const d=document.createElement("div");d.className="m"+(me?" me":"");d.textContent=t;$("#msgs").append(d);d.scrollIntoView()}
function ask(){const t=$("#q").value.trim();if(!t)return;$("#q").value="";msg(t,true);const h=BOT.find(([r])=>r.test(t));msg(h?h[1]:"لم أفهم بعد. جربي كلمة مثل: صلاة، كاتا، فرنسية، ربح.")}
$("#chatBtn").onclick=()=>{$("#chat").hidden=false;if(!$("#msgs").children.length)msg("أهلاً 🤍 كيف أساعدك؟")};
$("#chatX").onclick=()=>$("#chat").hidden=true;
$("#send").onclick=ask;document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id&&e.target.id.startsWith("in-")){ACT.add(e.target.id.slice(3));render()}});$("#q").onkeydown=e=>e.key==="Enter"&&ask();
setInterval(()=>{const r=get("remind"),n=new Date();if(r&&n.toTimeString().slice(0,5)===r&&get("reminded")!==today()){set("reminded",today());toast("تذكير: وردك وأهدافك 🤍");if(window.Notification&&Notification.permission==="granted")navigator.serviceWorker?.ready.then(s=>s.showNotification("Mounia 🤍",{body:"حان وقت وردك",icon:"icon.png"}))}},20000);
render();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
