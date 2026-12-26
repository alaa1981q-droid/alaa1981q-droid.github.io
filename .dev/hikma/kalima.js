// صورة «كلمة الشيخ»: node .dev/hikma/kalima.js <مجلد فيه حزمة @fontsource/amiri مفكوكة>  ← hikma/images/kalima.jpg
// النص كتبه الشيخ ووافق على صياغته (2026-12-26). أي تعديل فيه بكلمته، وينعاد معه النص البديل في index.html
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),R=path.join(__dirname,'../../hikma/');
const F=(n,f)=>'data:font/woff2;base64,'+fs.readFileSync(`${process.argv[2]}/fontsource-${n}-6.0.0/package/files/${f}`).toString('base64');
const T=fs.readFileSync(R+'index.html','utf8').match(/<div id="kalT"[^>]*>([\s\S]*?)<\/div>/)[1];
const cor=fs.readFileSync(R+'images/naqsh0.svg','utf8').match(/<g transform="">([\s\S]*?)<\/g>/)[1];
const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-20C1.5-4 4-1.5 20 0 4 1.5 1.5 4 0 20-1.5 4-4 1.5-20 0-4-1.5-1.5-4 0-20z" fill="#fff6d8" style="filter:drop-shadow(0 0 7px #ffdf8a)"/>`;
const html=`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>
@font-face{font-family:AM;font-weight:700;src:url(${F('amiri','amiri-arabic-700-normal.woff2')})}
*{box-sizing:border-box;margin:0}body{width:1080px;position:relative;padding:112px 104px 120px;text-align:center;overflow:hidden;background:radial-gradient(900px 620px at 50% 190px,#28427f,#0000 70%),radial-gradient(900px 700px at 50% 100%,#1d3468,#0000 70%),#0a1530}
body>svg{position:absolute;inset:0;width:100%;height:100%}
h1,p{position:relative;color:#0000;-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 2px 1px #0009) drop-shadow(0 0 10px #ffd36a38)}
h1{font:700 190px/1.45 AM;margin:-14px 0 -62px;padding-bottom:44px;background-image:linear-gradient(100deg,#b57e22 4%,#ffe9a8 20%,#fffbe6 28%,#e2b04a 40%,#a87018 52%,#ffe596 66%,#fffdf0 73%,#d9a53c 86%,#b57e22)}
p{font:700 48px/1.95 AM;margin-top:26px;text-wrap:balance;background-image:linear-gradient(#fff8dc 18%,#ffe08c 42%,#d9a139 62%,#ffeeb4 84%);background-size:100% 1.95em}
p.b{font:700 70px/1.8 AM;background-size:100% 100%;margin-top:0}p.s{font:700 72px/1.8 AM;background-size:100% 100%;margin-top:30px}
i{display:block;position:relative;height:3px;width:560px;margin:18px auto 22px;background:linear-gradient(90deg,#0000,#f0d28a,#0000)}
</style><body><h1>كلمة الشيخ</h1><i></i>${T}</body></html>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1200}});await p.setContent(html);await p.evaluate(()=>document.fonts.ready);
const h=await p.evaluate(([c,s])=>{const H=document.body.offsetHeight,W=1080,k=1.75,g=(x,y,a,d)=>`<g transform="translate(${x} ${y}) scale(${a*k} ${d*k}) translate(-34 -34)">${c}</g>`;
document.body.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0bd"/><stop offset=".3" stop-color="#c78f2d"/><stop offset=".5" stop-color="#fff6d6"/><stop offset=".75" stop-color="#b57e22"/><stop offset="1" stop-color="#ffe9a8"/></linearGradient></defs><g fill="none" stroke="url(#G)" stroke-width="2"><rect x="26" y="26" width="${W-52}" height="${H-52}" rx="14" stroke-width="7"/><rect x="46" y="46" width="${W-92}" height="${H-92}" rx="6" stroke-width="2.5"/></g><g fill="none" stroke="#e8c36c" stroke-width="1.7">${g(46,46,1,1)}${g(W-46,46,-1,1)}${g(46,H-46,1,-1)}${g(W-46,H-46,-1,-1)}</g>${s}</svg>`);return H},[cor,star(262,196,1.5)+star(828,150,1.1)+star(790,300,.8)+star(214,338,.7)]);
console.log('الارتفاع',h);await p.setViewportSize({width:1080,height:h});await p.screenshot({path:R+'images/kalima.jpg',type:'jpeg',quality:88});await b.close()})();
