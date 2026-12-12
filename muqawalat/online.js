/* شركة المقاولات — اللعب أونلاين: دخول بحساب Google، حفظ الشركة بالسيرفر، مكان الشركة (دولة/محافظة/قضاء)،
   الشركات بنفس القضاء، الزيارة، وديوان القضاء (دردشة). قاعدة: Firebase muqawalat-game */
(()=>{
const CFG={apiKey:"AIzaSyAS9dJ9d7Blc0upAphFDY-rtuz5CY9M9B0",authDomain:"muqawalat-game.firebaseapp.com",databaseURL:"https://muqawalat-game-default-rtdb.europe-west1.firebasedatabase.app",projectId:"muqawalat-game",storageBucket:"muqawalat-game.firebasestorage.app",messagingSenderId:"1095109472204",appId:"1:1095109472204:web:e683364d876d442ae13769"};
const LINK='https://alaa1981q-droid.github.io/muqawalat/';
const IQ=[
['بغداد',['الرصافة','الكرخ','الأعظمية','الكاظمية','مدينة الصدر','المدائن','أبو غريب','المحمودية','الطارمية']],
['البصرة',['مركز البصرة','الزبير','أبو الخصيب','شط العرب','القرنة','المدينة','الفاو','الدير','الهارثة']],
['نينوى',['الموصل','تلعفر','سنجار','الحمدانية','تلكيف','الشيخان','الحضر','البعاج','مخمور']],
['أربيل',['أربيل','سوران','شقلاوة','كويسنجق','خبات','ميركسور','جومان']],
['السليمانية',['السليمانية','رانية','دوكان','بنجوين','جمجمال','كلار','دربندخان','شهرزور','بشدر','ماوت']],
['دهوك',['دهوك','زاخو','العمادية','سميل','عقرة','بردرش']],
['حلبجة',['حلبجة','خورمال','سيروان','بيارة']],
['كركوك',['كركوك','الحويجة','داقوق','الدبس']],
['صلاح الدين',['تكريت','سامراء','بلد','الدجيل','الشرقاط','بيجي','الدور','طوز خورماتو']],
['ديالى',['بعقوبة','المقدادية','الخالص','بلدروز','خانقين','كفري']],
['الأنبار',['الرمادي','الفلوجة','هيت','حديثة','عانة','راوة','القائم','الرطبة','الكرمة']],
['بابل',['الحلة','المحاويل','المسيب','الهاشمية','القاسم']],
['كربلاء',['كربلاء','الهندية','عين التمر']],
['النجف',['النجف','الكوفة','المناذرة']],
['القادسية',['الديوانية','عفك','الشامية','الحمزة']],
['المثنى',['السماوة','الرميثة','الخضر','السلمان','الوركاء']],
['ذي قار',['الناصرية','الشطرة','الرفاعي','سوق الشيوخ','الجبايش','قلعة سكر','الغراف']],
['ميسان',['العمارة','علي الغربي','الميمونة','المجر الكبير','قلعة صالح','الكحلاء']],
['واسط',['الكوت','الصويرة','العزيزية','النعمانية','الحي','بدرة']]];
const CT=[['IQ','العراق'],['KW','الكويت'],['SA','السعودية'],['IR','إيران'],['SY','سوريا'],['JO','الأردن'],['LB','لبنان'],['BH','البحرين'],['QA','قطر'],['AE','الإمارات'],['OM','عُمان'],['EG','مصر'],['TR','تركيا'],['XX','دولة أخرى']];
const G=()=>window.__G,$=s=>document.querySelector(s),E=s=>G().esc(String(s!=null?s:''));
const okHost=/(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
let DZ='',ADM=false,bans={},gRef=null,bRef=null,dRef=null,AL=null,aq='',abusy=0,aOpen=0,aSec='',fbF0='a',aSel='',blocked=null;
const AH='dfaf6d591acaadaed8941e972076eff1fc60e32b2290805e9b69cba94f8dc489';
let auth=null,db=null,user=null,ready=false,fbErr='',list=null,msgs=[],room=null,roomRef=null,lastP=0,lastPub=0,pend=0,busy=0,asked=0;
const h=t=>{let x=2166136261;for(const c of t.replace(/\s+/g,' ').trim())x=Math.imul(x^c.codePointAt(0),16777619)>>>0;return x.toString(36)};
const S=()=>G()&&G().S;
const loc=()=>S()&&S().loc;
const place=l=>l?((l.n&&l.n!=l.a?l.n+' — ':'')+l.a+(l.p?' — '+l.p:'')+(l.c!='IQ'?' — '+(CT.find(c=>c[0]==l.c)||['',''])[1]:'')):'';

/* ===== تحميل Firebase ===== */
function js(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
const V='https://www.gstatic.com/firebasejs/10.12.2/';
if(okHost)js(V+'firebase-app-compat.js').then(()=>Promise.all([js(V+'firebase-auth-compat.js'),js(V+'firebase-database-compat.js')])).then(()=>{
firebase.initializeApp(CFG);auth=firebase.auth();db=firebase.database();
auth.getRedirectResult().catch(e=>{fbErr=e.code||'';});
auth.onAuthStateChanged(u=>{user=u;ready=false;list=null;ADM=false;blocked=null;AL=null;gRef&&gRef.off();dRef&&dRef.off();bRef&&bRef.off();gRef=bRef=dRef=null;admTab();if(u){if(swapCo(u))return;down();isAdm(u);dzLoad()}else{room=null;roomRef&&roomRef.off();roomRef=null}acct();re()})}).catch(()=>{fbErr='load';acct();re()});

function login(){if(window.INAPP){G().show({t:'افتح اللعبة في المتصفح',b:'لا يمكن الدخول بحساب Google من داخل واتساب وفيسبوك وإنستغرام. اضغط الزر لتُفتح اللعبة في المتصفح، ثم ادخل بحسابك من هناك.',o:[['افتح في المتصفح',()=>window.openOut(),'y'],['لاحقًا',null,'']]});return}if(!auth){G().show({t:'لا يوجد اتصال بالإنترنت',b:okHost?'تأكّد من الإنترنت ثم افتح اللعبة من جديد.':'اللعب مع الآخرين يعمل من رابط اللعبة الرسمي فقط: '+LINK,o:[['حسنًا',null,'y']]});return}
const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
auth.signInWithPopup(p).catch(e=>{if(/popup|operation-not-supported|web-storage/.test(e.code||''))auth.signInWithRedirect(p);else G().show({t:'لم يتم الدخول',b:'حدث خطأ: '+(e.code||e.message),o:[['حسنًا',null,'y']]})})}
function logout(){G().show({t:'هل تريد الخروج من الحساب؟',b:'تبقى شركتك محفوظة في هذا الهاتف، ويبقى اسمها محجوزًا لك.',o:[['اخرج',()=>{push(1);auth.signOut()},'r'],['رجوع',null,'y']]})}

/* ===== حفظ الشركة بالسيرفر ===== */
function down(){const uid=user.uid;db.ref('players/'+uid).once('value').then(r=>{const v=r.val();let rs=null;try{rs=v&&JSON.parse(v.j)}catch(e){}const s=S();
/* v44: اللعبة تنحفظ بالموبايل بس. النسخة القديمة اللي كانت بالسحابة تنعرض مرة وحدة للاسترجاع، وبعدها تنمسح من السحابة */
const drop=()=>db.ref('players/'+uid).remove().catch(()=>{});
const done=()=>{ready=true;S().uid=uid;bkGet(uid);G().save();push(1);joinRoom();fetchList();watch(uid);claimMine();re()};
if(!rs||!rs.staff){done();return}
const fin=x=>{if(x)G().load(rs);drop();done()};
if(s.uid===uid&&(rs.at||0)<=(s.at||0)){fin(0);return}
const fresh=s.lvl<=1&&s.day<=5&&!s.done;
if(fresh){fin(1);return}
G().show({t:'☁️ وجدنا نسخة قديمة لشركتك',b:`في حسابك نسخة قديمة: «${rs.name}» (المستوى ${rs.lvl})، وفي هذا الهاتف «${s.name}» (المستوى ${s.lvl}). اللعبة الآن تُحفظ في هاتفك فقط، وستُحذف النسخة القديمة من السحابة بعد اختيارك. بأيّ واحدة تريد أن تكمل؟`,
o:[[`↩️ استرجع القديمة: ${rs.name}`,()=>fin(1),'y'],[`التي في الهاتف: ${s.name}`,()=>fin(0),'']]})}).catch(e=>{fbErr=e.code||'db';acct();re()})}
function push(force){const s=S();if(blocked||!ready||!user||!s||s.uid!==user.uid)return;const now=Date.now();
if(bkOk&&s.staff&&s.name&&now-(s.bkC||0)>(document.hidden?6e5:36e5)){s.bkC=now;bkWrite(s)}
if(!force&&now-lastP<30000){clearTimeout(pend);pend=setTimeout(()=>push(1),30000-(now-lastP));return}lastP=now;
if(s.loc&&(force||now-lastPub>60000)){lastPub=now;const sn={};['name','boss','lvl','bld','staff','projects','built','up','pc','mats','whLv','safety','job','day'].forEach(k=>sn[k]=s[k]);if(s.wk)sn.wk=[s.wk.id,Math.round(s.wk.e),s.wk.n];if(window.JR)try{JR.pub(sn,s)}catch(e){}if(s.tb)sn.tb=s.tb;if(s.mk&&s.mk.length)sn.mk=s.mk;{const mp=(s.projects||[]).find(p=>p.mq!=null);if(mp)sn.tp=[mp.mq,Math.floor(mp.d/mp.w*100)]}if(s.cr&&s.cr.length)sn.cr=[Math.round(s.cr.reduce((q,x)=>q+x.s,0)/s.cr.length*10)/10,s.cr.length];
db.ref('pub/'+user.uid).set({n:s.name,b:s.boss,sx:s.sex||'m',ag:s.age||0,l:s.lvl,m:Math.round(s.money||0),dy:s.day||0,bl:s.bld,d:s.loc.k,dn:place(s.loc),j:!!s.job,ck:s.chk||0,t:firebase.database.ServerValue.TIMESTAMP,s:JSON.stringify(sn)}).catch(()=>{})}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)push(1)});

/* ===== مكان الشركة ===== */
let pDraft=null;function placeModal(change){asked=1;const l=pDraft||loc()||{c:'IQ'};pDraft=null;
G().show({t:change?'انقل الشركة إلى مكان آخر':'أين شركتك؟',b:'اختر دولتك ومحافظتك وقضاءك وناحيتك (منطقتك). ستعمل في نواحي قضائك. والشركات التي في القضاء نفسه تلتقي: ترى شركاتهم وتزورها وتتحدث معهم في ديوان القضاء.',
html:`<label class="fl">الدولة<select id="pc_c">${CT.map(c=>`<option value="${c[0]}" ${c[0]==l.c?'selected':''}>${c[1]}</option>`).join('')}</select></label><div id="pc_x"></div>`,
o:[['تم',()=>{const c=$('#pc_c').value;let p='',a='',k='';
let n='';if(c=='IQ'){const pi=+$('#pc_p').value,di=$('#pc_d').value;p=IQ[pi][0];if(di=='o'){a=($('#pc_o').value||'').trim();k='IQ-'+pi+'-x'+h(a)}else{a=IQ[pi][1][+di];k='IQ-'+pi+'-'+di}
const nv=$('#pc_n')&&$('#pc_n').style.display!='none'?$('#pc_n').value:'o';n=nv!='o'?nv:($('#pc_no').value||'').trim().replace(/\s+/g,' ').slice(0,20);const ne=!n?'✍️ اختر ناحيتك أو اكتب اسم منطقتك':(window.NWH?NWH.bad(n,'اسم المنطقة'):'');if(a&&ne){G().toast&&G().toast(ne,'r');pDraft={c,p,a,n:''};setTimeout(()=>placeModal(change),0);return}}
else{p=($('#pc_city').value||'').trim();a=($('#pc_area').value||'').trim()||p;k=c+'-'+h(p)+'-'+h(a)}
if(!a||!p){pDraft={c,p,a};setTimeout(()=>placeModal(change),0);return}
const s=S();if(change&&s.loc&&s.loc.k!=k)s.locN=(s.locN||0)+1;s.loc={c,p,a,k};if(n)s.loc.n=n;s.nwA=1;G().save();lastPub=0;push(1);joinRoom();fetchList();G().toast&&G().toast('أصبحت شركتك في '+(n?n+' — ':'')+a);G().render&&G().render();re()},'y']].concat(change?[['رجوع',null,'']]:[])});
setTimeout(()=>{const fill=()=>{const c=$('#pc_c').value,x=$('#pc_x');if(!x)return;
if(c=='IQ'){const pi=l.c=='IQ'?Math.max(0,IQ.findIndex(q=>q[0]==l.p)):1;
x.innerHTML=`<label class="fl">المحافظة<select id="pc_p">${IQ.map((q,i)=>`<option value="${i}" ${i==pi?'selected':''}>${q[0]}</option>`).join('')}</select></label><label class="fl">القضاء<select id="pc_d"></select></label><label class="fl" id="pc_ol" style="display:none">اكتب اسم القضاء<input type="text" id="pc_o" maxlength="24"></label><label class="fl">الناحية / المنطقة<select id="pc_n"></select></label><label class="fl" id="pc_nol" style="display:none">اكتب اسم ناحيتك أو منطقتك<input type="text" id="pc_no" maxlength="20" value="${E(l.n||'')}" placeholder="مثلًا: حي السلام"></label>`;
const dist=()=>{const q=IQ[+$('#pc_p').value];const di=q[1].indexOf(l.a);$('#pc_d').innerHTML=q[1].map((d,i)=>`<option value="${i}" ${i==di?'selected':''}>${d}</option>`).join('')+'<option value="o">قضاء آخر (اكتبه)</option>';ol()};
const ol=()=>{$('#pc_ol').style.display=$('#pc_d').value=='o'?'':'none';nw()};
const nw=()=>{const q=IQ[+$('#pc_p').value],dv=$('#pc_d').value,L=dv=='o'||!window.NWH?null:NWH.list({c:'IQ',p:q[0],a:q[1][+dv]}),sel=$('#pc_n'),ni=()=>{$('#pc_nol').style.display=!L||sel.value=='o'?'':'none'};sel.style.display=L?'':'none';sel.parentNode.style.display=L?'':'none';if(L){sel.innerHTML='<option value="">— اختر ناحيتك —</option>'+L.map(x=>`<option ${x==l.n?'selected':''}>${E(x)}</option>`).join('')+`<option value="o" ${l.n&&L.indexOf(l.n)<0?'selected':''}>منطقة أخرى (اكتبها)</option>`;sel.onchange=ni}ni()};
$('#pc_p').onchange=dist;$('#pc_d').onchange=ol;dist()}
else x.innerHTML=`<label class="fl">المدينة<input type="text" id="pc_city" maxlength="24" value="${l.c==c?E(l.p):''}"></label><label class="fl">المنطقة<input type="text" id="pc_area" maxlength="24" value="${l.c==c?E(l.a):''}"></label>`};
const cs=$('#pc_c');if(cs){cs.onchange=fill;fill()}},0)}
setInterval(()=>{const g=G(),s=S();if(!g||!s||g.modal||!s.boss)return;if(!s.loc&&!asked)placeModal(false);else if(s.loc&&!s.loc.n&&!s.nwA&&!asked&&window.NWH&&NWH.list(s.loc)){s.nwA=1;G().save();G().show({t:'📍 أصبحت في اللعبة نواحي قضائك',b:`الآن تعمل في نواحي ومناطق قضاء ${s.loc.a}. اختر ناحيتك لتظهر أولًا في الأعمال.`,o:[['اختر ناحيتي',()=>setTimeout(()=>placeModal(true),0),'y'],['لاحقًا',null,'']]})}},1500);

/* ===== الشركات بالقضاء + الديوان ===== */
let listT=0;function fetchList(){if(!db||!user||!loc())return;busy=1;re();db.ref('pub').orderByChild('d').equalTo(loc().k).once('value').then(r=>{listT=Date.now();const v=r.val()||{};list=Object.entries(v).map(([u,x])=>({u,...x})).filter(x=>!bans[x.u]||x.u==user.uid).sort((a,b)=>(b.l-a.l)||((b.t||0)-(a.t||0)));busy=0;re()}).catch(e=>{busy=0;fbErr=e.code||'list';re()})}
function joinRoom(){const l=loc();if(!db||!user||!l||room==l.k)return;roomRef&&roomRef.off();room=l.k;msgs=[];
roomRef=db.ref('msg/'+l.k).limitToLast(40);roomRef.on('child_added',r=>{const m=r.val();m.k=r.key;if(m&&window.NWH&&NWH.badMsg(m.x))return;msgs.push(m);if(msgs.length>40)msgs.shift();re()});roomRef.on('child_removed',r=>{msgs=msgs.filter(m=>m.k!=r.key);re()})}
function send(){const i=$('#on_msg');if(!i)return;const t=i.value.trim().slice(0,200);if(!t||!room)return;const bm=window.NWH&&NWH.badMsg(t);if(bm){G().show({t:'🚫 لا يمكن إرسالها',b:bm,o:[['حسنًا',null,'y']]});return}i.value='';i.blur();
db.ref('msg/'+room).push({u:user.uid,b:S().boss,n:S().name,x:t,t:firebase.database.ServerValue.TIMESTAMP}).catch(e=>G().show({t:'لم تُرسَل',b:e.code||'',o:[['حسنًا',null,'y']]}))}
function visit(x){let sn=null;try{sn=JSON.parse(x.s)}catch(e){}if(!sn||!sn.staff)return;sn.staff=sn.staff||[];['projects','built'].forEach(k=>{if(!Array.isArray(sn[k]))sn[k]=[]});sn.up=sn.up||{};
G().visit(sn);ban(`أنت في زيارة «${E(x.n)}» — ${x.sx=='f'?'المديرة':'المدير'} ${E(x.b)} · المستوى ${x.l}`);(document.querySelector('.stage')||{scrollIntoView(){}}).scrollIntoView({behavior:'smooth'})}
function ban(t){let b=$('#visban');if(!t){b&&b.remove();return}if(!b){b=document.createElement('div');b.id='visban';$('.stage').appendChild(b)}b.innerHTML=`<span>${t}</span><button class="btn y" id="visback">ارجع إلى شركتي</button>`}
const ago=t=>{if(!t)return'';const m=(Date.now()-t)/60000;return m<3?'<b class="pos">● متصل الآن</b>':m<60?`قبل ${Math.round(m)} دقيقة`:m<1440?`قبل ${Math.round(m/60)} ساعة`:`قبل ${Math.round(m/1440)} يوم`};
const tm=t=>t?new Date(t).toLocaleTimeString('ar-IQ',{hour:'numeric',minute:'2-digit'}):'';

function wkOf(x){let w=null;try{w=JSON.parse(x.s||'{}').wk}catch(e){}const id=Math.floor((Date.now()/864e5+5)/7);return w&&w[0]===id?w:null}
function wkBest(L){const R=L.map(x=>({x,w:wkOf(x)})).filter(r=>r.w&&(r.w[1]>0||r.w[2]>0)).sort((a,b)=>(b.w[1]-a.w[1])||(b.w[2]-a.w[2])).slice(0,3);
const left=7-Math.floor((Date.now()/864e5+5)%7);if(!R.length)return `<div class="card wkb"><p class="note">لم تقبض أي شركة مالًا من مشاريعها هذا الأسبوع بعد. اعمل وسلّم مشاريعك لتكون أنت البطل! (ينتهي الأسبوع بعد ${left} يوم)</p></div>`;
const md=['🥇','🥈','🥉'];return `<div class="card wkb">${R.map((r,i)=>`<div class="wkr${i?'':' top'}"><span>${md[i]}</span><b>${E(r.x.n)}${user&&r.x.u==user.uid?' (شركتك)':''}</b>${dzB(r.x.u)}<em>${G().fm(r.w[1])}</em><small>${r.x.sx=='f'?'المديرة':'المدير'} ${E(r.x.b)} · سلّم ${r.w[2]} مشروع</small></div>`).join('')}<p class="note">الترتيب حسب المال الذي قبضته الشركة من مشاريعها هذا الأسبوع (من السبت). ينتهي الأسبوع بعد ${left} يوم.</p></div>`}
function crRow(x){let c=null;try{c=JSON.parse(x.s||'{}').cr}catch(e){}return c?`<div class="row">تقييم الزبائن<b style="color:#c98a00">${'★'.repeat(Math.round(c[0]))}${'☆'.repeat(5-Math.round(c[0]))} ${c[0]}</b></div>`:''}
function view(){const s=S(),l=loc(),tw=window.TW?TW.btn():'';let o=tw+bakCard()+`<h2>🏙️ ${l?E(place(l)):'مكان شركتك'}</h2>`;
if(!okHost)return o+`<p class="note">اللعب مع الآخرين (القضاء، الزيارات، الديوان) يعمل من رابط اللعبة الرسمي فقط:</p><p dir="ltr" style="text-align:right"><a href="${LINK}" target="_blank" rel="noopener">${LINK}</a></p>`;
if(!l)return o+`<p class="note">لم تختر مكان شركتك بعد.</p><div class="acts"><button class="btn y" data-on="place">اختر المكان</button></div>`;
if(!user)return o+`<p class="note">لترى الشركات التي في قضائك وتزورها وتتحدث مع أصحابها، ادخل بحساب Google (Gmail). والدخول يحجز اسم شركتك لك وحدك.</p><div class="acts"><button class="btn y" data-on="login">ادخل بحساب Google</button><button class="btn" data-on="place">غيّر المكان</button></div>${fbErr?`<p class="note neg">${E(fbErr)}</p>`:''}`;
if(blocked)return o+`<p class="note neg">⛔ حسابك موقوف من إدارة اللعبة${blocked.why?': '+E(blocked.why):''}.</p>`;
if(!ready)return o+'<p class="note">جارٍ جلب شركتك من الخادم…</p>';
const g=G(),L=list||[],mine=L.find(x=>x.u==user.uid),onN=L.filter(x=>Date.now()-(x.t||0)<15*6e4).length,rk=mine?L.slice().sort((p,q)=>(q.l||0)-(p.l||0)).indexOf(mine)+1:0;
o=`<h2>🏙️ ${E(place(l))}</h2>`+g.sumS([['🏢','الشركات بالقضاء',L.length],['🟢','متصلون الآن',onN],['🏅','ترتيبك بالمستوى',rk?rk+' من '+L.length:'—'],['👤','حسابك',E((user.displayName||user.email||'').split(' ')[0])]]);
o+=`<div class="acts dac"><button class="btn" data-on="refresh">🔄 ${busy?'جارٍ التحديث…':'حدّث القائمة'}</button><button class="btn" data-on="place">📍 انقل الشركة</button><button class="btn" data-on="logout">🚪 اخرج من الحساب</button></div>`;
o+=g.secH('🏆','بطل القضاء هذا الأسبوع',null,'الشركة التي قبضت أكثر مال من مشاريعها منذ السبت')+wkBest(L);
o+=g.secH('🏢','الشركات بالقضاء',L.length,'زُر جيرانك وشاهد أعمالهم')+(L.length?`<div class="lst">`+L.map(x=>{const me=x.u==user.uid,B=g.BLD[x.bl]||g.BLD[0];let c=null;try{c=JSON.parse(x.s||'{}').cr}catch(e){}const op=Date.now()-(x.t||0)<15*6e4;
return `<div class="lr${me?' me':''}"><div class="av" style="background:${me?'#c9a227':'#1d5fa8'}">🏢</div><div class="nm"><b>${E(x.n)}</b>${dzB(x.u)}<div class="chs"><span class="lv">مستوى ${x.l} · ${E(g.LT[x.l-1]||'')}</span>${me?'<span class="lv ns">شركتك</span>':''}${x.j?'<span class="lv sk">مُفلس، يعمل عاملًا</span>':''}</div></div><div class="cl"><span>${x.sx=='f'?'المديرة':'المدير'}</span><b>${E(x.b)}${x.ag?` · ${x.ag} سنة`:''}</b></div><div class="cl"><span>${op?'🟢 متصل الآن':'آخر مرة '+ago(x.t)}</span><b>${c?`<span style="color:#c98a00">${'★'.repeat(Math.round(c[0]))}${'☆'.repeat(5-Math.round(c[0]))}</span> ${c[0]}`:E(B.n)}</b></div><div class="ac">${me?'<span class="nr">⭐ أنت</span>':`<button class="btn y" data-on="visit" data-u="${E(x.u)}">🚶 زُره</button>`}</div></div>`}).join('')+'</div>':`<p class="note">${list?'أنت أول شركة في هذا القضاء. ادعُ أصدقاءك ليلعبوا!':'جارٍ جلب القائمة…'}</p>`);
const ex=tw+(window.MNQ?MNQ.card():'')+(window.SQ?SQ.card():'')+(window.JR?JR.card():'');if(ex)o+=g.secH('🤝','بين الجيران',null,'المحلات، ومناقصة القضاء، وطلبات المواد')+`<div class="grid pg">${ex}</div>`;
o+=g.secH('💬','ديوان القضاء',null,'تحدّث مع أهل القضاء')+`<div class="card"><ul class="log" id="on_log" style="max-height:260px;overflow:auto">${msgs.filter(m=>!bans[m.u]||ADM).map(m=>`<li${m.u==user.uid?' class="g"':''}><span>${tm(m.t)}</span><b>${E(m.b)}</b>${dzB(m.u)} (${E(m.n)}): ${E(m.x)}${ADM?` <button class="adx" data-on="mdel" data-k="${E(m.k)}" title="امسح الرسالة">🗑</button>`:''}</li>`).join('')||'<li>لا توجد رسائل بعد. سلّم على جيرانك!</li>'}</ul>
<div class="acts"><input type="text" id="on_msg" maxlength="200" placeholder="اكتب رسالة لأهل القضاء…" style="flex:1;min-width:0;min-height:40px;padding:6px 10px;border:1px solid var(--line);border-radius:10px;font:inherit"><button class="btn y" data-on="send">إرسال</button></div></div>`;
o+=g.secH('💾','حفظ لعبتك',null,'احفظ نسخة احتياطية حتى لا تضيع شركتك')+bakCard();
return o}
function re(){const g=G();if(g&&S()){const ae=document.activeElement;if(ae&&ae.id=='on_msg')return;g.panel();const lg=$('#on_log');if(lg)lg.scrollTop=lg.scrollHeight}}
/* v111 (owner: «زر الدخول يطلّع خروج أو تسجيل بحساب آخر… واحد عنده جيميلين يسوي حسابين بنفس الجهاز»): each Google account keeps its OWN company on this device. The active company is in KEY; when another account signs in, the current one is stored in muqawalat-save-u-<uid> and that account's company (or a new one) is loaded */
function swapCo(u){const s=S();if(!s||!s.uid||s.uid===u.uid)return false;try{G().save();const K='muqawalat-save-v1',cur=localStorage.getItem(K);if(cur)localStorage.setItem('muqawalat-save-u-'+s.uid,cur);const o=localStorage.getItem('muqawalat-save-u-'+u.uid);window.__SWITCH=1;if(o)localStorage.setItem(K,o);else localStorage.removeItem(K)}catch(e){return false}
const f=document.createElement('div');f.className='trfade';f.textContent=localStorage.getItem('muqawalat-save-u-'+u.uid)?'🔄 نعود إلى شركة هذا الحساب…':'🔄 حساب جديد — نفتح شركة جديدة…';document.body.append(f);setTimeout(()=>location.reload(),900);return true}
function acctMenu(){const nm=E(user.displayName||''),em=E(user.email||'');G().show({t:'☁️ حسابك',html:`<p class="note">داخل بحساب: <b>${nm}</b><br><span dir="ltr">${em}</span></p>`,b:`لكل حساب Gmail شركته الخاصة في هذا الهاتف. إذا دخلت بحساب آخر تبقى شركتك هذه محفوظة، وتعود إليك عندما ترجع إلى هذا الحساب.`,o:[['🔄 ادخل بحساب آخر',login,'y'],['🚪 اخرج من الحساب',logout,'r'],['رجوع',null,'']]})}
function acct(){let b=$('#acct');if(!okHost)return;if(!b){b=document.createElement('button');b.id='acct';b.className='acct';($('#spd')||document.body).appendChild(b);b.onclick=()=>user?acctMenu():login()}
b.textContent=user?'☁️ '+(user.displayName||'').split(' ')[0]:'☁️ دخول';b.title=user?'محفوظ بحسابك':'ادخل بحساب Google'}
setTimeout(acct,0);
document.addEventListener('click',e=>{const b=e.target.closest('[data-on],#visback');if(!b)return;const a=b.dataset.on;
if(b.id=='visback'){G().visit(null);ban(null);return}
if(a=='login')login();else if(a=='logout')logout();else if(a=='place')placeModal(!!loc());else if(a=='refresh')fetchList();else if(a=='send')send();
else if(a=='visit'){const x=(list||[]).find(q=>q.u==b.dataset.u)||(AL||[]).find(q=>q.u==b.dataset.u);if(x)visit(x)}
else if(a=='bsave')bakSave();else if(a=='bkcl')bkRestore(0);else if(a=='fbo')fbOpen();else if(a=='afb'&&ADM){fbShow=!fbShow;re()}else if(a=='afr'&&ADM)fbRead(b.dataset.k);else if(a=='afd'&&ADM)fbDel(b.dataset.k);else if(a=='afp'&&ADM)fbReply(b.dataset.k);else if(a=='bload')bakLoad();
else if(a=='mdel'&&ADM)mDel(b.dataset.k);else if(a=='arf'&&ADM)aLoad();else if(a=='agift'&&ADM)aGift(b.dataset.u);else if(a=='aall'&&ADM)aGift('*');else if(a=='aban'&&ADM)aBan(b.dataset.u);else if(a=='aunb'&&ADM)aUnban(b.dataset.u);else if(a=='aopen'&&ADM){aOpen=!aOpen;aSel='';re()}else if(a=='asec'&&ADM){aSec=aSec==b.dataset.k?'':b.dataset.k;aSel='';re()}else if(a=='afbf'&&ADM){fbF0=b.dataset.k;re()}else if(a=='anok'&&ADM)nmOk(b.dataset.k);else if(a=='asus'&&ADM){const x=(AL||[]).find(q=>q.u==b.dataset.u);if(x){aSec='sub';aSel=x.u;aq=x.n||'';re();setTimeout(()=>{const e=$('#adL');e&&e.scrollIntoView({behavior:'smooth',block:'start'})},60)}}else if(a=='asel'&&ADM){aSel=aSel==b.dataset.u?'':b.dataset.u;const c=$('#adL');if(c)c.innerHTML=aRows()}});
document.addEventListener('input',e=>{if(e.target.id=='adq'){aq=e.target.value;const c=$('#adL');if(c)c.innerHTML=aRows()}});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='on_msg'){e.preventDefault();send()}});
setInterval(()=>{if(G()&&($('#tabs [aria-selected=true]')||{dataset:{}}).dataset.t=='dist'&&user&&ready&&!document.hidden)fetchList()},60000);let fl10=0;setInterval(()=>{if(user&&ready&&!document.hidden&&++fl10%10==0)fetchList()},60000);
/* ===== v22: إدارة اللعبة (حساب صاحب اللعبة فقط) + المكافآت والإيقاف لكل لاعب ===== */
function isAdm(u){const em=(u&&u.email||'').trim().toLowerCase();if(!em||!u.emailVerified||!window.crypto||!crypto.subtle)return;
crypto.subtle.digest('SHA-256',new TextEncoder().encode(em)).then(b=>{const x=Array.from(new Uint8Array(b)).map(v=>('0'+v.toString(16)).slice(-2)).join('');if(user===u&&x===AH){ADM=true;admTab();dzLoad();re();setTimeout(()=>capCheck(0),15000)}}).catch(()=>{})}
/* v125 (owner: «حسابي أي واحد يشوفه يعرف إنه مصمم اللعبة»): the designer's uid is kept at names/dzn_mqw (names rule: first writer only, value = own uid; only the verified admin client writes it). Everyone reads it and shows a gold badge next to his company/name. */
function dzLoad(){if(!db)return;db.ref('names/dzn_mqw').once('value').then(r=>{const v=r.val();if(v){if(v!==DZ){DZ=v;re()}}else if(ADM&&user){db.ref('names/dzn_mqw').set(user.uid).then(()=>{DZ=user.uid;re()}).catch(()=>{})}}).catch(()=>{})}
const dzB=u=>u&&u===DZ?'<span class="dzb">👑 مصمم اللعبة</span>':'';
function admTab(){const t=$('#tabs');if(!t)return;let b=$('#tabs [data-t=adm]');if(ADM&&!b){b=document.createElement('button');b.dataset.t='adm';b.textContent='🛡️ الإدارة';t.appendChild(b)}if(!ADM&&b){if(b.getAttribute('aria-selected')=='true')G().setTab('dist');b.remove()}}
function watch(uid){db.ref('bans').once('value').then(r=>{bans=r.val()||{};re()}).catch(()=>{});
bRef=db.ref('bans/'+uid);bRef.on('value',r=>{const v=r.val();if(v&&!ADM){blocked=v;G().show({t:'⛔ حسابك موقوف',b:'أوقفت إدارة اللعبة حسابك'+(v.why?': «'+v.why+'»':'')+'. يمكنك أن تلعب بشركتك على هذا الجهاز، لكن لا ترى القضاء ولا تتحدث في الديوان. للمراجعة راسل صاحب اللعبة.',o:[['حسنًا',null,'y']]})}else if(!v&&blocked){blocked=null;push(1);G().show({t:'✅ عاد حسابك',b:'أعادت إدارة اللعبة تفعيل حسابك. أهلًا بك من جديد.',o:[['هيا',null,'y']]})}re()},()=>{});
dRef=db.ref('deal/'+uid);dRef.on('child_added',r=>{const v=r.val();r.ref.remove().catch(()=>{});if(v&&window.SQ)try{SQ.on(v)}catch(e){}},()=>{});gRef=db.ref('gift/'+uid);gRef.on('child_added',r=>{const g=r.val()||{},a=Math.round(+g.a||0);r.ref.remove().catch(()=>{});if(g.r&&g.x){const s0=S(),nm0=(/اسم شركتك الجديد: «(.+)»/.exec(g.x)||[])[1];if(nm0){nmApply(nm0);return}(s0.log=s0.log||[]).unshift({d:s0.day,t:'📬 رد صاحب اللعبة: '+g.x,k:'g'});G().save();G().show({t:'📬 وصلك ردّ من صاحب اللعبة',b:'«'+g.x+'»',o:[['شكرًا',null,'y']]});return}if(!a||a<0||a>1e6)return;const s=S();if(s.job){s.job.sv=(s.job.sv||0)+a}else s.money+=a;
(s.log=s.log||[]).unshift({d:s.day,t:`🎁 مكافأة من إدارة اللعبة: ${G().fm(a)}${g.x?' — '+g.x:''}`,k:'g'});G().save();push(1);G().render();
const o={t:'🎁 وصلتك مكافأة!',b:`أعطتك إدارة اللعبة ${G().fm(a)}${g.x?'.\n«'+g.x+'»':'.'}`,o:[['شكرًا',null,'y']]};G().show(o)},()=>{})}
function aLoad(){if(!ADM||!db)return;abusy=1;re();db.ref('fb').limitToLast(150).once('value').then(r=>{const v=r.val()||{};FB=Object.entries(v).map(([k,x])=>Object.assign({},x,{k0:k})).sort((a,b)=>(b.t||0)-(a.t||0));re()}).catch(()=>{FB=FB||[]});Promise.all([db.ref('pub').once('value'),db.ref('bans').once('value')]).then(([p,b])=>{bans=b.val()||{};const v=p.val()||{};AL=Object.entries(v).map(([u,x])=>({u,...x})).sort((a,b)=>(b.t||0)-(a.t||0));abusy=0;re()}).catch(e=>{abusy=0;AL=AL||[];fbErr='الإدارة: '+(e.code||e.message);re()})}
const aMatch=x=>{if(!aq.trim())return true;const t=(x.n+' '+x.b+' '+(x.dn||'')).toLowerCase();return aq.trim().toLowerCase().split(/\s+/).every(w=>t.indexOf(w)>=0)};
function aRows(){const L=(AL||[]).filter(aMatch);if(!L.length)return `<p class="note">${AL?'لا يوجد لاعب بهذا الاسم.':'جارٍ جلب اللاعبين…'}</p>`;
return L.map(x=>{const me=x.u==user.uid,bn=bans[x.u],B=G().BLD[x.bl]||G().BLD[0],on=x.u==aSel,now=Date.now();const nm=`<button type="button" class="adn${on?' on':''}${bn?' adb':''}" data-on="asel" data-u="${E(x.u)}"><span class="adt">${now-(x.t||0)<3*60000?'🟢 ':''}${E(x.n)}${me?' (شركتك)':''}${bn?' ⛔':''}</span><small>${x.sx=='f'?'المديرة':'المدير'} ${E(x.b)} · ${ago(x.t)}</small><i>${on?'▲':'▼'}</i></button>`;if(!on)return nm;return nm+`<div class="card adc${bn?' adb':''}"><h3>${E(x.n)}${me?' (شركتك)':''}${bn?' <span class="neg">⛔ موقوف</span>':''}</h3>
<div class="row">${x.sx=='f'?'المديرة':'المدير'}<b>${E(x.b)}${x.ag?` · ${x.ag} سنة`:''}</b></div><div class="row">المستوى<b>${x.l} · ${E(G().LT[x.l-1]||'')}</b></div>${crRow(x)}<div class="row">المال<b class="${(x.m||0)<0?'neg':''}">${x.m!=null?G().fm(x.m):'—'}</b></div><div class="row">المكان<span>${E(x.dn||'—')}</span></div><div class="row">البناية<span>${E(B.n)}${x.j?' · <b class="neg">مفلس</b>':''}</span></div><div class="row">آخر مرة<span>${ago(x.t)}</span></div>${bn&&bn.why?`<div class="row">سبب الإيقاف<span>${E(bn.why)}</span></div>`:''}
<div class="acts"><button class="btn g" data-on="agift" data-u="${E(x.u)}">🎁 مكافأة</button>${me?'':`<button class="btn" data-on="visit" data-u="${E(x.u)}">👁️ زُره</button>`+(bn?`<button class="btn y" data-on="aunb" data-u="${E(x.u)}">✅ أعِد حسابه</button>`:`<button class="btn r" data-on="aban" data-u="${E(x.u)}">⛔ أوقفه</button>`)}</div></div>`}).join('')}
/* v70 عدّاد السعة (طلب الشيخ: «حلول عقلانية… مو نورّط ناس وتوكف اللعبة على مساحة»)
   الخطة المجانية مال Firebase: 100 اتصال بنفس اللحظة و1 غيغا خزن. نحسبها تقريبًا من pub اللي الإدارة تقراه أصلًا (ماكو قراءة زايدة). */
const CAPN=100,CAPMB=1024;
function capInfo(L){const now=Date.now();let by=0;L.forEach(x=>{by+=(x.s?x.s.length:0)+400});return {on:L.filter(x=>now-(x.t||0)<3*60000).length,mb:by*2.2/1048576}}
function capPeak(on){let p={};try{p=JSON.parse(localStorage.getItem('mq-peak')||'{}')}catch(e){}const d=new Date().toDateString();if(p.d!==d){p.d=d;p.n=0}let ch=0;if(on>(p.n||0)){p.n=on;ch=1}if(on>(p.mx||0)){p.mx=on;ch=1}if(ch)try{localStorage.setItem('mq-peak',JSON.stringify(p))}catch(e){}return p}
function capLv(c,pk){const r=Math.max(c.on,pk.n||0)/CAPN,m=c.mb/CAPMB;return r>=.7||m>=.7?'r':r>=.5||m>=.5?'y':'g'}
/* v73 أمان — «شركات مشكوك بيها» بلوحة الإدارة: ما تحكم على أحد، بس تطلّع اللي أرقامه ما تنطقي حتى صاحب اللعبة يقرر */
function susOf(x,mon){const G0=G(),l=Math.max(1,Math.min(20,+x.l||1)),dy=+x.dy||0,m=+x.m||0,v=G0.JOBS[[1,1,2,2,3,3,3,4,4,4,5,5,5,6,6,6,7,7,7,7][l-1]].v,R=[];let sn={};try{sn=JSON.parse(x.s||'{}')||{}}catch(e){}
 if(x.ck>0)R.push(`🛡️ حارس المال أوقفه ${x.ck} مرة`);const B=G0.BLD[x.bl];if(B&&B.lv>l)R.push(`🏢 بنايته «${B.n}» أكبر من مستواه`);
 if(m>300000&&m>20000+(dy+3)*v*.5)R.push(`💰 ماله (${G0.fm(m)}) كثير جدًا على مستواه وأيامه`);if(l>=6&&dy<l*1.5)R.push(`⭐ المستوى ${l} في ${dy} يوم فقط`);
 if(sn.tb&&sn.tb.p!=null&&!(+sn.tb.p>=.87&&+sn.tb.p<=1.13))R.push('🏛️ سعر مناقصة مزوّر');
 const p=mon[x.u];if(p&&m-p.m>200000+Math.max(0,dy-p.dy+1)*v)R.push(`📈 زاد ماله ${G0.fm(m-p.m)} منذ آخر مرة رأيته`);return R}
function susCard(L){if(!AL)return '';let mon={};try{mon=JSON.parse(localStorage.getItem('mq-mon')||'{}')||{}}catch(e){}
 const S2=L.filter(x=>!bans[x.u]).map(x=>({x,r:susOf(x,mon)})).filter(o=>o.r.length);const nm={};L.forEach(x=>nm[x.u]={m:+x.m||0,dy:+x.dy||0});try{localStorage.setItem('mq-mon',JSON.stringify(nm))}catch(e){}
 if(!S2.length)return `<div class="card capc"><h3>🕵️ شركات مشكوك فيها</h3><p class="note">✅ لا توجد الآن شركة أرقامها غريبة.</p></div>`;
 return `<div class="card capc"><h3>🕵️ شركات مشكوك فيها (${S2.length})</h3><p class="note">أرقام هذه الشركات غير منطقية. ليس بالضرورة أنهم غشّاشون — افتح الشركة وانظر، وأنت تقرر هل توقفها أم لا.</p>${S2.slice(0,30).map(o=>`<div class="susr"><b>${E(o.x.n)}</b> <small>${o.x.sx=='f'?'المديرة':'المدير'} ${E(o.x.b)}</small><ul>${o.r.map(t=>`<li>${E(t)}</li>`).join('')}</ul><button class="btn" data-on="asus" data-u="${E(o.x.u)}">افتح الشركة</button></div>`).join('')}</div>`}
function capCard(L){if(!AL)return '';const c=capInfo(L),pk=capPeak(c.on),lv=capLv(c,pk),pc=v=>Math.min(100,Math.round(v*100)),bar=(v,cl)=>`<div class="cpb"><i class="${cl}" style="width:${Math.max(2,pc(v))}%"></i></div>`,col=v=>v>=.7?'r':v>=.5?'y':'g';
const msg={g:'✅ كل شيء جيد، وما زال في الخطة المجانية مكان كثير.',y:'🟡 اقتربنا من نصف الخطة المجانية. راقبها، وكلّم Claude لنستعد.',r:'🔴 اقتربنا من حدّ الخطة المجانية! يجب التحويل إلى خطة Blaze المدفوعة الآن حتى لا يتوقف اللعب الجماعي. كلّم Claude.'}[lv];
return `<div class="capc ${lv}"><h3>📊 سعة اللعبة (الخطة المجانية)</h3>
<div class="cpr"><span>🟢 متصلون الآن</span><b>${c.on} من ${CAPN}</b></div>${bar(c.on/CAPN,col(c.on/CAPN))}
<div class="cpr"><span>📈 أعلى رقم اليوم</span><b>${pk.n||0}</b><span>🏆 أعلى رقم منذ البداية</span><b>${pk.mx||0}</b></div>
<div class="cpr"><span>💾 التخزين تقريبًا</span><b>${c.mb<10?c.mb.toFixed(1):Math.round(c.mb)} ميغا من 1000</b></div>${bar(c.mb/CAPMB,col(c.mb/CAPMB))}
<p class="cpm">${msg}</p><p class="note">الخطة المجانية تتحمّل 100 لاعب متصلين في اللحظة نفسها، و1 غيغا تخزين. إذا وصلنا إلى 70 لاعبًا أو 700 ميغا يظهر لك تنبيه أحمر هنا وعند فتح اللعبة. «أعلى رقم» يُحسب من المرات التي تفتح فيها الإدارة.</p></div>`}
function capCheck(n){if(!ADM)return;if(!AL){if(!abusy)aLoad();if(n<8)setTimeout(()=>capCheck(n+1),5000);return}
const c=capInfo(AL),pk=capPeak(c.on),lv=capLv(c,pk);if(lv!='r')return;const d=new Date().toDateString();try{if(localStorage.getItem('mq-capw')==d)return;localStorage.setItem('mq-capw',d)}catch(e){}
const g=G();g&&g.show&&g.show({t:'🔴 تنبيه السعة',b:`المتصلون الآن ${c.on} لاعب من 100، وأعلى رقم اليوم ${pk.n||0}، والتخزين تقريبًا ${Math.round(c.mb)} ميغا من 1000.\nاقتربنا من حدّ الخطة المجانية. يجب التحويل إلى خطة Blaze المدفوعة قبل أن يتوقف اللعب الجماعي. كلّم Claude.`,o:[['📊 افتح الإدارة',()=>{aSec='';g.setTab&&g.setTab('adm')},'y'],['لاحقًا',null,'']]})}
(()=>{const st=document.createElement('style');st.textContent=`.capc{border-radius:16px;padding:12px 14px;margin:0 0 12px;background:#fff;border:2px solid #cfe9d9;box-shadow:0 4px 0 #b9d8c5}.capc.y{border-color:#f3d37a;box-shadow:0 4px 0 #d9b44a;background:#fffbea}.capc.r{border-color:#f0a0a0;box-shadow:0 4px 0 #cf6b6b;background:#fff3f3}
.capc h3{margin:0 0 8px;font-size:16px}.cpr{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:14px;margin-top:6px}.cpr b{margin-inline-end:10px}.cpr span{opacity:.8}
.cpb{height:12px;border-radius:8px;background:#e9ecef;overflow:hidden;margin:4px 0 2px}.cpb i{display:block;height:100%;border-radius:8px}.cpb i.g{background:#2fae66}.cpb i.y{background:#f0b400}.cpb i.r{background:#e04848}
.cpm{font-weight:700;margin:10px 0 4px;font-size:14.5px}
.susr{border-top:1px solid var(--line);padding:10px 0}.susr ul{margin:6px 0 8px;padding-inline-start:20px;color:#c0392b;font-size:14px}.susr small{opacity:.7}`;document.head.appendChild(st)})();
/* v125 admin: gold line icons instead of emoji (owner: «أزرار مال أطفال، أريد ضخامة») */
const SV=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const AIC={crown:SV('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/><path d="M5 21h14"/>'),fb:SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),nm:SV('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'),sub:SV('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c2.8 0 5 2.2 5 5"/>'),gift:SV('<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12"/><path d="M12 9C10 5 6.5 5.5 7.5 8 8 9 12 9 12 9zM12 9c2-4 5.5-3.5 4.5-1-.5 1-4.5 1-4.5 1z"/>'),rf:SV('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),co:SV('<path d="M4 21V7l8-4 8 4v14"/><path d="M9 21v-5h6v5M8 10h2M14 10h2M8 13h2M14 13h2"/>')};
function aView(){if(!ADM)return '<p class="note">هذا القسم لصاحب اللعبة فقط.</p>';if(!AL&&!abusy)setTimeout(aLoad,0);const L=AL||[],now=Date.now();
const on=L.filter(x=>now-(x.t||0)<3*60000).length,dy=L.filter(x=>now-(x.t||0)<864e5).length,nb=L.filter(x=>bans[x.u]).length,F=FB||[],NR=F.filter(x=>nmReq(x)),MS=F.filter(x=>!nmReq(x)),nu=MS.filter(x=>!x.r).length,nn=NR.filter(x=>!x.r).length,h=new Date().getHours();
const T=(k,i,t,n,red)=>`<button type="button" class="admt${aSec==k?' on':''}" data-on="asec" data-k="${k}"><span class="ai">${AIC[k]||i}</span><b>${t}</b>${n!=null?`<em class="${red?'red':''}">${n}</em>`:''}</button>`;
let o=`<div class="admw"><div class="admh"><div class="acr">${AIC.crown}</div><div class="atx"><small>${h<12?'صباح الخير':'مساء الخير'} · ${new Date().toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'long'})}</small><b>ديوان إدارة اللعبة</b><span>لعبة شركة المقاولات · مصمم اللعبة</span></div></div>
<div class="admk"><div><b>${L.length}</b><i>كل اللاعبين</i></div><div><b class="gn">${on}</b><i>متصلون الآن</i></div><div><b>${dy}</b><i>دخلوا اليوم</i></div><div><b class="rd">${nb}</b><i>موقوفين</i></div></div>
<div class="admg">${T('fb','📬','الرسائل',nu||MS.length,nu)}${T('nm','✍️','طلبات الأسماء',nn||NR.length,nn)}${T('sub','👥','المشتركون',L.length)}<button type="button" class="admt gold" data-on="aall"><span class="ai">${AIC.gift}</span><b>مكافأة للكل</b></button><button type="button" class="admt" data-on="arf"><span class="ai">${AIC.rf}</span><b>${abusy?'جارٍ التحديث…':'حدّث البيانات'}</b></button><div class="admt note0"><span class="ai">${AIC.co}</span><b>شركتك</b><small>تلعب مثل الآخرين</small></div></div>
${capCard(L)}
${susCard(L)}
${fbErr&&/الإدارة/.test(fbErr)?`<p class="note neg">${E(fbErr)}</p>`:''}`;
if(aSec=='fb')o+=`<div class="adsec"><h3>📬 رسائل اللاعبين</h3><div class="adf">${[['a','الكل'],['p','🐞 مشاكل'],['s','💡 اقتراحات']].map(([k,n])=>`<button type="button" class="${fbF0==k?'on':''}" data-on="afbf" data-k="${k}">${n}</button>`).join('')}</div>${fbList(MS.filter(x=>fbF0=='a'||x.k==fbF0))}</div>`;
else if(aSec=='nm')o+=`<div class="adsec"><h3>✍️ طلبات تغيير اسم الشركة</h3><p class="note">يغيّر كل لاعب اسم شركته مرتين بنفسه، وتصلك المرة الثالثة هنا.</p>${NR.length?NR.map(x=>{const m=nmReq(x);return `<div class="card adc"${x.r?'':' style="outline:2px solid #d4a017"'}><h3>${E(x.n)} ← <span class="pos">${E(m)}</span></h3><div class="row">${E(x.b)} · المستوى ${x.l||'?'}<span>${x.t?new Date(x.t).toLocaleString('ar-IQ',{day:'numeric',month:'numeric',hour:'numeric',minute:'2-digit'}):''}</span></div>${x.rp?`<p class="note pos">↩️ ${E(x.rp)}</p>`:''}<div class="acts">${x.r?'':`<button class="btn g" data-on="anok" data-k="${E(x.k0)}">✅ وافق على الاسم</button><button class="btn" data-on="afp" data-k="${E(x.k0)}">❌ ارفض مع ذكر السبب</button>`}<button class="btn r" data-on="afd" data-k="${E(x.k0)}">🗑</button></div></div>`}).join(''):'<p class="note">لا توجد طلبات.</p>'}</div>`;
else if(aSec=='sub')o+=`<div class="adsec"><h3>👥 المشتركون (${L.length})</h3><div class="acts" style="margin:8px 0"><input type="text" id="adq" value="${E(aq)}" placeholder="🔍 ابحث باسم الشركة أو المدير أو المكان…" style="flex:1;min-width:0;min-height:40px;padding:6px 10px;border:1px solid var(--line);border-radius:10px;font:inherit"></div><div class="adls" id="adL">${aRows()}</div></div>`;
return o+'</div>'}
const nmReq=x=>{const m=/^✍️ طلب تغيير اسم الشركة إلى: «(.+)»/.exec((x&&x.x)||'');return m?m[1]:''};
function nmOk(k){const x=fbF(k),nm=nmReq(x);if(!x||!nm)return;G().show({t:'✅ هل توافق على الاسم؟',b:`«${x.n}» تصبح «${nm}». يتغيّر الاسم عنده عندما يفتح اللعبة.`,o:[['وافق',()=>Promise.all([db.ref('gift/'+x.u).push({a:0,r:1,x:'✅ وافقت إدارة اللعبة على اسم شركتك الجديد: «'+nm+'»',t:firebase.database.ServerValue.TIMESTAMP}),db.ref('fb/'+k).update({r:1,rp:'وافقت على الاسم'})]).then(()=>{x.r=1;x.rp='وافقت على الاسم';re();G().toast&&G().toast('✅ أُرسلت الموافقة')}).catch(e=>aErr(e)),'g'],['رجوع',null,'']]})}
const AMT=[[100,'100 ألف'],[500,'500 ألف'],[1000,'مليون'],[5000,'5 مليون'],[10000,'10 مليون'],[50000,'50 مليون']];
function aGift(u){const all=u=='*',x=all?null:(AL||[]).find(q=>q.u==u);if(!all&&!x)return;const L=all?(AL||[]).filter(q=>!bans[q.u]):[x];if(!L.length)return;
G().show({t:all?`🎁 مكافأة لكل اللاعبين (${L.length})`:`🎁 مكافأة لـ«${x.n}»`,b:all?'تُضاف المكافأة إلى مال شركة كل لاعب غير موقوف عندما يفتح اللعبة.':`المدير ${x.b}. تُضاف إلى مال شركته عندما يفتح اللعبة.`,
html:`<label class="fl">المبلغ<select id="ag_a">${AMT.map((m,i)=>`<option value="${m[0]}"${i==2?' selected':''}>${m[1]}</option>`).join('')}</select></label><label class="fl">رسالة مع المكافأة (اختياري)<input type="text" id="ag_x" maxlength="80" placeholder="مثلًا: شكرًا على نشاطك"></label>`,
o:[['🎁 أعطِه',()=>{const a=+$('#ag_a').value,t=($('#ag_x').value||'').trim().slice(0,80);Promise.all(L.map(q=>db.ref('gift/'+q.u).push({a,x:t,t:firebase.database.ServerValue.TIMESTAMP}))).then(()=>G().show({t:'✅ أُرسلت',b:`أُرسلت المكافأة (${G().fm(a)}) إلى ${L.length==1?'«'+L[0].n+'»':L.length+' لاعب'}. تصله عندما يفتح اللعبة.`,o:[['حسنًا',null,'y']]})).catch(e=>aErr(e))},'g'],['رجوع',null,'']]})}
function aBan(u){const x=(AL||[]).find(q=>q.u==u);if(!x||u==user.uid)return;G().show({t:`⛔ هل توقف «${x.n}»؟`,b:`المدير ${x.b}. الموقوف لا يظهر في القضاء ولا في الديوان، ولا تُحفظ شركته في الخادم. يمكنك إعادته في أي وقت.`,
html:`<label class="fl">السبب (يظهر له)<input type="text" id="ab_w" maxlength="80" placeholder="مثلًا: كلام غير لائق في الديوان"></label>`,
o:[['⛔ أوقفه',()=>{const w=($('#ab_w').value||'').trim().slice(0,80);db.ref('bans/'+u).set({why:w,n:x.n,b:x.b,t:firebase.database.ServerValue.TIMESTAMP}).then(()=>{bans[u]={why:w};re();fetchList()}).catch(e=>aErr(e))},'r'],['رجوع',null,'']]})}
function aUnban(u){const x=(AL||[]).find(q=>q.u==u)||{n:''};db.ref('bans/'+u).remove().then(()=>{delete bans[u];re();fetchList();G().toast&&G().toast('أُعيد حساب '+x.n)}).catch(e=>aErr(e))}
function mDel(k){if(!k||!room)return;G().show({t:'هل تحذف الرسالة؟',b:'تُحذف من الديوان عند الجميع.',o:[['احذفها',()=>{db.ref('msg/'+room+'/'+k).remove().catch(e=>aErr(e))},'r'],['رجوع',null,'']]})}
function aErr(e){G().show({t:'لم يتم',b:'رفض الخادم الطلب ('+(e&&e.code||'')+'). يجب نشر قواعد Firebase الجديدة للعبة أولًا.',o:[['حسنًا',null,'y']]})}
/* ===== v44: الحفظ بالموبايل + النسخة الاحتياطية بملف ===== */
const dstr=t=>{const d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
function bakCard(){const s=S(),b=s&&s.bak,ago=b?Math.floor((Date.now()-b)/864e5):-1;
return `<div class="card bakc"><h3>💾 لعبتك محفوظة في هاتفك</h3><p class="note">تُحفظ شركتك داخل هذا الهاتف، لا في السحابة. إذا أعدت ضبط الهاتف أو مسحت بيانات المتصفح أو اللعبة، تضيع الشركة ولا تعود.<br><b>الحل:</b> احفظ نسخة احتياطية: يُحفظ ملف في ذاكرة هاتفك (مجلد التنزيلات Download). انقل الملف إلى هاتف آخر أو ذاكرة USB أو أي مكان آمن. وعندما تعود إلى اللعبة (من أي هاتف) ادخل بحساب Gmail واضغط «استرجع نسخة» واختر الملف، فتعود إليك شركتك كاملة. إذا أضعت الملف ومسحت الهاتف فلا توجد طريقة لاستعادتها.</p>
<div class="row">آخر نسخة احتياطية<b class="${ago<0||ago>7?'neg':'pos'}">${ago<0?'لم تحفظ أي نسخة بعد':ago==0?'اليوم':`قبل ${ago} يوم`}</b></div>
${user&&bkI?`<div class="row">☁️ شركتك محفوظة في حسابك<b class="pos">«${E(bkI.n)}» المستوى ${bkI.l} · ${Math.floor((Date.now()-bkI.t)/864e5)?'قبل '+Math.floor((Date.now()-bkI.t)/864e5)+' يوم':'اليوم'}</b></div>`:''}<div class="acts"><button class="btn g" data-on="bsave">💾 احفظ نسخة احتياطية</button>${user&&bkI?'<button class="btn" data-on="bkcl">☁️ استرجع نسخة الحساب</button>':''}<button class="btn" data-on="bload">↩️ استرجع نسخة من ملف</button></div></div>`}
async function bakSave(){const s=S();if(!s)return;s.bak=Date.now();G().save();
const txt=JSON.stringify({app:'muqawalat',v:1,t:s.bak,S:s}),nm='muqawalat-backup-'+dstr(s.bak)+'.json';
try{if(window.showSaveFilePicker){const h=await window.showSaveFilePicker({suggestedName:nm,types:[{description:'نسخة شركة المقاولات',accept:{'application/json':['.json']}}]});const w=await h.createWritable();await w.write(txt);await w.close();ok(nm);return}}catch(e){if(e&&e.name=='AbortError'){s.bak=0;G().save();re();return}}
const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);ok(nm)
function ok(n){re();G().show({t:'✅ حُفظت النسخة',b:`حُفظ الملف «${n}» في ذاكرة هاتفك (في مجلد التنزيلات Download إن لم تختر مكانًا).\nانقله إلى مكان آمن: ذاكرة USB، أو هاتف آخر، أو أرسله إلى نفسك. هذا الملف هو شركتك.`,o:[['حسنًا',null,'y']]})}}
function bakLoad(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let d=null;try{d=JSON.parse(r.result)}catch(e){}const rs=d&&d.app=='muqawalat'&&d.S;
if(!rs||!Array.isArray(rs.staff)){G().show({t:'❌ هذا ليس ملف شركة',b:'اختر الملف الذي حفظته من «💾 احفظ نسخة احتياطية».',o:[['حسنًا',null,'y']]});return}const s=S();
G().show({t:'↩️ هل تسترجع هذه النسخة؟',b:`في الملف: «${rs.name}» (المستوى ${rs.lvl}، اليوم ${rs.day}) — حُفظ ${dstr(d.t||rs.at||0)}.\nستحلّ محلّ الشركة الموجودة الآن في الهاتف «${s.name}» (المستوى ${s.lvl}).`,o:[['↩️ استرجعها',()=>{if(user)rs.uid=user.uid;rs.bak=d.t||Date.now();G().load(rs);push(1);claimMine();re();G().toast&&G().toast('✅ عادت شركتك «'+rs.name+'»')},'y'],['رجوع',null,'']]})};r.readAsText(f)};i.click()}

/* ===== v44: اسم الشركة لصاحبه بس (names/مفتاح = uid). الأرقام (فروع: «نور البصرة 2») بس لصاحب الاسم ===== */
function claim(nm,old,keep){return new Promise(res=>{const N=window.NWH;if(!N)return res('');const e=N.bad(nm,'اسم الشركة');if(e)return res(e);
const k=N.key(nm),ok=old!=null&&N.key(old)===k;if(!k||k.length<3)return res('✍️ اسم الشركة قصير جدًا');
if(!db||!user)return res(N.hasNum(nm)&&!ok?'🔢 الأرقام في الاسم مسموحة لفروع شركتك فقط. ادخل بحساب Gmail أولًا لنتأكد أن الاسم لك':'');
const me=user.uid,r=db.ref('names/'+k);r.once('value').then(v=>{const x=v.val();if(x&&x!==me)return res(`🚫 اسم «${nm}» مأخوذ لشركة أخرى، ولا يجوز أن تضيف إليه أرقامًا. اختر اسمًا آخر`);
if(!x&&N.hasNum(nm)&&!keep)return res('🔢 الأرقام في الاسم مسموحة فقط لفروع شركة اسمها لك (مثل «نور البصرة 2»). اكتب الاسم بلا أرقام');
if(x===me){release(old,k);return res('')}
r.transaction(v=>v===null||v===me?me:undefined).then(t=>{if(!t.committed)return res(`🚫 اسم «${nm}» مأخوذ، اختر اسمًا آخر`);release(old,k);res('')}).catch(()=>res(''))}).catch(()=>res(''))})}
function release(old,k){const N=window.NWH;if(!old||!db||!user||!N)return;const o=N.key(old);if(!o||o===k)return;db.ref('names/'+o).transaction(v=>v===user.uid?null:undefined).catch(()=>{})}
/* لمن يدخل: يحجز اسم شركته الحالي. إذا مأخوذ لغيره لازم يغيّره */
function claimMine(){const s=S();if(!s||!s.name||!user)return;claim(s.name,null,1).then(e=>{if(!e)return;const go=()=>{const g=G();if(g.modal){setTimeout(go,1500);return}g.show({t:'✍️ غيّر اسم شركتك',b:e+'.\nيجب أن يختلف اسم كل شركة عن الشركات الأخرى.',o:[['غيّر الاسم',()=>setTimeout(()=>g.nameModal&&g.nameModal(false),0),'y']]})};go()})}
/* ===== v52: نسخة أسبوعية بالحساب (bk/uid) — نسخة وحدة لكل لاعب، تتبدّل كل أسبوع ===== */
let bkI=null;
/* v127 (owner: «الشركة تمشي ويّا الجيميل»): the account copy bk/<uid> {t,l,n,dy,j} is written every hour (10 min when the app goes to the background) instead of weekly. s.bkT = server time of the copy this device last wrote or loaded. On sign-in a NEWER copy (written by another device/browser) with the same or higher level is loaded automatically; a copy with a higher level is never overwritten by a smaller company. bkOk stays 0 until that check finished, so a fresh device never writes first. */
let bkOk=0;
function bkWrite(s){const u=user&&user.uid;if(!u)return;const j=JSON.stringify(s);if(j.length>=900000)return;
Promise.all(['t','l'].map(k=>db.ref('bk/'+u+'/'+k).once('value').then(r=>r.val()))).then(([rt,rl])=>{
if(rt&&rt>(s.bkT||0)+5000&&(rl||0)>(s.lvl||1))return;
return db.ref('bk/'+u).set({t:firebase.database.ServerValue.TIMESTAMP,l:s.lvl,n:s.name,dy:s.day||0,j}).then(()=>db.ref('bk/'+u+'/t').once('value')).then(r=>{const t=r.val();if(S()===s&&t){s.bkT=t;G().save()}bkI={t:t||Date.now(),l:s.lvl,n:s.name,dy:s.day}})}).catch(()=>{s.bkC=0})}
function bkGet(uid){bkOk=0;Promise.all(['t','l','n','dy'].map(k=>db.ref('bk/'+uid+'/'+k).once('value').then(r=>r.val()))).then(([t,l,n,dy])=>{const s=S();if(!t||!s){bkOk=1;return}bkI={t,l,n,dy};
const fresh=s.lvl<=1&&(s.day||0)<=5&&!s.done;
if(t>(s.bkT||0)+5000&&((l||1)>=(s.lvl||1)||fresh))return bkPull(t,1);
bkOk=1;re()}).catch(()=>{bkOk=1})}
function bkPull(t,auto){return db.ref('bk/'+user.uid+'/j').once('value').then(r=>{let rs=null;try{rs=JSON.parse(r.val())}catch(e){}
if(!rs||!Array.isArray(rs.staff)){bkOk=1;if(!auto)G().show({t:'❌ لم نجد النسخة',b:'حاول لاحقًا.',o:[['حسنًا',null,'y']]});return}
rs.uid=user.uid;rs.bkT=t||Date.now();rs.bkC=Date.now();G().load(rs);bkOk=1;push(1);claimMine();re();G().toast&&G().toast('☁️ عادت شركتك «'+rs.name+'» من حسابك (المستوى '+rs.lvl+')')}).catch(e=>{bkOk=1;if(!auto)G().show({t:'لم يتم',b:(e&&e.code)||'',o:[['حسنًا',null,'y']]})})}
function bkRestore(sure){if(!user||!bkI)return;const run=()=>bkPull(bkI.t,0);
if(sure)return run();const s=S();G().show({t:'☁️ هل تسترجع نسخة حسابك؟',b:`النسخة التي في حسابك: «${bkI.n}» (المستوى ${bkI.l}). ستحلّ محلّ الشركة الموجودة الآن في هذا الجهاز «${s.name}» (المستوى ${s.lvl}).`,o:[['↩️ استرجعها',run,'y'],['رجوع',null,'']]})}
/* ===== v52: راسل المطوّر (fb) — اللاعب يكتب مشكلة أو اقتراح، يوصل لتبويب الإدارة ===== */
let FB=null,fbShow=0;const FK={p:'🐞 مشكلة',s:'💡 اقتراح',o:'💬 رأي'};
function nmApply(nm){const s=S(),g=G();claim(nm,s.name).then(e=>{if(e){g.show({t:'✍️ اسم الشركة',b:'وافقت الإدارة، لكن: '+e,o:[['حسنًا',null,'y']]});return}s.name=nm;s.nmc=(s.nmc||0)+1;delete s.nreq;(s.log=s.log||[]).unshift({d:s.day,t:'✍️ وافقت الإدارة: اسم شركتك صار «'+nm+'»',k:'g'});g.save();g.render();push(1);g.show({t:'✅ تغيّر اسم شركتك',b:'وافقت إدارة اللعبة. اسم شركتك الآن «'+nm+'».',o:[['جميل',null,'y']]})})}
function nmAsk(nm){const g=G(),s=S();if(!okHost||!db||!user){g.show({t:'✍️ تغيير اسم الشركة',b:'غيّرت اسم شركتك مرتين. في المرة الثالثة يجب أن ترسل طلبًا إلى صاحب اللعبة، وهذا يحتاج إلى إنترنت وحساب Google.',o:[['حسنًا',null,'y']]});return}
if(s.nreq&&Date.now()-s.nreq.t<7*864e5){g.show({t:'✍️ طلبك وصل',b:'أرسلت طلب تغيير الاسم إلى «'+s.nreq.nm+'». انتظر ردّ صاحب اللعبة.',o:[['حسنًا',null,'y']]});return}
const e=window.NWH?NWH.bad(nm,'اسم الشركة'):'';if(e){g.show({t:'✍️ اسم الشركة',b:e,o:[['حسنًا',null,'y']]});return}
g.show({t:'✍️ هل ترسل طلبًا إلى صاحب اللعبة؟',b:'غيّرت اسم شركتك مرتين، وهذا هو الحد. لتصبح «'+nm+'» يجب أن يوافق صاحب اللعبة، وإذا وافق يتغيّر الاسم تلقائيًا.',o:[['📨 أرسل الطلب',()=>db.ref('fb').push({u:user.uid,n:s.name||'',b:s.boss||'',k:'o',x:'✍️ طلب تغيير اسم الشركة إلى: «'+nm+'»',v:(($('#verT')||{}).textContent||'').replace(/\D/g,''),l:s.lvl||0,d:navigator.userAgent.slice(0,140),t:firebase.database.ServerValue.TIMESTAMP}).then(()=>{s.nreq={nm,t:Date.now()};g.save();g.show({t:'✅ وصل طلبك',b:'عندما يوافق صاحب اللعبة يتغيّر اسم شركتك تلقائيًا.',o:[['حسنًا',null,'y']]})}).catch(er=>g.show({t:'لم يُرسَل',b:'حاول لاحقًا ('+(er.code||'')+')',o:[['حسنًا',null,'y']]})),'y'],['رجوع',null,'']]})}
function fbOpen(){const g=G(),s=S();if(!okHost||!db){g.show({t:'📬 راسل صاحب اللعبة',b:'الرسائل تعمل من رابط اللعبة الرسمي مع الإنترنت: '+LINK,o:[['حسنًا',null,'y']]});return}
if(!user){g.show({t:'📬 راسل صاحب اللعبة',b:'لكي تصل رسالتك ويصلك الردّ، ادخل بحساب Google (Gmail) أولًا.',o:[['ادخل بحساب Google',()=>setTimeout(login,0),'y'],['لاحقًا',null,'']]});return}
if(blocked){g.show({t:'⛔ حسابك موقوف',b:'لا يمكنك إرسال رسائل الآن.',o:[['حسنًا',null,'y']]});return}
const now=Date.now(),WK=7*864e5,MO=30*864e5,pL=(s.fbP||0)+WK-now,sL=(s.fbS||0)+MO-now,dd=t=>Math.max(1,Math.ceil(t/864e5));if(pL>0&&sL>0){g.show({t:'📬 وصلت رسائلك',b:`يمكنك إرسال مشكلة واحدة في الأسبوع، واقتراح واحد في الشهر.\n🐞 المشكلة التالية بعد ${dd(pL)} يوم.\n💡 الاقتراح التالي بعد ${dd(sL)} يوم.\nشكرًا لك 🌷`,o:[['حسنًا',null,'y']]});return}
g.show({t:'📬 راسل صاحب اللعبة',b:'اكتب المشكلة التي واجهتك أو فكرة تحب أن تُضاف. صاحب اللعبة يقرؤها بنفسه ويردّ عليك هنا في اللعبة.',
html:`<label class="fl">نوع الرسالة<select id="fb_k"><option value="p" ${pL>0?'disabled':''}>🐞 مشكلة أو خطأ ${pL>0?'(بعد '+dd(pL)+' يوم)':'(واحدة في الأسبوع)'}</option><option value="s" ${sL>0?'disabled':(pL>0?'selected':'')}>💡 اقتراح أو فكرة ${sL>0?'(بعد '+dd(sL)+' يوم)':'(واحد في الشهر)'}</option></select></label><label class="fl">رسالتك<textarea id="fb_x" maxlength="400" rows="4" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:10px;font:inherit" placeholder="مثلًا: عندما أخرج بالسيارة وأعود، يختفي الموظفون…"></textarea></label><p class="note">لا تكتب رقم هاتفك ولا كلمة سر.</p>`,
o:[['📨 أرسل',()=>{const k=$('#fb_k').value=='s'?'s':'p';if((k=='p'&&pL>0)||(k=='s'&&sL>0))return;const x=($('#fb_x').value||'').trim().replace(/\s+/g,' ').slice(0,400);if(x.length<5){g.toast&&g.toast('✍️ اكتب رسالتك أولًا','r');setTimeout(fbOpen,0);return}
db.ref('fb').push({u:user.uid,n:s.name||'',b:s.boss||'',k,x,v:(($('#verT')||{}).textContent||'').replace(/\D/g,''),l:s.lvl||0,d:navigator.userAgent.slice(0,140),t:firebase.database.ServerValue.TIMESTAMP}).then(()=>{if(k=='p')s.fbP=now;else s.fbS=now;g.save();g.show({t:'✅ وصلت رسالتك',b:'شكرًا لك 🌷 سيقرؤها صاحب اللعبة، وإذا ردّ يصلك الرد هنا في اللعبة.',o:[['حسنًا',null,'y']]})}).catch(e=>g.show({t:'لم تُرسَل',b:'حاول لاحقًا ('+(e.code||'')+')',o:[['حسنًا',null,'y']]}))},'y'],['رجوع',null,'']]})}
function fbList(L){if(!L.length)return '<p class="note">لا توجد رسائل.</p>';
return L.map(x=>`<div class="card adc"${x.r?'':' style="outline:2px solid var(--r)"'}><h3>${FK[x.k]||'💬'} — ${E(x.n)}</h3><div class="row">${E(x.b)} · المستوى ${x.l||'?'}<span>${x.t?new Date(x.t).toLocaleString('ar-IQ',{day:'numeric',month:'numeric',hour:'numeric',minute:'2-digit'}):''}${x.v?' · إصدار '+E(x.v):''}</span></div><p style="margin:6px 0;white-space:pre-wrap">${E(x.x)}</p>${x.rp?`<p class="note pos">↩️ ردّك: ${E(x.rp)}</p>`:''}<div class="acts">${x.r?'':`<button class="btn" data-on="afr" data-k="${E(x.k0)}">✅ قرأتها</button>`}<button class="btn g" data-on="afp" data-k="${E(x.k0)}">💬 ردّ عليه</button><button class="btn r" data-on="afd" data-k="${E(x.k0)}">🗑</button></div></div>`).join('')}
const fbF=k=>(FB||[]).find(x=>(x.k0)==k);
function fbRead(k){db.ref('fb/'+k+'/r').set(1).then(()=>{const x=fbF(k);if(x)x.r=1;re()}).catch(e=>aErr(e))}
function fbDel(k){G().show({t:'هل تحذف الرسالة؟',b:'تُحذف نهائيًا.',o:[['احذفها',()=>db.ref('fb/'+k).remove().then(()=>{FB=(FB||[]).filter(x=>(x.k0)!=k);re()}).catch(e=>aErr(e)),'r'],['رجوع',null,'']]})}
function fbReply(k){const x=fbF(k);if(!x)return;G().show({t:'💬 ردّ على '+x.n,b:'يصله الرد في اللعبة عندما يفتحها.',html:`<label class="fl">ردّك<input type="text" id="fr_x" maxlength="200" placeholder="مثلًا: شكرًا، أصلحناها في الإصدار الجديد"></label>`,
o:[['📨 أرسل الرد',()=>{const t=($('#fr_x').value||'').trim().slice(0,200);if(!t)return;Promise.all([db.ref('gift/'+x.u).push({a:0,r:1,x:t,t:firebase.database.ServerValue.TIMESTAMP}),db.ref('fb/'+k).update({r:1,rp:t})]).then(()=>{x.r=1;x.rp=t;re();G().toast&&G().toast('✅ أُرسل الرد')}).catch(e=>aErr(e))},'g'],['رجوع',null,'']]})}
window.ON={isAdm:()=>ADM,dz:()=>DZ,_bk:{get:u=>bkGet(u),write:()=>bkWrite(S()),ok:()=>bkOk,push:()=>push(1)},nmAsk,dist:()=>(list||[]).filter(x=>!user||x.u!==user.uid),uid:()=>user&&user.uid,send:(to,k,d)=>{if(!db||!user||blocked)return Promise.resolve();const s=S();return db.ref('deal/'+to).push({f:user.uid,fn:s.name||'',fb:s.boss||'',k,d:JSON.stringify(d||{}),t:firebase.database.ServerValue.TIMESTAMP}).catch(e=>G().toast('لم يُرسَل: '+(e.code||''),'r'))},pubNow:()=>push(1),ref:()=>fetchList(),listT:()=>listT,fb:fbOpen,adm:aView,view,claim,saved:()=>push(0),login,_t(u,l,m){user=u;ready=1;list=l;msgs=m||[];re()},_cap:n=>capCheck(n||0),_x(o){if(o.db)db=o.db;if(o.dz)DZ=o.dz;if('adm'in o){ADM=o.adm;admTab()}if(o.al)AL=o.al;if(o.bans)bans=o.bans;if(o.room)room=o.room;if(o.w)watch(o.w);re()}};
})();
