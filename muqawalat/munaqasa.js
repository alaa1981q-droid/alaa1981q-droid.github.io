/* v58 «🏛️ مناقصة القضاء» (owner: «أهم شي عندي شركتين بنفس المنطقة يدخلون مشروع واحد»)
   One municipal project per district every 2 real days (Baghdad days). Day 1 of the slot = sealed bids, day 2 = result.
   The tender itself is the same for everyone (seeded from district key + slot), so nobody has to create it on the server.
   A bid rides inside the player's public snapshot (pub/<uid>.s → tb), so NO new Firebase rules are needed.
   Partnership: the bidder names a partner company (tb.pt); the partner accepts (its tb.j = bidder uid) → joint bid,
   each company builds HALF of the project in its own game for half of the price. Two AI rivals bid too. */
(function(){
const G=()=>window.__G,S=()=>G().S,E=s=>G().esc(s),fm=n=>G().fm(n);
const tr=(a,e)=>window.T?window.T(a,e):a; /* i18n: local name T is the tender object in this file */
const DAY=864e5,BG=3*3600e3,now=()=>(G()&&G().now)?G().now():Date.now(),rday=t=>Math.floor((t+BG)/DAY);
const H=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rng=a=>()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const TP=[[tr('مدرسة القضاء الجديدة','New district school'),'🏫',3],[tr('تبليط الشارع العام بالإسفلت','Asphalt for the main road'),'🛣️',2],[tr('شبكة مجاري الحي الجديد','Sewer network for the new area'),'🕳️',2],[tr('مستوصف صحي','Health clinic'),'🏥',4],[tr('جسر صغير على النهر','Small river bridge'),'🌉',5],[tr('بناية دوائر الحكومة','Government offices building'),'🏛️',4],[tr('ملعب رياضي للشباب','Youth sports field'),'🏟️',3],[tr('مجمع سكني للموظفين','Staff housing complex'),'🏘️',6],[tr('أرصفة وإنارة الشارع التجاري','Sidewalks and lights for the market street'),'💡',2],[tr('سوق شعبي مسقّف','Covered local market'),'🏪',3]];
const AIN=[tr('شركة الرافدين للمقاولات','Al-Rafidain Contracting'),tr('شركة بابل الهندسية','Babylon Engineering'),tr('مجموعة دجلة للإعمار','Tigris Building Group'),tr('شركة الفرات الذهبي','Golden Euphrates Co.'),tr('شركة سومر للبناء','Sumer Construction'),tr('شركة أور الحديثة','Modern Ur Co.'),tr('شركة الجنوب للإنشاءات','South Builders'),tr('شركة البصرة الحديثة','Modern Basra Co.')];
const PR=[[tr('💸 سعر منخفض','💸 Low price'),.88,tr('فرصة فوز أكبر','Better chance to win')],[tr('⚖️ سعر متوسط','⚖️ Medium price'),1,tr('فرصة متوسطة','Medium chance')],[tr('💰 سعر مرتفع','💰 High price'),1.12,tr('ربح أكبر وفرصة أقل','More profit, less chance')]];
const dk=()=>{const s=S();return s&&s.loc&&s.loc.k?s.loc.k:'x'};
function cur(){const d=rday(now()),k=Math.floor(d/2);return {k,open:d%2==0,end:(k*2+1)*DAY-BG,next:(k*2+2)*DAY-BG}}
function tender(k){const r=rng(H(dk()+'|'+k)),t=TP[Math.floor(r()*TP.length)],v=Math.round((16000+t[2]*9000)*(.85+r()*.3)/500)*500;
 const ai=[0,1].map(i=>({u:'ai'+i,n:AIN[Math.floor(r()*AIN.length)]+(i?' ':''),p:Math.round((.86+r()*.3)*100)/100,cr:Math.round((3+r()*1.6)*10)/10,l:t[2]+Math.floor(r()*4),t:i,ai:1}));if(ai[1].n.trim()==ai[0].n)ai[1].n=AIN[(AIN.indexOf(ai[0].n)+3)%AIN.length];ai.forEach(a=>a.n=a.n.trim());
 return {k,n:t[0],i:t[1],need:t[2],v,w:Math.round(v/150),ai}}
const snap=x=>{if(x._s)return x._s;try{x._s=JSON.parse(x.s||'{}')}catch(e){x._s={}}return x._s};
const others=()=>(window.ON&&ON.dist)?ON.dist():[];
const myU=()=>(window.ON&&ON.uid&&ON.uid())||'me';
const crOf=s=>s&&s.cr&&s.cr.length?Math.round(s.cr.reduce((q,x)=>q+x.s,0)/s.cr.length*10)/10:3;
/* every company of the district with its bid for slot k */
function people(k){const me={u:myU(),n:S().name,b:S().boss,l:S().lvl,cr:crOf(S()),tb:S().tb,me:1};
 return [me].concat(others().filter(x=>!x.j).map(x=>{const s=snap(x);return {u:x.u,n:x.n,b:x.b,l:x.l,cr:s.cr?s.cr[0]:3,tb:s.tb,tp:s.tp,t:x.t}}))}
const bidOf=(p,k)=>p.tb&&p.tb.k===k&&p.tb.dk===dk()?p.tb:null;
function entries(k){const T=tender(k),P=people(k),out=[];
 P.forEach(p=>{const b=bidOf(p,k);if(!b||b.j)return;let pt=null;if(b.pt){const q=P.find(x=>x.u===b.pt),qb=q&&bidOf(q,k);if(q&&qb&&qb.j===p.u)pt=q}
  const lv=p.l+(pt?pt.l:0),ok=lv>=T.need,cr=pt?(p.cr+pt.cr)/2:p.cr;out.push({u:p.u,n:p.n+(pt?' + '+pt.n:''),p:b.p,cr,pt,me:p.me||(pt&&pt.me),lead:p,ok,t:b.t||0,sc:b.p*(1-.04*(cr-3))*(pt?.96:1)})});
 T.ai.forEach(a=>out.push({u:a.u,n:a.n,p:a.p,cr:a.cr,ok:true,ai:1,t:a.t,sc:a.p*(1-.04*(a.cr-3))}));
 return out.filter(e=>e.ok).sort((a,b)=>(a.sc-b.sc)||(a.t-b.t))}
function invites(k){return people(k).filter(p=>!p.me&&bidOf(p,k)&&bidOf(p,k).pt===myU()&&!bidOf(p,k).j)}
function hoursLeft(t){const h=Math.max(0,(t-now())/36e5);return h>=1?Math.round(h)+tr(' ساعة',' h'):Math.max(1,Math.round(h*60))+tr(' دقيقة',' min')}
function pub(){G().save();if(window.ON&&ON.pubNow)ON.pubNow()}

/* v128 (owner: «المناقصة ما تنفهم… خلّيها بسيطة لكل الناس، وبالفصحى»): one clear sentence on how it works, price only (no %), the winner line first, the player's row marked, rivals called «شركة منافسة». */
function card(){const s=S();if(!s)return '';const c=cur(),T=tender(c.k),my=bidOf({tb:s.tb},c.k);let o=`<div class="card mqc" style="border:2px solid #c9a227;background:linear-gradient(#fffaf0,#fff)"><h3>${tr('🏛️ مناقصة البلدية:','🏛️ Municipal tender:')} ${T.i} ${E(T.n)}</h3>`;
 o+=`<p class="note" style="background:#fff3cd;border-radius:8px;padding:8px 10px;color:#5a4300">${tr('💡 البلدية تريد تنفيذ هذا المشروع. كل شركة تقدّم سعرها، و<b>الشركة صاحبة أقل سعر تفوز</b> بالمشروع وتنفّذه وتأخذ ماله.','💡 The municipality wants this project built. Every company offers a price, and <b>the lowest price wins</b> the project, builds it and gets paid.')}</p>`;
 o+=`<div class="row">${tr('💵 قيمة المشروع تقريبًا','💵 Project value (about)')}<b>${fm(T.v)}</b></div><div class="row">${tr('🏅 يُقبل من شركات المستوى','🏅 Open to companies at level')}<b>${tr(`${T.need} فأعلى`,`${T.need} or higher`)}</b></div>`;
 if(c.open){o+=`<div class="row">${tr('⏳ آخر موعد للتقديم','⏳ Deadline')}<b>${tr(`بعد ${hoursLeft(c.end)}`,`in ${hoursLeft(c.end)}`)}</b></div><p class="note">${tr('تبقى الأسعار مخفية حتى تظهر النتيجة غدًا. تقييم الزبائن الجيد يساعدك قليلًا. ويمكنك أن تدخل مع شركة جارة شريكةً لك: يُجمع مستواكما، وتنفّذ كل شركة نصف المشروع وتأخذ نصف ماله.','Prices stay hidden until the result tomorrow. A good customer rating helps a little. You can also team up with a neighbour company: your levels add up, and each company builds half and gets half the money.')}</p>`;
  const iv=invites(c.k);iv.forEach(p=>{const b=bidOf(p,c.k);o+=`<div class="qki" style="background:#eef7ff"><b>${tr(`🤝 شركة «${E(p.n)}» تدعوك لتكون شريكها في هذه المناقصة`,`🤝 "${E(p.n)}" invites you to be its partner in this tender`)}</b><span>${tr(`سعرهم ${fm(Math.round(T.v*b.p))} · إذا فزتم تنفّذ كل شركة النصف وتأخذ ${fm(Math.round(T.v*b.p/2))}`,`Their price ${fm(Math.round(T.v*b.p))} · if you win, each company builds half and gets ${fm(Math.round(T.v*b.p/2))}`)}</span><div class="acts">${my&&my.j===p.u?tr('<b class="pos">✅ وافقتَ، انتظر النتيجة</b>','<b class="pos">✅ You agreed. Wait for the result</b>'):`<button class="btn g" data-mq="join" data-u="${E(p.u)}">${tr('🤝 أوافق على الشراكة','🤝 Accept partnership')}</button>`}</div></div>`});
  if(my&&!my.j){const pt=my.pt?people(c.k).find(x=>x.u===my.pt):null,acc=pt&&bidOf(pt,c.k)&&bidOf(pt,c.k).j===myU();
   o+=`<div class="row">${tr('📨 سعرك المقدَّم','📨 Your price')}<b class="pos">${fm(Math.round(T.v*my.p))}</b></div>${pt?`<div class="row">${tr('🤝 شريكك','🤝 Your partner')}<b>${E(pt.n)} · ${acc?tr('✅ وافق','✅ agreed'):tr('⏳ لم يوافق بعد','⏳ not yet')}</b></div>`:''}<div class="acts"><button class="btn" data-mq="cancel">${tr('↩️ اسحب عرضي','↩️ Withdraw my bid')}</button></div>`}
  else if(!my){const lvOk=s.lvl>=T.need,P=people(c.k).filter(x=>!x.me&&!(bidOf(x,c.k)&&!bidOf(x,c.k).j));
   o+=`<div class="row">${tr('🤝 شريك (اختياري)','🤝 Partner (optional)')}<select id="mqPt" style="max-width:60%"><option value="">${tr('بدون شريك، أدخل وحدي','No partner, I go alone')}</option>${P.map(x=>`<option value="${E(x.u)}">${E(x.n)} · ${tr('المستوى','level')} ${x.l}</option>`).join('')}</select></div>`;
   o+=`<p class="note" style="margin:6px 0 4px"><b>${tr('اختر سعرك:','Choose your price:')}</b></p><div class="acts" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${PR.map(([l,f,h])=>`<button class="btn ${f<1?'g':f>1?'y':''}" data-mq="bid" data-f="${f}" style="padding:8px 4px;font-size:13px">${l}<br><b>${fm(Math.round(T.v*f))}</b><br><small>${h}</small></button>`).join('')}</div><p class="note">${tr(`رسوم أوراق المناقصة ${fm(bidC())}.`,`Tender paperwork fee: ${fm(bidC())}.`)}${lvOk?'':tr(` ⚠️ مستواك ${s.lvl} أقل من ${T.need}، فلا يُقبل عرضك إلا مع شريك.`,` ⚠️ Your level ${s.lvl} is below ${T.need}, so you can only bid with a partner.`)}</p>`}
  const n=people(c.k).filter(p=>{const b=bidOf(p,c.k);return b&&!b.j}).length+T.ai.length;o+=`<div class="note">${tr(`📨 عدد العروض حتى الآن: ${n}`,`📨 Bids so far: ${n}`)}</div>`}
 else{const L=entries(c.k),wn=L[0];
  o+=wn?(wn.me?`<div class="qki" style="background:#e6f6ec;border:2px solid #1f8a5b"><b style="font-size:17px">${tr('🏆 فازت شركتك بالمشروع!','🏆 Your company won the project!')}</b><span>${tr(`لأنك قدّمت أقل سعر: ${fm(Math.round(T.v*wn.p))}. ستجده في قائمة الأعمال الجارية.`,`You offered the lowest price: ${fm(Math.round(T.v*wn.p))}. You'll find it in your running work.`)}</span></div>`:`<div class="qki" style="background:#f4f4f4"><b>${tr(`📢 فازت «${E(wn.n)}» بالمشروع`,`📢 "${E(wn.n)}" won the project`)}</b><span>${tr('لأنها قدّمت أقل سعر. لم تفز هذه المرة، وستُفتح مناقصة جديدة قريبًا.','They offered the lowest price. You didn\'t win this time; a new tender opens soon.')}</span></div>`):'';
  o+=`<p class="note" style="margin:8px 0 2px"><b>${tr('ترتيب الأسعار (الأقل أولًا):','Prices (lowest first):')}</b></p>`+L.slice(0,6).map((e,i)=>`<div class="row"${e.me?' style="background:#fff3cd;border-radius:6px;padding:2px 6px"':''}>${['🥇','🥈','🥉'][i]||'▫️'} ${E(e.n)}${e.me?tr(' <small>(شركتك)</small>',' <small>(your company)</small>'):e.ai?tr(' <small>(شركة منافسة)</small>',' <small>(rival company)</small>'):''}<b>${fm(Math.round(T.v*e.p))}</b></div>`).join('')+`<p class="note">${tr(`المناقصة القادمة تُفتح بعد ${hoursLeft(c.next)}.`,`The next tender opens in ${hoursLeft(c.next)}.`)}</p>`}
 const mp=(s.projects||[]).find(p=>p.mq!=null);if(mp){const pc=Math.floor(mp.d/mp.w*100);let po='';if(mp.ptu){const q=others().find(x=>x.u===mp.ptu),tp=q&&snap(q).tp;if(tp&&tp[0]===mp.mq)po=tr(` · شريكك ${E(mp.pt)}: ${tp[1]}%`,` · your partner ${E(mp.pt)}: ${tp[1]}%`)}o+=`<div class="row">${tr('🏗️ مشروعك من المناقصة','🏗️ Your tender project')}<b>${E(mp.nm)} · ${tr(`أُنجز ${pc}%`,`${pc}% done`)}${po}</b></div>`}
 return o+'</div>'}
const bidC=()=>200+S().lvl*50;
function act(a,el){const s=S(),c=cur();if(!c.open){G().toast(tr('التقديم مغلق الآن، انتظر المناقصة القادمة','Bidding is closed now. Wait for the next tender'),'r');return}const T=tender(c.k);
 if(a==='bid'){const f=+el.dataset.f,pt=(document.getElementById('mqPt')||{}).value||'';const P=people(c.k),q=pt?P.find(x=>x.u===pt):null;
  if(!q&&s.lvl<T.need){G().toast(tr(`مستواك أقل من ${T.need}، اختر شريكًا لتدخل`,`Your level is below ${T.need}. Choose a partner to bid`),'r');return}if(q&&s.lvl+q.l<T.need){G().toast(tr('مستواك ومستوى شريكك معًا لا يكفيان','Your level plus your partner\'s is not enough'),'r');return}
  if(s.money<bidC()){G().toast(tr('المال لا يكفي لرسوم أوراق المناقصة','Not enough money for the tender fee'),'r');return}s.money-=bidC();s.tb={k:c.k,dk:dk(),p:f,t:now(),pt:q?q.u:'',pn:q?q.n:''};G().log&&G().log(tr(`🏛️ قدّمنا على مناقصة البلدية «${T.n}» بسعر ${fm(Math.round(T.v*f))}${q?` مع شريكنا «${q.n}»`:''}`,`🏛️ We bid on the municipal tender "${T.n}" at ${fm(Math.round(T.v*f))}${q?` with our partner "${q.n}"`:''}`),'n');
  G().toast(q?tr(`📨 قُدّم عرضك، وأُرسل الطلب إلى «${q.n}» ليوافق`,`📨 Bid sent, and "${q.n}" was asked to agree`):tr('📨 قُدّم عرضك، وتظهر النتيجة غدًا','📨 Bid sent. The result comes tomorrow'),'g')}
 else if(a==='cancel'){s.tb=null;G().toast(tr('سُحب عرضك','Bid withdrawn'))}
 else if(a==='join'){s.tb={k:c.k,dk:dk(),j:el.dataset.u,t:now()};G().toast(tr('🤝 أصبحتما شريكين، وتظهر النتيجة غدًا','🤝 You are partners now. The result comes tomorrow'),'g')}
 pub();G().render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mq]');if(b){e.preventDefault();act(b.dataset.mq,b)}});

/* result: award the project to the winner (and its partner), tell everyone else once */
function tick(){const s=S();if(!s||s.over||G().modal)return;const c=cur();
 if(c.open){const iv=invites(c.k).filter(p=>!(s.mqI||[]).includes(p.u+':'+c.k));if(iv.length){s.mqI=(s.mqI||[]).slice(-20).concat(iv.map(p=>p.u+':'+c.k));G().toast(tr(`🤝 شركة «${iv[0].n}» تدعوك لتكون شريكها في المناقصة، انظر صفحة «المشاريع»`,`🤝 "${iv[0].n}" invites you to partner in the tender. See the "Projects" page`),'g')}
  if(s.mqA!==c.k&&s.lvl>=2&&s.name){s.mqA=c.k;const T=tender(c.k);G().show({t:tr('🏛️ مناقصة جديدة في منطقتك!','🏛️ A new tender in your area!'),b:tr(`البلدية تريد تنفيذ «${T.n}» بقيمة تقريبية ${fm(T.v)}.\nقدّم سعرك قبل منتصف الليل، والشركة صاحبة أقل سعر تفوز بالمشروع غدًا. يمكنك أن تدخل وحدك أو مع شركة جارة شريكةً لك.`,`The municipality wants "${T.n}" built, worth about ${fm(T.v)}.\nOffer your price before midnight. The lowest price wins the project tomorrow. You can bid alone or with a neighbour company as a partner.`),o:[[tr('🏛️ اعرض المناقصة','🏛️ Show the tender'),()=>G().setTab('proj'),'y'],[tr('لاحقًا','Later'),null,'']]})}
  return}
 if(!s.tb||s.tb.k!==c.k||s.mqR===c.k)return;
 /* logged in: decide only from a district list fetched AFTER bidding closed, so every company sees the same bids */
 if(window.ON&&ON.uid&&ON.uid()){if((ON.listT()||0)<c.end){if(!tick.rq||Date.now()-tick.rq>60000){tick.rq=Date.now();ON.ref()}return}}s.mqR=c.k;const T=tender(c.k),L=entries(c.k),wn=L[0];if(!wn)return;
 const mine=wn.me,joint=!!wn.pt;if(mine){const f=wn.p,v=Math.round(T.v*f/(joint?2:1)/50)*50,w=Math.round(T.w/(joint?2:1)),ptn=joint?(wn.lead.me?wn.pt.n:wn.lead.n):'',ptu=joint?(wn.lead.me?wn.pt.u:wn.lead.u):'';
  G().mqAward({k:c.k,nm:tr(`${T.i} ${T.n}${joint?' (نصف المشروع)':''} — مناقصة البلدية`,`${T.i} ${T.n}${joint?' (half the project)':''} — municipal tender`),v,w,pt:ptn,ptu});
  G().show({t:tr('🏆 فزنا بمناقصة البلدية!','🏆 We won the municipal tender!'),b:tr(`فازت شركتنا بمشروع «${T.n}» لأن سعرنا كان الأقل${joint?`، مع شريكنا «${ptn}»، وتنفّذ كل شركة نصفه`:''}.\nحصتنا ${fm(v)}، واستلمنا الدفعة الأولى. المشروع الآن في قائمة أعمالنا.`,`Our company won "${T.n}" because our price was the lowest${joint?`, with our partner "${ptn}"; each company builds half`:''}.\nOur share is ${fm(v)}, and we got the first payment. The project is now in our work list.`),o:[[tr('🏗️ لنبدأ العمل','🏗️ Let\'s start'),()=>G().setTab('proj'),'g']]})}
 else{G().show({t:tr('🏛️ نتيجة مناقصة البلدية','🏛️ Municipal tender result'),b:tr(`فازت شركة «${wn.n}» بمشروع «${T.n}» لأنها قدّمت أقل سعر: ${fm(Math.round(T.v*wn.p))}.\nلم يفز عرضنا هذه المرة. المناقصة القادمة بعد ${hoursLeft(c.next)}.`,`"${wn.n}" won "${T.n}" with the lowest price: ${fm(Math.round(T.v*wn.p))}.\nOur bid didn't win this time. The next tender is in ${hoursLeft(c.next)}.`),o:[[tr('حسنًا','OK'),null,'y']]})}
 G().save()}
setInterval(()=>{try{tick()}catch(e){}},15000);setTimeout(()=>{try{tick()}catch(e){}},6000);
window.MNQ={card,tender,cur,entries,tick,people,_dk:dk};
})();
