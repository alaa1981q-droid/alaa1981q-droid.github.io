/* v60 زيادات (owner approved all of Claude's suggestions, 2026-12-11): one file, hooked into game.js by window.ZYD
   1 أسعار المواد تتغيّر (S.mpi) · 2 الضمان بعد التسليم (S.wr) · 3 عمارة استثمار وإيجار (S.inv) · 4 مواقف إنسانية للموظفين
   5 نائب المدير (S.dep) · 6 الوطنية تطفي والمولدة (S.gen) · 7 محرّم والأربعين: موكب خدمة · 8 مشاريع تاريخية من المستوى 15
   Daily things run when S.day changes (also after the offline catch-up: up to 10 missed days are replayed). */
(function(){
const G=()=>window.__G,S=()=>G()&&G().S,fm=n=>G().fm(n),E=s=>G().esc(s),R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
const toast=(t,k)=>G().toast(t,k),show=o=>G().show(o),log=(t,k)=>G().log(t,k);
const mon=()=>new Date((G().now?G().now():Date.now())+3*3600e3).getUTCMonth()+1;

/* 1 — material price index, random walk 0.75..1.45 with news */
const MNEWS={up:['ارتفع سعر الحديد في السوق بسبب قلة الاستيراد','ارتفع سعر الإسمنت لأن المعامل توقفت للصيانة','ارتفع سعر الطابوق لأن الأفران متوقفة بسبب البرد'],dn:['وصلت بواخر حديد إلى الميناء فانخفضت الأسعار','زادت معامل الإسمنت إنتاجها فانخفض السعر','انخفض سعر الطابوق بعد عودة الأفران إلى العمل']};
function mpDay(s){let m=s.mpi||1;const r=R();if(r<.06){const up=R()<.55,ch=.12+R()*.13;m=up?m*(1+ch):m*(1-ch);m=Math.max(.75,Math.min(1.45,m));s.mpi=m;const t=pick(up?MNEWS.up:MNEWS.dn);log(`📰 ${t}: سعر المواد أصبح ${Math.round(m*100)}%`,up?'r':'g');s.mpN={t,up,m,d:s.day}}else{m+=(1-m)*.06+(R()-.5)*.03;s.mpi=Math.max(.75,Math.min(1.45,m))}}

/* 2 — warranty: projects finished in the last 30 days may come back with a complaint */
let lastIds=null,lastDone=null;
function watch(s){const ids=new Map((s.projects||[]).map(p=>[p.id,p]));if(lastIds&&s.done>lastDone){for(const [id,p] of lastIds)if(!ids.has(id)){const late=p.dl!=null&&s.day>p.dl;(s.wr=s.wr||[]).push({nm:p.nm,cu:p.cu||'صاحب المشروع',d:s.day,q:p.q||'n',ch:!!p.ch,late,v:p.v||0,out:!!p.out});s.wr=s.wr.slice(-12)}}lastIds=new Map([...ids].map(([k,p])=>[k,{id:p.id,nm:p.nm,cu:p.cu,dl:p.dl,q:p.q,ch:p.ch,v:p.v,out:p.out}]));lastDone=s.done}
const DEF=['تسريب ماء من السقف','تشقّق في الجدار','البلاط انقلع','الطلاء بدأ يتقشّر','الباب لا يُغلق جيدًا','مجرى ماء مسدود'];
function wrDay(s){if(!s.wr||!s.wr.length)return null;s.wr=s.wr.filter(w=>s.day-w.d<=30&&!w.x);for(const w of s.wr){const ch=.004+(w.q=='l'?.025:0)+(w.ch?.03:0)+(w.late?.006:0)-(w.q=='h'?.003:0);if(R()<ch){w.x=1;return w}}return null}
function wrAsk(w){const s=S(),c=Math.max(150,Math.round(w.v*.04/50)*50),df=pick(DEF);
 show({t:'📞 شكوى ضمان',b:`اتصل ${w.cu}: «ظهر ${df} في مشروع ${w.nm}، وقد سلّمتموه قبل ${s.day-w.d} يوم».\nإذا أصلحناه مجانًا حافظنا على سمعتنا، وإذا رفضنا تكلّم الناس عنا.`,o:[[`🔧 نصلحه مجانًا (${fm(c)})`,()=>{s.money-=c;s.rep=Math.min(100,s.rep+1);log(`🔧 أصلحنا ${df} في مشروع ${w.nm} مجانًا (ضمان) بكلفة ${fm(c)}`,'g');toast('👍 شكرنا الزبون، وسمعتنا جيدة','g');G().save();G().render()},'g'],['🙅 لسنا مسؤولين',()=>{s.rep=Math.max(0,s.rep-5);(s.cr=s.cr||[]).unshift({n:w.nm,cu:w.cu,s:1,c:'سلّموا عملًا فيه عيب ورفضوا إصلاحه',d:s.day,w:'رفضنا الضمان'});if(s.cr.length>12)s.cr.length=12;log(`😠 رفضنا إصلاح ${df} في مشروع ${w.nm}، فقيّمنا الزبون بنجمة واحدة`,'r');G().save();G().render()},'r']]})}

/* 3 — investment building: build it, rent the flats, or sell it */
const INV=[{n:'عمارة شقق صغيرة',f:6,c:45000,d:6,l:4},{n:'عمارة سكنية 8 طوابق',f:16,c:120000,d:10,l:8},{n:'مجمع تجاري',f:24,c:260000,d:14,l:13}];
const rentDay=i=>Math.round(INV[i].c*.0035/10)*10; /* ≈ 1.3× of the cost per year */
function invDay(s){let inc=0;(Array.isArray(s.inv)?s.inv:[]).forEach(b=>{if(b.bd){if(s.day>=b.bd){b.bd=0;b.on=s.day;(s.built=s.built||[]).push(4);log(`🏢 اكتمل بناء «${INV[b.i].n}» وتأجّرت كل شققها`,'g');toast(`🏢 ${INV[b.i].n} جاهزة ومؤجّرة!`,'g')}}else{const r=rentDay(b.i)*(R()<.08?0:1);inc+=r;b.e=(b.e||0)+r}});if(inc){s.money+=inc;G().wkAdd&&G().wkAdd(0)}return inc}
function invBuy(i){const s=S(),x=INV[i];if(s.lvl<x.l){toast(`تحتاج المستوى ${x.l}`,'r');return}if(s.money<x.c){toast('المال لا يكفي','r');return}
 show({t:`🏗️ هل نبني ${x.n} للاستثمار؟`,b:`تكلّف ${fm(x.c)} ويكتمل بناؤها بعد ${x.d} يوم. بعدها نؤجّر الشقق ويدخل لنا كل يوم تقريبًا ${fm(rentDay(i))}.\nتستطيع بيعها في أي وقت بمبلغ ${fm(Math.round(x.c*1.15))}.`,o:[['🏗️ ابنِها',()=>{s.money-=x.c;(s.inv=Array.isArray(s.inv)?s.inv:[]).push({i,bd:s.day+x.d,id:Date.now()});G().xp(20);log(`🏗️ بدأنا بناء «${x.n}» للاستثمار بمبلغ ${fm(x.c)}`,'g');G().save();G().render()},'g'],['لا',null,'']]})}
function invSell(id){const s=S(),b=(Array.isArray(s.inv)?s.inv:[]).find(q=>q.id==id);if(!b||b.bd)return;const p=Math.round(INV[b.i].c*1.15);show({t:'💰 هل تبيع العمارة؟',b:`تُباع «${INV[b.i].n}» بمبلغ ${fm(p)} وينقطع الإيجار.`,o:[['💰 بِعها',()=>{s.money+=p;s.inv=s.inv.filter(q=>q!==b);const k=s.built.lastIndexOf(4);if(k>=0)s.built.splice(k,1);log(`💰 بعنا «${INV[b.i].n}» بمبلغ ${fm(p)}`,'g');G().save();G().render()},'y'],['لا',null,'']]})}

/* 4 — human staff moments */
const HUM=[{t:'💍 عنده عرس',a:(p)=>`يقول ${p.nm} بخجل: «أستاذ، عرسي يوم الخميس، أحتاج سلفة وبضعة أيام إجازة».`,c:1500,mood:25},{t:'🏥 أبوه مريض',a:(p)=>`يقول ${p.nm} حزينًا: «أبي في المستشفى ويحتاج عملية، هل تستطيع أن تُسلّفني؟».`,c:1000,mood:30},{t:'👶 رُزق بمولود',a:(p)=>`يقول ${p.nm} فرحًا: «رزقني الله بولد!». الموظفون ينتظرون ماذا ستفعل.`,c:300,mood:20,gift:1},{t:'🏠 بيته غرق',a:(p)=>`يقول ${p.nm}: «دخل المطر إلى بيتنا وأتلف الغرفة، أحتاج مساعدة».`,c:800,mood:25}];
function humDay(s){if(R()>.07||!s.staff||!s.staff.length)return null;const p=pick(s.staff),h=pick(HUM);if(h.t.indexOf('بيته')>=0&&mon()>4&&mon()<10)return null;return {p,h}}
function humAsk(x){const s=S(),p=x.p,h=x.h,c=Math.round(h.c*(1+s.lvl*.08)/50)*50;
 show({t:h.t,b:h.a(p)+`\n${h.gift?'هدية صغيرة':'مساعدة'} ${fm(c)} ${h.gift?'تُفرحه وتُفرح الجميع':'تجعله يحب الشركة ويعمل بإخلاص'}.`,o:[[h.gift?`🎁 أعطه هدية (${fm(c)})`:`💵 ساعده (${fm(c)})`,()=>{s.money-=c;p.mood=Math.min(100,(p.mood||60)+h.mood);p.loy=(p.loy||0)+1;if(h.gift)s.staff.forEach(q=>{if(q!==p)q.mood=Math.min(100,(q.mood||60)+4)});log(`${h.t}: ساعدنا ${p.nm} بمبلغ ${fm(c)}، فأصبح يحب الشركة أكثر`,'g');G().save();G().render()},'g'],['🙅 لا أستطيع الآن',()=>{p.mood=Math.max(0,(p.mood||60)-20);log(`${h.t}: طلب ${p.nm} مساعدة ولم نساعده، وهو حزين`,'r');G().save();G().render()},'r']]})}

/* 5 — deputy manager: an engineer (level ≥ 3) runs things while the boss is out */
const dep=()=>{const s=S();if(!s||s.dep==null)return null;const p=(s.staff||[]).find(q=>q.id===s.dep&&q.role=='eng');if(!p){s.dep=null;return null}return p};
function depSet(id){const s=S();if(id==null){s.dep=null;toast('أزلت النائب');G().save();G().render();return}const p=s.staff.find(q=>q.id==id);if(!p)return;s.dep=p.id;p.bump=Math.max(p.bump||0,.4);log(`🧑‍💼 أصبح ${p.nm} نائب المدير وزاد راتبه 40%`,'g');toast(`🧑‍💼 أصبح ${p.nm} نائبك: عندما تخرج لا يتوقف العمل`,'g');G().save();G().render()}

/* 6 — national power cuts */
function powDay(s){const ch=(mon()>=6&&mon()<=9)?.14:.05;if(R()>ch||!(s.projects||[]).length)return null;if(s.gen){const f=60+s.lvl*15;s.money-=f;log(`⚡ انقطعت الكهرباء الوطنية، فشغّلنا المولدة (وقود ${fm(f)})`,'n');return null}return 1}
function powAsk(){const s=S(),c=3000+s.lvl*200;show({t:'⚡ انقطعت الكهرباء الوطنية!',b:'انقطعت الكهرباء عن الموقع والمكاتب: الخلّاطات متوقفة والحواسيب مطفأة. بدون مولدة سيتوقف العمل اليوم.',o:[[`🔌 اشترِ مولدة (${fm(c)})`,()=>{if(s.money<c){toast('المال لا يكفي','r');s.rain=1;return}s.money-=c;s.gen=1;log(`🔌 اشترينا مولدة بمبلغ ${fm(c)}، ولن يوقف الانقطاع عملنا بعد الآن`,'g');G().save();G().render()},'g'],['😩 نتوقف اليوم',()=>{s.rain=1;log('⚡ انقطعت الكهرباء الوطنية وتوقف العمل اليوم','r');G().save()},'r']]})}

/* 7 — Muharram (1–10) and Arbaeen (Safar 10–20): a service موكب */
function hijri(){try{const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',day:'numeric',timeZone:'Asia/Baghdad'}).formatToParts(new Date(G().now?G().now():Date.now()));const m=+p.find(x=>x.type=='month').value,d=+p.find(x=>x.type=='day').value;return {m,d}}catch(e){return null}}
function mwkDay(s){const h=hijri();if(!h)return null;let k=null;if(h.m==1&&h.d<=10)k='m';else if(h.m==2&&h.d>=10&&h.d<=20)k='a';if(!k)return null;const y=new Date().getUTCFullYear()+k;if((s.mwk||'')===y)return null;s.mwk=y;return k}
function mwkAsk(k){const s=S(),c=1500+s.lvl*250;show({t:k=='m'?'🏴 أيام محرّم الحرام':'🚶 زيارة الأربعين',b:k=='m'?'هذه أيام عاشوراء، المواكب في كل منطقة والعمل يقل. يريد الموظفون أن تنصب الشركة موكب خدمة للمعزّين.':'الزوّار يمشون على الطريق إلى زيارة الأربعين، وأهل المنطقة ينصبون المواكب لخدمتهم.',o:[[`🏴 ننصب موكب خدمة (${fm(c)})`,()=>{s.money-=c;s.rep=Math.min(100,s.rep+6);s.staff.forEach(p=>p.mood=Math.min(100,(p.mood||60)+10));G().xp(10);log(k=='m'?`🏴 نصبنا موكب خدمة في محرّم بمبلغ ${fm(c)}، ودعا لنا أهل المنطقة`:`🚶 نصبنا موكبًا لخدمة زوّار الأربعين بمبلغ ${fm(c)}`,'g');toast('🤲 تقبّل الله، السمعة ارتفعت','g');G().save();G().render()},'g'],['لاحقًا',null,'']]})}

/* 8 — legendary projects from level 15 */
const LEG=[{n:'جسر كبير على شط العرب',ji:6,v:420000,w:2200},{n:'مستشفى المحافظة الكبير',ji:5,v:330000,w:1700},{n:'جامع كبير بقبّة ومنارتين',ji:3,v:260000,w:1300},{n:'ملعب المحافظة الدولي',ji:7,v:380000,w:2000}];
function legDay(s){if(s.lvl<15||(s.legD||0)>s.day||(s.projects||[]).some(p=>p.leg))return null;s.legD=s.day+20;if(R()>.5)return null;return pick(LEG.filter(x=>!(s.legDone||[]).includes(x.n)))||null}
function legAsk(x){const s=S();show({t:'🏆 مشروع تاريخي!',b:`تريد المحافظة «${x.n}» ولا تثق إلا بالشركات الكبيرة. قيمته ${fm(x.v)} وسيبقى اسمه في المدينة سنين طويلة.`,o:[['🏆 نقبله',()=>{const g=G(),f={id:s.nid++,ji:x.ji,nm:'🏆 '+x.n,w:x.w,d:0,v:x.v,days:Math.round(x.w/((4+s.lvl*.8)*g.SPD))+6,exp:s.day,crew:0,leg:1};f.dl=s.day+f.days;s.projects.push(f);f.pd=0;g.payIn(f,.3,'مقدّمة المحافظة');g.xp(60);s.rep=Math.min(100,s.rep+5);log(`🏆 قبلنا المشروع التاريخي «${x.n}»`,'g');g.save();g.render();setTimeout(()=>{g.matQ(f);g.eqQ(f)},400)},'g'],['ليس الآن',null,'']]})}

/* daily driver */
let qd=[];
function daily(s){mpDay(s);const w=wrDay(s);if(w)qd.push(()=>wrAsk(w));invDay(s);const h=humDay(s);if(h)qd.push(()=>humAsk(h));if(powDay(s))qd.push(powAsk);const m=mwkDay(s);if(m)qd.push(()=>mwkAsk(m));const l=legDay(s);if(l)qd.push(()=>legAsk(l));if(s.mpN&&s.mpN.d===s.day&&Math.abs(s.mpN.m-1)>.15)qd.push(()=>show({t:s.mpN.up?'📈 ارتفعت أسعار المواد':'📉 انخفضت أسعار المواد',b:`${s.mpN.t}.\nسعر الوحدة أصبح ${fm(G().S?Math.round(50*s.mpi):0)} تقريبًا. ${s.mpN.up?'إذا كانت لديك مواد في المخزن فقد ربحت، وإذا لم تكن لديك فاشترِ بقدر حاجتك فقط.':'الآن وقت الشراء والتخزين!'}`,o:[['📦 المخزن',()=>G().setTab('co'),'y'],['حسنًا',null,'']]}))}
function loop(){const s=S();if(!s||!s.name||s.over)return;watch(s);if(s.zd==null){s.zd=s.day;s.mpi=s.mpi||1;return}if(s.day>s.zd){const n=Math.min(10,s.day-s.zd);s.zd=s.day;if(!s.job)for(let i=0;i<n;i++)daily(s);qd=qd.slice(-3)}
 if(qd.length&&!G().modal&&!document.hidden){const f=qd.shift();try{f()}catch(e){}}}
setInterval(()=>{try{loop()}catch(e){}},2500);

function card(){const s=S();if(!s)return '';const dp=dep(),en=(s.staff||[]).filter(p=>p.role=='eng'&&p.lv>=3);let o=`<div class="card"><h3>🧑‍💼 نائب المدير</h3><p class="note">مهندس ماهر يدير الشركة عندما تخرج: لا يتكاسل الموظفون، والمواقع الخارجية تصبر 6 أيام بلا زيارة. يزيد راتبه 40%.</p>`;
 o+=dp?`<div class="row">النائب<b>${E(dp.nm)} · مهندس</b></div><div class="acts"><button class="btn" data-zy="dep" data-id="">أزِله من النيابة</button></div>`:en.length?`<div class="acts">${en.map(p=>`<button class="btn y" data-zy="dep" data-id="${p.id}">🧑‍💼 ${E(p.nm)}</button>`).join('')}</div>`:'<p class="note">ليس لديك مهندس ماهر (المستوى 3 أو أكثر). درّب مهندسًا أو وظّف واحدًا.</p>';o+='</div>';
 o+=`<div class="card"><h3>📈 سعر المواد اليوم: ${Math.round((s.mpi||1)*100)}%</h3><p class="note">تتغيّر الأسعار كل يوم حسب السوق والأخبار. اشترِ وخزّن عندما تنخفض الأسعار.${s.gen?' 🔌 لديك مولدة: انقطاع الكهرباء لا يوقف العمل.':''}</p></div>`;
 o+=`<div class="card"><h3>🏢 عقارات للاستثمار</h3><p class="note">ابنِ عمارة لك وأجّر شققها: دخل يومي حتى لو لم تكن لديك مشاريع.</p>${(Array.isArray(s.inv)?s.inv:[]).map(b=>`<div class="row">${E(INV[b.i].n)}<b>${b.bd?`🏗️ تكتمل بعد ${b.bd-s.day} يوم`:`💵 ${fm(rentDay(b.i))} في اليوم · أدخلت ${fm(b.e||0)}`}</b></div>${b.bd?'':`<div class="acts"><button class="btn" data-zy="sell" data-id="${b.id}">💰 بِعها (${fm(Math.round(INV[b.i].c*1.15))})</button></div>`}`).join('')}<div class="acts">${INV.map((x,i)=>`<button class="btn ${s.lvl>=x.l?'g':''}" data-zy="inv" data-i="${i}" ${s.lvl>=x.l?'':'disabled'}>${s.lvl>=x.l?`🏗️ ${x.n} (${fm(x.c)})`:`🔒 ${x.n}: المستوى ${x.l}`}</button>`).join('')}</div></div>`;
 return o}
document.addEventListener('click',e=>{const b=e.target.closest('[data-zy]');if(!b)return;e.preventDefault();const a=b.dataset.zy;if(a=='dep')depSet(b.dataset.id===''?null:+b.dataset.id);else if(a=='inv')invBuy(+b.dataset.i);else if(a=='sell')invSell(+b.dataset.id)});
window.ZYD={mf:()=>{const s=S();return s&&s.mpi?s.mpi:1},dep:()=>!!dep(),card,_daily:()=>daily(S()),_q:()=>qd,wrAsk,humAsk,powAsk,mwkAsk,legAsk,hijri,LEG,INV};
})();
