/* v115 «الجيران» (owner: «كلهم اعملهم»):
   🔥 مهمات أيام ورا بعض (S.msSt {n,d}) — كل 7 أيام جائزة. game.js msHit calls JR.allDone().
   👑 جائزة بطل القضاء: last week = S.wkP {id,e,n} (kept from S.wk), award once (S.wkW = week id), title S.ttl = week id
      → crown on the building sign (world.js) for the whole next week. Published as sn.wkp / sn.ttl.
   ☀️ خبر الصبح: compares the district list with the copy in localStorage mq-nb-<uid> (every ≥ 6 h).
   📢 طلبات المواد: S.req [{id,q,p,t}] published as sn.req; a neighbour gives → deal rqGive → requester pays (rqPay)
      or returns (rqBack). Giver keeps S.rqG records; money only moves against a matching record.
   👷 المفلس عند جار حقيقي: S.job.u = the real company uid (game.js goBroke) → jbAsk; boss accepts → staff
      {rl:uid} engineer (jbOk), refuses (jbNo), fires (jbFire, detected when the rl staff disappears), worker
      reopens (jbBye). Worker side only trusts messages from S.job.u.
   Deal messages arrive through SQ.on (wrapped here). */
(function(){
const G=()=>window.__G,S=()=>G()&&G().S,E=s=>G().esc(s),fm=n=>G().fm(n),toast=(t,k)=>G().toast(t,k),log=(t,k)=>G().log(t,k);
const wk=()=>Math.floor((Date.now()/864e5+5)/7);
const on=()=>!!(window.ON&&ON.uid&&ON.uid()&&ON.send);
const others=()=>(window.ON&&ON.dist)?ON.dist():[];
const snap=x=>{if(x._s)return x._s;try{x._s=JSON.parse(x.s||'{}')}catch(e){x._s={}}return x._s};
const send=(u,k,d)=>ON.send(u,k,d);
const save=()=>{G().save();if(window.ON&&ON.pubNow)ON.pubNow();G().render()};
const r50=v=>Math.round(v/50)*50;
const RIVN=[T('شركة الرافدين للمقاولات','Al-Rafidain Contracting'),T('شركة بابل الهندسية','Babylon Engineering'),T('مجموعة دجلة للإعمار','Tigris Building Group'),T('شركة الفرات الذهبي','Golden Euphrates Co.')];
const BSN=[T('أبو حيدر','Abu Haider'),T('أبو علي','Abu Ali'),T('أبو مصطفى','Abu Mustafa'),T('أبو جاسم','Abu Jasim'),T('أبو كرار','Abu Karrar')];

/* 🔥 streak */
function allDone(){const s=S();if(!s)return;const st=s.msSt||{n:0,d:-9};if(st.d===s.day)return;st.n=st.d===s.day-1?st.n+1:1;st.d=s.day;s.msSt=st;
if(st.n%7===0){const r=r50(1500+s.lvl*400);s.money+=r;G().xp(40);log(T(`🔥 أنهيت كل المهمات ${st.n} أيام متتالية! جائزة ${fm(r)}`,`🔥 You finished all tasks ${st.n} days in a row! Prize ${fm(r)}`),'g');
G().show({t:T('🔥 أسبوع كامل!','🔥 A full week!'),b:T(`أنهيت مهمات ${st.n} أيام متتالية، وهذه جائزة ${fm(r)} وخبرة إضافية.\nاستمر، فلك جائزة كل 7 أيام.`,`You finished your tasks ${st.n} days in a row. Here is a prize of ${fm(r)} and extra XP.\nKeep going: there is a prize every 7 days.`),o:[[T('شكرًا','Thanks'),null,'g']]})}}
function stk(){const s=S();if(!s||!s.msSt)return '';const st=s.msSt,live=st.d===s.day||st.d===s.day-1;if(!live||!st.n)return '';const left=7-st.n%7;
return `<p class="note">${T(`🔥 أنهيت كل المهمات ${st.n} ${st.n<=10&&st.n>2?'أيام':'يوم'} متتالية. ${left===7?'':`بقي ${left} ${left>2?'أيام':left==2?'يومان':'يوم'} على جائزة الأسبوع الكامل.`}`,`🔥 You finished all tasks ${st.n} ${st.n==1?'day':'days'} in a row. ${left===7?'':`${left} ${left==1?'day':'days'} left to the full-week prize.`}`)}</p>`}

/* 👑 weekly champion */
function wkKeep(){const s=S();if(!s||!s.wk)return;const id=wk();if(s.wk.id===id)s.wkH={id,e:Math.round(s.wk.e),n:s.wk.n};
const last=(s.wk.id===id-1)?{id:id-1,e:Math.round(s.wk.e),n:s.wk.n}:(s.wkH&&s.wkH.id===id-1)?s.wkH:null;if(last&&(!s.wkP||s.wkP.id!==last.id||last.e>s.wkP.e))s.wkP=last}
const lastOf=(x,lid)=>{const n=snap(x),a=(n.wkp&&n.wkp[0]===lid)?n.wkp:(n.wk&&n.wk[0]===lid)?n.wk:null;return a?{e:a[1]||0,n:a[2]||0}:{e:0,n:0}};
function wkAward(){const s=S(),lid=wk()-1;if(!s||s.job||!on()||!ON.listT||!ON.listT()||G().modal)return;if(s.wkW===lid)return;
const me=s.wkP&&s.wkP.id===lid?s.wkP:null;const L=others();s.wkW=lid;if(!me||!(me.e>0)||!L.length)return;
const best=L.reduce((a,x)=>Math.max(a,lastOf(x,lid).e),0);if(me.e<=best)return;
const r=r50(3000+s.lvl*700);s.money+=r;s.ttl=lid;G().xp(60);s.rep=Math.min(100,s.rep+3);
log(T(`👑 أصبحنا بطل القضاء للأسبوع الماضي! جائزة ${fm(r)}، ويظهر التاج على بنايتنا هذا الأسبوع`,`👑 We are last week's district champion! Prize ${fm(r)}, and the crown shows on our building this week`),'g');
G().show({t:T('👑 أنت بطل القضاء!','👑 You are the district champion!'),b:T(`شركتك ربحت من مشاريعها في الأسبوع الماضي أكثر من كل شركات القضاء (${fm(me.e)}).\nجائزتك ${fm(r)}، ويظهر لقب «مقاول القضاء» 👑 على اسم بنايتك في الشارع طوال هذا الأسبوع ليراه الجميع.`,`Last week your company earned more from projects than every company in the district (${fm(me.e)}).\nYour prize is ${fm(r)}, and the 👑 crown shows on your building's name all this week for everyone to see.`),o:[[T('🎉 الحمد لله','🎉 Great!'),null,'g']]});save()}
function champ(){const lid=wk()-1,s=S();let b=null;others().forEach(x=>{const n=snap(x);if(n.ttl===lid)b={n:x.n,b:x.b}});if(s&&s.ttl===lid)b={n:s.name,b:s.boss,me:1};return b}

/* ☀️ morning news */
let nwT=0;
function news(){const s=S();if(!s||!on()||!ON.listT||!ON.listT()||G().modal||Date.now()-nwT<1e4)return;nwT=Date.now();
const K='mq-nb-'+ON.uid(),now=Date.now();let old=null;try{old=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
if(old&&now-old.t<6*36e5)return;
const L=others(),cur={};L.forEach(x=>{const n=snap(x);cur[x.u]={l:x.l|0,bl:x.bl|0,j:x.j?1:0,d:(n.built||[]).length}});
const N=[];if(old&&old.c){L.forEach(x=>{const o=old.c[x.u],c=cur[x.u],nm=`«${x.n||'شركة'}»`;if(!o){N.push(`🆕 افتُتحت شركة جديدة في القضاء: ${nm} ${x.sx=='f'?'للمديرة':'للمدير'} ${x.b||''}`);return}
if(!o.j&&c.j)N.push(`💥 أفلست ${nm}، وأصبح ${x.b||'مديرها'} يعمل موظفًا`);else if(o.j&&!c.j)N.push(`🔁 أعاد ${x.b||'مديرها'} افتتاح ${nm} من جديد`);
if(c.l>o.l)N.push(`⬆️ وصلت ${nm} إلى المستوى ${c.l}`);if(c.bl>o.bl)N.push(`🏢 انتقلت ${nm} إلى بناية أكبر`);if(c.d>o.d)N.push(`🏗️ أنهت ${nm} ${c.d-o.d==1?'مشروعًا':(c.d-o.d)+' مشاريع'}`)});
const ch=champ();if(ch&&(!old.ch||old.ch!==wk()))N.unshift(ch.me?'👑 أنت بطل القضاء هذا الأسبوع!':`👑 بطل القضاء هذا الأسبوع: «${ch.n}» (${ch.b||''})`);
const rq=L.filter(x=>(snap(x).req||[]).length).length;if(rq)N.push(`📢 ${rq==1?'شركة واحدة تحتاج':rq+' شركات تحتاج'} مواد من جيرانها، انظر «🏙️ القضاء»`)}
localStorage.setItem(K,JSON.stringify({t:now,c:cur,ch:(old&&old.ch)||(champ()?wk():0)}));
if(N.length)G().show({t:'☀️ أخبار القضاء',b:`صباح الخير ${S().sex=='f'?'يا مديرة':'يا مدير'} ${S().boss||''}، هذا ما حدث في قضائك:`,html:'<div style="margin:6px 0 4px">'+N.slice(0,9).map(x=>`<div style="padding:7px 9px;margin:5px 0;border-radius:10px;background:rgba(127,127,127,.12)">${E(x)}</div>`).join('')+'</div>',o:[['🏙️ اعرض القضاء',()=>{const b=document.querySelector('[data-t="dist"]');if(b)b.click()},'g'],['حسنًا',null,'']]})}

/* 📢 material requests */
const rqP=()=>Math.max(1,Math.round(G().matP()*1.2*10)/10);
function rqPost(q){const s=S(),p=rqP();if((s.req||[]).length){toast('لديك طلب مفتوح','r');return}s.req=[{id:Date.now()%1e9,q,p,t:Date.now()}];log(`📢 طلبنا من الجيران ${q} وحدة مواد بسعر ${fm(p)} للوحدة`,'n');toast('📢 أُرسل طلبك إلى شركات القضاء','g');save()}
function rqAsk(){const p=rqP();G().show({t:'📢 اطلب مواد من الجيران',b:`يصل طلبك إلى كل شركات قضائك. من لديه مواد زائدة يرسلها إليك، وتدفع له ${fm(p)} للوحدة (أغلى قليلًا من المخزن حتى يكون مربحًا له).\nلا يُخصم المال منك إلا عندما تصلك المواد.\nكم تحتاج؟`,o:[['20 وحدة',()=>rqPost(20),'g'],['50 وحدة',()=>rqPost(50),'g'],['100 وحدة',()=>rqPost(100),'g'],['رجوع',null,'']]})}
function rqGive(u,rid){const x=others().find(o=>o.u===u),s=S();if(!x)return;const r=(snap(x).req||[]).find(o=>o.id==rid);if(!r)return;
if(s.mats<r.q){toast(`ليس لديك ${r.q} وحدة في المخزن`,'r');return}const amt=Math.round(r.q*r.p);
G().show({t:'✅ هل ترسل مواد لجارك؟',b:`سترسل ${r.q} وحدة مواد إلى «${x.n}»، ويدفعون لك ${fm(amt)} عندما تصلهم.`,o:[['✅ أرسِلها',()=>{s.mats-=r.q;s.rqG=(s.rqG||[]).filter(g=>Date.now()-g.t<7*864e5);s.rqG.push({u,rid:r.id,q:r.q,amt,t:Date.now()});
send(u,'rqGive',{rid:r.id,q:r.q});log(`🚚 أرسلنا ${r.q} وحدة مواد إلى «${x.n}» وننتظر ${fm(amt)}`,'n');toast('🚚 أُرسلت المواد','g');save()},'g'],['لا',null,'']]})}

/* 👷 bankrupt player works for a real neighbour */
function jobTick(){const s=S();if(!s||!s.job||!on())return;const j=s.job;
if(j.u&&!j.ap){j.ap=Date.now();j.st='w';send(j.u,'jbAsk',{lv:j.lv,sx:s.sex||'m',co:s.name||''});G().save()}}
function reassign(why){const s=S(),j=s.job;if(!j)return;j.tr=(j.tr||[]).concat(j.u?[j.u]:[]);const c=others().filter(x=>!x.j&&x.n&&x.b&&j.tr.indexOf(x.u)<0);const rc=c.length?c[Math.floor(Math.random()*c.length)]:null;
j.co=rc?rc.n:RIVN[Math.floor(Math.random()*RIVN.length)];j.bs=rc?rc.b:BSN[Math.floor(Math.random()*BSN.length)];j.u=rc?rc.u:null;j.ap=0;j.st='';if(j.w0){j.w=j.w0;j.w0=0}
log(`${why}، فذهبت لتعمل في «${j.co}» عند ${j.bs}`,'r');G().show({t:'👷 عمل جديد',b:`${why}.\nالآن ستعمل في «${j.co}» عند ${j.bs}. المال الذي جمعته باقٍ معك.`,o:[['حسنًا',null,'y']]});save()}
function jobNote(){const s=S(),j=s&&s.job;if(!j||!j.u)return '';return `<div class="row">الشركة<b>${j.st=='ok'?'🤝 شركة لاعب حقيقي من قضائك':'⏳ أرسلت لهم طلبًا، بانتظار رد المدير'}</b></div>`}
function bossAsk(v,d){const s=S();if(s.job)return send(v.f,'jbNo',{});if(s.staff.some(p=>p.rl===v.f))return send(v.f,'jbOk',{});
const lv=Math.min(4,Math.max(1,Math.ceil((d.lv|0)/5))),f=d.sx=='f',LVN=['','ضعيف','متوسط','ماهر','خبير'];
G().show({t:'👷 مدير مفلس يريد العمل عندك',b:`${v.fb||'لاعب'} ${f?'كانت مديرة':'كان مدير'} «${d.co||v.fn||'شركة'}» في المستوى ${d.lv|0}، ثم ${f?'أفلست شركتها':'أفلست شركته'}.\n${f?'تريد':'يريد'} أن ${f?'تعمل':'يعمل'} عندك ${f?'مهندسة':'مهندسًا'} ${LVN[lv]} براتب المهندس العادي.\nهذا لاعب حقيقي من قضائك: ${f?'ستجمع':'سيجمع'} المال عندك حتى ${f?'تعيد فتح شركتها':'يعيد فتح شركته'}.`,
o:[['🤝 أقبله',()=>{if(!G().room('eng')){toast('ليس لديك مكتب فارغ لمهندس، وسّع البناية أولًا','r');send(v.f,'jbNo',{});return}
const H=f?['#1d2a44','#6b2f4a','#2e5e4e','#3a3a3a']:['#2b1d14','#4a2e1a','#111','#1d1d2b'];s.staff.push({id:s.nid++,nm:v.fb||'مهندس',f,role:'eng',lv,mood:80,sick:0,fl:0,h:H[Math.floor(Math.random()*H.length)],bump:0,rl:v.f});
send(v.f,'jbOk',{});log(`🤝 وظّفنا ${v.fb||''} (${f?'مديرة':'مدير'} «${d.co||v.fn}» المفلسة) ${f?'مهندسة':'مهندسًا'} ${LVN[lv]}`,'g');save()},'g'],['لا، لا أحتاج',()=>send(v.f,'jbNo',{}),'']]})}
function rlWatch(){const s=S();if(!s||!on())return;const cur=(s.staff||[]).filter(p=>p.rl).map(p=>p.rl),prev=s.rlP||[];
prev.filter(u=>cur.indexOf(u)<0).forEach(u=>{if(!(s.rlB||[]).includes(u))send(u,'jbFire',{})});s.rlB=[];s.rlP=cur}

/* deal messages */
function onMsg(v){const s=S();if(!s||!v||!v.f)return false;let d={};try{d=JSON.parse(v.d||'{}')}catch(e){}const k=v.k,j=s.job,nm=v.fn||'شركة';
if(k==='rqGive'){const r=(s.req||[]).find(o=>o.id==d.rid&&o.q==d.q);if(!r){send(v.f,'rqBack',{rid:d.rid});return true}
s.req=(s.req||[]).filter(o=>o!==r);s.mats+=r.q;const amt=Math.round(r.q*r.p);s.money-=amt;send(v.f,'rqPay',{rid:r.id,amt});
log(`📦 وصلتنا ${r.q} وحدة مواد من «${nm}» ودفعنا لهم ${fm(amt)}`,'g');toast(`📦 وصلتك ${r.q} وحدة من «${nm}»`,'g');save();return true}
if(k==='rqPay'||k==='rqBack'){const g=(s.rqG||[]).find(o=>o.u===v.f&&o.rid==d.rid&&!o.pd);if(!g)return true;g.pd=1;
if(k==='rqPay'){const a=Math.min(+d.amt||0,g.amt);s.money+=a;log(`💵 دفعت لنا «${nm}» ${fm(a)} عن ${g.q} وحدة مواد أرسلناها`,'g');toast(`💵 وصلتك ${fm(a)} من «${nm}»`,'g')}
else{s.mats+=g.q;log(`↩️ عادت ${g.q} وحدة مواد من «${nm}» (حصلوا على المواد من غيرنا)`,'n')}s.rqG=s.rqG.filter(o=>o!==g);save();return true}
if(k==='jbAsk'){bossAsk(v,d);return true}
if(k==='jbBye'){const p=s.staff.find(x=>x.rl===v.f);if(p){s.staff=s.staff.filter(x=>x!==p);s.rlB=(s.rlB||[]).concat([v.f]);log(`🔁 جمع ${p.nm} ماله وأعاد فتح شركته، وترك العمل عندنا`,'n');save()}return true}
if(k==='jbOk'||k==='jbNo'||k==='jbFire'){if(!j||j.u!==v.f)return true;
if(k==='jbOk'){if(j.st!=='ok'){j.st='ok';j.w0=j.w;j.w=Math.round(j.w*1.25);log(`🤝 قبلك ${v.fb||j.bs} للعمل في شركته «${nm}»، وأصبح أجرك ${fm(j.w)} في اليوم`,'g');G().show({t:'🤝 تم قبولك!',b:`أصبح ${v.fb||j.bs} مديرك الحقيقي في «${nm}». ستعمل عنده مهندسًا، وأجرك ${fm(j.w)} في اليوم.\nاجمع مالك ثم أعد فتح شركتك.`,o:[['هيا',null,'g']]});save()}}
else reassign(k==='jbNo'?`لم يقبلك ${v.fb||j.bs} في شركته`:`فصلك ${v.fb||j.bs} من «${nm}»`);return true}
return false}
function wrap(){if(!window.SQ||SQ._jr)return;const o=SQ.on;SQ.on=v=>{if(!onMsg(v))o(v)};SQ._jr=1}

/* district tab card */
function card(){const s=S();if(!s||!on())return '';const ch=champ(),L=others();let o=`<div class="card jrc"><h3>📢 طلبات المواد بين الجيران</h3>`;
if(ch)o+=`<p class="note">👑 بطل القضاء هذا الأسبوع: <b>${E(ch.n)}</b>${ch.me?' (شركتك)':''} — ربح أكثر في الأسبوع الماضي.</p>`;
const mine=(s.req||[])[0];o+=mine?`<div class="row">طلبك<b>${mine.q} وحدة مواد بسعر ${fm(mine.p)} للوحدة — بالانتظار</b></div><div class="acts"><button class="btn" data-jr="rqx">❌ ألغِ طلبي</button></div>`:`<div class="acts"><button class="btn g" data-jr="rq">📢 اطلب مواد من الجيران</button></div>`;
const R=[];L.forEach(x=>(snap(x).req||[]).forEach(r=>R.push([x,r])));
o+=R.length?R.map(([x,r])=>`<div class="row">«${E(x.n)}» تحتاج ${r.q} وحدة<b>تدفع ${fm(Math.round(r.q*r.p))} <button class="btn g" data-jr="give" data-u="${E(x.u)}" data-r="${r.id}" ${s.mats>=r.q&&!s.job?'':'disabled'}>✅ أرسِل لهم</button></b></div>`).join(''):'<p class="note">لا توجد طلبات من الجيران الآن.</p>';
return o+`<p class="note">لديك ${Math.floor(s.mats)} وحدة في المخزن.</p></div>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-jr]');if(!t)return;const a=t.dataset.jr,s=S();
if(a=='rq')rqAsk();else if(a=='rqx'){s.req=[];log('❌ ألغينا طلب المواد من الجيران','n');save()}else if(a=='give')rqGive(t.dataset.u,t.dataset.r)});

function pub(sn,s){if(s.wkP)sn.wkp=[s.wkP.id,s.wkP.e,s.wkP.n];if(s.ttl)sn.ttl=s.ttl;if(s.req&&s.req.length)sn.req=s.req.map(r=>({id:r.id,q:r.q,p:r.p}))}

setInterval(()=>{if(!S())return;wrap();wkKeep();if(document.hidden)return;try{jobTick();rlWatch();wkAward();news()}catch(e){}},5000);
window.JR={allDone,stk,card,jobNote,pub,champ,onMsg,_news:news,_award:wkAward};
})();
