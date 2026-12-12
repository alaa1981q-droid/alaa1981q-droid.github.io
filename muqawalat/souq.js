/* v62 صفقات بين الشركات الحقيقية بالقضاء (owner approved all suggestions + the Firebase rule change):
   🛒 سوق القضاء: بيع مواد + تأجير معدات · 💼 سحب موظف براتب أحسن · 🤝 مقاولة ثانوية (جزء من مشروعك لجارك).
   Listings ride inside pub.s (mk). Messages between two companies = Firebase deal/<toUid>/<push> {f,fn,fb,k,d JSON,t}
   (online.js ON.send / child_added → SQ.on, removed after reading). Every money message must match a record
   this company made itself (S.sqP buys, S.sqS staff offers, S.sqB / S.sqW subcontracts), so a stray message changes nothing. */
(function(){
const G=()=>window.__G,S=()=>G()&&G().S,E=s=>G().esc(s),fm=n=>G().fm(n),toast=(t,k)=>G().toast(t,k),log=(t,k)=>G().log(t,k);
const others=()=>(window.ON&&ON.dist)?ON.dist().filter(x=>!x.j):[];
const snap=x=>{if(x._s)return x._s;try{x._s=JSON.parse(x.s||'{}')}catch(e){x._s={}}return x._s};
const online=()=>!!(window.ON&&ON.uid&&ON.uid()&&ON.send);
const send=(u,k,d)=>ON.send(u,k,d);
const done=()=>{G().save();if(ON.pubNow)ON.pubNow();G().render()};
const uidN=()=>Math.random().toString(36).slice(2,9);
const Q=[];let qBusy=0;
function nextQ(){if(qBusy||G().modal||!Q.length)return;const f=Q.shift();try{f()}catch(e){}}
setInterval(nextQ,1500);

/* equipment: listed or rented out = not ours for now, rented in = ours until the day ends */
function eqd(k){const s=S();if(!s)return 0;const d=s.day;let n=0;(s.mk||[]).forEach(m=>{if(m.t=='e'&&m.k==k)n--});(s.eqO2||[]).forEach(r=>{if(r.k==k&&r.u>=d)n--});(s.eqI||[]).forEach(r=>{if(r.k==k&&r.u>=d)n++});return n}
function tidy(){const s=S();if(!s)return;const d=s.day;s.eqO2=(s.eqO2||[]).filter(r=>r.u>=d);const before=(s.eqI||[]).length;s.eqI=(s.eqI||[]).filter(r=>{if(r.u>=d)return true;log(`🔑 انتهى إيجار ${G().EQ[r.k].i} ${G().EQ[r.k].n} من «${r.n}» وأعدناه`,'n');return false});
 /* partner side of a subcontract: the job vanished after reaching ≥95% → tell the owner company it is done */
 Object.keys(s.sqW||{}).forEach(ref=>{const w=s.sqW[ref];if(w.dn===1&&!w.sd&&online()){w.sd=1;send(w.u,'subDone',{ref})}});
 if((s.eqI||[]).length!==before)G().save()}
setInterval(()=>{try{tidy()}catch(e){}},5000);

/* ---------- incoming messages ---------- */
function on(v){const s=S();if(!s||!v||!v.f)return;let d={};try{d=JSON.parse(v.d||'{}')}catch(e){}const from=v.fn||'شركة',u=v.f;
 const k=v.k;
 if(k=='buy'){const m=(s.mk||[]).find(x=>x.id===d.id);if(!m||(m.t=='m'&&(m.q<d.q||!(d.q>0)))){send(u,'no',{id:d.id});return}
  if(m.t=='m'){const tot=d.q*m.p;m.q-=d.q;if(m.q<=0)s.mk=s.mk.filter(x=>x!==m);s.money+=tot;G().wkAdd(0);log(`🛒 اشترت «${from}» منا ${d.q} وحدة مواد بمبلغ ${fm(tot)}`,'g');toast(`🛒 بعنا ${d.q} وحدة مواد إلى «${from}» +${fm(tot)}`,'g');send(u,'ok',{id:d.id,t:'m',q:d.q,tot})}
  else{const tot=m.p;s.mk=s.mk.filter(x=>x!==m);(s.eqO2=s.eqO2||[]).push({k:m.k,u:s.day+m.d,n:from});s.money+=tot;log(`🔑 أجّرنا ${G().EQ[m.k].i} ${G().EQ[m.k].n} إلى «${from}» ${m.d} يوم بمبلغ ${fm(tot)}`,'g');toast(`🔑 أجّرنا ${G().EQ[m.k].n} إلى «${from}» +${fm(tot)}`,'g');send(u,'ok',{id:d.id,t:'e',k:m.k,dd:m.d,tot})}
  done();return}
 if(k=='ok'||k=='no'){const p=(s.sqP||{})[d.id];if(!p||p.u!==u)return;delete s.sqP[d.id];d.tot=p.tot;if(p.t=='m')d.q=p.q;else{d.k=p.k!=null?p.k:d.k;d.dd=p.dd!=null?p.dd:Math.max(1,Math.min(30,Math.round(+d.dd||1)));if(!G().EQ[d.k]){done();return}}
  if(k=='no'){toast(`لم يعد هذا العرض موجودًا عند «${from}»`,'r');done();return}
  s.money-=d.tot;if(d.t=='m'){s.mats+=d.q;log(`🛒 اشترينا ${d.q} وحدة مواد من «${from}» بمبلغ ${fm(d.tot)}`,'g');toast(`🛒 وصلت المواد من «${from}»`,'g')}
  else{(s.eqI=s.eqI||[]).push({k:d.k,u:s.day+d.dd,n:from});log(`🔑 استأجرنا ${G().EQ[d.k].i} ${G().EQ[d.k].n} من «${from}» ${d.dd} يوم بمبلغ ${fm(d.tot)}`,'g');toast(`🔑 وصلت ${G().EQ[d.k].n} من «${from}»`,'g')}
  done();return}
 if(k=='stf'){const p=s.staff.find(x=>x.id===d.sid&&x.nm===d.nm);if(!p){send(u,'stfNo',{ref:d.ref,why:'لم يعد يعمل هناك'});return}
  if((p.mood||0)>=80||(p.loy||0)>=2){send(u,'stfNo',{ref:d.ref,why:'يحب شركته ورفض أن يتركها'});log(`💼 عرضت «${from}» على ${p.nm} راتبًا أعلى، فرفض لأنه يحب شركتنا 👍`,'g');toast(`💼 رفض ${p.nm} عرض «${from}» — يحب شركتنا`,'g');done();return}
  if(!(d.sal>G().sal(p))){send(u,'stfNo',{ref:d.ref,why:'راتبه عندنا أفضل'});return}
  Q.push(()=>{qBusy=1;const cur=G().sal(p),nb=Math.max(p.bump||0,d.b);const keep=()=>{qBusy=0};
   G().show({t:'💼 شركة تريد موظفك!',b:`عرضت «${from}» على ${p.nm} (${G().ROLES[p.role].n}) راتبًا قدره ${fm(d.sal)} في الشهر، وراتبه عندك ${fm(cur)}.\nإذا لم تزد راتبه فسيتركك وينتقل إليهم.`,o:[[`⬆️ زِد راتبه وأبقِه (${fm(d.sal)})`,()=>{p.bump=nb;p.mood=Math.min(100,(p.mood||60)+10);send(u,'stfNo',{ref:d.ref,why:'زاد مديره راتبه فبقي'});log(`💼 زدنا راتب ${p.nm} حتى لا ينتقل إلى «${from}»`,'g');keep();done()},'g'],['👋 دعه يذهب',()=>{s.staff=s.staff.filter(x=>x!==p);if(s.dep===p.id)s.dep=null;const c=Object.assign({},p);send(u,'stfGo',{ref:d.ref,p:c});log(`💼 ترك ${p.nm} شركتنا وانتقل إلى «${from}» براتب أعلى`,'r');keep();done()},'r']]})});return}
 if(k=='stfNo'||k=='stfGo'){const o=(s.sqS||{})[d.ref];if(!o||o.u!==u)return;delete s.sqS[d.ref];
  if(k=='stfNo'){G().show({t:'💼 لم يوافق',b:`رفض ${o.nm} الانتقال إلى شركتنا: ${d.why||''}.`,o:[['حسنًا',null,'y']]});done();return}
  if(!G().room(o.role)){G().show({t:'💼 وافق لكن لا يوجد مكان!',b:`وافق ${o.nm} على الانتقال، لكن ليس لدينا مكان فارغ له، فعاد إلى شركته.`,o:[['حسنًا',null,'y']]});done();return}
  const c=d.p||{};const np={id:s.nid++,nm:String(c.nm||o.nm).slice(0,24),f:!!c.f,role:o.role,lv:Math.max(1,Math.min(4,+c.lv||o.lv)),mood:85,sick:0,fl:0,h:c.h,bump:o.b,loy:1};s.staff.push(np);log(`💼 ترك ${np.nm} «${from}» وأصبح يعمل عندنا براتب ${fm(o.sal)}`,'g');
  G().show({t:'🎉 وافق!',b:`${np.nm} (${G().ROLES[np.role].n} ${['','ضعيف','متوسط','ماهر','خبير'][np.lv]}) ترك «${from}» وأصبح من موظفينا.`,o:[['أهلًا به',null,'g']]});done();return}
 if(k=='sub'){if(!(d.w>0&&d.v>0&&d.w<=5000&&d.v<=5e6&&d.days>0&&d.days<=60))return;d.nm=String(d.nm||'').slice(0,60);Q.push(()=>{qBusy=1;const fin=()=>{qBusy=0};G().show({t:'🤝 عرض مقاولة ثانوية',b:`لدى «${from}» مشروع «${d.nm}» وتريد أن نبني جزءًا منه: ${d.w} وحدة عمل خلال ${d.days} يوم.\nستدفع لنا ${fm(d.v)} عندما ننتهي.`,o:[['🤝 نقبل',()=>{const f={id:s.nid++,ji:d.ji!=null?d.ji:0,nm:`🤝 ${d.nm} (جزء لـ«${from}»)`,w:d.w,d:0,v:d.v,pd:d.v,m50:1,days:d.days,exp:s.day,crew:0,sbf:d.ref};f.dl=s.day+f.days;s.projects.push(f);(s.sqW=s.sqW||{})[d.ref]={u,pid:f.id,v:d.v,n:d.nm,on:from,pc:0};send(u,'subOk',{ref:d.ref});log(`🤝 قبلنا مقاولة ثانوية من «${from}»: ${d.nm} بمبلغ ${fm(d.v)}`,'g');fin();done()},'g'],['❌ نعتذر',()=>{send(u,'subNo',{ref:d.ref});fin();done()},'r']]})});return}
 if(k=='subOk'||k=='subNo'){const b=(s.sqB||{})[d.ref];if(!b||b.ok||b.u!==u)return;if(k=='subNo'){delete s.sqB[d.ref];G().show({t:'🤝 اعتذروا',b:`رفضت «${from}» بناء جزء من «${b.n}».`,o:[['حسنًا',null,'y']]})}else{b.ok=1;log(`🤝 قبلت «${from}» بناء جزء من «${b.n}» (${b.w} وحدة) بمبلغ ${fm(b.v)}`,'g');toast(`🤝 قبلت «${from}» المقاولة الثانوية`,'g')}done();return}
 if(k=='subDone'){const b=(s.sqB||{})[d.ref];if(!b||!b.ok||b.u!==u)return;delete s.sqB[d.ref];const p=s.projects.find(x=>x.id===b.pid);if(p)p.d=Math.min(p.w,p.d+b.w);s.money-=b.v;send(u,'pay',{ref:d.ref,a:b.v});log(`🤝 أنهت «${from}» جزءها من «${b.n}»${p?' وزاد إنجاز المشروع':''}، ودفعنا لها ${fm(b.v)}`,'g');toast(`🤝 أنهت «${from}» جزءها — دفعنا ${fm(b.v)}`,'g');done();return}
 if(k=='pay'){const w=(s.sqW||{})[d.ref];if(!w||w.dn!==1||w.u!==u)return;const a=Math.min(+d.a||0,w.v);if(!(a>0))return;delete s.sqW[d.ref];s.money+=a;G().wkAdd(a);log(`💵 دفعت لنا «${from}» ${fm(a)} عن المقاولة الثانوية «${w.n}»`,'g');toast(`💵 دفعت «${from}» ${fm(a)}`,'g');done();return}
}

/* ---------- actions ---------- */
function act(a,el){const s=S();if(!online()){toast('يجب أن تسجّل الدخول بحساب Google لتتعامل مع الشركات','r');return}const ds=el.dataset;
 if(a=='mpost'){const q=+ds.q,p=+ds.p;if(s.mats<q){toast('ليست لديك هذه الكمية في المخزن','r');return}s.mats-=q;(s.mk=s.mk||[]).push({id:uidN(),t:'m',q,p});log(`🛒 عرضنا ${q} وحدة مواد للبيع بسعر ${fm(p)} للوحدة`);toast('🛒 عُرضت للبيع على الجيران','g')}
 else if(a=='epost'){const k=ds.k;if(G().eqN(k)-busyEq(k)<1){toast('هذه المعدة مشغولة في مشروع','r');return}(s.mk=s.mk||[]).push({id:uidN(),t:'e',k,p:+ds.p,d:10});log(`🔑 عرضنا ${G().EQ[k].n} للإيجار 10 أيام بمبلغ ${fm(+ds.p)}`);toast('🔑 عُرضت للإيجار','g')}
 else if(a=='mdel'){const m=(s.mk||[]).find(x=>x.id===ds.id);if(m){if(m.t=='m')s.mats+=m.q;s.mk=s.mk.filter(x=>x!==m);toast('أزلت العرض')}}
 else if(a=='buy'){const x=others().find(o=>o.u===ds.u),m=x&&(snap(x).mk||[]).find(o=>o.id===ds.id);if(!m){toast('لم يعد العرض موجودًا','r');return}if((s.sqP||{})[m.id]){toast('وصل طلبك، ننتظر ردّهم');return}
  let q=0,tot=m.p;if(m.t=='m'){q=Math.min(m.q,Math.floor(G().mcap()-s.mats));if(q<=0){toast('مخزنك ممتلئ','r');return}tot=q*m.p}if(s.money<tot){toast('المال لا يكفي','r');return}
  (s.sqP=s.sqP||{})[m.id]={u:x.u,t:m.t,q,tot,k:m.k,dd:m.d};send(x.u,'buy',{id:m.id,q});toast(`📨 أرسلنا الطلب إلى «${x.n}» — يصلهم عندما يفتحون اللعبة`,'g')}
 else if(a=='poach'){const x=others().find(o=>o.u===ds.u),p=x&&(snap(x).staff||[]).find(o=>o.id==ds.id);if(!p)return;if(!G().room(p.role)){toast('ليس لديك مكان فارغ لهذا الموظف','r');return}
  const ref=x.u.slice(0,6)+p.id,cur=G().sal(p),b=Math.round(((p.bump||0)+.4)*100)/100,np=G().sal(Object.assign({},p,{bump:b,ns:0}));if((s.sqS||{})[ref]){toast('وصل عرضك، ننتظر الرد');return}
  G().show({t:`💼 هل تعرض على ${p.nm}؟`,b:`${p.nm} ${G().ROLES[p.role].n} ${['','ضعيف','متوسط','ماهر','خبير'][p.lv]} يعمل في «${x.n}» براتب ${fm(cur)}.\nسنعرض عليه ${fm(np)} في الشهر. يستطيع مديره أن يزيد راتبه ليبقيه، وإذا كان يحب شركته فسيرفض.`,o:[['💼 اعرض عليه',()=>{(s.sqS=s.sqS||{})[ref]={u:x.u,nm:p.nm,role:p.role,lv:p.lv,b,sal:np};send(x.u,'stf',{ref,sid:p.id,nm:p.nm,b,sal:np});log(`💼 عرضنا على ${p.nm} من «${x.n}» راتب ${fm(np)}`);toast('📨 أُرسل العرض','g');done()},'y'],['لا',null,'']]});return}
 else if(a=='sub'){const pid=+(document.getElementById('sqP')||{}).value,uu=(document.getElementById('sqU')||{}).value,pc=+(document.getElementById('sqC')||{}).value||.3;const p=s.projects.find(o=>o.id===pid),x=others().find(o=>o.u===uu);if(!p||!x){toast('اختر المشروع والشركة','r');return}
  if(Object.values(s.sqB||{}).some(b=>b.pid===pid)){toast('لهذا المشروع مقاولة ثانوية من قبل','r');return}const w=Math.max(5,Math.round((p.w-p.d)*pc)),v=Math.round(p.v*w/p.w*.85/50)*50,days=Math.max(4,Math.round((p.dl-s.day)*.9)),ref=uidN();
  (s.sqB=s.sqB||{})[ref]={pid,u:x.u,n:p.nm,w,v,xn:x.n};send(x.u,'sub',{ref,nm:p.nm,w,v,days,ji:p.ji});log(`🤝 عرضنا على «${x.n}» بناء ${w} وحدة من «${p.nm}» بمبلغ ${fm(v)}`);toast('📨 أُرسل العرض','g')}
 done()}
function busyEq(k){return (S().projects||[]).filter(q=>(q.eqO||[]).indexOf(k)>=0).length}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sq]');if(b){e.preventDefault();act(b.dataset.sq,b)}});

/* ---------- card in «القضاء» ---------- */
const RN=['','ضعيف','متوسط','ماهر','خبير'];
function card(){const s=S();if(!s||!online())return '';const O=others(),mp=G().matP();let o=`<div class="card" style="border:2px solid #2f7d5a"><h3>🤝 بيع وأجّر لجيرانك</h3><p class="note">بِع المواد وأجّر معداتك للشركات القريبة منك، واشترِ منها. يصلهم الطلب عندما يفتحون اللعبة.</p>`;
 const my=s.mk||[];if(my.length)o+=`<div class="note"><b>عروضك:</b></div>`+my.map(m=>`<div class="row">${m.t=='m'?`📦 ${m.q} وحدة مواد · ${fm(m.p)} للوحدة`:`${G().EQ[m.k].i} ${G().EQ[m.k].n} · ${m.d} يوم`}<b>${m.t=='e'?fm(m.p):''} <button class="btn" data-sq="mdel" data-id="${m.id}" style="padding:3px 8px">أزِله</button></b></div>`).join('');
 const p0=Math.max(1,Math.round(mp*.9));o+=`<div class="acts">${[10,25,50].filter(q=>s.mats>=q).map(q=>`<button class="btn g" data-sq="mpost" data-q="${q}" data-p="${p0}">📦 اعرض ${q} وحدة (${fm(p0)} للوحدة)</button>`).join('')||'<span class="note">ليست لديك مواد كافية لعرضها.</span>'}</div>`;
 const eqs=Object.keys(G().EQ).filter(k=>G().eqN(k)-busyEq(k)>=1);if(eqs.length)o+=`<div class="acts">${eqs.map(k=>{const pr=Math.round(G().EQ[k].r*2*.9);return `<button class="btn" data-sq="epost" data-k="${k}" data-p="${pr}">🔑 أجّر ${G().EQ[k].i} ${G().EQ[k].n} (10 أيام · ${fm(pr)})</button>`}).join('')}</div>`;
 const L=[];O.forEach(x=>(snap(x).mk||[]).forEach(m=>L.push({x,m})));
 o+=L.length?`<div class="note"><b>عروض الشركات:</b></div>`+L.slice(0,12).map(({x,m})=>{const w=(s.sqP||{})[m.id];return `<div class="row">${m.t=='m'?`📦 ${m.q} وحدة · ${fm(m.p)} للوحدة <small>(السوق ${fm(mp)})</small>`:`${G().EQ[m.k].i} ${G().EQ[m.k].n} · ${m.d} يوم`}<b><small>${E(x.n)}</small> ${w?'⏳':`<button class="btn g" data-sq="buy" data-u="${E(x.u)}" data-id="${E(m.id)}" style="padding:3px 8px">${m.t=='m'?'🛒 اشترِ':'🔑 استأجر '+fm(m.p)}</button>`}</b></div>`}).join(''):'<p class="note">لا توجد عروض من الشركات الآن.</p>';
 o+='</div>';
 /* poaching */
 const SL=[];O.forEach(x=>(snap(x).staff||[]).forEach(p=>{if((p.role=='eng'||p.role=='acc')&&p.lv>=2)SL.push({x,p})}));
 o+=`<div class="card"><h3>💼 موظفون ماهرون في الشركات القريبة</h3><p class="note">اعرض على موظف راتبًا أفضل (+40%). يستطيع مديره أن يزيد راتبه، ومن يحب شركته يرفض.</p>${SL.length?SL.sort((a,b)=>b.p.lv-a.p.lv).slice(0,8).map(({x,p})=>{const ref=x.u.slice(0,6)+p.id,w=(s.sqS||{})[ref];return `<div class="row">${p.f?'👩‍💼':'👨‍💼'} ${E(p.nm)} · ${G().ROLES[p.role].n} ${RN[p.lv]}<b><small>${E(x.n)}</small> ${w?'⏳ ننتظر':`<button class="btn y" data-sq="poach" data-u="${E(x.u)}" data-id="${p.id}" style="padding:3px 8px">💼 اعرض</button>`}</b></div>`}).join(''):'<p class="note">لا يوجد موظفون ماهرون في الشركات القريبة الآن.</p>'}</div>`;
 /* subcontract */
 const M=s.projects.filter(p=>!p.out&&!p.sbf&&p.mq==null&&p.d<p.w*.8);const B=Object.values(s.sqB||{});
 o+=`<div class="card"><h3>🤝 مقاولة ثانوية</h3><p class="note">أعطِ جزءًا من مشروعك لشركة مجاورة لتبنيه، وادفع لها عندما تنتهي (85% من قيمة الجزء). يُضاف عملها إلى إنجاز مشروعك.</p>`;
 o+=B.map(b=>`<div class="row">«${E(b.n)}» ← ${E(b.xn||'')}<b>${b.w} وحدة · ${fm(b.v)} · ${b.ok?'🏗️ يعملون':'⏳ ننتظر ردّهم'}</b></div>`).join('');
 o+=(M.length&&O.length)?`<div class="row">المشروع<select id="sqP" style="max-width:62%">${M.map(p=>`<option value="${p.id}">${E(p.nm)} · ${Math.floor(p.d/p.w*100)}%</option>`).join('')}</select></div><div class="row">الشركة<select id="sqU" style="max-width:62%">${O.map(x=>`<option value="${E(x.u)}">${E(x.n)} · مستوى ${x.l}</option>`).join('')}</select></div><div class="row">الجزء<select id="sqC"><option value=".3">ثلث الباقي</option><option value=".5">نصف الباقي</option></select></div><div class="acts"><button class="btn g" data-sq="sub">📨 اعرض عليهم</button></div>`:`<p class="note">${M.length?'لا توجد شركات أخرى في قضائك الآن.':'ليس لديك مشروع رئيسي تعطي منه جزءًا.'}</p>`;
 return o+'</div>'}
/* game.js complete() calls this for a subcontract job */
function fin(p){const s=S(),w=(s.sqW||{})[p.sbf];if(!w||w.dn)return;w.dn=1;log(`🤝 أنهينا عملنا في مقاولة «${w.n}»، وننتظر أن تدفع «${w.on}» ${fm(w.v)}`,'g');if(online()){w.sd=1;send(w.u,'subDone',{ref:p.sbf})}}
window.SQ={on,card,eqd,fin,_Q:Q,act};
})();
