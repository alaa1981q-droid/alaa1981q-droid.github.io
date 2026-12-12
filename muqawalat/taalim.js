/* v45 تعليم اللعبة للاعب الجديد (طلب الشيخ: «أي واحد يدخل جديد تعطي إشارات، روح هنا سوّي هيك»)
   جولة خطوة خطوة: تضوّي الشي المطلوب وتعتّم الباقي، وفقاعة تشرح. بعض الخطوات تنتظر اللاعب يسوّيها بنفسه.
   تطلع مرة وحدة للشركة الجديدة، وتنعاد من زر «🎓 تعليم اللعبة» تحت. */
(()=>{
const KEY='muqawalat-tut',$=s=>document.querySelector(s),G=()=>window.__G,S=()=>G()&&G().S;
const tab=t=>()=>{G().setTab(t)};
const STEPS=[
{t:T('👋 أهلًا بك! سأعلّمك اللعبة خطوة خطوة. اضغط «التالي» كل مرة، أو افعل ما أشير إليه.','👋 Welcome! I\'ll teach you the game step by step. Tap "Next" each time, or do what I point at.')},
{s:'#hud',t:T('💰 هنا مال شركتك ومستواك وسمعتك واليوم. راقبها دائمًا: إذا بقي المال بالسالب يومين تُفلس الشركة.','💰 This shows your company\'s money, level, reputation and the day. Keep an eye on it: if your money stays below zero for two days, the company goes bankrupt.')},
{s:'#hud',t:T('⏱️ الوقت في اللعبة مثل الوقت الحقيقي بالضبط (بتوقيت العراق): النهار من 6 صباحًا إلى 6 مساءً ثم الليل. كل الشركات لها الوقت نفسه، وشركتك تعمل حتى لو أغلقت اللعبة، فالعب نهارًا أو ليلًا كما تحب.','⏱️ Game time is exactly real time (Iraq time): day from 6 AM to 6 PM, then night. All companies share the same clock, and your company keeps working even when the game is closed, so play by day or by night as you like.')},
{s:'#world',t:T('🏢 هذه شركتك مجسّمة. اسحب بإصبع واحد لتدوير المنظر، وبإصبعين للتكبير والتصغير. اضغط على أي موظف أو بناية لترى تفاصيله.','🏢 This is your company in 3D. Drag with one finger to turn the view, and use two fingers to zoom in and out. Tap any employee or building to see its details.')},
{s:'#world',t:T('🖐️ بإصبعين: قرّبهما لتبتعد، وباعدهما لتقترب، واسحبهما معًا للانتقال إلى المخزن أو الموقع أو أي مكان، ولفّهما بشكل دائري لتدوير المنظر.','🖐️ With two fingers: pinch to zoom out, spread to zoom in, drag them together to move to the warehouse, the site or anywhere, and twist them to turn the view.')},
{s:'#inB',t:T('🎥 الأزرار في الأعلى تنقلك إلى المكتب والمخزن والموقع. وزر «داخل المكتب» يُدخلك إلى مكتبك لترى موظفيك وهم يعملون، وكل ضغطة عليه تنقلك إلى طابق آخر.','🎥 The buttons at the top take you to the office, the warehouse and the site. "Inside the office" takes you into your office to watch your staff at work; each tap moves you to another floor.')},
{s:'#hubB',t:T('🗂️ زر «إدارة الشركة» في الأعلى: اضغطه لتفتح كل القوائم (المشاريع، الموظفون، الحسابات، القضاء…) على الشاشة كلها، وزر «🎮 ارجع إلى اللعبة» يعيدك إلى الشركة.','🗂️ The "Company management" button at the top opens all the menus (projects, staff, accounts, district…) full screen, and "🎮 Back to the game" brings you back to the company.')},
{s:'#tabs [data-t=proj]',go:tab('proj'),t:T('📑 هنا «المشاريع»: العقود التي تصلك من الزبائن. وهي أهم شيء في اللعبة.','📑 This is "Projects": contracts that customers send you. They are the most important thing in the game.')},
{s:'#panel [data-take]:not([disabled])',go:tab('proj'),wait:()=>(S().projects||[]).length>0,t:T('✅ اضغط «اقبل العقد» على عقد يناسبك. تقبض 30% من قيمته عند قبوله، والباقي أثناء العمل وعند التسليم.','✅ Tap "Accept contract" on a contract that suits you. You get 30% of its value when you accept it, and the rest during the work and on delivery.')},
{s:'#tabs [data-t=co]',go:tab('co'),t:T('📦 «البناية والمخزن»: هنا تشتري مواد البناء والمعدات وتطوّر بنايتك.','📦 "Building & warehouse": buy building materials and equipment here, and upgrade your building.')},
{s:'#panel [data-mat]',go:tab('co'),t:T('🧱 العمال يحتاجون المواد ليعملوا، وإذا نفدت المواد توقّف العمل. اشترِ المواد من هنا كلما قلّت.','🧱 Workers need materials to work; when materials run out, work stops. Buy materials here whenever they get low.')},
{s:'#tabs [data-t=up]',go:tab('up'),t:T('🚀 «التطوير»: هنا تنفق المال لتكبر الشركة: معدات أسرع، مواد أرخص، تدريب، تسويق، سلامة. وفيه البنك إن احتجت قرضًا، والمستويات وما يُفتح في كل مستوى.','🚀 "Upgrades": spend money here to grow the company: faster equipment, cheaper materials, training, marketing, safety. The bank is here too if you need a loan, plus the levels and what each level unlocks.')},
{s:'#tabs [data-t=staff]',go:tab('staff'),t:T('👥 «موظّفو الشركة»: مهندسوك وعمالك. درّبهم ليعملوا أسرع ويخطئوا أقل، وانتبه إلى مزاجهم.','👥 "Company staff": your engineers and workers. Train them so they work faster and make fewer mistakes, and watch their mood.')},
{s:'#tabs [data-t=hire]',go:tab('hire'),t:T('🤝 «التوظيف»: توظّف أشخاصًا جددًا عندما تكبر الشركة. كل مهندس يدير مشروعًا واحدًا، وكل عاملَين يعملان في عمل خارجي واحد.','🤝 "Hiring": hire new people as the company grows. Each engineer runs one project, and every two workers handle one outside job.')},
{s:'#tabs [data-t=rep]',go:tab('rep'),t:T('📋 «التقرير»: يخبرك كل صباح بما ينقصك وما يجب أن تفعله. الأحمر مستعجل. إذا احترت فارجع إلى هنا.','📋 "Report": every morning it tells you what you are missing and what to do. Red means urgent. If you are unsure, come back here.')},
{s:'#goOut',t:T('🚶 أنت المدير! اخرج من مكتبك واركب سيارتك واذهب لتفقّد الموقع والأعمال الخارجية. إذا لم تزرهم يتكاسل العمال.','🚶 You are the boss! Leave your office, get in your car and go check the site and the outside jobs. If you don\'t visit them, the workers slack off.')},
{s:'#tabs [data-t=dist]',go:tab('dist'),t:T('🏙️ «القضاء»: ترى شركات منطقتك وتزورها وتتحدث مع أصحابها. وهنا تحفظ نسخة احتياطية من شركتك.','🏙️ "District": see the companies in your area, visit them and chat with their owners. You also save a backup of your company here.')},
{s:'#panel .twcard',go:tab('dist'),t:T('🏪 «محلات مواد البناء»: إسمنت وحديد وطابوق وصحيات وكهربائيات… أرخص من المخزن. وعندما تقلّ المواد يرسل إليك المحاسب طلبًا بما نحتاج.','🏪 "Building material shops": cement, steel, bricks, plumbing and electrical supplies… cheaper than the warehouse. When materials run low, the accountant sends you a request for what we need.')},
{s:'#panel .mqc',go:tab('dist'),t:T('🏛️ «مناقصة القضاء»: كل يومين مشروع كبير. تقدّم سعرك في ظرف مغلق، والسعر الأفضل يفوز، ويمكنك أن تشارك شركة مجاورة فتبني كل شركة نصفه.','🏛️ "District tender": a big project every two days. Submit your price in a sealed envelope; the best price wins. You can team up with a neighbour company and each builds half.')},
{s:'#tabs [data-t=log]',go:tab('log'),t:T('💵 «الحسابات»: كل مال دخل أو خرج، وربح كل عملية وحدها: كم كلّفت وكم ربحنا منها.','💵 "Accounts": all money in and out, and the profit of each job on its own: what it cost and what we earned.')},
{go:tab('rep'),t:T('🎉 انتهينا! ابدأ هكذا: اقبل عقدًا، واشترِ مواد، ثم اخرج وتفقّد العمل. كل مشروع تُنهيه يرفع مستواك. وإذا نسيت شيئًا فاضغط «🎓 تعليم اللعبة» أسفل الصفحة.','🎉 All done! Start like this: accept a contract, buy materials, then go out and check the work. Every project you finish raises your level. If you forget something, tap "🎓 Game tutorial" at the bottom of the page.')}];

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
bub.innerHTML=`<div class="tn">${T(`🎓 تعليم اللعبة · ${i+1} من ${STEPS.length}`,`🎓 Tutorial · ${i+1} of ${STEPS.length}`)}</div><div>${s.t}</div><div class="ta"><button class="tx" data-a="x">${T('تخطّى التعليم','Skip tutorial')}</button>${w?`<span class="tw">${T('👆 افعلها أنت…','👆 Your turn…')}</span>`:`<button class="tg" data-a="n">${i==STEPS.length-1?T('هيا نلعب ✔','Let\'s play ✔'):T('التالي ←','Next →')}</button>`}</div>`}place()}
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
setTimeout(()=>{const f=$('.foot');if(!f||$('#tutB'))return;const b=document.createElement('button');b.type='button';b.id='tutB';b.className='tutb';b.textContent=T('🎓 تعليم اللعبة','🎓 Game tutorial');b.onclick=()=>{if(!timer){window.scrollTo(0,0);start()}};const u=$('#updB');u?u.parentNode.insertBefore(b,u):f.appendChild(b)},500);
/* v47 زر الرسوم: تلقائي / عالي / متوسط / خفيف */
const QN={a:T('تلقائي','Auto'),2:T('عالي (أعلى دقة)','High (sharpest)'),1:T('متوسط','Medium'),0:T('خفيف','Light')};
setTimeout(()=>{const f=$('.foot');if(!f||$('#qB'))return;const b=document.createElement('button');b.type='button';b.id='qB';b.className='tutb';
const lab=()=>{const q=W.qInfo?W.qInfo():{set:'a',cur:2};b.textContent=T('⚙️ الرسوم: ','⚙️ Graphics: ')+QN[q.set]+(q.set=='a'?' ('+QN[q.cur]+')':'')};lab();
b.onclick=()=>{const q=W.qInfo?W.qInfo():{set:'a'},g=G();g.show({t:T('⚙️ الرسوم','⚙️ Graphics'),b:T('إذا كانت اللعبة بطيئة على هاتفك فاختر «خفيف». للهواتف القوية «عالي». و«تلقائي» يقيس قوة هاتفك ويختار المناسب.','If the game is slow on your phone, choose "Light". For strong phones choose "High". "Auto" measures your phone and picks the right one.'),o:[['a',QN.a],['2',QN[2]],['1',QN[1]],['0',QN[0]]].map(([k,n])=>[(q.set==k?'✔ ':'')+n,()=>{try{localStorage.setItem('muq-q',k);localStorage.removeItem('muq-qa')}catch(e){}try{g.save()}catch(e){}location.reload()},q.set==k?'y':'']).concat([[T('رجوع','Back'),null,'']])})};
const t=$("#tutB");t?t.parentNode.insertBefore(b,t.nextSibling):f.appendChild(b)},700);
window.TUT={start,end};
})();
