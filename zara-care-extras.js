// Zara Care add-on modules: appointments, emergency contacts, family invite, stock alerts, weekly report, backup/restore.
(()=>{
 const $=id=>document.getElementById(id), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const state=()=>window.zaraGetState?.();
 const save=()=>{const s=state();if(s){window.zaraCloudSave?.(s);try{localStorage.setItem("zaraCare1",JSON.stringify(s))}catch(e){}}};
 const ensure=()=>{const s=state();if(!s)return null;s.extras??={appointments:[],contacts:[],familyInvite:""};return s.extras};
 const card=(title,body)=>'<section class="card space-y-2"><h2 class="text-xl font-extrabold">'+title+'</h2>'+body+'</section>';
 const render=()=>{
  const s=state(),x=ensure(),root=document.querySelector("#app");if(!s||!x||!root||!window.zaraUser)return;
  const low=(s.meds||[]).filter(m=>Number(m.stock)<=5);
  const today=new Date().toISOString().slice(0,10);
  const appts=x.appointments||[],contacts=x.contacts||[];
  const panel=
   card("ڈاکٹر کی ملاقاتیں",'<div class="grid grid-cols-2 gap-2"><input id="zApDate" class="in" type="date" min="'+today+'"><input id="zApTime" class="in" type="time"></div><input id="zApDoctor" class="in" placeholder="ڈاکٹر کا نام"><input id="zApPlace" class="in" placeholder="کلینک / ہسپتال"><button class="btn w-full" id="zApAdd">ملاقات محفوظ کریں</button><div>'+appts.map((a,i)=>'<div class="flex justify-between items-center border-t py-2"><span><b>'+esc(a.doctor)+'</b><br><small>'+esc(a.date)+' '+esc(a.time)+' — '+esc(a.place)+'</small></span><button class="chip" data-apdel="'+i+'">حذف</button></div>').join("")+'</div>')+
   card("ایمرجنسی رابطے",'<input id="zCtName" class="in" placeholder="رابطے کا نام"><input id="zCtPhone" class="in" type="tel" placeholder="فون نمبر" dir="ltr"><button class="btn w-full" id="zCtAdd">رابطہ شامل کریں</button>'+contacts.map((c,i)=>'<div class="flex justify-between items-center border-t py-2"><span><b>'+esc(c.name)+'</b><br><small>'+esc(c.phone)+'</small></span><div class="flex gap-2"><a class="chip" href="tel:'+encodeURIComponent(c.phone)+'">کال</a><button class="chip" data-ctdel="'+i+'">حذف</button></div></div>').join(""))+
   card("خاندانی دعوتی کوڈ",'<p class="text-sm text-slate-600">یہ کوڈ اپنے گھر والوں کے ساتھ شیئر کریں تاکہ وہ آپ کے اکاؤنٹ سے رابطے کے لیے اپنی درخواست/کوڈ محفوظ رکھ سکیں۔ یہ کوڈ خودکار طور پر ڈیٹا تک رسائی نہیں دیتا۔</p><p class="text-center text-2xl font-extrabold" dir="ltr">'+esc(x.familyInvite||"ابھی نہیں بنایا گیا")+'</p><button class="btn w-full" id="zInvite">'+(x.familyInvite?"نیا کوڈ بنائیں":"دعوتی کوڈ بنائیں")+'</button>')+
   card("دوائی کا اسٹاک الرٹ",low.length?low.map(m=>'<p class="text-red-700 font-bold">⚠ '+esc(m.name)+' — صرف '+Number(m.stock)+' باقی</p>').join(""):'<p class="text-emerald-700">تمام دوائیوں کا اسٹاک فی الحال مناسب ہے۔</p>')+
   card("ہفتہ وار فیملی رپورٹ",'<p>گزشتہ 7 دن میں دوائی لینے کے ریکارڈ کی بنیاد پر رپورٹ تیار کریں۔</p><button class="btn w-full" id="zReport">رپورٹ ڈاؤن لوڈ کریں</button>')+
   card("ڈیٹا بیک اپ اور بحالی",'<p class="text-sm text-slate-600">اپنا ذاتی ریکارڈ JSON فائل میں محفوظ کریں۔ بحالی موجودہ ریکارڈ کو بدل دے گی۔</p><div class="grid grid-cols-2 gap-2"><button class="btn" id="zBackup">بیک اپ ڈاؤن لوڈ</button><label class="chip text-center cursor-pointer">بیک اپ بحال<input id="zRestore" type="file" accept="application/json,.json" class="hidden"></label></div>');
  let old=document.getElementById("zaraExtras");if(!old){old=document.createElement("div");old.id="zaraExtras";root.appendChild(old)}old.innerHTML=panel;
  $("zApAdd")?.addEventListener("click",()=>{const date=$("zApDate").value,time=$("zApTime").value,doctor=$("zApDoctor").value.trim(),place=$("zApPlace").value.trim();if(!date||!time||!doctor){window.toast?.("تاریخ، وقت اور ڈاکٹر کا نام لکھیں");return}x.appointments.push({date,time,doctor,place,createdAt:Date.now()});save();render()});
  $("zCtAdd")?.addEventListener("click",()=>{const name=$("zCtName").value.trim(),phone=$("zCtPhone").value.trim();if(!name||phone.replace(/\D/g,"").length<7){window.toast?.("درست نام اور فون نمبر لکھیں");return}x.contacts.push({name,phone});save();render()});
  $("zInvite")?.addEventListener("click",()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);x.familyInvite="ZARA-"+(a[0]%900000+100000);save();render()});
  document.querySelectorAll("[data-apdel]").forEach(b=>b.addEventListener("click",()=>{x.appointments.splice(+b.dataset.apdel,1);save();render()}));
  document.querySelectorAll("[data-ctdel]").forEach(b=>b.addEventListener("click",()=>{x.contacts.splice(+b.dataset.ctdel,1);save();render()}));
  $("zBackup")?.addEventListener("click",()=>download("zara-care-backup.json",JSON.stringify(s,null,2)));
  $("zReport")?.addEventListener("click",()=>{const rows=[];for(let n=6;n>=0;n--){const d=new Date();d.setDate(d.getDate()-n);const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),total=(s.meds||[]).reduce((a,m)=>a+(m.slots||[]).length,0),done=Object.keys(s.taken?.[k]||{}).length;rows.push({date:k,dosesTaken:done,scheduledDoses:total})}download("zara-weekly-report.json",JSON.stringify({generatedAt:new Date().toISOString(),patient:s.p?.parent||"",days:rows},null,2))});
  $("zRestore")?.addEventListener("change",async e=>{const f=e.target.files?.[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!data||typeof data!=="object"||!Array.isArray(data.meds)||!data.p)throw Error("invalid");if(!confirm("یہ بیک اپ موجودہ ریکارڈ کی جگہ لے گا۔ کیا جاری رکھیں؟"))return;window.zaraSetState?.(data);window.zaraCloudSave?.(data);window.toast?.("بیک اپ بحال ہو گیا")}catch(err){window.toast?.("بیک اپ فائل درست نہیں ہے")}});
 };
 function download(name,content){const u=URL.createObjectURL(new Blob([content],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 const wait=setInterval(()=>{if(window.zaraUser&&window.zaraGetState){clearInterval(wait);window.zaraExtrasRender=render;const old=window.render;window.render=(...args)=>{old?.(...args);setTimeout(render,0)};render()}},300);
})();