// Buzurgon Ka Sathi Firebase bridge — private /zaraCare namespace.
(async()=>{
 try{
  // Load Firebase modules asynchronously so CDN/import failures are reported visibly.
  const [{initializeApp},{getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,sendEmailVerification,updateProfile},{getDatabase,ref,get,set,update,onValue}]=await Promise.all([
   import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
   import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
   import("https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js")
  ]);
  window.zaraFirebaseModuleLoaded=true;
  window.zaraFirebaseLoadFailed=false;


const firebaseConfig = {
  apiKey: "AIzaSyCRdVrD5EFSJJGY2h5WeFQrOgRITHTZ0Pg",
  authDomain: "buzurgon-ka-sathi.firebaseapp.com",
  databaseURL: "https://buzurgon-ka-sathi-default-rtdb.firebaseio.com",
  projectId: "buzurgon-ka-sathi",
  storageBucket: "buzurgon-ka-sathi.firebasestorage.app",
  messagingSenderId: "787295813863",
  appId: "1:787295813863:web:852252398b1f720fa66242",
  measurementId: "G-P8Z1FG9LYY"
};
const app=initializeApp(firebaseConfig,"zara-care");
const auth=getAuth(app), db=getDatabase(app);
const ADMIN_EMAIL="shoaibjanax@gmail.com";
let cloudReady=false, pendingCloudState=null, cloudSyncError='', adSettings={bannerEnabled:false,bannerText:"",bannerUrl:"",childInterstitialEnabled:false,childInterstitialText:"",childInterstitialUrl:""}, platformSettings={announcementEnabled:false,announcementText:"",voiceEnabled:true,familyEnabled:true,sosEnabled:true};
let authMode="signup", authBusy=false, signupInProgress=false;
window.zaraRequireAuth=true;
window.zaraStorageKey=()=>auth.currentUser?('zaraCare1:'+auth.currentUser.uid):'zaraCare1';
window.zaraAuthNotice="";

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=s=>document.querySelector(s);
const freshState=(name="",phone="",mode="elder")=>({
  p:{parent:name,age:"",wa:phone,wa2:"",son:"",daughter:"",photo:""},
  meds:[],ill:[],taken:{},checks:{},pr:{},times:{fajr:"05:45",zuhr:"12:30",asr:"15:40",magh:"17:15",isha:"18:45"},
  az:{},tas:0,vit:[],rx:"",mode,set:{rem:true,azan:true,msg:false,sound:true,rate:.9,vol:1}
});
window.zaraAuthReady=false;
window.zaraUser=null;
window.zaraAuthScreen=()=>`
<section class="card space-y-4 text-right !p-5" dir="rtl">
 <div class="rounded-3xl green p-5 text-center space-y-2"><div class="mx-auto grid place-items-center w-16 h-16 rounded-2xl bg-white/20 text-4xl">♥</div><p class="text-xs tracking-widest text-white/80">BUZURGON KA SATHI</p><h1 class="text-3xl font-extrabold">آپ کے اپنے، آپ کے ساتھ</h1><p class="text-sm text-white/90">صحت، دوائیوں اور خاندان سے رابطے کا آسان ساتھی</p></div>
 <div class="grid grid-cols-3 gap-2 text-center text-xs"><div class="rounded-2xl bg-emerald-50 p-3">💊<b class="block">دوائی یاددہانی</b></div><div class="rounded-2xl bg-blue-50 p-3">❤️<b class="block">صحت کا ریکارڈ</b></div><div class="rounded-2xl bg-amber-50 p-3">👨‍👩‍👧<b class="block">خاندانی رابطہ</b></div></div>
 <div class="flex gap-2"><button class="chip flex-1 ${authMode==="signup"?"on":""}" onclick="window.zaraSetAuthMode('signup')">مفت اکاؤنٹ بنائیں</button><button class="chip flex-1 ${authMode==="login"?"on":""}" onclick="window.zaraSetAuthMode('login')">لاگ اِن</button></div>
 ${authMode==="signup"?'<label class="block font-bold">آپ کا پورا نام<input id="zaraName" class="in" autocomplete="name" placeholder="مثلاً احمد خان" required></label><label class="block font-bold">فون نمبر<input id="zaraPhone" class="in" type="tel" dir="ltr" autocomplete="tel" placeholder="03XXXXXXXXX"></label><label class="block font-bold">آپ کس کے لیے استعمال کر رہے ہیں؟<select id="zaraMode" class="in"><option value="elder">اپنے والدین / بزرگوں کے لیے</option><option value="child">اپنے لیے / خاندان کے لیے</option></select></label>':""}
 <label class="block font-bold">ای میل<input id="zaraEmail" class="in" type="email" dir="ltr" autocomplete="email" placeholder="name@example.com" required></label>
 <label class="block font-bold">پاس ورڈ<input id="zaraPassword" class="in" type="password" minlength="8" autocomplete="${authMode==="login"?"current-password":"new-password"}" placeholder="کم از کم 8 حروف" required></label>
 <button data-zara-auth-submit class="btn w-full text-lg" onclick="window.zaraAuthAction()">${authMode==="login"?"محفوظ طریقے سے لاگ اِن کریں":"مفت اکاؤنٹ بنائیں"} ${authMode==="signup"?"✓":"→"}</button>
 ${authMode==="login"?'<button class="w-full underline text-sm" onclick="window.zaraResetPassword()">پاس ورڈ بھول گئے؟</button>':""}
 <p class="text-sm text-emerald-700 text-center" role="status">${esc(window.zaraAuthNotice)}</p><p id="zaraAuthError" class="text-sm text-red-600 text-center" role="alert"></p>
 <p class="text-xs text-slate-500 text-center">آپ کا ذاتی ریکارڈ آپ کے اکاؤنٹ کے تحت محفوظ رہتا ہے۔ بغیر اکاؤنٹ بھی ہوم اور مددگار صفحات دیکھ سکتے ہیں۔</p>
</section>`;
window.zaraSetAuthMode=m=>{authMode=m;window.zaraRequireAuth=true;window.zaraGuestMode=false;window.zaraAuthScreen&&document.querySelector("#app")&&(document.querySelector("#app").innerHTML=window.zaraAuthScreen())};
window.zaraStartSignup=()=>{authMode="signup";window.zaraRequireAuth=true;window.zaraGuestMode=false;window.render?.(true)};
window.zaraAuthAction=async()=>{
 if(authBusy)return;
 const email=$("#zaraEmail")?.value.trim(),password=$("#zaraPassword")?.value||"",name=$("#zaraName")?.value.trim()||"",phone=$("#zaraPhone")?.value.trim()||"",mode=$("#zaraMode")?.value||"elder";
 const err=$("#zaraAuthError");
 if(!email||password.length<8||(authMode==="signup"&&!name)){if(err)err.textContent="پورا نام، درست ای میل اور کم از کم 8 حروف کا پاس ورڈ لکھیں۔";return}
 authBusy=true;const submit=$("[data-zara-auth-submit]");if(submit){submit.disabled=true;submit.textContent="براہِ کرم انتظار کریں…"}if(err)err.textContent="";
 try{
  if(authMode==="signup"){
   signupInProgress=true;
   const cred=await createUserWithEmailAndPassword(auth,email,password);
   await updateProfile(cred.user,{displayName:name});
   localStorage.setItem("zaraPendingProfile",JSON.stringify({name,phone,mode}));
   await sendEmailVerification(cred.user);
   await signOut(auth);
   authMode="login";window.zaraAuthNotice="اکاؤنٹ بن گیا ہے۔ اپنی ای میل میں verification link کھولیں، پھر لاگ اِن کریں۔";
   window.zaraAuthReady=true;window.zaraUser=null;window.render?.(true);
  }else{
   await signInWithEmailAndPassword(auth,email,password);
  }
 }catch(e){if(err)err.textContent=authError(e)}
 finally{
  if(signupInProgress){
   signupInProgress=false;
   if(auth.currentUser&&!auth.currentUser.emailVerified){try{await signOut(auth)}catch(cleanupError){console.warn("Unverified signup cleanup failed",cleanupError)}}
  }
  authBusy=false;const current=$("[data-zara-auth-submit]");if(current)current.disabled=false
 }
};
window.zaraResetPassword=async()=>{const email=$("#zaraEmail")?.value.trim();const err=$("#zaraAuthError");if(!email){if(err)err.textContent="پہلے ای میل لکھیں۔";return}try{await sendPasswordResetEmail(auth,email);if(err)err.textContent="پاس ورڈ ری سیٹ ای میل بھیج دی گئی ہے۔"}catch(e){if(err)err.textContent=authError(e)}};
function authError(e){return ({
 "auth/email-already-in-use":"یہ ای میل پہلے سے رجسٹرڈ ہے۔ لاگ اِن والا بٹن استعمال کریں۔",
 "auth/invalid-credential":"ای میل یا پاس ورڈ درست نہیں۔",
 "auth/user-not-found":"اس ای میل سے اکاؤنٹ نہیں ملا۔ پہلے اکاؤنٹ بنائیں۔",
 "auth/wrong-password":"پاس ورڈ درست نہیں۔",
 "auth/invalid-login-credentials":"ای میل یا پاس ورڈ درست نہیں۔",
 "auth/weak-password":"پاس ورڈ کم از کم 8 حروف کا ہونا چاہیے۔",
 "auth/invalid-email":"ای میل درست لکھیں۔",
 "auth/too-many-requests":"بہت زیادہ کوششیں ہو چکی ہیں۔ کچھ دیر بعد دوبارہ کوشش کریں۔",
 "auth/network-request-failed":"انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔",
 "auth/operation-not-allowed":"Firebase Console میں Email/Password sign-in فعال نہیں ہے۔",
 "auth/unauthorized-domain":"یہ ویب سائٹ Firebase Authentication کے Authorized domains میں شامل نہیں۔",
 "auth/invalid-api-key":"Firebase API key یا project configuration چیک کرنا ہوگا۔",
 "auth/missing-password":"پاس ورڈ لکھیں۔"
})[e?.code]||("Firebase: "+(e?.code||"unknown")+" — دوبارہ کوشش کریں۔")}
window.zaraCloudSave=async state=>{
 if(!auth.currentUser){try{localStorage.setItem(window.zaraStorageKey(),JSON.stringify(state))}catch(e){};return false}
 pendingCloudState=state;
 if(!cloudReady)return false;
 try{await set(ref(db,"zaraCare/users/"+auth.currentUser.uid+"/state"),state);pendingCloudState=null;cloudSyncError='';window.zaraCloudStatus='connected';return true}
 catch(e){cloudSyncError=e?.code||e?.message||'unknown';window.zaraCloudStatus='error';console.error("Cloud save failed",e);window.toast?.("کلاؤڈ پر محفوظ نہیں ہو سکا؛ دوبارہ کوشش کریں۔");return false}
};
window.zaraRetryCloudSync=async()=>{
 const user=auth.currentUser;if(!user)return false;
 try{const snap=await get(ref(db,"zaraCare/users/"+user.uid));const record=snap.val();
  if(record?.state)window.zaraSetState?.(record.state);
  else if(pendingCloudState)await set(ref(db,"zaraCare/users/"+user.uid+"/state"),pendingCloudState);
  cloudReady=true;cloudSyncError='';window.zaraCloudStatus='connected';window.toast?.("Firebase database دوبارہ connect ہو گیا ہے۔");return true;
 }catch(e){cloudReady=false;cloudSyncError=e?.code||e?.message||'unknown';window.zaraCloudStatus='error';window.toast?.("Firebase connect نہیں ہوا: "+cloudSyncError);return false}
};
onValue(ref(db,'.info/connected'),snap=>{window.zaraDbConnected=!!snap.val();if(!snap.val())window.zaraCloudStatus='offline'},e=>{window.zaraDbConnected=false;window.zaraCloudStatus='error';console.error('Realtime Database connection monitor failed',e)});
window.zaraBannerHtml=()=>{
 const announcement=platformSettings.announcementEnabled&&platformSettings.announcementText?'<aside class="card !p-2 !mt-3 text-center bg-amber-50 border border-amber-200" role="status">'+esc(platformSettings.announcementText)+'</aside>':"";
 if(pendingDose())return announcement;
 if(!adSettings.bannerEnabled||!adSettings.bannerText)return announcement;
 const label=esc(adSettings.bannerText),url=String(adSettings.bannerUrl||"");
 return announcement+'<aside class="card !p-2 !mt-3 text-center border border-emerald-200" aria-label="اشتہار"><small class="block text-[10px] text-slate-500">اشتہار</small><div class="flex items-center gap-2 justify-center"><span class="flex-1 text-sm">'+label+'</span>'+(url.startsWith("https://")?'<a class="chip !py-1" href="'+esc(url)+'" target="_blank" rel="noopener">دیکھیں</a>':"")+'</div></aside>';
};
const doseTime=(slot)=>({m:"08:00",a:"14:00",n:"21:00"})[slot];
function activeMed(m){const start=new Date((m.start||new Date().toISOString().slice(0,10))+"T00:00:00");const days=Math.floor((Date.now()-start.getTime())/86400000)+1;return days>0&&(!m.days||days<=m.days)}
function pendingDose(){
 const s=window.zaraGetState?.();if(!s)return null;const nowDate=new Date(),today=nowDate.getFullYear()+"-"+String(nowDate.getMonth()+1).padStart(2,"0")+"-"+String(nowDate.getDate()).padStart(2,"0"),taken=s.taken?.[today]||{};
 for(const m of (s.meds||[]))if(activeMed(m))for(const slot of (m.slots||[])){
  const key=String(m.id)+slot;if(taken[key])continue;
  const hm=doseTime(slot);if(!hm)continue;
  const [h,min]=hm.split(":").map(Number),due=new Date();due.setHours(h,min,0,0);
  const delta=due.getTime()-Date.now();
  if(delta<=300000)return {id:m.id,slot,key,name:m.name,when:hm,minutes:Math.max(0,Math.ceil(delta/60000))};
 }
 return null;
}
window.zaraCheckDoseAlerts=()=>{
 const p=pendingDose();if(!p)return;if(window.zaraSnoozedUntil>Date.now())return;
 if(window.zaraInterstitialOpen)window.zaraCloseInterstitial?.();
 if(window.zaraAlertKey===p.key)return;
 window.zaraAlertKey=p.key;
 const modal=$("#modal");if(!modal)return;
 modal.innerHTML='<div class="fixed inset-0 z-[90] bg-red-950/80 grid place-items-center p-4"><section class="card w-full max-w-[390px] text-center space-y-3" role="alertdialog" aria-modal="true"><div class="text-5xl">⏰</div><h2 class="text-2xl font-extrabold text-red-700">دوائی کا وقت ہو گیا ہے</h2><p class="text-lg">'+esc(p.name)+'</p><p class="text-sm text-slate-600">'+(p.minutes>0?p.minutes+" منٹ باقی":"براہِ کرم ابھی دوائی لیں")+'</p><button class="btn w-full" onclick="window.zaraDismissDoseAlert();toggle(\''+p.key+'\','+Number(p.id)+')">دوائی لے لی ✓</button><button class="chip w-full" onclick="window.zaraDismissDoseAlert(true)">مجھے یاد دلائیں</button></section></div>';
};
window.zaraDismissDoseAlert=(snooze=false)=>{$("#modal").innerHTML="";window.zaraAlertKey=null;window.zaraSnoozedUntil=snooze?Date.now()+60000:0};
window.zaraInterstitialOpen=false;
window.zaraShowInterstitial=()=>{
 const s=window.zaraGetState?.(),p=pendingDose();
 if(!s||s.mode!=="child"||!adSettings.childInterstitialEnabled||p)return;
 const text=esc(adSettings.childInterstitialText||"آپ کی دوائیوں کا شیڈول محفوظ ہو گیا ہے۔");
 const url=String(adSettings.childInterstitialUrl||"");
 window.zaraInterstitialOpen=true;
 const modal=$("#modal");if(!modal)return;
 modal.innerHTML='<div class="fixed inset-0 z-[70] bg-slate-950 text-white grid place-items-center p-6"><section class="w-full max-w-md text-center space-y-5"><small class="text-slate-300">اشتہار</small><h2 class="text-3xl font-extrabold">شکریہ!</h2><p class="text-lg">'+text+'</p>'+(url.startsWith("https://")?'<a class="btn w-full" href="'+esc(url)+'" target="_blank" rel="noopener">مزید دیکھیں</a>':"")+'<button class="btn w-full !bg-emerald-600" onclick="window.zaraCloseInterstitial()">جاری رکھیں</button></section></div>';
};
window.zaraCloseInterstitial=()=>{window.zaraInterstitialOpen=false;$("#modal").innerHTML="";window.zaraCheckDoseAlerts?.()};
onValue(ref(db,"zaraCare/settings/public"),snap=>{const v=snap.val()||{};adSettings={...adSettings,...v};platformSettings={...platformSettings,...v};if(window.zaraUser&&typeof window.render==="function")window.render()},e=>{console.error('Public settings read failed',e);window.zaraCloudStatus='error'});
onValue(ref(db,"zaraCare/articles"),snap=>{const raw=snap.val()||{};window.zaraArticlesData=Array.isArray(raw)?raw:Object.entries(raw).map(([id,value])=>({...value,id}));if(window.zaraUser&&typeof window.render==="function"&&(window.zaraCurrentPage==="articles"||window.zaraCurrentPage==="article"||window.zaraCurrentPage==="home"))window.render()},e=>{window.zaraArticlesData=[];console.warn("Public articles could not load from Firebase; built-in articles remain available.",e)});
window.zaraApplyPlatformSettings=(root)=>{
 if(platformSettings.sosEnabled===false)root.querySelectorAll('button[onclick="sos()"]').forEach(x=>x.remove());
 if(platformSettings.familyEnabled===false)root.querySelectorAll('button[onclick="fine()"],button[onclick="lateMsg()"]').forEach(x=>x.remove());
 if(platformSettings.voiceEnabled===false)root.querySelectorAll('button[onclick="listen()"],button[onclick="go(\\'talk\\')"]').forEach(x=>x.remove());
};
onAuthStateChanged(auth,async user=>{
 window.zaraUser=user;cloudReady=false;window.zaraAuthReady=true;window.zaraGuestMode=false;
 if(!user){window.zaraRequireAuth=true;window.zaraGuestMode=false;window.zaraUser=null;window.render?.(true);return}
 if(!user.emailVerified){
  if(signupInProgress){window.zaraUser=null;window.zaraRequireAuth=true;return}
  window.zaraAuthNotice="اکاؤنٹ کھولنے سے پہلے اپنی ای میل verify کریں۔";window.zaraRequireAuth=true;authMode="login";window.zaraUser=null;await signOut(auth);window.render?.(true);return}
 // Load only this account's local cache; never expose another account's device data.
 let cached=null;try{cached=JSON.parse(localStorage.getItem("zaraCare1:"+user.uid)||"null")}catch(e){}
 if(cached)window.zaraSetState?.(cached);else window.zaraSetState?.(freshState(user.displayName||"","","elder"));
 window.zaraRequireAuth=false;window.zaraGuestMode=false;window.render?.(true);
 try{
  const snap=await get(ref(db,"zaraCare/users/"+user.uid));
  const record=snap.val();
  if(record?.profile?.status==="blocked"){window.zaraAuthNotice="اس اکاؤنٹ کو منتظم نے عارضی طور پر بند کیا ہے۔";window.zaraRequireAuth=true;window.zaraUser=null;await signOut(auth);window.render?.(true);return}
  if(record?.state){window.zaraSetState?.(record.state)}
  else{
   let pending={};try{pending=JSON.parse(localStorage.getItem("zaraPendingProfile")||"{}")}catch(e){}
   const state=freshState(pending.name||user.displayName||"",pending.phone||"","elder");state.mode=pending.mode||"elder";
   await set(ref(db,"zaraCare/users/"+user.uid),{profile:{name:pending.name||user.displayName||"",email:user.email||"",phone:pending.phone||"",mode:state.mode,createdAt:Date.now(),status:"active"},state});
   localStorage.removeItem("zaraPendingProfile");window.zaraSetState?.(state);
  }
  cloudReady=true;cloudSyncError='';window.zaraCloudStatus='connected';
  if(pendingCloudState)await window.zaraCloudSave(pendingCloudState);
  if(user.email?.toLowerCase()===ADMIN_EMAIL){try{const articleSnap=await get(ref(db,"zaraCare/articles"));if(!articleSnap.exists()&&Array.isArray(window.zaraDefaultArticles)){const seed=Object.fromEntries(window.zaraDefaultArticles.map(a=>[a.id,a]));await set(ref(db,"zaraCare/articles"),seed)}}catch(articleSeedError){console.warn("Firebase article seed skipped; built-in public articles remain available.",articleSeedError)}}
 }catch(e){
  cloudReady=false;cloudSyncError=e?.code||e?.message||'unknown';window.zaraCloudStatus='error';pendingCloudState=window.zaraGetState?.()||pendingCloudState;
  console.error("Zara Care background sync failed:",e);
  window.toast?.("Firebase database سے رابطہ نہیں ہو سکا ("+cloudSyncError+")۔ انٹرنیٹ چیک کریں، پھر پروفائل میں دوبارہ کوشش کریں۔");
 }
});

window.zaraSignOut=async()=>{
 if(window.zaraLogoutPending)return;
 window.zaraLogoutPending=true;
 cloudReady=false;pendingCloudState=null;
 // Keep the auth gate enabled so the auth-state listener cannot send the user back to guest home.
 window.zaraRequireAuth=true;window.zaraGuestMode=false;authMode="signup";
 window.zaraAuthNotice="آپ کامیابی سے لاگ آؤٹ ہو گئے ہیں۔";
 try{
  await signOut(auth);
  window.zaraUser=null;window.zaraAuthReady=true;window.zaraRequireAuth=true;window.zaraGuestMode=false;
  window.zaraResetToGuestState?.();
  window.render?.(true);
  window.toast?.(window.zaraAuthNotice);
 }catch(e){
  console.error("Zara logout failed:",e);
  window.zaraUser=auth.currentUser;window.zaraRequireAuth=true;window.zaraGuestMode=false;authMode="signup";
  window.zaraAuthNotice="لاگ آؤٹ نہیں ہو سکا۔ دوبارہ کوشش کریں۔";
  window.toast?.(window.zaraAuthNotice);window.render?.(true);
 }finally{window.zaraLogoutPending=false}
};
window.zaraFamilyEnabled=()=>platformSettings.familyEnabled!==false;
window.zaraIsAdmin=()=>auth.currentUser?.emailVerified===true&&auth.currentUser?.email?.toLowerCase()===ADMIN_EMAIL;
window.zaraDb=db;window.zaraAuth=auth;window.zaraRef=ref;window.zaraGet=get;window.zaraSet=set;window.zaraUpdate=update;
setInterval(()=>{if(window.zaraUser)window.zaraCheckDoseAlerts?.()},5000);

 }catch(firebaseBootError){
  window.zaraFirebaseModuleLoaded=false;
  window.zaraFirebaseLoadFailed=true;
  window.zaraFirebaseLoadError=firebaseBootError?.code||firebaseBootError?.message||"Firebase SDK import/initialization failed";
  console.error("Buzurgon Ka Sathi Firebase bootstrap failed:",firebaseBootError);
  window.zaraFirebaseModuleFailed?.(firebaseBootError);
 }
})();
