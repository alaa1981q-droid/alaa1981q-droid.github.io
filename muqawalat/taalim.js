/* v45 تعليم اللعبة للاعب الجديد (طلب الشيخ: «أي واحد يدخل جديد تعطي إشارات، روح هنا سوّي هيك»)
   جولة خطوة خطوة: تضوّي الشي المطلوب وتعتّم الباقي، وفقاعة تشرح. بعض الخطوات تنتظر اللاعب يسوّيها بنفسه.
   تطلع مرة وحدة للشركة الجديدة، وتنعاد من زر «🎓 تعليم اللعبة» تحت. */
(()=>{
const KEY='muqawalat-tut',$=s=>document.querySelector(s),G=()=>window.__G,S=()=>G()&&G().S;
const tab=t=>()=>{G().setTab(t)};
const STEPS=[
{t:'👋 أهلًا بيك! هسه أعلّمك اللعبة خطوة خطوة. اضغط «التالي» كل مرة، أو سوّي الشي اللي أأشّرلك عليه.'},
{s:'#hud',t:'💰 هنا فلوس شركتك، ومستواك، وسمعتك، واليوم. عينك عليها دائمًا: إذا الفلوس صارت بالسالب يومين تفلس الشركة.'},
{s:'#hud',t:'⏱️ الوقت باللعبة يمشي وحده مثل الحقيقي: يومها مثل يومنا بالضبط: النهار من 6 الصبح لـ 6 المغرب والليل بعده حسب ساعة العراق، فكل الشركات عدهم نفس الوقت، والشركة تشتغل حتى لو سدّيت اللعبة. يعني تكدر تلعب نهار أو ليل براحتك.'},
{s:'#world',t:'🏢 هاي شركتك مجسّمة. اسحب بإصبع حتى تلف، وبإصبعين تكبّر وتصغّر. اضغط على أي موظف أو بناية حتى تشوف تفاصيله.'},
{s:'#world',t:'🖐️ بإصبعين: قرّبهن تبعّد، وفرّقهن تقرّب، واسحبهن سوه حتى تروح للمخزن أو الموقع أو أي مكان، ولفّهن بشكل دائري حتى تدوّر الشركة.'},
{s:'#inB',t:'🎥 الأزرار فوق توديك للمكتب والمخزن والموقع. و«جوّه المكتب» تدخلك داخل مكتبك تشوف موظفينك شلون يشتغلون وأبو الشاي يدور عليهم، وكل ما تضغطه يوديك لطابق ثاني.'},
{s:'#hubB',t:'🗂️ زر «إدارة الشركة» فوق: دوسه تنفتح كل القوائم (المشاريع، الموظفين، الحسابات، القضاء…) على الشاشة كلها، وزر «🎮 ارجع للعبة» يرجّعك للشركة.'},
{s:'#tabs [data-t=proj]',go:tab('proj'),t:'📑 هنا «المشاريع»: العقود اللي تجيك من الزباين. أهم شي باللعبة.'},
{s:'#panel [data-take]:not([disabled])',go:tab('proj'),wait:()=>(S().projects||[]).length>0,t:'✅ اضغط «اقبل العقد» على عقد يناسبك. العقد يجيك بيه 20% من فلوسه أول ما توقّعه، والباقي لمن تخلّصه.'},
{s:'#tabs [data-t=co]',go:tab('co'),t:'📦 «البناية والمخزن»: تشتري مواد البناء وتطوّر بنايتك وتشتري المعدات.'},
{s:'#panel [data-mat]',go:tab('co'),t:'🧱 العمال يحتاجون مواد حتى يشتغلون. إذا خلصت المواد يوقف الشغل. اشتري مواد من هنا كل ما تقل.'},
{s:'#tabs [data-t=up]',go:tab('up'),t:'🚀 «التطوير»: هنا تصرف فلوسك حتى تكبر الشركة: معدات أسرع، مواد أرخص، تدريب، تسويق، سلامة. وهنا البنك إذا احتجت قرض، والمستويات وشنو يفتح بكل مستوى.'},
{s:'#tabs [data-t=staff]',go:tab('staff'),t:'👷 «الموظفين»: مهندسينك وعمالك. درّبهم حتى يشتغلون أسرع ويغلطون أقل، وانتبه لمزاجهم.'},
{s:'#tabs [data-t=hire]',go:tab('hire'),t:'🤝 «التوظيف»: توظّف ناس جدد لمن تكبر الشركة. كل مهندس يمسك مشروع، وكل عاملين يشتغلون شغلة برّه.'},
{s:'#tabs [data-t=rep]',go:tab('rep'),t:'📋 «التقرير»: كل صبح يكلّك شنو ناقص وشنو لازم تسوّي. الأحمر مستعجل. إذا ضعت ارجع هنا.'},
{s:'#goOut',t:'🚶 إنت المدير! اطلع من مكتبك، اركب سيارتك، وروح تفقّد الموقع والشغلات برّه. إذا ما تزورهم العمال يتكاسلون.'},
{s:'#tabs [data-t=dist]',go:tab('dist'),t:'🏙️ «القضاء»: تشوف شركات منطقتك وتزورهم وتحچي وياهم. وهنا تسوّي نسخة احتياطية لشركتك.'},
{s:'#panel .twcard',go:tab('dist'),t:'🏪 «سوق القضاء»: محلات إسمنت وحديد وطابوق وصحيات وكهربائيات… أرخص من المخزن. ولمن تقل المواد، المحاسب يرفعلك طلب ويكلك شنو نحتاج.'},
{s:'#panel .mqc',go:tab('dist'),t:'🏛️ «مناقصة القضاء»: كل يومين مشروع كبير للقضاء. تقدّم سعرك بظرف مسدود، والسعر الأحسن يفوز، وتكدر تشارك شركة جارتك ويبني كل واحد نصّه.'},
{s:'#tabs [data-t=log]',go:tab('log'),t:'💵 «الحسابات»: كل فلس دخل وطلع، وأرباح كل عملية لحالها: شكد كلّفت وشكد ربحنا منها.'},
{go:tab('rep'),t:'🎉 خلصنا! أول شغلة: اقبل عقد واشتري مواد، وبعدين اطلع تفقّد الشغل. كل مشروع تخلصه يصعّدك مستوى. إذا نسيت شي اضغط «🎓 تعليم اللعبة» جوّه الصفحة.'}];

let i=-1,box=null,dim=[],bub=null,ring=null,timer=0,lastEl=null,spd=0;
const css=`.tdim{position:fixed;background:rgba(0,0,0,.62);z-index:900;transition:all .25s}
.tring{position:fixed;z-index:901;border:3px solid #ffd23f;border-radius:12px;box-shadow:0 0 0 4px rgba(255,210,63,.35),0 0 22px #ffd23f;pointer-events:none;animation:tpl 1.2s infinite;transition:all .25s}
@keyframes tpl{50%{box-shadow:0 0 0 9px rgba(255,210,63,.15),0 0 30px #ffd23f}}
.tbub{position:fixed;z-index:902;left:12px;right:12px;max-width:460px;margin:0 auto;background:#fff;color:#1d2b24;border-radius:16px;padding:12px 14px 10px;font-size:16px;line-height:1.75;box-shadow:0 5px 0 #c99a12,0 10px 24px rgba(0,0,0,.35);border:2px solid #ffd23f;transition:top .25s}
.tbub .tn{font-size:12.5px;color:#7a6a2a;font-weight:700;margin-bottom:2px}.tbub .ta{display:flex;gap:8px;margin-top:8px;align-items:center}
.tbub button{font:inherit;font-weight:700;border-radius:11px;padding:7px 14px;border:0;cursor:pointer}.tbub .tx{background:#eee;color:#555;font-size:14px}.tbub .tg{background:linear-gradient(#ffe066,#f5b700);color:#3a2a00;box-shadow:0 3px 0 #b8860b;margin-inline-start:auto}
.tbub .tw{font-size:13.5px;color:#0a7a4a;font-weight:700;margin-inline-start:auto}
.tarr{position:fixed;z-index:902;font-size:34px;pointer-events:none;animation:tbo .8s infinite;text-shadow:0 2px 4px rgba(0,0,0,.5)}@keyframes tbo{50%{transform:translateY(-8px)}}
.tutb{font:inherit;font-weight:700;border:0;border-radius:10px;padding:6px 10px;background:linear-gradient(#fff3c4,#ffd23f);color:#4a3500;box-shadow:0 3px 0 #c99a12;cursor:pointer;margin-inline-start:6px}`;
function build(){if(box)return;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
for(let k=0;k<4;k++){const d=document.createElement('div');d.className='tdim';document.body.appendChild(d);dim.push(d)}
ring=document.createElement('div');ring.className='tring';document.body.appendChild(ring);
bub=document.createElement('div');bub.className='tbub';document.body.appendChild(bub);
box=document.createElement('div');box.className='tarr';box.textContent='👇';document.body.appendChild(box);
bub.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a=='n')next();else end(1)})}
function show(on){[...dim,ring,bub,box].forEach(x=>x&&(x.style.display=on?'':'none'))}
function el(){const s=STEPS[i];if(!s||!s.s)return null;const e=$(s.s);if(!e)return null;const r=e.getBoundingClientRect();return r.width||r.height?e:null}
function place(){const s=STEPS[i];if(!s)return;const e=el(),W=innerWidth,H=innerHeight;
if(!e){dim[0].style.cssText='top:0;left:0;width:100%;height:100%';[1,2,3].forEach(k=>dim[k].style.cssText='width:0;height:0');ring.style.display='none';box.style.display='none';bub.style.top=Math.max(20,H/2-bub.offsetHeight/2)+'px';return}
if(e!==lastEl){lastEl=e;const r0=e.getBoundingClientRect();if(r0.top<60||r0.bottom>H-40)e.scrollIntoView({block:'center',behavior:'smooth'})}
const r=e.getBoundingClientRect(),p=6,t=Math.max(0,r.top-p),l=Math.max(0,r.left-p),b=Math.min(H,r.bottom+p),rr=Math.min(W,r.right+p);
dim[0].style.cssText=`top:0;left:0;width:100%;height:${t}px`;dim[1].style.cssText=`top:${b}px;left:0;width:100%;height:${H-b}px`;
dim[2].style.cssText=`top:${t}px;left:0;width:${l}px;height:${b-t}px`;dim[3].style.cssText=`top:${t}px;left:${rr}px;width:${W-rr}px;height:${b-t}px`;
ring.style.display='';ring.style.cssText+=`;top:${t}px;left:${l}px;width:${rr-l}px;height:${b-t}px`;
const bh=bub.offsetHeight,below=H-b>bh+50,big=b-t>H*.5;let y;
if(big)y=Math.max(10,H-bh-14);else if(below)y=b+42;else y=Math.max(10,t-bh-42);bub.style.top=y+'px';
box.style.display=big?'none':'';box.textContent=below?'👆':'👇';box.style.left=Math.max(4,Math.min(W-40,(l+rr)/2-17))+'px';box.style.top=(below?b+2:t-40)+'px'}
function draw(){const s=STEPS[i];const w=s.wait&&!s.wait(),k=i+'|'+w;if(bub.__k!==k){bub.__k=k;
bub.innerHTML=`<div class="tn">🎓 تعليم اللعبة · ${i+1} من ${STEPS.length}</div><div>${s.t}</div><div class="ta"><button class="tx" data-a="x">تخطّى التعليم</button>${w?'<span class="tw">👆 سوّيها إنت…</span>':`<button class="tg" data-a="n">${i==STEPS.length-1?'يلا نلعب ✔':'التالي ←'}</button>`}</div>`}place()}
function next(){i++;lastEl=null;if(i>=STEPS.length){end(1);return}const s=STEPS[i];if(s.s&&!/^#(tabs|panel)/.test(s.s)&&window.HUB)HUB.hide();if(s.go)try{s.go()}catch(e){}
if(s.s&&!el()&&!s.wait){/* الشي مو موجود (مثلًا ماكو عقود): نعبر الخطوة */setTimeout(next,0);return}setTimeout(draw,60)}
function tick(){if(i<0)return;const g=G();if(!g)return;if(g.modal){show(false);return}show(true);const s=STEPS[i];
if(s.wait&&s.wait()){setTimeout(next,700);s.wait=null;return}
if(s.s&&!el()){if(s.go)try{s.go()}catch(e){}}draw()}
function start(){const s=S();if(!s)return;build();spd=s.speed||0;const p=$('#spd [data-s="0"]');if(p)p.click();i=-1;STEPS.forEach((x,k)=>{if(x.s&&x.s.indexOf('[data-take]')>0)x.wait=()=>(S().projects||[]).length>0});next();timer=setInterval(tick,300);addEventListener('resize',place);addEventListener('scroll',place,true)}
function end(done){clearInterval(timer);timer=0;i=-1;show(false);removeEventListener('resize',place);removeEventListener('scroll',place,true);try{localStorage.setItem(KEY,'1')}catch(e){}
const b=$(`#spd [data-s="${spd||1}"]`);if(b)b.click()}
/* أول مرة: شركة جديدة، بعد ما يكتب اسمه ويختار مكانه ويسدّ رسالة الترحيب */
let seen=0;try{seen=localStorage.getItem(KEY)=='1'}catch(e){}
const auto=setInterval(()=>{const g=G(),s=S();if(seen||!g||!s){if(seen)clearInterval(auto);return}
if(s.lvl>1||s.day>3||(s.done||0)>0){seen=1;try{localStorage.setItem(KEY,'1')}catch(e){}return}
const placeNeeded=/github\.io$|^localhost$|^127\./.test(location.hostname)&&!s.loc;
if(g.modal||!s.boss||!s.name||!s.age||placeNeeded||!$('#world canvas'))return;clearInterval(auto);seen=1;setTimeout(()=>{if(!g.modal)start();else{seen=0;}},900)},1000);
/* زر إعادة التعليم بالأسفل */
setTimeout(()=>{const f=$('.foot');if(!f||$('#tutB'))return;const b=document.createElement('button');b.type='button';b.id='tutB';b.className='tutb';b.textContent='🎓 تعليم اللعبة';b.onclick=()=>{if(!timer){window.scrollTo(0,0);start()}};const u=$('#updB');u?u.parentNode.insertBefore(b,u):f.appendChild(b)},500);
/* v47 زر الرسوم: تلقائي / عالي / متوسط / خفيف */
const QN={a:'تلقائي',2:'عالي',1:'متوسط',0:'خفيف'};
setTimeout(()=>{const f=$('.foot');if(!f||$('#qB'))return;const b=document.createElement('button');b.type='button';b.id='qB';b.className='tutb';
const lab=()=>{const q=W.qInfo?W.qInfo():{set:'a',cur:2};b.textContent='⚙️ الرسوم: '+QN[q.set]+(q.set=='a'?' ('+QN[q.cur]+')':'')};lab();
b.onclick=()=>{const q=W.qInfo?W.qInfo():{set:'a'},g=G();g.show({t:'⚙️ الرسوم',b:'إذا اللعبة تعلّك بموبايلك اختار «خفيف». الموبايلات القوية «عالي». «تلقائي» يقرأ قوة موبايلك ويختار.',o:[['a','تلقائي'],['2','عالي'],['1','متوسط'],['0','خفيف']].map(([k,n])=>[(q.set==k?'✔ ':'')+n,()=>{try{localStorage.setItem('muq-q',k);localStorage.removeItem('muq-qa')}catch(e){}try{g.save()}catch(e){}location.reload()},q.set==k?'y':'']).concat([['رجوع',null,'']])})};
const t=$("#tutB");t?t.parentNode.insertBefore(b,t.nextSibling):f.appendChild(b)},700);
window.TUT={start,end};
})();
