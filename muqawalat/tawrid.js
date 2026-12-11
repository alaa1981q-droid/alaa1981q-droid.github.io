/* v65 «🏪 سوق القضاء + طلبات المواد» (owner: «مدير المشروع يخاطب المحاسب، المحاسب يرفع لي رسالة: محتاجين طنين اسمنت، طنين حديد…
   أوافق، أروح للسوق، الطن حديد يمّه زائد وناقص، أشتري، يدخل المخزن، والمحاسب يكول شكرًا مديرنا وصلت البضاعة»).
   Every item turns into the game's material units (u = base price / 50), so the building engine is unchanged.
   S.stk {id:qty} (was S.inv until v66 — clashed with ziyadat investments) = what is in the warehouse by name (shrinks with use), S.rq = the pending request {d,c:{id:qty},nm}. */
(function(){
const G=()=>window.__G,S=()=>G()&&G().S,fm=n=>G().fm(n),E=s=>G().esc(s),toast=(t,k)=>G().toast(t,k);
const SH=[
 {k:'b',i:'🧱',n:'مواد إنشائية',L:[['cem','🧱','إسمنت','طن',120],['iron','🔩','حديد تسليح','طن',900],['brk','🟫','طابوق','ألف',180],['sand','🏖️','رمل','نقلة',90],['grv','🪨','حصو','نقلة',110],['jss','⬜','جص','طن',100]]},
 {k:'s',i:'🚿',n:'صحيات',L:[['pipe','🔧','بوريات مي','ربطة',60],['sewp','🕳️','بايبات مجاري','قطعة',140],['sink','🚰','مغاسل','قطعة',75],['tank','🛢️','خزّان مي','قطعة',200],['wc','🚽','طقم حمّام','طقم',350]]},
 {k:'e',i:'💡',n:'كهربائيات',L:[['wire','🧵','وايرات','لفّة',85],['swt','🔌','بلكات وسويچات','كرتون',40],['pnl','⚡','لوحة كهرباء وقواطع','قطعة',150],['lmp','💡','إنارة','كرتون',70]]},
 {k:'h',i:'🏠',n:'أجهزة منزلية',L:[['ac','❄️','سبلت','جهاز',750],['htr','♨️','سخّان مي','جهاز',180],['fan','🌀','مراوح سقفية','كرتون',120]]},
 {k:'f',i:'🎨',n:'صبغ وكاشي',L:[['pnt','🎨','صبغ','سطل',35],['tile','🟦','كاشي','10 متر',95],['crb','🟨','كربستون','20 قطعة',80]]}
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
${M.why?`<div class="twq">🧮 ${E(M.why)}</div>`:''}<p class="note">أسعار اليوم ${mf>1.05?'📈 غالية شوية':mf<.95?'📉 رخيصة، فرصة!':'عادية'}. الشي اللي تشتريه ينزل بالمخزن ويشتغلون بيه العمّال.</p>
<div class="twt">${SH.map(x=>`<button data-tw="s:${x.k}" class="${x.k==M.sh?'on':''}">${x.i} ${x.n}${x.L.some(l=>M.c[l[0]])?' •':''}</button>`).join('')}</div>
<div class="twl">${sh.L.map(([id])=>{const it=IT[id],n=M.c[id]||0,have=Math.floor((s.stk&&s.stk[id])||0);return `<div class="twi${n?' on':''}"><span class="twe">${it.i}</span><div class="twn"><b>${it.n}</b><small>${fm(pr(id))} لكل ${it.un}${have?` · بالمخزن ${have}`:''}</small></div><div class="tws"><button data-tw="-:${id}">−</button><b>${n}</b><button data-tw="+:${id}">+</button></div></div>`}).join('')}</div>
<div class="twf"><div><span>المجموع</span><b>${fm(t.a)}</b></div><div><span>مكان المخزن</span><b class="${t.u>free()+.01?'neg':''}">${Math.ceil(t.u)} من ${Math.floor(free())} وحدة فاضية</b></div><div><span>فلوسك</span><b class="${t.a>s.money?'neg':''}">${fm(s.money)}</b></div>
<button class="btn g" data-tw="buy" ${t.a>0?'':'disabled'}>🛒 اشتري ونزّلها بالمخزن</button></div></div>`}
function clk(e){const t=e.target.closest('[data-tw]');if(!t)return;const a=t.dataset.tw;if(a=='x'){close();return}
if(a.indexOf('s:')==0){M.sh=a.slice(2);draw();return}
if(a[1]==':'){const id=a.slice(2),n=M.c[id]||0;if(a[0]=='+')M.c[id]=n+1;else if(n>1)M.c[id]=n-1;else delete M.c[id];if(navigator.vibrate)try{navigator.vibrate(6)}catch(x){}draw();return}
if(a=='buy')buy()}
function buy(){const s=S(),t=tot();if(t.a<=0)return;if(t.u>free()+.01){toast('المخزن ما يكفي، وسّعه من «البناية والمخزن» أو نقّص الكمية','r');return}if(s.money<t.a){toast('الفلوس ما تكفي','r');return}
s.money-=t.a;s.mats+=t.u;s.stk=s.stk||{};Object.keys(M.c).forEach(id=>s.stk[id]=(s.stk[id]||0)+M.c[id]);
const txt=Object.keys(M.c).map(id=>`${M.c[id]} ${IT[id].un} ${IT[id].n}`).join('، ');G().log(`🏪 اشترينا من السوق: ${txt} بـ${fm(t.a)}`,'g');
const had=s.rq;s.rq=null;close();if(window.W&&W.fx)W.fx('truck');G().save();G().render();
const a=G().of('acc')[0],an=a?a.nm:'السكرتير';setTimeout(()=>G().show({t:'🚚 وصلت البضاعة',b:'',html:chat([[ '🧮',`${a?'المحاسب':'السكرتير'} ${an} ← للمدير`,`شكرًا ${G().S.sex=='f'?'مديرتنا':'مديرنا'} 🌹 البضاعة وصلت للمخزن: ${txt}.${had?' بلّغت مدير المشروع، والعمّال رجعوا يشتغلون.':''}`,'a']]),o:[['تمام',null,'g']]}),700)}

/* ---- رسالة الطلب: مدير المشروع ← المحاسب ← المدير ---- */
function chat(L){return `<div class="twc">${L.map(([i,h,t,c])=>`<div class="twg ${c||''}"><b>${i} ${E(h)}</b><span>«${E(t)}»</span></div>`).join('')}</div>`}
function need(){const s=S(),act=s.projects.filter(p=>p.out?(p.ph==null||p.ph>=2):true);if(!act.length)return null;
const low=act.length*9;if(s.mats>=low)return null;let want=Math.min(free(),act.length*26)-0;if(want<6)return null;
const kinds={};act.forEach(p=>{const k=p.out?(p.k||'b'):'b';kinds[k]=(kinds[k]||0)+1});const mix=[];const add=(id,w)=>mix.push([id,w]);
Object.keys(kinds).forEach(k=>{const w=kinds[k];if(k=='e'){add('wire',w*.6);add('pnl',w*.4)}else if(k=='p')add('pnt',w);else if(k=='t'){add('tile',w*.7);add('cem',w*.3)}else if(k=='s'){add('sewp',w*.6);add('grv',w*.4)}else if(k=='w'){add('crb',w*.6);add('cem',w*.4)}else if(k=='r'){add('grv',w*.6);add('sand',w*.4)}else{add('cem',w*.35);add('iron',w*.35);add('brk',w*.3)}});
const sw=mix.reduce((a,m)=>a+m[1],0),c={};mix.forEach(([id,w])=>{const q=Math.max(1,Math.round(want*w/sw/IT[id].u));c[id]=(c[id]||0)+q});
let u=Object.keys(c).reduce((a,id)=>a+IT[id].u*c[id],0);while(u>free()+.01){const id=Object.keys(c).sort((a,b)=>IT[b].u*c[b]-IT[a].u*c[a])[0];if(c[id]>1){c[id]--;u-=IT[id].u}else{delete c[id];u-=IT[id].u}if(!Object.keys(c).length)return null}
return {c,nm:act[0].nm}}
function ask(force){const s=S();if(!s||s.over||s.job)return;if(!force&&(G().modal||document.hidden||!s.speed||document.getElementById('twM')||(window.W&&W.dState&&W.dState())||(window.W&&W.tripOn&&W.tripOn())))return;
if(!force&&s.rqD===s.day)return;const r=s.rq||need();if(!r)return;s.rq=r;s.rqD=s.day;
const e=G().engOf(),a=G().of('acc')[0],pm=e?e.nm:'رئيس العمّال',an=a?a.nm:'السكرتير',L=Object.keys(r.c).map(id=>`${r.c[id]} ${IT[id].un} ${IT[id].n}`),cost=Object.keys(r.c).reduce((x,id)=>x+pr(id)*r.c[id],0),boss=s.sex=='f'?'مديرتنا':'مديرنا';
G().show({t:'📨 رسالة من المحاسب',b:'',html:chat([['👷',`${e?'مدير المشروع':'رئيس العمّال'} ${pm} ← ${a?'للمحاسب':'للسكرتير'} ${a?an:''}`,`${a?'أستاذ '+an:'ها أستاذ'}، المواد بالمخزن قربت تخلص والشغل بـ«${r.nm}» راح يوكف. نحتاج: ${L.join('، ')}.`,''],['🧮',`${a?'المحاسب':'السكرتير'} ${an} ← لك`,`${boss}، مدير المشروع طالب مواد:\n• ${L.join('\n• ')}\nكلفتها بالسوق اليوم تقريبًا ${fm(cost)}. توافق؟`,'a']]),
o:[['✅ موافق — أروح للسوق',()=>open(r.c,`طلب مدير المشروع ${pm}: ${L.join('، ')}`),'g'],['❌ مو هسه',()=>{toast('المحاسب يذكّرك باچر إذا بعدها ناقصة')},'']]})}
setInterval(()=>{try{ask()}catch(e){}},5000);
/* المخزن بالأسماء ينقص ويّا الشغل */
setInterval(()=>{const s=S();if(s&&s.inv&&!Array.isArray(s.inv)){s.stk=Object.assign(s.stk||{},s.inv);s.inv=[]}},700);
setInterval(()=>{const s=S();if(!s||!s.stk)return;const ids=Object.keys(s.stk);let tu=0;ids.forEach(id=>{if(IT[id])tu+=IT[id].u*s.stk[id];else delete s.stk[id]});if(tu>s.mats+.01){const f=tu>0?Math.max(0,s.mats)/tu:0;ids.forEach(id=>{if(IT[id]){s.stk[id]*=f;if(s.stk[id]<.05)delete s.stk[id]}})}},2000);

window.TW={open,ask,btn:()=>`<div class="card twcard"><h3>🏪 سوق القضاء</h3><p class="note">محلات مواد إنشائية، صحيات، كهربائيات، أجهزة منزلية، صبغ وكاشي. اشتري بالعدد (طن، نقلة، كرتون…) وينزل بالمخزن. أرخص من «+10» بالمخزن.</p><div class="acts"><button class="btn g" data-twopen="1">🏪 روح للسوق</button></div></div>`,
stock:()=>{const s=S(),ids=Object.keys(s.stk||{}).filter(id=>IT[id]&&s.stk[id]>=.5);return `<div class="card twcard"><h3>🏪 سوق القضاء</h3>${ids.length?`<div class="twin">${ids.map(id=>`<span>${IT[id].i} ${IT[id].n}: <b>${Math.round(s.stk[id])}</b> ${IT[id].un}</span>`).join('')}</div>`:'<p class="note">المخزن ما بي بضاعة مشتراة من السوق بالأسماء.</p>'}<div class="acts"><button class="btn g" data-twopen="1">🏪 روح للسوق</button>${s.rq?`<button class="btn y" data-twopen="rq">📨 طلب مدير المشروع</button>`:''}</div></div>`}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-twopen]');if(!t)return;const s=S();if(t.dataset.twopen=='rq'&&s.rq)ask(1);else open()});
})();
