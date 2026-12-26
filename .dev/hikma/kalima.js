// صورة «كلمة الشيخ»: node .dev/hikma/kalima.js <مجلد فيه حزمة @fontsource/amiri مفكوكة>  ← hikma/images/kalima.jpg
// النص كتبه الشيخ ووافق على صياغته (2026-12-26). أي تعديل فيه بكلمته، وينعاد معه النص البديل في index.html
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),R=path.join(__dirname,'../../hikma/');
const F=(n,f)=>'data:font/woff2;base64,'+fs.readFileSync(`${process.argv[2]}/fontsource-${n}-6.0.0/package/files/${f}`).toString('base64');
const T=fs.readFileSync(R+'index.html','utf8').match(/<div id="kalT"[^>]*>([\s\S]*?)<\/div>/)[1];
const cor=fs.readFileSync(R+'images/naqsh0.svg','utf8').match(/<g transform="">([\s\S]*?)<\/g>/)[1];
// حبر داكن على ورق فاتح، وكل سجعة في سطر (الشيخ 2026-12-26: «مو مريحة للعين، رتبها بشكل أجمل»). التقسيم للأسطر فقط والنص كما هو
const cut=t=>{const L=[];for(const x of t.match(/[^،.]+[،.]*/g).map(x=>x.trim())){if(L.length&&L.at(-1).endsWith('،')&&(L.at(-1).length<17||x.length<13)&&(L.at(-1)+x).length<52)L[L.length-1]+=' '+x;else L.push(x)}return L};
const P=[...T.matchAll(/<p(?: class="(\w)")?>([\s\S]*?)<\/p>/g)],orn='<svg class="o" viewBox="0 0 220 24"><path d="M0 12h84M136 12h84" stroke="#c59a45" stroke-width="1.6"/><path d="M110 2l10 10-10 10-10-10z" fill="#c59a45"/><circle cx="91" cy="12" r="3" fill="#c59a45"/><circle cx="129" cy="12" r="3" fill="#c59a45"/></svg>';
const body=P.map(([,c,t],i)=>c==='s'?orn+`<p class="s">${t}</p>`:c==='b'?`<p class="b">${t}</p>`:(i>1?orn:'')+`<p>${cut(t).map(x=>`<span>${x}</span>`).join(' ')}</p>`).join('');
const html=`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>
@font-face{font-family:AM;font-weight:700;src:url(${F('amiri','amiri-arabic-700-normal.woff2')})}@font-face{font-family:AM;font-weight:400;src:url(${F('amiri','amiri-arabic-400-normal.woff2')})}
*{box-sizing:border-box;margin:0}body{width:1080px;position:relative;padding:58px 58px 96px;text-align:center;overflow:hidden;background:radial-gradient(1100px 900px at 50% 40%,#fffdf6,#f8efd9);color:#1c2742}
body>svg:first-child{position:absolute;inset:0;width:100%;height:100%}
h1{position:relative;font:700 132px/1.5 AM;height:236px;padding-top:4px;margin-bottom:34px;color:#f6dc9a;background:radial-gradient(700px 260px at 50% 0,#25407c,#0d1a3a);border-radius:8px 8px 50% 50%/8px 8px 70px 70px;border-bottom:6px solid #c59a45}
p{position:relative;font:400 47px/1.92 AM}p span{display:block}p.b{font:700 62px/1.7 AM;color:#8a5a12;margin-bottom:12px}p.s{font:700 64px/1.6 AM;color:#8a5a12}
.o{position:relative;display:block;width:300px;margin:26px auto 20px}
</style><body><h1>كلمة الشيخ</h1>${body}</body></html>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1200}});await p.setContent(html);await p.evaluate(()=>document.fonts.ready);
const h=await p.evaluate(([c])=>{const H=document.body.offsetHeight,W=1080,k=1.35,g=(x,y,a,d)=>`<g transform="translate(${x} ${y}) scale(${a*k} ${d*k}) translate(-34 -34)">${c}</g>`;
document.body.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 ${W} ${H}"><g fill="none" stroke="#c59a45"><rect x="22" y="22" width="${W-44}" height="${H-44}" rx="14" stroke-width="6"/><rect x="40" y="40" width="${W-80}" height="${H-80}" rx="8" stroke-width="2"/></g><g fill="none" stroke="#c59a45" stroke-width="1.7">${g(40,H-40,1,-1)}${g(W-40,H-40,-1,-1)}</g></svg>`);return H},[cor]);
console.log('الارتفاع',h);await p.setViewportSize({width:1080,height:h});await p.screenshot({path:R+'images/kalima.jpg',type:'jpeg',quality:90});await b.close()})();
