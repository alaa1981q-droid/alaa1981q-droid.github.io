/* v65 «🏪 سوق القضاء + طلبات المواد» (owner: «مدير المشروع يخاطب المحاسب، المحاسب يرفع لي رسالة: محتاجين طنين اسمنت، طنين حديد…
   أوافق، أروح للسوق، الطن حديد يمّه زائد وناقص، أشتري، يدخل المخزن، والمحاسب يكول شكرًا مديرنا وصلت البضاعة»).
   Every item turns into the game's material units (u = base price / 50), so the building engine is unchanged.
   S.stk {id:qty} (was S.inv until v66 — clashed with ziyadat investments) = what is in the warehouse by name (shrinks with use), S.rq = the pending request {d,c:{id:qty},nm}. */
(function(){
const G=()=>window.__G,S=()=>G()&&G().S,fm=n=>G().fm(n),E=s=>G().esc(s),toast=(t,k)=>G().toast(t,k);
const SH=[
 {k:'b',i:'🧱',n:'مواد إنشائية',L:[['cem','🧱','إسمنت','طن',120],['iron','🔩','حديد تسليح','طن',900],['brk','🟫','طابوق','ألف',180],['sand','🏖️','رمل','حمولة',90],['grv','🪨','حصى','حمولة',110],['jss','⬜','جص','طن',100]]},
 {k:'s',i:'🚿',n:'صحيات',L:[['pipe','🔧','أنابيب ماء','ربطة',60],['sewp','🕳️','أنابيب صرف صحي','قطعة',140],['sink','🚰','مغاسل','قطعة',75],['tank','🛢️','خزّان ماء','قطعة',200],['wc','🚽','طقم حمّام','طقم',350]]},
 {k:'e',i:'💡',n:'كهربائيات',L:[['wire','🧵','أسلاك كهرباء','لفّة',85],['swt','🔌','مقابس ومفاتيح كهرباء','كرتون',40],['pnl','⚡','لوحة كهرباء وقواطع','قطعة',150],['lmp','💡','إنارة','كرتون',70]]},
 {k:'h',i:'🏠',n:'أجهزة منزلية',L:[['ac','❄️','مكيّف سبليت','جهاز',750],['htr','♨️','سخّان ماء','جهاز',180],['fan','🌀','مراوح سقفية','كرتون',120]]},
 {k:'f',i:'🎨',n:'طلاء وبلاط',L:[['pnt','🎨','طلاء','دلو',35],['tile','🟦','بلاط','10 متر',95],['crb','🟨','حجر رصيف (كربستون)','20 قطعة',80]]}
];
const IT={};SH.forEach(s=>s.L.forEach(([id,i,n,un,p])=>IT[id]={id,i,n,un,p,u:p/50,sh:s.k}));
const pr=id=>Math.round(IT[id].p*(G().matP()/50)*.92);   /* السوق أرخص 8% من «+10 / +50» */
const free=()=>Math.max(0,G().mcap()-S().mats);
let M=null;

/* ---- السوق ---- */
function open(cart,why){const s=S();if(!s)return;M={sh:(cart&&SH.find(x=>x.L.some(l=>cart[l[0]]))||SH[0]).k,c:Object.assign({},cart||{}),why:why||''};draw()}
function close(){const b=document.getElementById('twM');if(b)b.remove();M=null}
function tot(){let a=0,u=0;Object.keys(M.c).forEach(id=>{a+=pr(id)*M.c[id];u+=IT[id].u*M.c[id]});return {a,u}}
function draw(){let b=document.getElementById('twM');if(!b){b=document.createElement('div');b.id='twM';b.className='twm';document.body.append(b);b.addEventListener('click',clk)}
const s=S(),t=tot(),sh=SH.find(x=>x.k==M.sh),dist=s.loc&&s.loc.a?s.loc.a:'القضاء',mf=G().matP()/50;
b.innerHTML=`<div class="twb"><div class="twh"><h2>🏪 سوق ${E(dist)}</h2><button class="twx" data-tw="x">✖</button></div>
${M.why?`<div class="twq">🧮 ${E(M.why)}</div>`:''}<p class="note">أسعار اليوم ${mf>1.05?'📈 مرتفعة قليلًا':mf<.95?'📉 منخفضة، فرصة للشراء!':'عادية'}. ما تشتريه يدخل المخزن ويستعمله العمّال.</p>
<div class="twt">${SH.map(x=>`<button data-tw="s:${x.k}" class="${x.k==M.sh?'on':''}">${x.i} ${x.n}${x.L.some(l=>M.c[l[0]])?' •':''}</button>`).join('')}</div>
<div class="twl">${sh.L.map(([id])=>{const it=IT[id],n=M.c[id]||0,have=Math.floor((s.stk&&s.stk[id])||0);return `<div class="twi${n?' on':''}"><span class="twe">${it.i}</span><div class="twn"><b>${it.n}</b><small>${fm(pr(id))} لكل ${it.un}${have?` · في المخزن ${have}`:''}</small></div><div class="tws"><button data-tw="-:${id}">−</button><b>${n}</b><button data-tw="+:${id}">+</button></div></div>`}).join('')}</div>
<div class="twf"><div><span>المجموع</span><b>${fm(t.a)}</b></div><div><span>مساحة المخزن</span><b class="${t.u>free()+.01?'neg':''}">${Math.ceil(t.u)} من ${Math.floor(free())} وحدة فارغة</b></div><div><span>مالك</span><b class="${t.a>s.money?'neg':''}">${fm(s.money)}</b></div>
<button class="btn g" data-tw="buy" ${t.a>0?'':'disabled'}>🛒 اشترِ وضعها في المخزن</button></div></div>`}
function clk(e){const t=e.target.closest('[data-tw]');if(!t)return;const a=t.dataset.tw;if(a=='x'){close();return}
if(a.indexOf('s:')==0){M.sh=a.slice(2);draw();return}
if(a[1]==':'){const id=a.slice(2),n=M.c[id]||0;if(a[0]=='+')M.c[id]=n+1;else if(n>1)M.c[id]=n-1;else delete M.c[id];if(navigator.vibrate)try{navigator.vibrate(6)}catch(x){}draw();return}
if(a=='buy')buy()}
function buy(){const s=S(),t=tot();if(t.a<=0)return;if(t.u>free()+.01){toast('المخزن لا يتسع، وسّعه من «البناية والمخزن» أو قلّل الكمية','r');return}if(s.money<t.a){toast('المال لا يكفي','r');return}
const M_c=Object.assign({},M.c);s.money-=t.a;s.mats+=t.u;s.stk=s.stk||{};Object.keys(M.c).forEach(id=>s.stk[id]=(s.stk[id]||0)+M.c[id]);
const txt=Object.keys(M.c).map(id=>`${M.c[id]} ${IT[id].un} ${IT[id].n}`).join('، ');G().log(`🏪 اشترينا من السوق: ${txt} بـ${fm(t.a)}`,'g');
const had=s.rq;s.rq=null;close();if(window.W&&W.fx)W.fx('truck');G().save();G().render();
const bf=s.money+t.a,cc=Object.assign({},M_c);setTimeout(()=>run([[...ACC(),`شكرًا ${BOSS()} 🌹 وصلت البضاعة إلى المخزن، وهذا الحساب:\n${calc(cc,1)}\nالمجموع: ${fm(t.a)}\nكان في الصندوق ${fm(bf)} وأصبح ${fm(s.money)}.${had?'\nأبلغت مدير المشروع، وعاد العمّال إلى العمل.':''}`,'a']],[['حسنًا',null,'g']]),600)}

/* ---- رسالة الطلب: مدير المشروع ← المحاسب ← المدير ---- */
function chat(L){return `<div class="twc">${L.map(([i,h,t,c])=>`<div class="twg ${c||''}"><b>${i} ${E(h)}</b><span>«${E(t)}»</span></div>`).join('')}</div>`}
function need(){const s=S(),act=s.projects.filter(p=>p.out?(p.ph==null||p.ph>=2):true);if(!act.length)return null;
const low=act.length*9;if(s.mats>=low)return null;let want=Math.min(free(),act.length*26)-0;if(want<6)return null;
const kinds={};act.forEach(p=>{const k=p.out?(p.k||'b'):'b';kinds[k]=(kinds[k]||0)+1});const mix=[];const add=(id,w)=>mix.push([id,w]);
Object.keys(kinds).forEach(k=>{const w=kinds[k];if(k=='e'){add('wire',w*.6);add('pnl',w*.4)}else if(k=='p')add('pnt',w);else if(k=='t'){add('tile',w*.7);add('cem',w*.3)}else if(k=='s'){add('sewp',w*.6);add('grv',w*.4)}else if(k=='w'){add('crb',w*.6);add('cem',w*.4)}else if(k=='r'){add('grv',w*.6);add('sand',w*.4)}else{add('cem',w*.35);add('iron',w*.35);add('brk',w*.3)}});
const sw=mix.reduce((a,m)=>a+m[1],0),c={};mix.forEach(([id,w])=>{const q=Math.max(1,Math.round(want*w/sw/IT[id].u));c[id]=(c[id]||0)+q});
let u=Object.keys(c).reduce((a,id)=>a+IT[id].u*c[id],0);while(u>free()+.01){const id=Object.keys(c).sort((a,b)=>IT[b].u*c[b]-IT[a].u*c[a])[0];if(c[id]>1){c[id]--;u-=IT[id].u}else{delete c[id];u-=IT[id].u}if(!Object.keys(c).length)return null}
return {c,nm:act[0].nm}}
/* v67 (owner: «مدير المشروع يكول للمحاسب جهّز قائمة بهالقد سعر، المحاسب يدزها لأبو المخزن، أبو المخزن يكول موجود لو مو موجود، يرفعها للمدير،
   المدير يشتري بنفسه أو يكول لمدير المخزن اشتري إنت، وتطلع العملية الحسابية قدّام اللاعب») — messages appear one by one on the screen */
const BOSS=()=>S().sex=='f'?'مديرتنا':'مديرنا';
function ACC(){const a=G().of('acc')[0];return ['🧮',a?`${a.f?'المحاسبة':'المحاسب'} ${a.nm}`:'السكرتير']}
function STO(){const k=G().of('sto')[0];return k?['📦',`أمين المخزن ${k.nm}`]:null}
function PMN(){const e=G().engOf();return ['👷',e?`${e.f?'مديرة':'مدير'} المشروع ${e.nm}`:'رئيس العمّال']}
const qty=(c,id)=>`${c[id]} ${IT[id].un} ${IT[id].n}`;
function calc(c,show){return Object.keys(c).map(id=>`• ${qty(c,id)} × ${fm(pr(id))} = ${fm(pr(id)*c[id])}`).join('\n')}
let RUN=0;
function run(L,btns){RUN=1;let b=document.getElementById('twChat');if(b)b.remove();b=document.createElement('div');b.id='twChat';b.className='twch';b.innerHTML=`<div class="twcb"><div class="twch-h">📨 رسائل الشركة<button data-x="1">✖</button></div><div class="twc" id="twcL"></div><div class="twca" id="twcA"></div></div>`;document.body.append(b);
const box=b.querySelector('#twcL'),act=b.querySelector('#twcA');let i=0;const end=()=>{RUN=0;b.remove()};b.querySelector('[data-x]').onclick=end;
const nx=()=>{if(i>=L.length){act.innerHTML=(btns||[['حسنًا',null,'g']]).map((o,k)=>`<button class="btn ${o[2]||''}" data-k="${k}">${E(o[0])}</button>`).join('');act.onclick=e=>{const t=e.target.closest('[data-k]');if(!t)return;const f=(btns||[[0,null]])[+t.dataset.k][1];end();if(f)f()};act.scrollIntoView({block:'end',behavior:'smooth'});return}
const [ic,from,txt,c]=L[i++],ty=document.createElement('div');ty.className='twg '+(c||'')+' ty';ty.innerHTML=`<b>${ic} ${E(from)}</b><span class="dots"><i></i><i></i><i></i></span>`;box.append(ty);ty.scrollIntoView({block:'end',behavior:'smooth'});
setTimeout(()=>{ty.classList.remove('ty');ty.innerHTML=`<b>${ic} ${E(from)}</b><span>${E(txt)}</span>`;ty.scrollIntoView({block:'end',behavior:'smooth'});setTimeout(nx,900)},Math.min(2200,700+txt.length*12))};nx()}
function ask(force){const s=S();if(!s||s.over||s.job||RUN)return;if(!force&&(G().modal||document.hidden||!s.speed||document.getElementById('twM')||(window.W&&W.dState&&W.dState())||(window.W&&W.tripOn&&W.tripOn())))return;
if(!force&&s.rqD===s.day)return;if(s.dlv)return;const r=s.rq||need();if(!r)return;s.rq=r;s.rqD=s.day;
const c=r.c,ids=Object.keys(c),cost=ids.reduce((x,id)=>x+pr(id)*c[id],0),inv=s.stk||{},miss={},have=[];ids.forEach(id=>{const h=Math.floor(inv[id]||0);if(h>=c[id])have.push(id);else miss[id]=c[id]-h});
const P=PMN(),A=ACC(),K=STO(),mc=Object.keys(miss).reduce((x,id)=>x+pr(id)*miss[id],0),list=ids.map(id=>'• '+qty(c,id)).join('\n');
const L=[[P[0],`${P[1]} ← ${A[1]}`,`${(G().of('acc')[0]||{}).f?'أستاذة':'أستاذ'}، العمل في «${r.nm}» يحتاج مواد. جهّز لنا قائمة في حدود ${fm(Math.round(cost/50)*50)} حتى لا يتوقف العمل.`,''],
[A[0],`${A[1]} ← ${K?K[1]:'المخزن'}`,`${K?'أمين المخزن':'سأفحص المخزن بنفسي'}، هذه القائمة:\n${list}\n${K?'انظر ما الموجود عندك وما الناقص.':''}`,'a']];
const chk=ids.map(id=>miss[id]?(miss[id]<c[id]?`⚠️ ${IT[id].n}: عندي ${c[id]-miss[id]} فقط، ينقص ${miss[id]} ${IT[id].un}`:`❌ ${IT[id].n}: غير موجود، ينقص ${c[id]} ${IT[id].un}`):`✅ ${IT[id].n}: موجود`).join('\n');
L.push(K?[K[0],`${K[1]} ← ${A[1]}`,`فحصت المخزن:\n${chk}`,'k']:[A[0],A[1],`فحصت المخزن (لا يوجد أمين مخزن):\n${chk}`,'a']);
const ms=Object.keys(miss);
L.push([A[0],`${A[1]} ← لك`,ms.length?`${BOSS()}، ${have.length?`الموجود نصرفه للعمّال (${have.map(id=>IT[id].n).join('، ')})، و`:''}الناقص يجب شراؤه:\n${ms.map(id=>'• '+qty(miss,id)).join('\n')}\nكلفته في السوق تقريبًا ${fm(mc)}، وفي الصندوق ${fm(s.money)}. ماذا تأمر؟`:`${BOSS()}، كل المواد موجودة في المخزن. هل توافق أن نصرفها للعمّال؟`,'a']);
if(window.W&&W.talk){const e=G().engOf();W.talk(14,e&&e.f?'f':'pm')}
const btns=ms.length?[['🏪 سأشتري بنفسي',()=>open(miss,`طلب ${P[1]}: ${ms.map(id=>qty(miss,id)).join('، ')}`),'g'],...(K?[['📦 اجعل أمين المخزن يشتري',()=>dlv(miss),'y']]:[]),['❌ ليس الآن',()=>toast('سيذكّرك المحاسب غدًا'),'']]:[['✅ موافق — اصرفوها',()=>{s.rq=null;G().log('📦 صرفنا المواد من المخزن للعمّال','g');run([[K?K[0]:A[0],K?K[1]:A[1],'حسنًا، صرفناها للعمّال وبدؤوا العمل.','k']]);G().save()},'g']];
run(L,btns)}
/* أبو المخزن يشتري بنفسه: الفلوس تطلع هسه، والبضاعة توصل بعد شوية (ويّا 3% أجرة نقل) */
function dlv(c){const s=S(),K=STO()||['📦','أمين المخزن'],ids=Object.keys(c),sum=ids.reduce((x,id)=>x+pr(id)*c[id],0),nq=Math.round(sum*.03/10)*10,tot=sum+nq;
if(s.money<tot){run([[...ACC(),`${BOSS()}، في الصندوق ${fm(s.money)} فقط، والمشتريات تحتاج ${fm(tot)}. لا نستطيع الآن.`,'a']]);return}
const bf=s.money;s.money-=tot;s.dlv={c,sum,nq,bf,at:Date.now()+25000};G().log(`📦 خرج أمين المخزن ليشتري: ${ids.map(id=>qty(c,id)).join('، ')} (${fm(tot)})`,'y');G().save();G().render();if(window.W&&W.talk)W.talk(6,'acc');
run([[K[0],`${K[1]} ← لك`,`أمرك ${BOSS()}، سآخذ سيارة الحمل إلى السوق وأعود بالمواد بعد قليل.`,'k'],[...ACC(),`سلّمته ${fm(tot)} من الصندوق (منها ${fm(nq)} أجرة نقل).`,'a']])}
setInterval(()=>{const s=S();if(!s||!s.dlv||RUN||G().modal)return;if(Date.now()<s.dlv.at)return;const d=s.dlv;s.dlv=null;const ids=Object.keys(d.c);let u=0;s.stk=s.stk||{};ids.forEach(id=>{u+=IT[id].u*d.c[id];s.stk[id]=(s.stk[id]||0)+d.c[id]});s.mats=Math.min(G().mcap(),s.mats+u);s.rq=null;
if(window.W&&W.fx)W.fx('truck');G().log('🚚 عاد أمين المخزن ووُضعت البضاعة في المخزن','g');G().save();G().render();const K=STO()||['📦','أمين المخزن'];
run([[K[0],`${K[1]} ← لك`,`${BOSS()}، عدت من السوق ووضعت البضاعة في المخزن ✅`,'k'],[...ACC(),`شكرًا ${BOSS()} 🌹 هذا الحساب:\n${calc(d.c)}\nأجرة النقل: ${fm(d.nq)}\nالمجموع: ${fm(d.sum+d.nq)}\nكان في الصندوق ${fm(d.bf)} وأصبح ${fm(s.money)}.\nأبلغت مدير المشروع، وعاد العمّال إلى العمل.`,'a']])},1000);
setInterval(()=>{try{ask()}catch(e){}},5000);
/* المخزن بالأسماء ينقص ويّا الشغل */
setInterval(()=>{const s=S();if(s&&s.inv&&!Array.isArray(s.inv)){s.stk=Object.assign(s.stk||{},s.inv);s.inv=[]}},700);
setInterval(()=>{const s=S();if(!s||!s.stk)return;const ids=Object.keys(s.stk);let tu=0;ids.forEach(id=>{if(IT[id])tu+=IT[id].u*s.stk[id];else delete s.stk[id]});if(tu>s.mats+.01){const f=tu>0?Math.max(0,s.mats)/tu:0;ids.forEach(id=>{if(IT[id]){s.stk[id]*=f;if(s.stk[id]<.05)delete s.stk[id]}})}},2000);

window.TW={open,ask,btn:()=>`<div class="card twcard"><h3>🏪 محلات مواد البناء</h3><p class="note">محلات مواد إنشائية وصحيات وكهربائيات وأجهزة منزلية وطلاء وبلاط. اشترِ بالعدد (طن، حمولة، كرتون…) فيدخل المخزن. أرخص من زر «+10» في المخزن.</p><div class="acts"><button class="btn g" data-twopen="1">🏪 اذهب إلى السوق</button></div></div>`,
stock:()=>{const s=S(),ids=Object.keys(s.stk||{}).filter(id=>IT[id]&&s.stk[id]>=.5);return `<div class="card twcard"><h3>🏪 محلات مواد البناء</h3>${ids.length?`<div class="twin">${ids.map(id=>`<span>${IT[id].i} ${IT[id].n}: <b>${Math.round(s.stk[id])}</b> ${IT[id].un}</span>`).join('')}</div>`:'<p class="note">لا توجد في المخزن بضاعة مشتراة من السوق بأسمائها.</p>'}<div class="acts"><button class="btn g" data-twopen="1">🏪 اذهب إلى السوق</button>${s.rq?`<button class="btn y" data-twopen="rq">📨 طلب مدير المشروع</button>`:''}</div></div>`}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-twopen]');if(!t)return;const s=S();if(t.dataset.twopen=='rq'&&s.rq)ask(1);else open()});
})();
