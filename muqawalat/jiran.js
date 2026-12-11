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
const RIVN=['شركة الرافدين للمقاولات','شركة بابل الهندسية','مجموعة دجلة للإعمار','شركة الفرات الذهبي'];
const BSN=['أبو حيدر','أبو علي','أبو مصطفى','أبو جاسم','أبو كرار'];

/* 🔥 streak */
function allDone(){const s=S();if(!s)return;const st=s.msSt||{n:0,d:-9};if(st.d===s.day)return;st.n=st.d===s.day-1?st.n+1:1;st.d=s.day;s.msSt=st;
if(st.n%7===0){const r=r50(1500+s.lvl*400);s.money+=r;G().xp(40);log(`🔥 ${st.n} أيام ورا بعض خلّصت كل المهمات! جائزة ${fm(r)}`,'g');
G().show({t:'🔥 أسبوع كامل!',b:`خلّصت مهمات ${st.n} أيام ورا بعض، وهاي جائزة ${fm(r)} وخبرة زايدة.\nكمّل، كل 7 أيام إلك جائزة.`,o:[['تسلم',null,'g']]})}}
function stk(){const s=S();if(!s||!s.msSt)return '';const st=s.msSt,live=st.d===s.day||st.d===s.day-1;if(!live||!st.n)return '';const left=7-st.n%7;
return `<p class="note">🔥 صار لك ${st.n} ${st.n<=10&&st.n>2?'أيام':'يوم'} ورا بعض تخلّص كل المهمات. ${left===7?'':`باقي ${left} ${left>2?'أيام':left==2?'يومين':'يوم'} على جائزة الأسبوع الكامل.`}</p>`}

/* 👑 weekly champion */
function wkKeep(){const s=S();if(!s||!s.wk)return;const id=wk();if(s.wk.id===id)s.wkH={id,e:Math.round(s.wk.e),n:s.wk.n};
const last=(s.wk.id===id-1)?{id:id-1,e:Math.round(s.wk.e),n:s.wk.n}:(s.wkH&&s.wkH.id===id-1)?s.wkH:null;if(last&&(!s.wkP||s.wkP.id!==last.id||last.e>s.wkP.e))s.wkP=last}
const lastOf=(x,lid)=>{const n=snap(x),a=(n.wkp&&n.wkp[0]===lid)?n.wkp:(n.wk&&n.wk[0]===lid)?n.wk:null;return a?{e:a[1]||0,n:a[2]||0}:{e:0,n:0}};
function wkAward(){const s=S(),lid=wk()-1;if(!s||s.job||!on()||!ON.listT||!ON.listT()||G().modal)return;if(s.wkW===lid)return;
const me=s.wkP&&s.wkP.id===lid?s.wkP:null;const L=others();s.wkW=lid;if(!me||!(me.e>0)||!L.length)return;
const best=L.reduce((a,x)=>Math.max(a,lastOf(x,lid).e),0);if(me.e<=best)return;
const r=r50(3000+s.lvl*700);s.money+=r;s.ttl=lid;G().xp(60);s.rep=Math.min(100,s.rep+3);
log(`👑 صرنا بطل القضاء للأسبوع الماضي! جائزة ${fm(r)}، والتاج يطلع على بنايتنا هذا الأسبوع`,'g');
G().show({t:'👑 إنت بطل القضاء!',b:`شركتك استلمت أكثر فلوس من مشاريعها بالأسبوع الماضي بين كل شركات القضاء (${fm(me.e)}).\nجائزتك ${fm(r)}، ولقب «مقاول القضاء» 👑 يطلع على اسم بنايتك بالشارع طول هذا الأسبوع، والكل يشوفه.`,o:[['🎉 الحمد لله',null,'g']]});save()}
function champ(){const lid=wk()-1,s=S();let b=null;others().forEach(x=>{const n=snap(x);if(n.ttl===lid)b={n:x.n,b:x.b}});if(s&&s.ttl===lid)b={n:s.name,b:s.boss,me:1};return b}

/* ☀️ morning news */
let nwT=0;
function news(){const s=S();if(!s||!on()||!ON.listT||!ON.listT()||G().modal||Date.now()-nwT<1e4)return;nwT=Date.now();
const K='mq-nb-'+ON.uid(),now=Date.now();let old=null;try{old=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
if(old&&now-old.t<6*36e5)return;
const L=others(),cur={};L.forEach(x=>{const n=snap(x);cur[x.u]={l:x.l|0,bl:x.bl|0,j:x.j?1:0,d:(n.built||[]).length}});
const N=[];if(old&&old.c){L.forEach(x=>{const o=old.c[x.u],c=cur[x.u],nm=`«${x.n||'شركة'}»`;if(!o){N.push(`🆕 شركة جديدة فتحت بالقضاء: ${nm} ${x.sx=='f'?'للمديرة':'للمدير'} ${x.b||''}`);return}
if(!o.j&&c.j)N.push(`💥 ${nm} أفلست، و${x.b||'مديرها'} صار يشتغل عامل`);else if(o.j&&!c.j)N.push(`🔁 ${x.b||'مديرها'} رجع فتح ${nm} من جديد`);
if(c.l>o.l)N.push(`⬆️ ${nm} صعدت للمستوى ${c.l}`);if(c.bl>o.bl)N.push(`🏢 ${nm} انتقلت لبناية أكبر`);if(c.d>o.d)N.push(`🏗️ ${nm} خلّصت ${c.d-o.d==1?'مشروع':(c.d-o.d)+' مشاريع'}`)});
const ch=champ();if(ch&&(!old.ch||old.ch!==wk()))N.unshift(ch.me?'👑 إنت بطل القضاء هذا الأسبوع!':`👑 بطل القضاء هذا الأسبوع: «${ch.n}» (${ch.b||''})`);
const rq=L.filter(x=>(snap(x).req||[]).length).length;if(rq)N.push(`📢 ${rq==1?'شركة وحدة تحتاج':rq+' شركات تحتاج'} مواد من جيرانها، شوف «🏙️ القضاء»`)}
localStorage.setItem(K,JSON.stringify({t:now,c:cur,ch:(old&&old.ch)||(champ()?wk():0)}));
if(N.length)G().show({t:'☀️ أخبار القضاء',b:`صباح الخير ${S().sex=='f'?'يا مديرة':'يا مدير'} ${S().boss||''}، هذا اللي صار بقضاءك:`,html:'<div style="margin:6px 0 4px">'+N.slice(0,9).map(x=>`<div style="padding:7px 9px;margin:5px 0;border-radius:10px;background:rgba(127,127,127,.12)">${E(x)}</div>`).join('')+'</div>',o:[['🏙️ شوف القضاء',()=>{const b=document.querySelector('[data-t="dist"]');if(b)b.click()},'g'],['تمام',null,'']]})}

/* 📢 material requests */
const rqP=()=>Math.max(1,Math.round(G().matP()*1.2*10)/10);
function rqPost(q){const s=S(),p=rqP();if((s.req||[]).length){toast('عندك طلب مفتوح','r');return}s.req=[{id:Date.now()%1e9,q,p,t:Date.now()}];log(`📢 طلبنا من الجيران ${q} وحدة مواد بـ${fm(p)} للوحدة`,'n');toast('📢 انرسل طلبك لشركات القضاء','g');save()}
function rqAsk(){const p=rqP();G().show({t:'📢 اطلب مواد من الجيران',b:`طلبك يطلع لكل شركات قضاءك. اللي عنده مواد زايدة يبعثها إلك، وإنت تدفعله ${fm(p)} للوحدة (أغلى شوية من المخزن، حتى يستاهل).\nالفلوس تنقص منك بس لمن توصلك المواد.\nشكد تحتاج؟`,o:[['20 وحدة',()=>rqPost(20),'g'],['50 وحدة',()=>rqPost(50),'g'],['100 وحدة',()=>rqPost(100),'g'],['رجوع',null,'']]})}
function rqGive(u,rid){const x=others().find(o=>o.u===u),s=S();if(!x)return;const r=(snap(x).req||[]).find(o=>o.id==rid);if(!r)return;
if(s.mats<r.q){toast(`ما عندك ${r.q} وحدة بالمخزن`,'r');return}const amt=Math.round(r.q*r.p);
G().show({t:'✅ تبعث مواد لجارك؟',b:`تبعث ${r.q} وحدة مواد لـ«${x.n}»، وهم يدفعولك ${fm(amt)} لمن توصلهم.`,o:[['✅ ابعثها',()=>{s.mats-=r.q;s.rqG=(s.rqG||[]).filter(g=>Date.now()-g.t<7*864e5);s.rqG.push({u,rid:r.id,q:r.q,amt,t:Date.now()});
send(u,'rqGive',{rid:r.id,q:r.q});log(`🚚 بعثنا ${r.q} وحدة مواد لـ«${x.n}» وننتظر ${fm(amt)}`,'n');toast('🚚 انبعثت المواد','g');save()},'g'],['لا',null,'']]})}

/* 👷 bankrupt player works for a real neighbour */
function jobTick(){const s=S();if(!s||!s.job||!on())return;const j=s.job;
if(j.u&&!j.ap){j.ap=Date.now();j.st='w';send(j.u,'jbAsk',{lv:j.lv,sx:s.sex||'m',co:s.name||''});G().save()}}
function reassign(why){const s=S(),j=s.job;if(!j)return;j.tr=(j.tr||[]).concat(j.u?[j.u]:[]);const c=others().filter(x=>!x.j&&x.n&&x.b&&j.tr.indexOf(x.u)<0);const rc=c.length?c[Math.floor(Math.random()*c.length)]:null;
j.co=rc?rc.n:RIVN[Math.floor(Math.random()*RIVN.length)];j.bs=rc?rc.b:BSN[Math.floor(Math.random()*BSN.length)];j.u=rc?rc.u:null;j.ap=0;j.st='';if(j.w0){j.w=j.w0;j.w0=0}
log(`${why}، رحت تشتغل بـ«${j.co}» عند ${j.bs}`,'r');G().show({t:'👷 شغل جديد',b:`${why}.\nهسه رحت تشتغل بـ«${j.co}» عند ${j.bs}. فلوسك اللي جمعتها باقية.`,o:[['تمام',null,'y']]});save()}
function jobNote(){const s=S(),j=s&&s.job;if(!j||!j.u)return '';return `<div class="row">الشركة<b>${j.st=='ok'?'🤝 شركة لاعب حقيقي من قضاءك':'⏳ بعثتلهم طلب، ينتظر جواب المدير'}</b></div>`}
function bossAsk(v,d){const s=S();if(s.job)return send(v.f,'jbNo',{});if(s.staff.some(p=>p.rl===v.f))return send(v.f,'jbOk',{});
const lv=Math.min(4,Math.max(1,Math.ceil((d.lv|0)/5))),f=d.sx=='f',LVN=['','ضعيف','متوسط','شاطر','خبير'];
G().show({t:'👷 مدير مفلس يريد يشتغل عندك',b:`${v.fb||'واحد'} ${f?'كانت مديرة':'كان مدير'} «${d.co||v.fn||'شركة'}» بالمستوى ${d.lv|0}، و${f?'أفلست شركتها':'أفلست شركته'}.\n${f?'تريد':'يريد'} ${f?'تشتغل':'يشتغل'} عندك مهندس ${LVN[lv]}، براتب المهندس العادي.\nهذا لاعب حقيقي من قضاءك: ${f?'تجمع':'يجمع'} فلوس عندك حتى ${f?'ترجع تفتح':'يرجع يفتح'} شركته.`,
o:[['🤝 أقبله',()=>{if(!G().room('eng')){toast('ما عندك مكتب فاضي لمهندس، وسّع البناية أول','r');send(v.f,'jbNo',{});return}
const H=f?['#1d2a44','#6b2f4a','#2e5e4e','#3a3a3a']:['#2b1d14','#4a2e1a','#111','#1d1d2b'];s.staff.push({id:s.nid++,nm:v.fb||'مهندس',f,role:'eng',lv,mood:80,sick:0,fl:0,h:H[Math.floor(Math.random()*H.length)],bump:0,rl:v.f});
send(v.f,'jbOk',{});log(`🤝 وظّفنا ${v.fb||''} (${f?'مديرة':'مدير'} «${d.co||v.fn}» المفلسة) مهندس ${LVN[lv]}`,'g');save()},'g'],['لا، ما أحتاج',()=>send(v.f,'jbNo',{}),'']]})}
function rlWatch(){const s=S();if(!s||!on())return;const cur=(s.staff||[]).filter(p=>p.rl).map(p=>p.rl),prev=s.rlP||[];
prev.filter(u=>cur.indexOf(u)<0).forEach(u=>{if(!(s.rlB||[]).includes(u))send(u,'jbFire',{})});s.rlB=[];s.rlP=cur}

/* deal messages */
function onMsg(v){const s=S();if(!s||!v||!v.f)return false;let d={};try{d=JSON.parse(v.d||'{}')}catch(e){}const k=v.k,j=s.job,nm=v.fn||'شركة';
if(k==='rqGive'){const r=(s.req||[]).find(o=>o.id==d.rid&&o.q==d.q);if(!r){send(v.f,'rqBack',{rid:d.rid});return true}
s.req=(s.req||[]).filter(o=>o!==r);s.mats+=r.q;const amt=Math.round(r.q*r.p);s.money-=amt;send(v.f,'rqPay',{rid:r.id,amt});
log(`📦 وصلتنا ${r.q} وحدة مواد من «${nm}» ودفعنالهم ${fm(amt)}`,'g');toast(`📦 وصلتك ${r.q} وحدة من «${nm}»`,'g');save();return true}
if(k==='rqPay'||k==='rqBack'){const g=(s.rqG||[]).find(o=>o.u===v.f&&o.rid==d.rid&&!o.pd);if(!g)return true;g.pd=1;
if(k==='rqPay'){const a=Math.min(+d.amt||0,g.amt);s.money+=a;log(`💵 «${nm}» دفعولنا ${fm(a)} عن ${g.q} وحدة مواد بعثناها`,'g');toast(`💵 وصلتك ${fm(a)} من «${nm}»`,'g')}
else{s.mats+=g.q;log(`↩️ رجعت ${g.q} وحدة مواد من «${nm}» (لكوا مواد من غيرنا)`,'n')}s.rqG=s.rqG.filter(o=>o!==g);save();return true}
if(k==='jbAsk'){bossAsk(v,d);return true}
if(k==='jbBye'){const p=s.staff.find(x=>x.rl===v.f);if(p){s.staff=s.staff.filter(x=>x!==p);s.rlB=(s.rlB||[]).concat([v.f]);log(`🔁 ${p.nm} جمع فلوسه ورجع فتح شركته، وطلع من عدنا`,'n');save()}return true}
if(k==='jbOk'||k==='jbNo'||k==='jbFire'){if(!j||j.u!==v.f)return true;
if(k==='jbOk'){if(j.st!=='ok'){j.st='ok';j.w0=j.w;j.w=Math.round(j.w*1.25);log(`🤝 ${v.fb||j.bs} قبلك تشتغل بشركته «${nm}»، وأجرك صار ${fm(j.w)} باليوم`,'g');G().show({t:'🤝 انقبلت!',b:`${v.fb||j.bs} صار مديرك الحقيقي بـ«${nm}». تشتغل عنده مهندس، وأجرك صار ${fm(j.w)} باليوم.\nاجمع فلوسك وارجع افتح شركتك.`,o:[['يلا',null,'g']]});save()}}
else reassign(k==='jbNo'?`${v.fb||j.bs} ما قبلك بشركته`:`${v.fb||j.bs} طردك من «${nm}»`);return true}
return false}
function wrap(){if(!window.SQ||SQ._jr)return;const o=SQ.on;SQ.on=v=>{if(!onMsg(v))o(v)};SQ._jr=1}

/* district tab card */
function card(){const s=S();if(!s||!on())return '';const ch=champ(),L=others();let o=`<div class="card jrc"><h3>📢 طلبات المواد بين الجيران</h3>`;
if(ch)o+=`<p class="note">👑 بطل القضاء هذا الأسبوع: <b>${E(ch.n)}</b>${ch.me?' (شركتك)':''} — ربح أكثر بالأسبوع الماضي.</p>`;
const mine=(s.req||[])[0];o+=mine?`<div class="row">طلبك<b>${mine.q} وحدة مواد بـ${fm(mine.p)} للوحدة — ينتظر</b></div><div class="acts"><button class="btn" data-jr="rqx">❌ ألغي طلبي</button></div>`:`<div class="acts"><button class="btn g" data-jr="rq">📢 اطلب مواد من الجيران</button></div>`;
const R=[];L.forEach(x=>(snap(x).req||[]).forEach(r=>R.push([x,r])));
o+=R.length?R.map(([x,r])=>`<div class="row">«${E(x.n)}» تحتاج ${r.q} وحدة<b>تدفع ${fm(Math.round(r.q*r.p))} <button class="btn g" data-jr="give" data-u="${E(x.u)}" data-r="${r.id}" ${s.mats>=r.q&&!s.job?'':'disabled'}>✅ ابعثلهم</button></b></div>`).join(''):'<p class="note">ماكو طلبات من الجيران هسه.</p>';
return o+`<p class="note">عندك ${Math.floor(s.mats)} وحدة بالمخزن.</p></div>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-jr]');if(!t)return;const a=t.dataset.jr,s=S();
if(a=='rq')rqAsk();else if(a=='rqx'){s.req=[];log('❌ ألغينا طلب المواد من الجيران','n');save()}else if(a=='give')rqGive(t.dataset.u,t.dataset.r)});

function pub(sn,s){if(s.wkP)sn.wkp=[s.wkP.id,s.wkP.e,s.wkP.n];if(s.ttl)sn.ttl=s.ttl;if(s.req&&s.req.length)sn.req=s.req.map(r=>({id:r.id,q:r.q,p:r.p}))}

setInterval(()=>{if(!S())return;wrap();wkKeep();if(document.hidden)return;try{jobTick();rlWatch();wkAward();news()}catch(e){}},5000);
window.JR={allDone,stk,card,jobNote,pub,champ,onMsg,_news:news,_award:wkAward};
})();
