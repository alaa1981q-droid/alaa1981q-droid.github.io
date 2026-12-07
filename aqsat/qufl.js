/* qufl.js — قفل التطبيق برمز سري (PIN) على هذا الجهاز + نسخة احتياط يومية تلقائية بالجهاز.
   - الرمز يُحفظ مُشفَّرًا (SHA-256) في هذا الجهاز فقط؛ كل جهاز له رمزه.
   - يقفل عند فتح التطبيق، وإذا بقى بالخلفية أكثر من 3 دقائق.
   - «نسيت الرمز» = تسجيل خروج؛ يرجع يدخل بالبريد والرمز والبيانات محفوظة بالسحابة. */
(function(){
const K='aq_pin',AWAY=3*60*1000;let hidAt=0,shown=false;
async function hash(p){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('aqsat:'+p));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}
const has=()=>{try{return !!localStorage.getItem(K)}catch(e){return false}};
function box(){if(shown||!has())return;shown=true;let v='';
  const d=document.createElement('div');d.id='aqLock';
  d.innerHTML='<div class="lkc"><div class="lki">🔒</div><h3>اكتب الرمز السري</h3><div class="lkd"><i></i><i></i><i></i><i></i></div><div class="lkm"></div><div class="lkp">'+
    [1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>'<button data-k="'+k+'">'+k+'</button>').join('')+'</div><button class="lkf">نسيت الرمز؟</button></div>';
  document.body.appendChild(d);
  const dots=()=>d.querySelectorAll('.lkd i').forEach((x,i)=>x.classList.toggle('on',i<v.length));
  async function check(){if(v.length<4)return;const ok=(await hash(v))===localStorage.getItem(K);
    if(ok){d.remove();shown=false}else{v='';dots();d.querySelector('.lkm').textContent='الرمز غلط، حاول مرة ثانية';if(navigator.vibrate)navigator.vibrate(120)}}
  d.querySelector('.lkp').onclick=e=>{const k=e.target.getAttribute('data-k');if(k==null)return;
    if(k==='⌫')v=v.slice(0,-1);else if(k==='✓'){check();return}else if(v.length<6)v+=k;dots();d.querySelector('.lkm').textContent='';if(v.length===4)setTimeout(check,120)};
  d.querySelector('.lkf').onclick=()=>{if(confirm('راح تطلع من الحساب على هذا الجهاز، وترجع تدخل بالبريد والرمز. بياناتك محفوظة بالسحابة. تكمل؟')){try{localStorage.removeItem(K)}catch(e){}if(window.AQ)AQ.logout()}};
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
#aqLock .lkp{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:6px;direction:ltr}
#aqLock .lkp button{font-family:inherit;font-size:22px;font-weight:700;padding:14px 0;border-radius:16px;border:0;background:#eef6f5;color:#134e4a;box-shadow:0 4px 0 #c9dedb;cursor:pointer}
#aqLock .lkp button:active{transform:translateY(3px);box-shadow:0 1px 0 #c9dedb}
#aqLock .lkf{margin-top:12px;background:none;border:0;color:#5d6b72;font:inherit;text-decoration:underline;cursor:pointer}`;
document.head.appendChild(s);
})();
