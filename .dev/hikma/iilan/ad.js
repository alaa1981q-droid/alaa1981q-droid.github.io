const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),p=require('path');const O=__dirname,R=process.cwd();
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=u.startsWith('/_ad/')?p.join(O,u.slice(5)):p.join(R,u);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[p.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
const H=`http://localhost:${s.address().port}`,b=await chromium.launch();
const c=await b.newContext({viewport:{width:412,height:880},deviceScaleFactor:3,hasTouch:true,isMobile:true,serviceWorkers:'block'}),g=await c.newPage();
for(const [n,h,w] of [['home','',1500],['q','#q-2-255',2500]]){await g.goto(`${H}/hikma/${h}`);await g.waitForTimeout(w);await g.screenshot({path:`${O}/${n}.png`})}
const card=(w,h,cls)=>`<!doctype html><html dir=rtl lang=ar><meta charset=utf-8><link rel=stylesheet href="/hikma/fonts/fonts.css"><script src="${process.env.QR}"></script><style>
*{box-sizing:border-box;margin:0}body{display:flow-root;width:${w}px;height:${h}px;overflow:hidden;position:relative;background:#071022 url(/hikma/images/qaa-tall.jpg) center/cover;color:#f3f1ea;font-family:"IBM Plex Sans Arabic"}
body::before{content:"";position:absolute;inset:0;background:linear-gradient(#071022e8,#07102270 34%,#071022a0 60%,#071022f5 84%)}body>*{position:relative}
.fr{position:absolute;inset:26px;border:3px solid #d6ac55;border-radius:34px}.fr::after{content:"";position:absolute;inset:8px;border:1px solid #d6ac5590;border-radius:26px}
.k{display:block;width:max-content;margin:0 auto;padding:6px 34px;border-radius:40px;background:linear-gradient(#f0d694,#d6ac55);color:#1c1406;font-weight:600;font-size:36px}
h1{font:700 132px/1.25 Amiri;color:#f0d694;text-align:center;text-shadow:0 6px 34px #071022}h2{margin-top:16px;font:700 50px/1.5 Amiri;text-align:center;color:#fff}
.m{display:grid;grid-template-columns:1fr 430px;gap:36px;align-items:center;padding:0 72px}
.ph{width:430px;height:800px;border:12px solid #111a2e;border-radius:56px;overflow:hidden;box-shadow:0 0 0 3px #d6ac55,0 30px 70px #000c;background:#0b1730}.ph img{width:100%;display:block}
ul{list-style:none;padding:0;display:grid;gap:15px}li{padding:12px 24px;border:2px solid #d6ac55;border-radius:22px;background:#0f1f45f2;font-size:29px;font-weight:500;line-height:1.45}li b{display:block;font:700 42px/1.35 Amiri;color:#f0d694}
.f{position:absolute;inset-inline:72px;display:flex;align-items:center;gap:30px}.f .q{background:#fff;padding:12px;border-radius:18px;line-height:0}.f svg{width:150px;height:150px}.f p{font-size:34px;font-weight:600;line-height:1.5}.f p b{color:#f0d694}.f a{direction:ltr;display:block;text-align:right;font-size:31px;color:#f0d694}
.post .k{margin-top:54px}.post h1{font-size:118px;margin-top:4px}.post h2{font-size:44px;margin-top:6px}.post .m{margin-top:14px}.post .f{bottom:54px}.post .f svg{width:132px;height:132px}.post .ph{height:716px;width:400px}.post .m{grid-template-columns:1fr 400px}
.st .k{margin-top:210px}.st h1{font-size:150px;margin-top:18px}.st .m{margin-top:44px}.st .f{bottom:250px}.st .ph{height:880px}.st ul{gap:26px}</style><body class="${cls}"><div class=fr></div>
<span class=k>مجانًا، وبلا تسجيل</span><h1>سراج الألباب</h1><h2>مكتبة كاملة في هاتفك</h2>
<div class=m><ul><li><b>القرآن الكريم</b>مع التلاوة وثمانية تفاسير</li><li><b>كتب الحديث</b>ابحث عن الرواية ومصدرها</li><li><b>الأشهر المباركة</b>أعمال كل يوم وأدعيته</li><li><b>طلبة العلم</b>النحو والفقه والأصول والمنطق</li><li><b>ارفع كتابك</b>ليقرأه الناس بعد المراجعة</li></ul><div class=ph><img src="/_ad/home.png"></div></div>
<div class=f><div class=q id=q></div><p>صوّر الرمز <b>وادخل المكتبة</b><a>alaa1981q-droid.github.io/hikma</a></p></div>
<script>const z=qrcode(0,'M');z.addData('https://alaa1981q-droid.github.io/hikma/');z.make();q.innerHTML=z.createSvgTag({cellSize:4,margin:0,scalable:true})</script>`;
for(const [n,w,h,k] of [['post',1080,1350,'post'],['story',1080,1920,'st']]){fs.writeFileSync(`${O}/${n}.html`,card(w,h,k));const t=await b.newPage({viewport:{width:w,height:h}});await t.goto(`${H}/_ad/${n}.html`);await t.evaluate(()=>document.fonts.ready);await t.waitForTimeout(500);
console.log(n,await t.evaluate(()=>[document.querySelector('.m').getBoundingClientRect().bottom,document.querySelector('.f').getBoundingClientRect().top]));await t.screenshot({path:`${O}/${n}.jpg`,type:'jpeg',quality:92})}
await b.close();s.close()});
