/* v60 زيادات (owner approved all of Claude's suggestions, 2026-12-11): one file, hooked into game.js by window.ZYD
   1 أسعار المواد تتغيّر (S.mpi) · 2 الضمان بعد التسليم (S.wr) · 3 عمارة استثمار وإيجار (S.inv) · 4 مواقف إنسانية للموظفين
   5 نائب المدير (S.dep) · 6 الوطنية تطفي والمولدة (S.gen) · 7 محرّم والأربعين: موكب خدمة · 8 مشاريع تاريخية من المستوى 15
   Daily things run when S.day changes (also after the offline catch-up: up to 10 missed days are replayed). */
(function(){
const G=()=>window.__G,S=()=>G()&&G().S,fm=n=>G().fm(n),E=s=>G().esc(s),R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
const toast=(t,k)=>G().toast(t,k),show=o=>G().show(o),log=(t,k)=>G().log(t,k);
const mon=()=>new Date((G().now?G().now():Date.now())+3*3600e3).getUTCMonth()+1;

/* 1 — material price index, random walk 0.75..1.45 with news */
const MNEWS={up:['الحديد غلى بالسوق بسبب قلة الاستيراد','السمنت غلى لأن المعامل طفت للصيانة','الطابوق غلى، الكور واكفة من البرد'],dn:['وصلت بواخر حديد للميناء والأسعار نزلت','معامل السمنت زادت الإنتاج والسعر نزل','الطابوق رخص، الكور رجعت تشتغل']};
function mpDay(s){let m=s.mpi||1;const r=R();if(r<.06){const up=R()<.55,ch=.12+R()*.13;m=up?m*(1+ch):m*(1-ch);m=Math.max(.75,Math.min(1.45,m));s.mpi=m;const t=pick(up?MNEWS.up:MNEWS.dn);log(`📰 ${t}: سعر المواد صار ${Math.round(m*100)}%`,up?'r':'g');s.mpN={t,up,m,d:s.day}}else{m+=(1-m)*.06+(R()-.5)*.03;s.mpi=Math.max(.75,Math.min(1.45,m))}}

/* 2 — warranty: projects finished in the last 30 days may come back with a complaint */
let lastIds=null,lastDone=null;
function watch(s){const ids=new Map((s.projects||[]).map(p=>[p.id,p]));if(lastIds&&s.done>lastDone){for(const [id,p] of lastIds)if(!ids.has(id)){const late=p.dl!=null&&s.day>p.dl;(s.wr=s.wr||[]).push({nm:p.nm,cu:p.cu||'صاحب المشروع',d:s.day,q:p.q||'n',ch:!!p.ch,late,v:p.v||0,out:!!p.out});s.wr=s.wr.slice(-12)}}lastIds=new Map([...ids].map(([k,p])=>[k,{id:p.id,nm:p.nm,cu:p.cu,dl:p.dl,q:p.q,ch:p.ch,v:p.v,out:p.out}]));lastDone=s.done}
const DEF=['تسريب مي من السقف','تشقّق بالجدار','الكاشي انقلع','الصبغ بدا يتقشّر','الباب ما يسد زين','بلّوعة مسدودة'];
function wrDay(s){if(!s.wr||!s.wr.length)return null;s.wr=s.wr.filter(w=>s.day-w.d<=30&&!w.x);for(const w of s.wr){const ch=.004+(w.q=='l'?.025:0)+(w.ch?.03:0)+(w.late?.006:0)-(w.q=='h'?.003:0);if(R()<ch){w.x=1;return w}}return null}
function wrAsk(w){const s=S(),c=Math.max(150,Math.round(w.v*.04/50)*50),df=pick(DEF);
 show({t:'📞 شكوى ضمان',b:`${w.cu} اتصل: «بمشروع ${w.nm} طلع ${df}، وانتم سلّمتوه من ${s.day-w.d} يوم».\nإذا صلّحناه ببلاش نحافظ على سمعتنا. إذا رفضنا الناس تحچي علينا.`,o:[[`🔧 نصلّحه ببلاش (${fm(c)})`,()=>{s.money-=c;s.rep=Math.min(100,s.rep+1);log(`🔧 صلّحنا ${df} بمشروع ${w.nm} ببلاش (ضمان) بـ${fm(c)}`,'g');toast('👍 الزبون شكرنا، سمعتنا زينة','g');G().save();G().render()},'g'],['🙅 ما علينا',()=>{s.rep=Math.max(0,s.rep-5);(s.cr=s.cr||[]).unshift({n:w.nm,cu:w.cu,s:1,c:'سلّموا شغل بيه عيب ورفضوا يصلّحوه',d:s.day,w:'رفضنا الضمان'});if(s.cr.length>12)s.cr.length=12;log(`😠 رفضنا نصلّح ${df} بمشروع ${w.nm}، الزبون قيّمنا نجمة وحدة`,'r');G().save();G().render()},'r']]})}

/* 3 — investment building: build it, rent the flats, or sell it */
const INV=[{n:'عمارة شقق صغيرة',f:6,c:45000,d:6,l:4},{n:'عمارة سكنية 8 طوابق',f:16,c:120000,d:10,l:8},{n:'مجمع تجاري',f:24,c:260000,d:14,l:13}];
const rentDay=i=>Math.round(INV[i].c*.0035/10)*10; /* ≈ 1.3× of the cost per year */
function invDay(s){let inc=0;(Array.isArray(s.inv)?s.inv:[]).forEach(b=>{if(b.bd){if(s.day>=b.bd){b.bd=0;b.on=s.day;(s.built=s.built||[]).push(4);log(`🏢 خلصت «${INV[b.i].n}» مالتنا وتأجّرت كل شققها`,'g');toast(`🏢 ${INV[b.i].n} جاهزة وتأجّرت!`,'g')}}else{const r=rentDay(b.i)*(R()<.08?0:1);inc+=r;b.e=(b.e||0)+r}});if(inc){s.money+=inc;G().wkAdd&&G().wkAdd(0)}return inc}
function invBuy(i){const s=S(),x=INV[i];if(s.lvl<x.l){toast(`تحتاج المستوى ${x.l}`,'r');return}if(s.money<x.c){toast('الفلوس ما تكفي','r');return}
 show({t:`🏗️ نبني ${x.n} للاستثمار؟`,b:`تكلّف ${fm(x.c)} وتخلص بعد ${x.d} يوم. بعدها نأجّر الشقق وكل يوم يدخلنا تقريبًا ${fm(rentDay(i))}.\nتكدر تبيعها بأي وقت بـ${fm(Math.round(x.c*1.15))}.`,o:[['🏗️ ابنيها',()=>{s.money-=x.c;(s.inv=Array.isArray(s.inv)?s.inv:[]).push({i,bd:s.day+x.d,id:Date.now()});G().xp(20);log(`🏗️ بدينا نبني «${x.n}» للاستثمار بـ${fm(x.c)}`,'g');G().save();G().render()},'g'],['لا',null,'']]})}
function invSell(id){const s=S(),b=(Array.isArray(s.inv)?s.inv:[]).find(q=>q.id==id);if(!b||b.bd)return;const p=Math.round(INV[b.i].c*1.15);show({t:'💰 تبيع العمارة؟',b:`«${INV[b.i].n}» تنباع بـ${fm(p)} وينقطع الإيجار.`,o:[['💰 بيعها',()=>{s.money+=p;s.inv=s.inv.filter(q=>q!==b);const k=s.built.lastIndexOf(4);if(k>=0)s.built.splice(k,1);log(`💰 بعنا «${INV[b.i].n}» بـ${fm(p)}`,'g');G().save();G().render()},'y'],['لا',null,'']]})}

/* 4 — human staff moments */
const HUM=[{t:'💍 عنده عرس',a:(p)=>`${p.nm} مستحي ويكول: «أستاذ، عرسي الخميس، أحتاج سلفة وكم يوم إجازة».`,c:1500,mood:25},{t:'🏥 أبوه مريض',a:(p)=>`${p.nm} زعلان: «أبوي بالمستشفى ويحتاج عملية، إذا تكدر تسلّفني».`,c:1000,mood:30},{t:'👶 جاه ولد',a:(p)=>`${p.nm} فرحان: «الله رزقني ولد!». الموظفين ينتظرون شنو راح تسوي.`,c:300,mood:20,gift:1},{t:'🏠 بيته غرك',a:(p)=>`${p.nm}: «المطر دخل لبيتنا وخرّب الغرفة، أحتاج مساعدة».`,c:800,mood:25}];
function humDay(s){if(R()>.07||!s.staff||!s.staff.length)return null;const p=pick(s.staff),h=pick(HUM);if(h.t.indexOf('بيته')>=0&&mon()>4&&mon()<10)return null;return {p,h}}
function humAsk(x){const s=S(),p=x.p,h=x.h,c=Math.round(h.c*(1+s.lvl*.08)/50)*50;
 show({t:h.t,b:h.a(p)+`\n${h.gift?'هدية صغيرة':'مساعدة'} ${fm(c)} ${h.gift?'تفرّحه وتفرّح الكل':'تخلّيه يحب الشركة ويشتغل من قلب'}.`,o:[[h.gift?`🎁 انطيه هدية (${fm(c)})`:`💵 ساعده (${fm(c)})`,()=>{s.money-=c;p.mood=Math.min(100,(p.mood||60)+h.mood);p.loy=(p.loy||0)+1;if(h.gift)s.staff.forEach(q=>{if(q!==p)q.mood=Math.min(100,(q.mood||60)+4)});log(`${h.t}: ساعدنا ${p.nm} بـ${fm(c)}، صار يحب الشركة أكثر`,'g');G().save();G().render()},'g'],['🙅 ما أكدر هسه',()=>{p.mood=Math.max(0,(p.mood||60)-20);log(`${h.t}: ${p.nm} طلب مساعدة وما ساعدناه، زعلان`,'r');G().save();G().render()},'r']]})}

/* 5 — deputy manager: an engineer (level ≥ 3) runs things while the boss is out */
const dep=()=>{const s=S();if(!s||s.dep==null)return null;const p=(s.staff||[]).find(q=>q.id===s.dep&&q.role=='eng');if(!p){s.dep=null;return null}return p};
function depSet(id){const s=S();if(id==null){s.dep=null;toast('شلت النائب');G().save();G().render();return}const p=s.staff.find(q=>q.id==id);if(!p)return;s.dep=p.id;p.bump=Math.max(p.bump||0,.4);log(`🧑‍💼 صار ${p.nm} نائب المدير وراتبه زاد 40%`,'g');toast(`🧑‍💼 ${p.nm} صار نائبك: لمن تطلع الشغل ما يوكف`,'g');G().save();G().render()}

/* 6 — national power cuts */
function powDay(s){const ch=(mon()>=6&&mon()<=9)?.14:.05;if(R()>ch||!(s.projects||[]).length)return null;if(s.gen){const f=60+s.lvl*15;s.money-=f;log(`⚡ الوطنية طفت، شغّلنا المولدة (كاز ${fm(f)})`,'n');return null}return 1}
function powAsk(){const s=S(),c=3000+s.lvl*200;show({t:'⚡ الوطنية طفت!',b:'الكهرباء انقطعت عن الموقع والمكاتب: الخبّاطات واكفة والحاسبات طافية. بلا مولدة الشغل اليوم يوكف.',o:[[`🔌 اشتري مولدة (${fm(c)})`,()=>{if(s.money<c){toast('الفلوس ما تكفي','r');s.rain=1;return}s.money-=c;s.gen=1;log(`🔌 اشترينا مولدة ${fm(c)}، بعد الانقطاع ما يوكّف شغلنا`,'g');G().save();G().render()},'g'],['😩 نوكف اليوم',()=>{s.rain=1;log('⚡ الوطنية طفت ووكف الشغل اليوم','r');G().save()},'r']]})}

/* 7 — Muharram (1–10) and Arbaeen (Safar 10–20): a service موكب */
function hijri(){try{const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',day:'numeric',timeZone:'Asia/Baghdad'}).formatToParts(new Date(G().now?G().now():Date.now()));const m=+p.find(x=>x.type=='month').value,d=+p.find(x=>x.type=='day').value;return {m,d}}catch(e){return null}}
function mwkDay(s){const h=hijri();if(!h)return null;let k=null;if(h.m==1&&h.d<=10)k='m';else if(h.m==2&&h.d>=10&&h.d<=20)k='a';if(!k)return null;const y=new Date().getUTCFullYear()+k;if((s.mwk||'')===y)return null;s.mwk=y;return k}
function mwkAsk(k){const s=S(),c=1500+s.lvl*250;show({t:k=='m'?'🏴 أيام محرّم الحرام':'🚶 زيارة الأربعين',b:k=='m'?'هاي أيام عاشوراء، المواكب بكل منطقة والشغل يخف. الموظفين يريدون الشركة تنصب موكب خدمة للمعزّين.':'الزوّار ماشين على الطريق للأربعين. أهل المنطقة ينصبون مواكب ويخدمون الزوّار.',o:[[`🏴 ننصب موكب خدمة (${fm(c)})`,()=>{s.money-=c;s.rep=Math.min(100,s.rep+6);s.staff.forEach(p=>p.mood=Math.min(100,(p.mood||60)+10));G().xp(10);log(k=='m'?`🏴 نصبنا موكب خدمة بمحرّم بـ${fm(c)}، أهل المنطقة دعولنا`:`🚶 نصبنا موكب لخدمة زوّار الأربعين بـ${fm(c)}`,'g');toast('🤲 تقبّل الله، السمعة ارتفعت','g');G().save();G().render()},'g'],['بعدين',null,'']]})}

/* 8 — legendary projects from level 15 */
const LEG=[{n:'جسر كبير على شط العرب',ji:6,v:420000,w:2200},{n:'مستشفى المحافظة الكبير',ji:5,v:330000,w:1700},{n:'جامع كبير بقبّة ومنارتين',ji:3,v:260000,w:1300},{n:'ملعب المحافظة الدولي',ji:7,v:380000,w:2000}];
function legDay(s){if(s.lvl<15||(s.legD||0)>s.day||(s.projects||[]).some(p=>p.leg))return null;s.legD=s.day+20;if(R()>.5)return null;return pick(LEG.filter(x=>!(s.legDone||[]).includes(x.n)))||null}
function legAsk(x){const s=S();show({t:'🏆 مشروع تاريخي!',b:`المحافظة تريد «${x.n}» وما تثق إلا بالشركات الكبيرة. قيمته ${fm(x.v)} واسمه يبقى بالمدينة سنين.`,o:[['🏆 نقبله',()=>{const g=G(),f={id:s.nid++,ji:x.ji,nm:'🏆 '+x.n,w:x.w,d:0,v:x.v,days:Math.round(x.w/((4+s.lvl*.8)*g.SPD))+6,exp:s.day,crew:0,leg:1};f.dl=s.day+f.days;s.projects.push(f);f.pd=0;g.payIn(f,.3,'مقدّمة المحافظة');g.xp(60);s.rep=Math.min(100,s.rep+5);log(`🏆 قبلنا المشروع التاريخي «${x.n}»`,'g');g.save();g.render();setTimeout(()=>{g.matQ(f);g.eqQ(f)},400)},'g'],['مو هسه',null,'']]})}

/* daily driver */
let qd=[];
function daily(s){mpDay(s);const w=wrDay(s);if(w)qd.push(()=>wrAsk(w));invDay(s);const h=humDay(s);if(h)qd.push(()=>humAsk(h));if(powDay(s))qd.push(powAsk);const m=mwkDay(s);if(m)qd.push(()=>mwkAsk(m));const l=legDay(s);if(l)qd.push(()=>legAsk(l));if(s.mpN&&s.mpN.d===s.day&&Math.abs(s.mpN.m-1)>.15)qd.push(()=>show({t:s.mpN.up?'📈 أسعار المواد غلت':'📉 أسعار المواد رخصت',b:`${s.mpN.t}.\nسعر الوحدة صار ${fm(G().S?Math.round(50*s.mpi):0)} تقريبًا. ${s.mpN.up?'إذا عندك مواد بالمخزن ربحت، وإذا ما عندك اشتري على قد حاجتك.':'هسه وقت تشتري وتخزّن!'}`,o:[['📦 المخزن',()=>G().setTab('co'),'y'],['تمام',null,'']]}))}
function loop(){const s=S();if(!s||!s.name||s.over)return;watch(s);if(s.zd==null){s.zd=s.day;s.mpi=s.mpi||1;return}if(s.day>s.zd){const n=Math.min(10,s.day-s.zd);s.zd=s.day;if(!s.job)for(let i=0;i<n;i++)daily(s);qd=qd.slice(-3)}
 if(qd.length&&!G().modal&&!document.hidden){const f=qd.shift();try{f()}catch(e){}}}
setInterval(()=>{try{loop()}catch(e){}},2500);

function card(){const s=S();if(!s)return '';const dp=dep(),en=(s.staff||[]).filter(p=>p.role=='eng'&&p.lv>=3);let o=`<div class="card"><h3>🧑‍💼 نائب المدير</h3><p class="note">مهندس شاطر أو خبير يدير الشركة لمن تطلع: الموظفين ما يتكاسلون، والمواقع برّه تصبر 6 أيام بلا زيارة. راتبه يزيد 40%.</p>`;
 o+=dp?`<div class="row">النائب<b>${E(dp.nm)} · مهندس</b></div><div class="acts"><button class="btn" data-zy="dep" data-id="">شيله من النيابة</button></div>`:en.length?`<div class="acts">${en.map(p=>`<button class="btn y" data-zy="dep" data-id="${p.id}">🧑‍💼 ${E(p.nm)}</button>`).join('')}</div>`:'<p class="note">ما عندك مهندس شاطر (مستوى 3 أو أكثر). درّب مهندس أو وظّف واحد.</p>';o+='</div>';
 o+=`<div class="card"><h3>📈 سعر المواد اليوم: ${Math.round((s.mpi||1)*100)}%</h3><p class="note">الأسعار تتغيّر كل يوم حسب السوق والأخبار. اشتري وخزّن وقت الرخص.${s.gen?' 🔌 عندك مولدة: انقطاع الوطنية ما يوكّف الشغل.':''}</p></div>`;
 o+=`<div class="card"><h3>🏢 عقارات للاستثمار</h3><p class="note">ابني عمارة إلك وأجّر شققها: دخل كل يوم حتى لو ماكو مشاريع.</p>${(Array.isArray(s.inv)?s.inv:[]).map(b=>`<div class="row">${E(INV[b.i].n)}<b>${b.bd?`🏗️ تخلص بعد ${b.bd-s.day} يوم`:`💵 ${fm(rentDay(b.i))} باليوم · دخّلت ${fm(b.e||0)}`}</b></div>${b.bd?'':`<div class="acts"><button class="btn" data-zy="sell" data-id="${b.id}">💰 بيعها (${fm(Math.round(INV[b.i].c*1.15))})</button></div>`}`).join('')}<div class="acts">${INV.map((x,i)=>`<button class="btn ${s.lvl>=x.l?'g':''}" data-zy="inv" data-i="${i}" ${s.lvl>=x.l?'':'disabled'}>${s.lvl>=x.l?`🏗️ ${x.n} (${fm(x.c)})`:`🔒 ${x.n}: المستوى ${x.l}`}</button>`).join('')}</div></div>`;
 return o}
document.addEventListener('click',e=>{const b=e.target.closest('[data-zy]');if(!b)return;e.preventDefault();const a=b.dataset.zy;if(a=='dep')depSet(b.dataset.id===''?null:+b.dataset.id);else if(a=='inv')invBuy(+b.dataset.i);else if(a=='sell')invSell(+b.dataset.id)});
window.ZYD={mf:()=>{const s=S();return s&&s.mpi?s.mpi:1},dep:()=>!!dep(),card,_daily:()=>daily(S()),_q:()=>qd,wrAsk,humAsk,powAsk,mwkAsk,legAsk,hijri,LEG,INV};
})();
