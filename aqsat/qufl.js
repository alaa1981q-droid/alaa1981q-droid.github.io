/* qufl.js — قفل التطبيق برمز سري (PIN) على هذا الجهاز + نسخة احتياط يومية تلقائية بالجهاز.
   - الرمز يُحفظ مُشفَّرًا (SHA-256) في هذا الجهاز فقط؛ كل جهاز له رمزه.
   - يُقفل عند فتح التطبيق، وإذا بقي في الخلفية أكثر من 3 دقائق.
   - بعد 5 محاولات خاطئة يُقفل دقيقة، وكل خطأ بعدها يضاعف الانتظار (حتى ساعة)، حتى لو أُغلق التطبيق وفُتح من جديد.
   - «نسيت الرمز» = تسجيل خروج؛ يرجع يدخل بالبريد والرمز والبيانات محفوظة بالسحابة. */
(function(){
const K='aq_pin',KF='aq_pinf',AWAY=3*60*1000;let hidAt=0,shown=false;
const getF=()=>{try{return JSON.parse(localStorage.getItem(KF))||{n:0,u:0}}catch(e){return{n:0,u:0}}};
const setF=f=>{try{if(f)localStorage.setItem(KF,JSON.stringify(f));else localStorage.removeItem(KF)}catch(e){}};
async function hash(p){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('aqsat:'+p));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}
const has=()=>{try{return !!localStorage.getItem(K)}catch(e){return false}};
function box(){if(shown||!has())return;shown=true;
  /* v39.0: password field (letters + digits, any length 4–30) instead of the 4-digit keypad; old 4-digit PINs still work */
  const d=document.createElement('div');d.id='aqLock';
  d.innerHTML='<div class="lkc"><div class="lki">🔒</div><h3>اكتب الرمز السري</h3><div class="lkr"><input type="password" class="lkx" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30" dir="ltr" aria-label="الرمز السري"><button type="button" class="lke" aria-label="إظهار الرمز">👁</button></div><div class="lkm"></div><button type="button" class="lko">🔓 فتح التطبيق</button><button type="button" class="lkf">نسيت الرمز؟</button></div>';
  document.body.appendChild(d);
  const inp=d.querySelector('.lkx'),msg=t=>{d.querySelector('.lkm').textContent=t};let tick=0;
  const AR='٠١٢٣٤٥٦٧٨٩';const norm=s=>String(s||'').replace(/[٠-٩]/g,c=>AR.indexOf(c));
  function wait(){const f=getF(),s=Math.ceil((f.u-Date.now())/1000);if(s<=0){clearInterval(tick);tick=0;if(d.classList.contains('lkw')){d.classList.remove('lkw');inp.disabled=false;msg('');inp.focus()}return false}
    d.classList.add('lkw');inp.disabled=true;msg('⛔ محاولات خاطئة كثيرة. انتظر '+(s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' دقيقة':s+' ثانية'));
    if(!tick)tick=setInterval(wait,1000);return true}
  async function check(){const v=norm(inp.value);if(!v||wait())return;const ok=(await hash(v))===localStorage.getItem(K);
    if(ok){setF(null);clearInterval(tick);d.remove();shown=false}else{inp.value='';const f=getF();f.n++;
      if(f.n>=5)f.u=Date.now()+Math.min(3600,60*Math.pow(2,f.n-5))*1000;setF(f);if(navigator.vibrate)navigator.vibrate(120);
      if(!wait())msg('الرمز خطأ، حاول مرة أخرى'+(f.n>=3?' (باقي '+(5-f.n)+' محاولة قبل القفل)':''));inp.focus()}}
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}});
  inp.addEventListener('input',()=>msg(''));
  d.querySelector('.lko').onclick=check;
  d.querySelector('.lke').onclick=()=>{inp.type=inp.type==='password'?'text':'password';inp.focus()};
  if(!wait())setTimeout(()=>inp.focus(),60);
  d.querySelector('.lkf').onclick=async()=>{const m='ستخرج من الحساب على هذا الجهاز، ثم تدخل مجددًا بالبريد وكلمة المرور. بياناتك محفوظة في السحابة. هل تتابع؟';if(window.aConfirm?await aConfirm(m):confirm(m)){try{localStorage.removeItem(K)}catch(e){}if(window.AQ)AQ.logout()}};
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidAt=Date.now();else if(hidAt&&Date.now()-hidAt>AWAY)box()});
window.AQLock={on:has,show:box,
  async set(p){p=String(p||'');if(p.length<4||p.length>30)return false;localStorage.setItem(K,await hash(p));return true},
  off(){try{localStorage.removeItem(K)}catch(e){}}};
const s=document.createElement('style');s.textContent=`
#aqLock{position:fixed;inset:0;z-index:9999;background:linear-gradient(160deg,#0f766e,#134e4a);display:flex;align-items:center;justify-content:center;font-family:'IBM Plex Sans Arabic',sans-serif}
#aqLock .lkc{background:#fff;border-radius:24px;padding:22px 18px;width:300px;max-width:92vw;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.3)}
#aqLock .lki{font-size:44px}#aqLock h3{margin:4px 0 10px;color:#0f766e}
#aqLock .lkd{display:flex;gap:14px;justify-content:center;margin:6px 0}#aqLock .lkd i{width:16px;height:16px;border-radius:50%;border:2px solid #0f766e}#aqLock .lkd i.on{background:#0f766e}
#aqLock .lkm{color:#b42318;font-weight:600;min-height:1.4em}
#aqLock.lkw .lkp{opacity:.35;pointer-events:none}
#aqLock .lkp{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:6px;direction:ltr}
#aqLock .lkp button{font-family:inherit;font-size:22px;font-weight:700;padding:14px 0;border-radius:16px;border:0;background:#eef6f5;color:#134e4a;box-shadow:0 4px 0 #c9dedb;cursor:pointer}
#aqLock .lkp button:active{transform:translateY(3px);box-shadow:0 1px 0 #c9dedb}
#aqLock .lkr{display:flex;gap:6px;margin:8px 0 4px}#aqLock .lkx{flex:1;min-width:0;font:inherit;font-size:20px;letter-spacing:2px;text-align:center;padding:12px;border:2px solid #0f766e;border-radius:14px;outline:none}#aqLock .lkx:focus{box-shadow:0 0 0 3px #0f766e33}#aqLock .lke{border:0;background:#eef6f5;border-radius:12px;font-size:20px;padding:0 12px;cursor:pointer}#aqLock .lko{width:100%;margin-top:6px;font:inherit;font-weight:700;font-size:17px;color:#fff;background:#0f766e;border:0;border-radius:14px;padding:12px;cursor:pointer;box-shadow:0 4px 0 #0b4f4a}#aqLock.lkw .lko,#aqLock.lkw .lkr{opacity:.4;pointer-events:none}
#aqLock .lkf{margin-top:12px;background:none;border:0;color:#5d6b72;font:inherit;text-decoration:underline;cursor:pointer}`;
document.head.appendChild(s);
})();
