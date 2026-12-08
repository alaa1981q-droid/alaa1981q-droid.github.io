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
function box(){if(shown||!has())return;shown=true;let v='';
  const d=document.createElement('div');d.id='aqLock';
  d.innerHTML='<div class="lkc"><div class="lki">🔒</div><h3>اكتب الرمز السري</h3><div class="lkd"><i></i><i></i><i></i><i></i></div><div class="lkm"></div><div class="lkp">'+
    [1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>'<button data-k="'+k+'">'+k+'</button>').join('')+'</div><button class="lkf">نسيت الرمز؟</button></div>';
  document.body.appendChild(d);
  const dots=()=>d.querySelectorAll('.lkd i').forEach((x,i)=>x.classList.toggle('on',i<v.length));
  const msg=t=>{d.querySelector('.lkm').textContent=t};let tick=0;
  function wait(){const f=getF(),s=Math.ceil((f.u-Date.now())/1000);if(s<=0){clearInterval(tick);tick=0;if(d.classList.contains('lkw')){d.classList.remove('lkw');msg('')}return false}
    d.classList.add('lkw');msg('⛔ محاولات خاطئة كثيرة. انتظر '+(s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' دقيقة':s+' ثانية'));
    if(!tick)tick=setInterval(wait,1000);return true}
  async function check(){if(v.length<4||wait())return;const ok=(await hash(v))===localStorage.getItem(K);
    if(ok){setF(null);clearInterval(tick);document.removeEventListener('keydown',onKey,true);d.remove();shown=false}else{v='';dots();const f=getF();f.n++;
      if(f.n>=5)f.u=Date.now()+Math.min(3600,60*Math.pow(2,f.n-5))*1000;setF(f);if(navigator.vibrate)navigator.vibrate(120);
      if(!wait())msg('الرمز خطأ، حاول مرة أخرى'+(f.n>=3?' (باقي '+(5-f.n)+' محاولة قبل القفل)':''))}}
  wait();
  function press(k){if(k==null||wait())return;
    if(k==='⌫')v=v.slice(0,-1);else if(k==='✓'){check();return}else if(v.length<6)v+=k;dots();msg('');if(v.length===4)setTimeout(check,120)}
  d.querySelector('.lkp').onclick=e=>press(e.target.getAttribute('data-k'));
  /* v38.9: typing the PIN on a PC keyboard (digits, numpad, Arabic digits, Backspace, Enter) */
  function onKey(e){if(!document.body.contains(d))return;let k=e.key;const ar='٠١٢٣٤٥٦٧٨٩'.indexOf(k);if(ar>=0)k=String(ar);
    if(/^[0-9]$/.test(k))press(k);else if(k==='Backspace'||k==='Delete')press('⌫');else if(k==='Enter')press('✓');else return;
    e.preventDefault();e.stopPropagation()}
  document.addEventListener('keydown',onKey,true);
  d.querySelector('.lkf').onclick=()=>{if(confirm('ستخرج من الحساب على هذا الجهاز، ثم تدخل مجددًا بالبريد وكلمة المرور. بياناتك محفوظة في السحابة. هل تتابع؟')){try{localStorage.removeItem(K)}catch(e){}if(window.AQ)AQ.logout()}};
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidAt=Date.now();else if(hidAt&&Date.now()-hidAt>AWAY)box()});
window.AQLock={on:has,show:box,
  async set(p){if(!/^\d{4}$/.test(p))return false;localStorage.setItem(K,await hash(p));return true},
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
#aqLock .lkf{margin-top:12px;background:none;border:0;color:#5d6b72;font:inherit;text-decoration:underline;cursor:pointer}`;
document.head.appendChild(s);
})();
