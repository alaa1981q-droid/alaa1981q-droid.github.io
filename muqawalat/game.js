{
/* قواعد لعبة شركة المقاولات — الإصدار 3: 20 مستوى، 6 بنايات، اسم المدير = اسم اللاعب */
const $=s=>document.querySelector(s);
const R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROLES={eng:{n:'مهندس',c:'#1d5fa8',b:600,d:'يصمم ويدير الشغل، كل ما أقوى المشاريع تخلص أسرع'},acc:{n:'محاسب',c:'#1f8a5b',b:450,d:'يحمي الفلوس من الأغلاط ويجمع ديون الزبائن'},sto:{n:'خازن',c:'#8a5a2b',b:400,d:'خازن وحارس ليلي: يحرس المخزن من الحرامية، وأغلب السرقات تصير بالليل'},tea:{n:'شاي وقهوة',c:'#7a4a2a',b:250,d:'يقدّم الشاي والقهوة للموظفين: مزاجهم يرتفع وشغلهم أحسن'},wrk:{n:'عامل',c:'#e2711d',b:300,d:'يبني بالموقع'}};
const LVN=['','ضعيف','متوسط','شاطر','خبير'],SK=[0,1,2,3.4,5],SM=[0,1,1.8,3,4.6],ERR=[0,.05,.025,.012,.004];
const PCN=['','قديمة','عادية','حديثة','خارقة'],PCB=[0,1,1.25,1.55,1.9],PCC=[0,0,4000,10000,20000],PCL=[0,1,4,9,14];
const MN=['علي','حسين','محمد','حيدر','عباس','كرار','مصطفى','سجاد','أحمد','جعفر','باقر','منتظر','ياسر','أمير','مهدي','رضا','قاسم','صادق','حسن','زيد','مرتضى','علاء'];
const FN=['زينب','فاطمة','مريم','نور','رقية','زهراء','هدى','سارة','بنين','آيات','دعاء','ضحى'];
const HAIR=['#2b1d14','#4a2e1a','#111','#6b4226','#1d1d2b'],HIJ=['#1d2a44','#6b2f4a','#2e5e4e','#3a3a3a','#7a5230','#4a3a6b'];
const JOBS=[{n:'ترميم بيت',w:40,v:5000},{n:'بيت جديد',w:70,v:9000},{n:'محل تجاري',w:95,v:12500},{n:'مدرسة',w:160,v:24000},{n:'عمارة سكنية',w:260,v:42000},{n:'مستشفى',w:400,v:70000},{n:'جسر',w:600,v:110000},{n:'مجمع سكني',w:900,v:175000}];
const LT=['مقاول مبتدئ','مقاول صغير','مقاول نشيط','مقاول معروف','صاحب ورشة','شركة صغيرة','شركة صاعدة','شركة موثوقة','شركة نشيطة','شركة كبيرة','شركة مشهورة','شركة قوية','مجموعة شركات','شركة وطنية','شركة عملاقة','عملاق البناء','أسطورة البناء','سلطان المقاولات','شيخ المقاولين','إمبراطور المقاولات'];
const XPT=[0,40,100,180,280,400,550,730,950,1200,1500,1850,2250,2700,3200,3800,4500,5300,6200,7200];
const BLD=[{n:'كرفان',lv:1,p:0,dk:3,wc:4,rent:600},{n:'مكتب صغير',lv:3,p:15000,dk:6,wc:8,rent:1500},{n:'بناية الشركة',lv:6,p:45000,dk:10,wc:12,rent:3000},{n:'عمارة زجاجية',lv:10,p:120000,dk:18,wc:18,rent:6000},{n:'برج الشركة',lv:15,p:300000,dk:26,wc:26,rent:12000},{n:'المقر العملاق',lv:20,p:700000,dk:34,wc:36,rent:20000}];
const JMX=[1,1,2,2,3,3,3,4,4,4,5,5,5,6,6,6,7,7,7,7];
const cMax=l=>l<3?2:l<8?3:4;
const MATP=60,CREW=200,WHC=5000,SAFE=800,KEY='muqawalat-save-v1';
const UP=[{k:'eq',n:'🚜 معدات الموقع',d:'حفّارات وخلّاطات ورافعات للموقع: العمال يبنون أسرع.',e:l=>`البناء أسرع ${l*20}%`,c:[8000,20000,45000,90000,180000],u:[2,5,8,12,16]},
{k:'fl',n:'🚚 أسطول النقل',d:'سيارات وقلّابات للشركة: المواد توصلك أرخص.',e:l=>`المواد أرخص ${l*10}%`,c:[5000,12000,30000,60000,120000],u:[2,4,7,11,15]},
{k:'tr',n:'🎓 مركز التدريب',d:'دورات للموظفين: التدريب أرخص والأغلاط أقل.',e:l=>`التدريب أرخص ${l*15}% والأغلاط أقل ${l*12}%`,c:[6000,15000,35000,70000,140000],u:[3,6,9,13,17]},
{k:'mk',n:'📣 التسويق والعلاقات',d:'إعلانات ومعارف بالدوائر: عقود أكثر وأغلى.',e:l=>`+${l} عقد معروض والعقود أغلى ${l*6}%`,c:[4000,10000,25000,55000,110000],u:[2,5,8,11,14]},
{k:'sc',n:'🛡️ الأمن والصيانة',d:'كاميرات وحراس وفني صيانة: سرقات وأعطال وحوادث أقل.',e:l=>`السرقات أقل ${l*18}% والأعطال أقل`,c:[3000,8000,18000,40000,80000],u:[3,6,9,12,15]}];
const ul=k=>(S.up&&S.up[k])||0,matP=()=>Math.round(MATP*(1-.1*ul('fl')));
const OFFL=6*3600e3,GOAL=10000,RIV=['شركة الرافدين للمقاولات','شركة بابل الهندسية','مجموعة دجلة للإعمار','شركة الفرات الذهبي','شركة سومر للبناء','شركة أور الحديثة'];
const loanAmt=()=>Math.round(10000+S.lvl*6000);
let QUIET=false,SIMT=0;const NOW=()=>SIMT||Date.now(),BROKEH=48,hLeft=()=>S.negAt?Math.max(0,Math.ceil(BROKEH-(NOW()-S.negAt)/3600e3)):BROKEH;
const fm=k=>{const a=Math.abs(k),s=k<0?'-':'';return a>=1000?s+(a/1000).toFixed(a>=100000?0:1).replace(/\.0$/,'')+' مليون':s+Math.round(a)+' ألف'};
let S,tab='rep',timer=null,modal=false;const Q=[];
let AC=null,SND=(()=>{try{return localStorage.getItem('muqawalat-snd')!=='0'}catch(e){return true}})();
function tone(f,t0,d,type='sine',v=.18){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime+t0);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+d);o.connect(g).connect(AC.destination);o.start(AC.currentTime+t0);o.stop(AC.currentTime+t0+d+.02)}
function snd(k){if(!SND||!AC)return;try{if(k=='g'){tone(880,0,.12);tone(1320,.1,.25)}else if(k=='r'){tone(180,0,.3,'square',.08)}else if(k=='cel'){[392,523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.11,.28,'triangle',.15))}else if(k=='h'){tone(1900+Math.random()*500,0,.05,'square',.03);tone(900,.005,.08,'triangle',.04)}else if(k=='horn'){tone(392,0,.18,'sawtooth',.03);tone(392,.25,.3,'sawtooth',.03)}else if(k=='crash'){tone(90,0,.35,'sawtooth',.18);tone(140,.02,.25,'square',.12);tone(2400,.05,.06,'square',.05);tone(1800,.12,.05,'square',.04);tone(380,.4,.25,'sawtooth',.03);tone(380,.7,.3,'sawtooth',.03)}else if(k=='lv'){[523,659,784,1047].forEach((f,i)=>tone(f,i*.12,.3,'triangle',.16))}else tone(660,0,.1)}catch(e){}}
document.addEventListener('pointerdown',()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}else if(AC.state=='suspended')AC.resume()},{capture:true});
function sndBtn(){const b=$('#snd');if(b){b.textContent=SND?'🔊':'🔇';b.setAttribute('aria-pressed',SND)}}
const sal=p=>Math.round(ROLES[p.role].b*SM[p.lv]*(1+(p.bump||0))*(p.ns?1.5:1));
const of=r=>S.staff.filter(p=>p.role==r);
const best=r=>of(r).reduce((a,p)=>p.sick?a:Math.max(a,p.lv),0);
const B=()=>BLD[S.bld],seats=()=>B().dk,wcap=()=>B().wc,mcap=()=>S.whLv*100;
const room=r=>r=='wrk'?of('wrk').length<wcap():r=='sto'?of('sto').length<2:r=='tea'?of('tea').length<(S.bld>=2?2:1):of('eng').length+of('acc').length<seats();
/* v23 (owner: «عملهم مو شرط داخل الشركة… بيت مهدوم يصلحوه، بيت ما بي كهرباء… يشتري عدّة عمل… المدير لازم يزور المواقع») */
const OJ=[{n:'ترميم بيت مهدوم',k:'b',w:30,v:3200,kit:'b'},{n:'تأسيس كهرباء لبيت',k:'e',w:16,v:1700,kit:'e'},{n:'صبغ بيت',k:'p',w:12,v:1150,kit:'p'},{n:'تبليط حوش بيت',k:'t',w:14,v:1350,kit:'b'}];
const KITS={b:{n:'عدّة بناء',i:'🧱',p:1500,d:'طابوق، سمنت، عربانة، مسطرين، سقالة'},e:{n:'عدّة كهرباء',i:'⚡',p:800,d:'بكرات واير، دريل، مفكات، ساعة فحص'},p:{n:'عدّة صبغ',i:'🎨',p:500,d:'رولات، فرش، سلّم، سطول'}};
const mains=()=>S.projects.filter(p=>!p.out),outs=()=>S.projects.filter(p=>p.out);
const maxProj=()=>Math.max(1,of('eng').length);
const kitN=k=>(S.kits&&S.kits[k])||0,kitUsed=k=>outs().filter(p=>OJ[p.oj].kit==k).length;
const outCap=()=>Math.floor(of('wrk').length/2);
function slk(p){const v=p.vis!=null?p.vis:(p.st!=null?p.st:S.day);return S.day-v>3}
const mk=(role,lv)=>{const f=role!='wrk'&&role!='tea'&&R()<.4,n=pick(f?FN:MN);return {id:S.nid++,nm:n,f,role,lv,mood:70,sick:0,fl:0,h:f?pick(HIJ):pick(HAIR),bump:0}};
const log=(t,k='n')=>{S.log.unshift({d:S.day,t,k});S.log.length=Math.min(S.log.length,60)};
const toast=(t,k='')=>{if(QUIET)return;snd(k);const e=document.createElement('div');e.className='toast '+k;e.textContent=t;$('#toasts').append(e);setTimeout(()=>e.remove(),2600)};
const worth=()=>S.money+BLD.slice(0,S.bld+1).reduce((a,b)=>a+b.p,0)*.7+PCC.slice(0,S.pc+1).reduce((a,b)=>a+b,0)*.6+S.whLv*WHC*.5+S.mats*matP();

function unlocks(l){const u=[];BLD.forEach(b=>{if(b.lv==l&&l>1)u.push(`تكدر تشتري «${b.n}» (${fm(b.p)})`)});
if(JMX[l-1]>JMX[l-2])JOBS.slice(JMX[l-2]+1,JMX[l-1]+1).forEach(j=>u.push(`عقود جديدة: ${j.n}`));
PCL.forEach((x,i)=>{if(x==l&&i>1)u.push(`حاسبات ${PCN[i]}`)});if(cMax(l)>cMax(l-1))u.push(`بالسوق يطلعون موظفين ${LVN[cMax(l)]}`);UP.forEach(x=>x.u.forEach((q,i)=>{if(q==l)u.push(`تطوير ${x.n} درجة ${i+1}`)}));if(window.W&&W.BCAR){const c=W.BCAR.find(x=>x.l==l&&l>1);if(c)u.push('سيارة جديدة للمدير: '+c.n)}if(window.W&&W.SCN&&W.SCN[l])u.push('منظر جديد: '+W.SCN[l]);return u}
function xp(n,why){if(S.lvl>=20){S.xp+=n;return}S.xp+=n;while(S.lvl<20&&S.xp>=XPT[S.lvl]){S.lvl++;const l=S.lvl,u=unlocks(l);log(`صعدنا للمستوى ${l}: ${LT[l-1]}`,'g');snd('lv');
show({t:`🎉 المستوى ${l}: ${LT[l-1]}`,b:`مبروك يا ${S.boss}! الشركة كبرت.`+(u.length?' شنو انفتحلك: '+u.join('، ')+'.':''),o:[['يلا نكمل',null,'y']]})}}

function genOut(){const oi=ri(0,OJ.length-1),j=OJ[oi],f=.85+R()*.3,w=Math.round(j.w*f);return {id:S.nid++,out:1,oj:oi,k:j.k,nm:j.n,w,d:0,v:Math.round(j.v*f*(.9+S.rep/300)*crF()/50)*50,days:Math.round(w/4)+6,exp:S.day+8,crew:0}}
function genOffer(){if(R()<.4)return genOut();return genMain(0)}
function genMain(bm){const t=JMX[S.lvl-1],i=Math.max(0,Math.min(JOBS.length-1,t-ri(0,2)+(S.rep>70&&R()<.3?1:0)+(bm||0))),j=JOBS[i],f=.8+R()*.4,w=Math.round(j.w*f);
return {id:S.nid++,ji:i,nm:j.n,w,d:0,v:Math.round(j.v*f*(.9+S.rep/300)*(1+.06*ul('mk'))*crF()/50)*50,days:Math.round(w/((4+S.lvl*.8)*SPD))+7,exp:S.day+10,crew:0}}
function genCands(){const out=[],m=cMax(S.lvl);for(let i=0;i<4;i++){const x=R(),role=x<.33?'wrk':x<.6?'eng':x<.76?'acc':x<.9?'sto':'tea';let lv=1+Math.floor(R()*m);if(S.rep>70&&R()<.3)lv++;out.push(mk(role,Math.min(m,Math.max(1,lv))))}return out}

function newGame(){S={name:'شركة البناء الذهبي',boss:'',day:1,money:15000,rep:30,staff:[],bld:0,lvl:1,xp:0,pc:1,pcBroken:0,mats:20,whLv:1,projects:[],offers:[],cands:[],recv:[],log:[],built:[],hist:[15000],safety:false,rain:0,nid:1,over:false,speed:0,debt:0,done:0,net:0,warn:0,up:{},ts:Date.now()};
S.staff.push(mk('eng',1),mk('wrk',1),mk('wrk',1));S.offers=[genOffer(),genOffer()];S.cands=genCands();
log('بدت الشركة بكرفان صغير: مهندس ضعيف وعاملين ضعاف و15 مليون','n');save();render();nameModal(true)}

/* v27 (owner: «التسجيل يكتب عمره، ذكر أنثى، عادي مديرة شركة») */
const FM=()=>!!(S&&S.sex=='f'),MD=()=>FM()?'المديرة':'المدير',GF=(m,f)=>FM()?f:m;
const LKS={m:[['s','قاط ورباط'],['d','دشداشة'],['y','دشداشة ويشماغ']],f:[['h','حجاب وقاط'],['a','عباية وحجاب']]};
document.addEventListener('change',e=>{if(e.target&&e.target.id=='sx'){const l=$('#lk');if(l)l.innerHTML=LKS[e.target.value=='f'?'f':'m'].map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}});
function nameModal(first){show({t:first?'أهلاً بيك بشركة المقاولات!':'اسمك واسم شركتك',b:first?'إنت المدير. اكتب اسمك واسم شركتك حتى ينكتب على البناية:':'تكدر تغيّرهم بأي وقت:',
html:`<label class="fl">اسمك (اسم مدير الشركة)<input type="text" id="bn" maxlength="20" value="${esc(S.boss&&S.boss!='المدير'?S.boss:'')}" placeholder="مثلاً: علي / زينب"></label><div class="sexr"><label class="fl">الجنس<select id="sx"><option value="">— اختار —</option><option value="m" ${S.sex=='m'?'selected':''}>👨 ذكر</option><option value="f" ${S.sex=='f'?'selected':''}>👩 أنثى</option></select></label><label class="fl">العمر<input type="text" id="ag" maxlength="2" inputmode="numeric" value="${S.age||''}" placeholder="مثلاً: 30"></label></div><label class="fl">اسم الشركة<input type="text" id="cn" maxlength="26" value="${esc(S.name)}"></label><label class="fl">اللبس<select id="lk">${LKS[S.sex=='f'?'f':'m'].map(([k,n])=>`<option value="${k}" ${S.look==k?'selected':''}>${n}</option>`).join('')}</select></label>`,
o:[[first?'ابدي الشغل':'تمام',()=>{const b=$('#bn').value.trim(),c=$('#cn').value.trim();const sx=$('#sx').value,ag=parseInt(String($('#ag').value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)),10);S.boss=b||S.boss||'';if(c)S.name=c;if(sx)S.sex=sx;if(ag>=10&&ag<=99)S.age=ag;const lk=$('#lk').value;S.look=LKS[S.sex=='f'?'f':'m'].some(x=>x[0]==lk)?lk:(S.sex=='f'?'h':'s');save();render();if(!b||!sx||!(ag>=10&&ag<=99)){toast(!b?'✍️ اكتب اسمك':!sx?'✍️ اختار ذكر أو أنثى':'✍️ اكتب عمرك (من 10 لـ 99)','r');setTimeout(()=>nameModal(first),0);return}
if(first)show({t:`أهلاً يا مدير ${S.boss}!`,b:'تبدي بكرفان صغير وموظفين ضعاف. اقبل عقود من «المشاريع» واشتري مواد للمخزن. كل مشروع تخلصه وكل موظف تدرّبه يصعّدك مستوى، وعندك 20 مستوى. بالمستويات تفتحلك بنايات أكبر: من الكرفان لحد المقر العملاق. انتبه للحرامية والأغلاط والمطر، طوّر شركتك من «التطوير». وانتبه: الشركة تشتغل حتى لو سدّيت اللعبة (كل 6 ساعات يوم)، وإذا بقت الفلوس بالسالب يومين كاملين (48 ساعة حقيقية) تفلس وتصير عامل عند شركة ثانية لحد ما تجمع وترجع.',o:[['يلا نبدي',()=>setSpeed(1),'y']]})},'y']]})}

/* v32: الدفعات حسب الإنجاز — 20% مقدّمة بالتوقيع، 30% بنص الشغل، والباقي بالتسليم */
const SPD=1.35;
/* v36: دخل الأسبوع الحقيقي (السبت بداية الأسبوع) لبطل القضاء */
const wkId=()=>Math.floor((Date.now()/864e5+5)/7);function wkAdd(a){if(!(a>0))return;const id=wkId();if(!S.wk||S.wk.id!==id)S.wk={id,e:0,n:0};S.wk.e+=a}
function payIn(p,f,why){const a=Math.round(p.v*f/50)*50;if(a<=0)return;S.money+=a;wkAdd(a);p.pd=(p.pd||0)+a;log(`💵 ${why}: استلمنا ${fm(a)} من «${p.nm}»`,'g');toast(`💵 ${why} +${fm(a)}`,'g')}
function midPay(){(S.projects||[]).forEach(p=>{if(p.pd!=null&&!p.m50&&p.w>0&&p.d>=p.w*.5){p.m50=1;payIn(p,.3,'دفعة نص الشغل')}})}
/* v34: ⭐ تقييم الزبائن — كل زبون يقيّم الشغل بعد التسليم (1–5) */
const CRC={5:['شغل نظيف ومرتّب، وسلّمتوا بالوكت. الله يوفقكم','ممتاز! أنصح كل الناس بيكم','ما قصّرتوا، الشغل أحسن مما توقعت'],4:['الشغل زين، بس كان ممكن أحسن','زين، تأخير بسيط بس الشغل مرتّب'],3:['الشغل مقبول، بس تأخرتوا علينا','عادي، مو أكثر'],2:['تأخرتوا هواية ولازم نعيد شغلات','ما عجبني، كلش تأخير'],1:['شغل خايس! ما أرجع لكم','غشّيتونا، الشغل بيه عيوب']};
function crAvg(){const L=S.cr||[];return L.length?L.reduce((a,x)=>a+x.s,0)/L.length:0}
function crF(){const a=crAvg();return a?1+.05*(a-3):1}
const stars=n=>'★'.repeat(Math.round(n))+'☆'.repeat(5-Math.round(n));
function crCard(){const L=S.cr||[];const a=crAvg();return `<div class="card crc"><h3>👍 تقييم الزبائن ${L.length?`<span class="crs">${stars(a)}</span> <b>${a.toFixed(1)}</b> من 5`:''}</h3>${L.length?`<p class="note">آخر ${L.length} زبائن. التقييم العالي يجيب زبائن أكثر وعروض أغلى${a?` (هسه ${a>=3?'+':''}${Math.round((crF()-1)*100)}% على الأسعار)`:''}، والواطي يبعدهم.</p>${L.slice(0,4).map(x=>`<div class="cri"><span class="crs">${stars(x.s)}</span> <b>${esc(x.n)}</b>${x.cu?` · ${esc(x.cu)}`:''}<div>«${esc(x.c)}»${x.w?`<small class="neg"> — ${esc(x.w)}</small>`:''}</div></div>`).join('')}`:'<p class="note">بعد ما تسلّم أول مشروع، الزبون يقيّم شغلك من 5 نجوم. سلّم بالوكت، لا تغش المواد، وزور مواقعك حتى تاخذ 5 نجوم.</p>'}</div>`}
function crGive(p){const late=S.day-p.dl;let s=late<=0?5:late<=2?4:late<=5?3:2;const why=[];if(late>0)why.push(`تأخرنا ${late} يوم`);
if(p.ch){s-=2;why.push('الحديد مغشوش')}if(p.q=='l'){s--;why.push('المواد رخيصة')}if(p.q=='h'&&s<5){s++}if((p.dm||0)>=2){s--;why.push('هدمنا وعدنا أكثر من مرة')}if((p.sk||0)>=4){s--;why.push('العمال تكاسلوا لأنك ما زرتهم')}
s=Math.max(1,Math.min(5,s));const c=CRC[s][ri(0,CRC[s].length-1)];(S.cr=S.cr||[]).unshift({n:p.nm,cu:p.cu||'',s,c,d:S.day,w:why.join('، ')});if(S.cr.length>12)S.cr.length=12;
log(`${stars(s)} تقييم زبون «${p.nm}»: «${c}»`,s>=4?'g':s==3?'y':'r');if(p.q=='h')S.rep=Math.min(100,S.rep+2);if(p.q=='l'&&R()<.3){const f=Math.round(p.v*.06/50)*50;S.money-=f;S.rep=Math.max(0,S.rep-2);log(`😠 زبون «${p.nm}» اشتكى: المواد الرخيصة تلفت، صلّحناها ببلاش (${fm(f)})`,'r')}if(s<=2)S.rep=Math.max(0,S.rep-2);return s}
/* v38 quick jobs (owner: «مشاريع صغيرة أرباحها قليلة بس نقضيها بسرعة، صبغ بيت بيوم أو 5 ساعات»): a customer phones, one or two workers go, done within game hours */
const QJ=[{n:'صبغ غرفة',i:'🎨',h:5,v:220,w:1},{n:'تصليح تسريب مي',i:'🚰',h:3,v:120,w:1},{n:'تصليح عطل كهرباء',i:'⚡',h:3,v:140,w:1},{n:'تبديل كاشي مكسور',i:'🧱',h:4,v:180,w:1},{n:'تركيب باب',i:'🚪',h:4,v:200,w:1},{n:'تركيب سبلت',i:'❄️',h:3,v:160,w:1},{n:'عزل سطح من المطر',i:'🏠',h:6,v:350,w:2},{n:'صبغ واجهة بيت',i:'🖌️',h:8,v:480,w:2},{n:'صبغ بيت كامل',i:'🏡',h:12,v:900,w:2}];
const gT=()=>S.day+Math.max(0,Math.min(.9999,S.speed?(Date.now()-S.ts)/DLEN():S.pz?(S.pz-S.ts)/DLEN():0));
const qkW=()=>new Set((S.qk||[]).reduce((a,q)=>a.concat(q.ws),[]));
function qkFree(){const used=qkW(),wk=of('wrk').filter(p=>!used.has(p.id)&&!p.sick).sort((a,b)=>a.id-b.id),busy=outs().filter(wkOn).length*2;return wk.slice(busy)}
const hrTxt=h=>{const T=Math.round(Math.max(0,h)*60),H=Math.floor(T/60),M=T%60;return H?`${H==1?'ساعة':H==2?'ساعتين':H<=10?H+' ساعات':H+' ساعة'}${M>=10?` و${M} دقيقة`:''}`:`${Math.max(5,M)} دقيقة`};
let QKC=0;
function qkCall(force){if(!S||S.over||S.job||modal||(!force&&(!S.speed||TOD>.42)))return;const j=QJ[ri(0,QJ.length-1)],cn=CUSN[ri(0,CUSN.length-1)],fem=/^أم /.test(cn),v=Math.round(j.v*(1+S.lvl*.08)*(.9+R()*.25)*crF()/10)*10;const fr=qkFree();QKC=1;snd('horn');
const go=(v2)=>{const ws=fr.slice(0,j.w),sk=ws.reduce((a,x)=>a+SK[x.lv],0)/ws.length,hr=j.h/(.8+.2*sk),q={id:S.nid++,n:j.n,i:j.i,cu:cn,v:v2,ws:ws.map(x=>x.id),wn:ws.map(x=>x.nm).join(' و'),h:hr,s:gT(),e:gT()+hr/24};(S.qk=S.qk||[]).push(q);msHit('take');log(`📞 ${cn} اتصل: ${j.n}، راح ${q.wn} (${fm(v2)})`,'g');toast(`👷 ${q.wn} راح لـ«${j.n}» · يخلص بـ${hrTxt(hr)}`,'g');save();render()};
if(fr.length<j.w){show({t:'📞 زبون يتصل',b:`${cn} ${fem?'تگول':'يگول'}: «عندي ${j.n}، تكدرون تجون اليوم؟ أدفع ${fm(v)}».\nبس ماكو ${j.w>1?'عاملين فاضيين':'عامل فاضي'} هسه، كل العمال بالشغل.\n💡 وظّف عمال أكثر حتى ما تضيع هيج شغلات.`,o:[['🙏 نعتذر منه',()=>{QKC=0;log(`ضاعت علينا شغلة «${j.n}»، ماكو عامل فاضي`,'r')},'x']]});return}
let asked=0;const offer=()=>show({t:'📞 زبون يتصل — شغلة سريعة',b:`${cn} ${fem?'تگول':'يگول'}: «عندي ${j.i} ${j.n}، شگد تاخذون؟»\nالسعر: ${fm(v)} · تحتاج ${j.w>1?'عاملين':'عامل واحد'} · تخلص بحدود ${hrTxt(j.h/(.8+.2*fr.slice(0,j.w).reduce((a,x)=>a+SK[x.lv],0)/j.w))}\nالعامل الشاطر يخلص أسرع.`,o:[['👍 نقبل — نرسل '+(j.w>1?'عاملين':'عامل'),()=>{QKC=0;go(v)},'y'],asked?null:['💬 أطلب أكثر',()=>{asked=1;if(R()<.5){const v2=Math.round(v*1.2/10)*10;QKC=0;show({t:'🤝 وافق',b:`${fem?'وافقت':'وافق'} على ${fm(v2)}.`,o:[['تمام',()=>go(v2),'y']]})}else{show({t:'😐 ما وافق',b:'«هذا آخر سعري، تجون لو أدوّر غيركم؟»',o:[['👍 نجي بسعرك',()=>{QKC=0;go(v)},'y'],['❌ لا',()=>{QKC=0},'x']]})}},''],['❌ نعتذر',()=>{QKC=0},'x']].filter(Boolean)});offer()}
function qkTick(){if(!S||!S.qk||!S.qk.length)return;const now=gT();let ch=0;S.qk=S.qk.filter(q=>{if(now<q.e)return true;S.money+=q.v;wkAdd(q.v);xp(2);S.rep=Math.min(100,S.rep+.5);msHit('done');log(`✅ خلّصنا «${q.n}» عند ${q.cu} واستلمنا ${fm(q.v)}`,'g');toast(`✅ ${q.i} خلصت «${q.n}» +${fm(q.v)}`,'g');ch=1;return false});if(ch){save();render()}}
function qkCard(){const L=S.qk||[],now=gT();return `<div class="card qkc"><h3>⚡ الشغلات السريعة</h3><p class="note">زبائن يتصلون بالنهار على شغلات صغيرة (صبغ، تصليح، تركيب) تخلص بساعات. ربحها قليل بس سريعة. تحتاج عامل فاضي.</p>${L.length?L.map(q=>`<div class="qki"><b>${q.i} ${esc(q.n)}</b><span>${esc(q.cu)} · ${esc(q.wn)} · ${fm(q.v)}</span><div class="bar"><i style="width:${Math.min(100,(now-q.s)/(q.e-q.s)*100)}%"></i></div><small>باقي ${hrTxt((q.e-now)*24)}</small></div>`).join(''):`<p class="note">ماكو شغلة سريعة هسه. العمال الفاضين: ${qkFree().length}</p>`}</div>`}
setInterval(()=>{if(!S||S.over||S.job)return;qkTick();if(S.speed&&!modal&&!QKC&&TOD<.42&&!document.hidden&&Math.random()<3.2/(OFFL/1000*.42)*(MUL[S.speed]||1)*(1+Math.min(.6,S.lvl*.05)))qkCall()},1000);
/* v40 (owner: «الشركة إذا صار بها أرباح زينة نروح نشتري شركة جاهزة») */
function genCo(){const used=new Set((S.bought||[]).concat((S.mkt||[]).map(c=>c.nm))),L=RIV.filter(n=>!used.has(n)),nm=L.length?pick(L):pick(RIV)+' '+ri(2,9),m=cMax(S.lvl),st=[],nn=ri(2,4),rl=['eng','wrk','wrk','acc','eng','wrk'];for(let i=0;i<nn;i++)st.push(mk(rl[i],Math.max(1,Math.min(m,ri(1,m)))));
let pj=null;if(R()<.6){pj=genMain(0);pj.d=Math.round(pj.w*(.2+R()*.4));pj.pd=Math.round(pj.v*.2)}const pr=Math.round((st.reduce((a,p)=>a+sal(p)*6,0)+(pj?(pj.v-pj.pd)*.35:0)+2500+S.lvl*900)/100)*100;return {id:S.nid++,nm,st,pj,p:pr,exp:S.day+10}}
function mktTick(){if(S.lvl<3)return;S.mkt=(S.mkt||[]).filter(c=>c.exp>S.day);if(!S.mkt.length&&(S.mktD||0)<=S.day){S.mkt=[genCo()];if(R()<.5)S.mkt.push(genCo());S.mktD=S.day+12;if(!QUIET)log(`🏢 «${S.mkt[0].nm}» معروضة للبيع، شوفها بـ«البناية والمخزن»`,'y')}}
function coNeed(c){const e=c.st.filter(p=>p.role=='eng'||p.role=='acc').length,w=c.st.filter(p=>p.role=='wrk').length;if(of('eng').length+of('acc').length+e>seats())return `ما عندك مكاتب كافية (${e} مكتب زيادة)، ابني بناية أكبر`;if(of('wrk').length+w>wcap())return `ما عندك مكان لـ${w} عمال زيادة`;if(S.money<c.p)return 'فلوسك ما تكفي';return true}
function coCard(){if(S.lvl<3)return `<div class="card"><h3>🏢 شركات للبيع</h3><p class="note">من المستوى 3 تنعرض شركات جاهزة للبيع: تشتريها بموظفيها وعقودها.</p></div>`;const L=S.mkt||[];return `<div class="card"><h3>🏢 شركات للبيع</h3><p class="note">إذا صارت عندك أرباح زينة، اشتري شركة جاهزة: موظفيها ينضمّون لك وعقدها الشغّال يصير مالك. تتجدد كل 12 يوم.</p>${L.length?L.map(c=>{const ok=coNeed(c);return `<div class="qki"><b>🏢 ${esc(c.nm)}</b><span>👥 ${c.st.map(p=>`${ROLES[p.role].n} ${LVN[p.lv]}`).join('، ')}</span>${c.pj?`<span>🏗️ عقد شغّال: ${esc(c.pj.nm)} (${Math.round(c.pj.d/c.pj.w*100)}%) · باقي فلوسه ${fm(c.pj.v-c.pj.pd)}</span>`:'<span>بلا عقود شغّالة</span>'}<span>السعر <b>${fm(c.p)}</b> · العرض باقي ${c.exp-S.day} يوم</span><div class="acts"><button class="btn y" data-buyco="${c.id}" ${ok===true?'':'disabled'}>اشتريها</button></div>${ok===true?'':`<small>${ok}</small>`}</div>`}).join(''):`<p class="note">ماكو شركة معروضة هسه، تجي بعد ${Math.max(1,(S.mktD||0)-S.day)} يوم.</p>`}</div>`}
function buyCo(id){const c=(S.mkt||[]).find(x=>x.id==id);if(!c)return;const ok=coNeed(c);if(ok!==true){toast(ok,'r');return}show({t:`تشتري «${c.nm}»؟`,b:`تدفع ${fm(c.p)}، وينضمّون لك ${c.st.length} موظفين${c.pj?` وعقد «${c.pj.nm}» يصير مالك (باقي فلوسه ${fm(c.pj.v-c.pj.pd)})`:''}.\nالسمعة ترتفع لأن شركتك كبرت.`,o:[['🤝 اشتريها',()=>{S.money-=c.p;c.st.forEach(p=>{p.mood=65;S.staff.push(p)});if(c.pj){const f=c.pj;f.dl=S.day+Math.max(6,Math.round((f.w-f.d)/((4+S.lvl*.8)*SPD))+6);f.q='n';S.projects.push(f)}S.mkt=S.mkt.filter(x=>x!==c);(S.bought=S.bought||[]).push(c.nm);S.rep=Math.min(100,S.rep+5);xp(40);log(`🤝 اشترينا «${c.nm}» بـ${fm(c.p)}: ${c.st.map(p=>p.nm).join('، ')} انضمّوا لنا`,'g');toast(`🤝 «${c.nm}» صارت مالتك!`,'lv');snd('cel');if(window.W)W.sync(S);save();render()},'y'],['بعدين',null,'']]})}
function complete(p){S.projects=S.projects.filter(x=>x!==p);S.done++;if(!p.out)S.built.push(p.ji!=null?p.ji:Math.max(0,JOBS.findIndex(j=>j.n==p.nm)));const acc=best('acc'),early=S.day<=p.dl;S.rep=Math.min(100,S.rep+(early?6:2));
const rest=Math.max(0,p.v-(p.pd||0));if(R()<.3-.07*acc){const now=Math.round(rest*.6);S.money+=now;wkAdd(now);S.recv.push({nm:p.nm,a:rest-now,day:S.day+ri(8,15)});log(`خلصنا ${p.nm}! الزبون دفع ${fm(now)} والباقي بعدين`,'g');toast(`خلصنا ${p.nm} +${fm(now)}`,'g')}
else{S.money+=rest;wkAdd(rest);log(`خلصنا ${p.nm}${early?' قبل الموعد':''}! استلمنا الباقي ${fm(rest)}`,'g');toast(`خلصنا ${p.nm} +${fm(rest)}`,'g')}
xp(Math.max(8,Math.round(p.w/4))+(early?5:0));const cs=crGive(p);msHit('done');wkAdd(0.0001);if(S.wk&&S.wk.id===wkId())S.wk.n++;if(!QUIET){if(window.W&&W.fx)W.fx('done');snd('cel');setTimeout(()=>toast(`${stars(cs)} الزبون قيّم شغلنا`,cs>=4?'g':'r'),1800)}}

function day(){
if(S.over||modal||!S.speed)return;tick();S.ts=Date.now();save();render();setTimeout(repAuto,1500)}
function tick(){if(S.job){jobDay();return}
const m0=S.money;S.day++;const st=S.staff;
st.forEach(p=>{if(p.sick>0)p.sick--});
const sals=st.reduce((a,p)=>a+sal(p),0);let cost=(sals+B().rent)/30;
S.projects.forEach(p=>{if(p.crew>0)cost+=CREW});S.money-=cost;
if(S.loan){const q=Math.min(S.loan.a,S.loan.d);S.money-=q;S.loan.a-=q;if(S.loan.a<=0){S.loan=null;log('سدّدنا القرض كامل للبنك','g')}}
const mf=p=>p.sick?0:p.mood>=60?1:p.mood>=30?.8:.5;
const pcb=PCB[S.pc]*(S.pcBroken>0?.6:1);if(S.pcBroken>0){S.pcBroken--;if(!S.pcBroken)log('الحاسبات رجعت تشتغل','n')}
const TEA=of('tea').some(p=>!p.sick);if(TEA)st.forEach(p=>{if(p.mood<90)p.mood=Math.min(90,p.mood+1.2)});st.forEach(p=>{if(p.ns)p.mood=Math.max(0,p.mood-.3)});
const pw=of('eng').reduce((a,p)=>a+SK[p.lv]*2*pcb*mf(p)*(p.ns?1.4:1),0)*(TEA?1.05:1)*(1-Math.min(.5,(S.lzd||0)/1500));S.lzd=0;
const QW=qkW(),wk=of('wrk').filter(p=>!QW.has(p.id)).sort((a,b)=>a.id-b.id),ow=new Set(QW),OP=[];outs().filter(wkOn).slice(0,outCap()).forEach((q,i)=>{const pr=wk.slice(i*2,i*2+2);pr.forEach(x=>ow.add(x.id));OP.push([q,pr])});
let site=wk.filter(p=>!ow.has(p.id)).reduce((a,p)=>a+SK[p.lv]*mf(p),0)*(1+.2*ul('eq'));
const rain=S.rain>0;if(rain){S.rain--;site*=.2}
const act=mains();
act.forEach(p=>{if(p.flee===S.day&&p.crew>0){p.crew=0;S.money-=600;log('عمال من برة هربوا ويّا السلفة! خسرنا 600 ألف','r');toast('العمال هربوا!','r')}});
if(act.length){const share=(pw*(rain?.5:1)+site)/act.length;act.forEach(p=>{if(p.stop>S.day)return;let g=share+(p.crew>0?(rain?2:7):0);if(p.crew>0)p.crew--;
if(S.mats<g*.5){g=S.mats/.5;if(S.day-S.warn>4){log('المخزن فارغ! الشغل واكف، اشتري مواد','r');toast('المخزن فارغ!','r');S.warn=S.day}}
S.mats=Math.max(0,S.mats-g*.5);if(slk(p)){g*=.45;p.sk=(p.sk||0)+1}g*=SPD;p.d=Math.min(p.w,p.d+g)})}
OP.forEach(([q,pr])=>{if(q.stop>S.day)return;let g=pr.reduce((a,x)=>a+SK[x.lv]*mf(x),0)*(rain?.2:1)*(1+.2*ul('eq'));if(slk(q)){g*=.4;q.sk=(q.sk||0)+1;if((S.day-(q.vis!=null?q.vis:q.st))%3==1)log(`العمال بـ${q.nm} تكاسلوا، ما زرتهم من أيام`,'r')}
if(S.mats<g*.4)g=S.mats/.4;S.mats=Math.max(0,S.mats-g*.4);q.d=Math.min(q.w,q.d+g*SPD)});
st.forEach(p=>{if(p.sick||R()>ERR[p.lv]*(1-.12*ul('tr')))return;p.fl=S.day+2;(p.er=(p.er||[]).filter(d=>S.day-d<10)).push(S.day);const who=`${p.nm} (${ROLES[p.role].n} ${LVN[p.lv]})`;
if(p.role=='eng'&&act.length){const q=pick(act),l=ri(4,9);q.d=Math.max(0,q.d-l);q.dm=(q.dm||0)+1;log(`${who} غلط بالتصميم، هدمنا وعدنا بـ${q.nm}`,'r')}
else if(p.role=='wrk'&&S.mats>2){const l=Math.min(Math.floor(S.mats),ri(2,5));S.mats-=l;log(`${who} كسر ${l} وحدات مواد`,'r')}
else if(p.role=='acc'){const l=Math.max(100,Math.round(Math.abs(S.money)*.02));S.money-=l;log(`${who} غلط بالحساب، خسرنا ${fm(l)}`,'r')}
else if(p.role=='sto'&&S.mats>3){S.mats-=3;log(`${who} ضيّع 3 وحدات بالجرد`,'r')}});
const acc=best('acc'),sto=best('sto');
if(!of('acc').length&&S.money>0&&R()<.04){const l=Math.round(S.money*.03);S.money-=l;log(`ماكو محاسب! ضاعت ${fm(l)} بالحسابات`,'r')}
if(S.mats>5&&R()<.06*(1-sto*.22)*(1-.18*ul('sc'))*(S.staff.some(p=>p.ns&&p.role=='acc')?.7:1)){const l=Math.round(S.mats*(.15+R()*.15));S.mats-=l;log(sto?`حرامي دخل المخزن بالليل رغم الخازن وسرق ${l} وحدة`:`حرامية دخلوا المخزن بالليل! راحت ${l} وحدة مواد، تحتاج خازن يحرسه`,'r');toast('سرقة بالمخزن!','r')}
if(act.length&&!S.safety&&R()<.012*(1-.15*ul('sc'))){S.money-=1000;S.rep=Math.max(0,S.rep-3);log('حادث بالموقع لأن العمال بلا خوذ، علاج بمليون','r');toast('حادث بالموقع!','r')}
if(st.length&&R()<.03){const p=pick(st);if(!p.sick){p.sick=ri(2,4);log(`${p.nm} مريض ${p.sick} أيام`)}}
bbTick();mktTick();midPay();[...S.projects].forEach(p=>{if(p.d>=p.w)complete(p)});
S.projects.forEach(p=>{if(S.day>p.dl&&(p.fn||0)<p.v*.3){const f=Math.round(p.v*.01);p.fn=(p.fn||0)+f;S.money-=f;if((S.day-p.dl)%3==1)S.rep=Math.max(0,S.rep-1);if((S.day-p.dl)%5==1)log(`تأخرنا بـ${p.nm}، غرامة ${fm(f)} كل يوم`,'r')}});
S.recv=S.recv.filter(r=>{if(S.day<r.day)return true;let a=r.a;if(!acc&&R()<.4){a=Math.round(a/2);log(`زبون ${r.nm} دفع نص الباقي بس (${fm(a)})، ماكو محاسب يطالب`,'r')}else log(`وصل باقي فلوس ${r.nm}: ${fm(a)}`,'g');S.money+=a;wkAdd(a);return false});
S.offers=S.offers.filter(o=>o.exp>S.day);if((S.day%2==0||R()<.35)&&S.offers.length<5+ul('mk'))S.offers.push(genOffer());seekTick();if(S.day>=2&&R()<.45*(crAvg()?crAvg()/3.75:1))setTimeout(custVisit,1500);
if(S.day%7==0)S.cands=genCands();
if(S.money<0){S.debt++;if(!S.negAt)S.negAt=NOW();st.forEach(p=>p.mood=Math.max(0,p.mood-2));if(S.debt%3==1){log(`الفلوس بالسالب! باقي ${hLeft()} ساعة على الإفلاس إذا ما تعدّلت`,'r');toast('الفلوس بالسالب!','r')}}
else{S.debt=0;S.negAt=0;st.forEach(p=>{if(p.mood<70)p.mood+=.5})}
[...S.staff].forEach(p=>{if(p.mood<20&&R()<.15){S.staff=S.staff.filter(x=>x!==p);log(`${p.nm} (${ROLES[p.role].n}) ترك الشغل لأنه زعلان`,'r')}});
S.net=S.money-m0;S.hist.push(Math.round(S.money));if(S.hist.length>90)S.hist.shift();
if(S.money<0&&S.negAt&&NOW()-S.negAt>=BROKEH*3600e3){goBroke();return}
if(!QUIET&&!modal&&R()<.08)ev()}
function goBroke(){const co=pick(RIV),bs=pick(MN.filter(n=>n!=S.boss));S.falls=(S.falls||0)+1;
S.job={co,bs,d0:S.day,w:200+S.lvl*40,sv:0,ot:0,lv:S.lvl};Object.assign(S,{staff:[],projects:[],offers:[],recv:[],cands:[],money:0,debt:0,negAt:0,loan:null,bld:0,pc:1,pcBroken:0,whLv:1,mats:0,up:{},safety:false,rain:0});
log(`💥 أفلست الشركة! ${MD()} ${S.boss} ${GF('صار عامل','صارت عاملة')} بـ«${co}» عند المدير ${bs}`,'r');
show({t:'💥 أفلست الشركة',b:`يا ${S.boss}، الفلوس بقت بالسالب هواي أيام، والبنك سدّ الشركة وباع البناية والمعدات. هسه صرت عامل بـ«${co}» عند المدير ${bs}. اشتغل واجمع ${fm(GOAL)}، وبعدها تفتح شركتك من جديد وخبرتك تبقى.`,o:[['أبدي الشغل كعامل',null,'y']]})}
function jobDay(){const j=S.job;S.day++;j.sv+=j.w;if(R()<.06){const b=j.w*ri(2,4);j.sv+=b;log(`المدير ${j.bs} أنطاك مكافأة ${fm(b)} على شغلك`,'g')}
S.money=j.sv;S.net=j.w;S.hist.push(Math.round(S.money));if(S.hist.length>90)S.hist.shift();
if(j.sv>=GOAL&&!j.ok){j.ok=1;log(`جمعت ${fm(GOAL)}! تكدر ترجع تفتح شركتك`,'g');toast('تكدر تفتح شركتك من جديد!','lv')}}
function reopen(){const j=S.job;if(!j||j.sv<GOAL)return;const lv=Math.max(1,j.lv-2);S.lvl=lv;S.xp=XPT[lv-1];S.money=j.sv;S.job=null;S.debt=0;S.negAt=0;
S.staff=[mk('eng',1),mk('wrk',1),mk('wrk',1)];S.offers=[genOffer(),genOffer()];S.cands=genCands();S.hist=[S.money];
log(`🏗️ رجع ${S.boss} فتح «${S.name}» من جديد بـ${fm(S.money)}`,'g');snd('lv');
show({t:'🏗️ رجعت مدير!',b:`فتحت «${S.name}» من جديد بفلوسك (${fm(S.money)}). خبرتك ما ضاعت: تبدي من المستوى ${lv}. هالمرة انتبه للصادر والوارد!`,o:[['يلا',()=>W.focus('hq'),'y']]})}
function catchUp(){if(!S)return;const now=Date.now();if(!S.ts){S.ts=now;return}let n=Math.floor((now-S.ts)/OFFL);if(n<1)return;
if(n>60){n=60;S.ts=now}else S.ts+=n*OFFL;const m0=S.money,d0=S.done,l0=S.lvl,j0=!!S.job;QUIET=true;const t0=S.ts-n*OFFL;for(let k=0;k<n;k++){SIMT=t0+(k+1)*OFFL;tick()}SIMT=0;QUIET=false;
const b=[];if(!j0&&S.job)b.push('⚠️ الشركة أفلست وانت غايب! صرت عامل.');else if(S.job)b.push(`اشتغلت كعامل وجمعت هسه ${fm(S.job.sv)}.`);else{b.push(`الفلوس صارت ${fm(S.money)} (${S.money-m0>=0?'+':''}${fm(S.money-m0)}).`);if(S.done>d0)b.push(`خلّصنا ${S.done-d0} مشروع.`);if(S.lvl>l0)b.push(`صعدنا للمستوى ${S.lvl}.`);if(S.money<0)b.push(`🔴 الفلوس بالسالب! إذا بقت هيچ ${hLeft()} ساعة ثانية تفلس الشركة.`);if(!S.projects.length)b.push('ماكو مشروع شغّال، الشركة تصرف رواتب بلا وارد!')}
show({t:`⏰ وانت غايب مرّت ${n} أيام`,b:'الشركة تشتغل حتى لو سدّيت اللعبة (كل 6 ساعات يوم). '+b.join(' '),o:[['تمام',null,'y']]})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S){catchUp();save();render();setTimeout(repAuto,2500)}});setTimeout(()=>{if(S)repAuto()},5000);
function upView(){const U=UP.map(u=>{const l=ul(u.k),lk=l<5&&S.lvl<u.u[l];return `<div class="card"><h3>${u.n} <span class="lv l${Math.max(1,Math.min(4,l))}">${l}/5</span></h3><p class="note">${u.d}</p><div class="row">هسه<b>${l?u.e(l):'ما مطوّر بعد'}</b></div>${l<5?`<div class="row">الدرجة الجاية<b class="pos">${u.e(l+1)}</b></div>`:''}<div class="acts">${l>=5?'<b>كامل ✔</b>':lk?`<button class="btn" disabled>تنفتح بالمستوى ${u.u[l]}</button>`:`<button class="btn y" data-up="${u.k}">طوّر (${fm(u.c[l])})</button>`}</div></div>`}).join('');
const bank=`<div class="card"><h3>🏦 البنك</h3>${S.loan?`<div class="row">باقي عليك<b class="neg">${fm(S.loan.a)}</b></div><div class="row">القسط اليومي<b>${fm(S.loan.d)}</b></div><p class="note">ينقص من فلوسك كل يوم لحد ما يخلص.</p>`:`<p class="note">قرض حتى تطوّر أسرع. ترجعه أقساط يومية خلال 30 يوم ويّا فائدة 12%. انتبه: إذا ما عندك وارد، القرض يوصّلك للإفلاس.</p><div class="acts"><button class="btn g" id="loan">خذ قرض ${fm(loanAmt())}</button></div>`}</div>`;
return `<h2>🚀 طوّر شركتك</h2><p class="note">هنا تصرف فلوسك حتى تكبر الشركة وتقوى. كل تطوير يبقى دائم، ويصعّدك نقاط، ويبيّن بالخريطة.</p><div class="grid">${U}${bank}</div>`}
function jobView(){const j=S.job,pc=Math.min(100,j.sv/GOAL*100);return `<h2>👷 إنت هسه عامل</h2><div class="grid"><div class="card"><h3>${esc(j.co)}</h3><div class="row">مديرك<b>${esc(j.bs)}</b></div><div class="row">أجرك باليوم<b>${fm(j.w)}</b></div><div class="row">صار لك تشتغل<b>${S.day-j.d0} يوم</b></div><div class="row">جمعت<b class="pos">${fm(j.sv)} من ${fm(GOAL)}</b></div><div class="bar"><i style="width:${pc}%"></i></div>
<p class="note">كل يوم تشتغل تاخذ أجرك. لمن تجمع ${fm(GOAL)} ترجع تفتح شركتك، وخبرتك تبقى (تبدي من المستوى ${Math.max(1,j.lv-2)}).</p><div class="acts"><button class="btn g" id="ot" ${j.ot==S.day?'disabled':''}>${j.ot==S.day?'اشتغلت إضافي اليوم ✔':`⏱️ ساعات إضافية (+${fm(Math.round(j.w*.6))})`}</button><button class="btn y" id="reopen" ${j.sv>=GOAL?'':'disabled'}>🏗️ افتح شركتك من جديد</button></div></div></div>`}

const EV=[
{c:()=>S.projects.length&&!S.rain,f:()=>({t:'🌪️ عاصفة ترابية',b:'عاصفة ترابية قوية والرؤية صفر. إذا كمّلنا الشغل ممكن يصير حادث بالموقع.',o:[['🛑 نوقف الشغل اليوم',()=>{S.rain=1;log('🌪️ وقّفنا الشغل يوم بسبب العاصفة الترابية','y')},'g'],['💪 نكمّل',()=>{if(R()<.35){S.money-=800;S.rep=Math.max(0,S.rep-2);log('🌪️ كمّلنا بالعاصفة وصار حادث، علاج 800 ألف','r');toast('حادث بالعاصفة!','r')}else log('🌪️ كمّلنا بالعاصفة وعدّت على خير','g')},'r']]})},
{c:()=>{const m=new Date().getMonth();return m>=5&&m<=8&&S.staff.length&&!((S.cool||0)>S.day)},f:()=>({t:'🥵 حر شديد، 50 درجة',b:'الحر نار والعمال تعبانين. إذا ما وفّرنا مبرّدات وماي بارد مزاجهم ينزل.',o:[['🧊 اشتري مبرّدات وماي بارد (400 ألف)',()=>{if(S.money<400){toast('الفلوس ما تكفي','r');S.staff.forEach(p=>p.mood=Math.max(0,p.mood-15));return}S.money-=400;S.cool=S.day+7;S.staff.forEach(p=>p.mood=Math.min(100,p.mood+5));log('🧊 وفّرنا مبرّدات وماي بارد للعمال أسبوع','g')},'g'],['نخليهم يتحمّلون',()=>{S.staff.forEach(p=>p.mood=Math.max(0,p.mood-15));log('🥵 العمال اشتغلوا بالحر ومزاجهم نزل','r')},'']]})},
{c:()=>{const m=new Date().getMonth();return (m==11||m<=1)&&S.projects.length&&!S.rain},f:()=>({t:'🥶 برد وصقيع',b:'الصبح صقيع، والصبّ بالبرد يضعّف الكونكريت.',o:[['⏳ نأجّل الصبّ للظهر',()=>{S.rain=1;log('🥶 أجّلنا الصبّ بسبب الصقيع','g')},'g'],['نصبّ هسه',()=>{const p=pick(S.projects);p.d=Math.max(0,p.d-ri(3,6));p.dm=(p.dm||0)+1;log(`🥶 الصبّ بالصقيع تشقّق بـ«${p.nm}»، عدنا شغل`,'r')},'r']]})},
{c:()=>S.staff.length>1,f:()=>{const p=pick(S.staff);return{t:`${p.nm} ${p.f?'تريد':'يريد'} زيادة`,b:`${p.nm} (${ROLES[p.role].n} ${LVN[p.lv]}) ${p.f?'تكول':'يكول'}: الشغل هواي وأريد زيادة ربع الراتب. الراتب هسه ${fm(sal(p))} بالشهر.`,o:[['أنطي زيادة',()=>{p.bump+=.25;p.mood=95;log(`زدنا راتب ${p.nm}`)},'g'],['لا',()=>{if(R()<.4){S.staff=S.staff.filter(x=>x!==p);log(`${p.nm} زعل وترك الشغل`,'r')}else{p.mood=Math.max(0,p.mood-30);log(`${p.nm} زعلان لأن ما زدنا الراتب`,'r')}},'r']]}}},
{c:()=>!S.pcBroken&&of('eng').length&&R()>ul('sc')*.18,f:()=>({t:'الحاسبات عطلت!',b:'الحاسبات بالمكتب خربت والمهندسين صاروا يشتغلون أبطأ. تصليحها بـ400 ألف.',o:[['صلّحها',()=>{S.money-=400;log('صلّحنا الحاسبات بـ400 ألف','r')},'y'],['خليها',()=>{S.pcBroken=12;log('الحاسبات عاطلة 12 يوم والشغل أبطأ','r')},'']]})},
{c:()=>S.projects.length,f:()=>{const p=pick(S.projects);return{t:'الزبون يريد إضافة',b:`زبون «${p.nm}» يريد يضيف شغل: الشغل يزيد 20% والفلوس تزيد 18%.`,o:[['نقبل',()=>{p.w=Math.round(p.w*1.2);p.v=Math.round(p.v*1.18);p.dl+=4;S.rep=Math.min(100,S.rep+2);log(`قبلنا إضافة على ${p.nm}`,'g')},'g'],['نرفض',()=>{S.rep=Math.max(0,S.rep-2)},'']]}}},
{c:()=>S.mats+40<=mcap(),f:()=>({t:'عرض مواد رخيصة',b:'تاجر يبيع 40 وحدة مواد (أسمنت وحديد وطابوق) بنص السعر: مليون و200 ألف.',o:[['اشتري',()=>{S.money-=1200;S.mats+=40;W.fx('truck');log('اشترينا 40 وحدة مواد بنص السعر','g')},'g'],['ما أريد',null,'']]})},
{c:()=>!S.safety&&S.projects.length,f:()=>({t:'مفتش السلامة وصل',b:'المفتش شاف العمال بلا خوذ ولا أحزمة. معدات السلامة بـ800 ألف وتمنع الحوادث.',o:[['اشتري المعدات',()=>{S.money-=SAFE;S.safety=true;S.rep=Math.min(100,S.rep+2);xp(10);log('اشترينا معدات سلامة','g')},'g'],['بعدين',()=>{S.rep=Math.max(0,S.rep-2);if(R()<.5){S.money-=500;log('المفتش غرّمنا 500 ألف','r')}},'r']]})},
{c:()=>S.projects.length,f:()=>{const p=pick(S.projects);return{t:'عمال من برة الشركة',b:`مقاول عمال يعرض فرقة تشتغل 5 أيام بـ«${p.nm}» بسلفة 600 ألف بس. بس سمعتهم مو زينة.`,o:[['شغّلهم',()=>{S.money-=600;p.crew+=5;if(R()<.3)p.flee=S.day+2;log(`فرقة عمال من برة بـ${p.nm}`)},'y'],['لا',null,'']]}}},
{c:()=>S.projects.length&&!S.rain,f:()=>({t:'مطر قوي',b:'الدنيا تمطر! الشغل بالموقع راح يبطّأ 3 أيام.',o:[['ماكو حل، نصبر',()=>{S.rain=3;log('مطر قوي، الموقع بطيء 3 أيام','r')},'']]})},
{c:()=>S.rep>45,f:()=>({t:'تكريم من البلدية',b:`البلدية كرّمت شركة ${S.name} ومديرها ${S.boss} على الشغل النظيف: مليون جائزة!`,o:[['الحمد لله',()=>{S.money+=1000;S.rep=Math.min(100,S.rep+3);xp(15);log('جائزة البلدية مليون','g')},'g']]})},
{c:()=>of('wrk').length>=2,f:()=>({t:'العمال جوعانين',b:'العمال يطلبون غدا للكل اليوم بـ300 ألف.',o:[['أطعمهم',()=>{S.money-=300;of('wrk').forEach(p=>p.mood=Math.min(100,p.mood+15));log('غدّينا العمال وفرحوا','g')},'g'],['لا',()=>of('wrk').forEach(p=>p.mood=Math.max(0,p.mood-15)),'']]})},
{c:()=>of('eng').some(p=>p.lv>=3),f:()=>{const p=of('eng').sort((a,b)=>b.lv-a.lv)[0];return{t:'شركة ثانية تريد مهندسك',b:`شركة منافسة عرضت على ${p.nm} (مهندس ${LVN[p.lv]}) راتب أعلى. تزيد الراتب 30% حتى يبقى؟`,o:[['أزيده ويبقى',()=>{p.bump+=.3;p.mood=95;log(`${p.nm} بقى ويّانا`,'g')},'g'],['خليه يروح',()=>{S.staff=S.staff.filter(x=>x!==p);log(`${p.nm} راح للشركة المنافسة`,'r')},'r']]}}}];
EV.push(
{c:()=>S.projects.length,f:()=>{const p=pick(S.projects);return{t:'الزبون يريد يغيّر التصميم',b:`زبون «${p.nm}» يريد يغيّر شكل الواجهة. التغيير يأخر الشغل يومين، بس يدفع 10% زيادة.`,o:[['نغيّر',()=>{p.w=Math.round(p.w*1.06);p.v=Math.round(p.v*1.1);p.dl+=2;S.rep=Math.min(100,S.rep+1);log(`غيّرنا تصميم ${p.nm} حسب طلب الزبون`,'g')},'g'],['نعتذر',()=>{S.rep=Math.max(0,S.rep-1)},'']]}}},
{c:()=>of('wrk').length&&S.projects.length&&!S.safety,f:()=>{const p=pick(of('wrk'));return{t:'عامل تأذّى بالموقع',b:`${p.nm} وگع من السقالة وتأذّى. علاجه بالمستشفى 400 ألف.`,o:[['نعالجه',()=>{S.money-=400;p.mood=100;S.rep=Math.min(100,S.rep+2);of('wrk').forEach(x=>x.mood=Math.min(100,x.mood+5));log(`عالجنا ${p.nm} والعمال فرحوا بموقف الشركة`,'g')},'g'],['يتعالج على حسابه',()=>{S.rep=Math.max(0,S.rep-6);of('wrk').forEach(x=>x.mood=Math.max(0,x.mood-15));log(`ما عالجنا ${p.nm} والعمال زعلوا`,'r')},'r']]}}},
{c:()=>S.projects.length,f:()=>{const p=pick(S.projects);return{t:'مفتش البلدية جاي',b:`مفتش البلدية يريد يشوف إجازة بناء «${p.nm}». رسم الإجازة 300 ألف، وبدونها يوقّف الشغل 3 أيام.`,o:[['ندفع الرسم',()=>{S.money-=300;S.rep=Math.min(100,S.rep+1);log('دفعنا رسم إجازة البناء','g')},'g'],['نوقف الشغل',()=>{p.stop=S.day+3;S.rep=Math.max(0,S.rep-2);log(`البلدية وقّفت ${p.nm} 3 أيام`,'r')},'r']]}}},
{c:()=>S.projects.length&&S.lvl>=2,f:()=>({t:'حديد مغشوش رخيص',b:'تاجر يعرض حديد أرخص بالنص، بس مو مطابق للمواصفات. يوفّر عليك 800 ألف.',o:[['ما أغش الناس',()=>{S.rep=Math.min(100,S.rep+3);xp(5);log('رفضنا الحديد المغشوش، سمعتنا زادت','g')},'g'],['آخذه',()=>{S.money+=800;S.cheat=(S.cheat||0)+1;S.projects.forEach(q=>q.ch=1);log('أخذنا حديد مغشوش…','r')},'r']]})},
{c:()=>(S.cheat||0)>0&&S.done>0,f:()=>({t:'⚖️ شكوى بالمحكمة',b:'بناية سوّيناها بيها تشقّقات بسبب الحديد المغشوش. الزبون رفع دعوى: تعويض 3 مليون والسمعة تنزل هواي.',o:[['ندفع ونتوب',()=>{S.money-=3000;S.rep=Math.max(0,S.rep-15);S.cheat=Math.max(0,(S.cheat||1)-1);log('دفعنا تعويض 3 مليون بسبب الغش','r')},'r']]})});
function ev(){const ok=EV.filter(e=>e.c());if(ok.length)show(pick(ok).f())}

function show(m){if(modal){Q.push(m);return}modal=true;$('#mbox').innerHTML=`<h2>${esc(m.t)}</h2><p>${esc(m.b)}</p>${m.html||''}<div class="acts">${m.o.map((o,i)=>`<button class="btn ${o[2]||''}" data-o="${i}">${esc(o[0])}</button>`).join('')}</div>`;
$('#mo').hidden=false;$('#mbox').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;const f=m.o[+b.dataset.o][1];modal=false;$('#mo').hidden=true;if(f)f();save();render();if(!modal&&Q.length)show(Q.shift())};
const fi=$('#mbox input')||$('#mbox button');fi&&fi.focus()}

/* v15 (owner): one game day + night = 6 real hours at 1× (3 h day, 3 h night); 2× = 3 h, 4× = 1.5 h */
let AWT=0,TOD=0;const MUL=[0,1,2,4],DLEN=()=>OFFL/(MUL[S.speed]||1);
function setSpeed(s){const now=Date.now();if(S.speed&&s&&s!==S.speed){const f=(now-S.ts)/DLEN();S.speed=s;S.ts=now-f*DLEN()}else{if(!S.speed&&s&&S.pz){S.ts+=now-S.pz;S.pz=0}if(S.speed&&!s)S.pz=now;S.speed=s}
clk();render()}
function clk(){if(!S)return;if(S.speed&&!S.over&&!modal&&Date.now()-S.ts>=DLEN())day();const f=S.speed?(Date.now()-S.ts)/DLEN():S.pz?(S.pz-S.ts)/DLEN():.15;if(window.W&&W.setT)W.setT(Math.max(0,Math.min(.9999,f)));TOD=Math.max(0,Math.min(.9999,f));const tf=Math.max(0,Math.min(1,f));if(SND&&S.speed&&!S.job&&S.projects.length&&tf<.5&&!(tf>.22&&tf<.27)&&!document.hidden){if(Math.random()<.7)setTimeout(()=>snd('h'),Math.random()*500);if(Math.random()<.45)setTimeout(()=>snd('h'),500+Math.random()*400)}if(SND&&S.speed&&!document.hidden&&Math.random()<.03)snd('horn')}
setInterval(clk,1000);

function fire(p){const c=Math.round(sal(p)*.5);show({t:`تفصل ${p.nm}؟`,b:`${ROLES[p.role].n} ${LVN[p.lv]}. تدفع تعويض ${fm(c)}، وباقي الموظفين يزعلون شوية.`,o:[['افصل',()=>{S.money-=c;S.staff=S.staff.filter(x=>x!==p);S.staff.forEach(x=>x.mood=Math.max(0,x.mood-3));log(`فصلنا ${p.nm} (${ROLES[p.role].n} ${LVN[p.lv]})`,'r');toast(`فصلنا ${p.nm}`)},'r'],['لا، خلّي',null,'']]})}
const trainCost=p=>Math.round(ROLES[p.role].b*SM[p.lv+1]*1.5*(1-.15*ul('tr')));
function train(p){if(p.lv>=4)return;const c=trainCost(p);if(S.money<c){toast('الفلوس ما تكفي للتدريب','r');return}S.money-=c;msHit('tr');p.lv++;p.mood=Math.min(100,p.mood+10);log(`درّبنا ${p.nm} وصار ${LVN[p.lv]} (${fm(c)})`,'g');toast(`${p.nm} صار ${LVN[p.lv]}`,'g');xp(15*p.lv)}
/* v40 (owner: «نفلش الكرفان ونبني بناء يصير حلو»): the new building is built over game days, scaffolding rises around the old one */
const BDAYS=[0,3,5,7,10,14];
function buyBld(){const n=S.bld+1,b=BLD[n];if(!b)return;if(S.bb){toast(`البناء شغّال: «${BLD[S.bb.n].n}» باقي ${bbLeft()} يوم`);return}if(S.lvl<b.lv){toast(`تحتاج المستوى ${b.lv}`,'r');return}
show({t:`نبني «${b.n}»؟`,b:`الكلفة ${fm(b.p)} وإيجارها ${fm(b.rent)} بالشهر. بيها ${b.dk} مكاتب للمهندسين والمحاسبين، ومكان ${b.wc} عامل.\n🏗️ البناء ياخذ ${BDAYS[n]} أيام: العمال ينصبون سقالات ويبنون حوالي ${B().n}، والشغل بالشركة يستمر. يوم التسليم نفلّش القديم وننتقل للجديد.`,o:[['🏗️ ابدي البناء',()=>spend(b.p,()=>{S.bb={n,d0:S.day,days:BDAYS[n]};log(`🏗️ بدينا نبني «${b.n}» (${BDAYS[n]} أيام)`,'g');toast(`🏗️ بدا بناء «${b.n}»`,'g');xp(10);if(window.W){W.sync(S);W.focus('hq')}}),'y'],['بعدين',null,'']]})}
const bbLeft=()=>S.bb?Math.max(0,S.bb.d0+S.bb.days-S.day):0;
function bbTick(){if(!S.bb||bbLeft()>0)return;const b=BLD[S.bb.n];S.bld=S.bb.n;S.bb=null;log(`🎉 خلص بناء «${b.n}» وانتقلنا له!`,'g');xp(20);if(!QUIET){toast(`🎉 مبروك «${b.n}»!`,'lv');if(window.W&&W.fx)W.fx('done');snd('cel');show({t:`🎉 خلصت «${b.n}»!`,b:`العمال فلّشوا القديم وسلّمونا البناية الجديدة.\nهسه عندك ${b.dk} مكاتب ومكان ${b.wc} عامل. وظّف موظفين أكثر وخذ مشاريع أكبر.`,o:[['🏢 خلّيني أشوفها',()=>{if(window.W)W.focus('hq')},'y']]})}}

function hud(){const st=Math.round(S.rep/20),l=S.lvl,a=XPT[l-1],b=XPT[l]!=null?XPT[l]:XPT[19],pc=l>=20?100:Math.min(100,(S.xp-a)/(b-a)*100);
$('#cname').textContent=S.name;$('#boss').textContent=S.boss?`${MD()}: ${S.boss}`:'';
$('#hud').innerHTML=`<span class="chip lvc"><b>المستوى ${l}</b><span class="lt"> ${LT[l-1]}</span><i class="xpb"><i style="width:${pc}%"></i></i></span><span class="chip"><span class="lb">الفلوس </span><span class="ic">💰</span><b class="${S.money<0?'neg':''}">${fm(S.money)}</b></span>${S.money<0&&!S.job?`<span class="chip"><b class="neg">⚠️ باقي ${hLeft()} ساعة على الإفلاس</b></span>`:''}<span class="chip"><span class="lb">اليوم </span><b class="${S.net<0?'neg':'pos'}">${S.net>=0?'+':''}${fm(S.net)}</b></span><span class="chip"><span class="lb">يوم </span><span class="ic">📅</span><b>${S.day}</b></span><span class="chip" title="السمعة"><span class="lb">السمعة </span><span class="lb"><b style="color:#e0a100">${'★'.repeat(st)}</b><b style="opacity:.25">${'★'.repeat(5-st)}</b></span><span class="ic">⭐<b>${st}</b></span></span>${(S.cr||[]).length?`<span class="chip" title="تقييم الزبائن"><span class="lb">تقييم الزبائن </span>👍<b>${crAvg().toFixed(1)}</b></span>`:''}`;
document.querySelectorAll('#spd button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed))}

function card(p,mode){const r=ROLES[p.role];
return `<div class="card"><h3><span class="tag" style="background:${r.c}">${r.n}</span>${esc(p.nm)}<span class="lv l${p.lv}">${LVN[p.lv]}</span>${p.sick?'<span class="lv">مريض</span>':''}</h3>
<div class="row">الراتب بالشهر<b>${fm(sal(p))}</b></div>
${mode=='hire'?`<div class="note">${r.d}</div><div class="acts"><button class="btn y" data-hire="${p.id}" ${room(p.role)?'':'disabled'}>توظيف</button></div>${room(p.role)?'':`<div class="note">ماكو مكان، ${p.role=='sto'?'عندك خازنين':'اشتري بناية أكبر أو افصل واحد'}</div>`}`
:`<div class="row">المزاج<b>${Math.round(p.mood)}%</b></div><div class="bar"><i style="width:${p.mood}%;background:${p.mood<30?'var(--r)':p.mood<60?'var(--y)':'var(--g)'}"></i></div>
${(p.role=='eng'||p.role=='acc')?(p.f?`<div class="note">🕓 دوامها لحد الساعة 4 العصر، بعدها تروح للبيت</div>`:`<div class="note">${p.ns?'🌙 بالشفت الليلي: يبقى ويّا '+GF('المدير','المديرة')+' بالليل'+(p.role=='eng'?' (مدير موقع ليلي)، شغله أكثر 40%':'، الشركة ما تبقى فارغة والسرقات أقل')+'، وراتبه أكثر 50%':'🕕 دوامه لحد 6 المساء'}</div>`):p.role=='tea'?`<div class="note">☕ يدور على المكاتب بصينية الشاي: الموظفين مزاجهم أحسن</div>`:''}<div class="acts">${(p.role=='eng'||p.role=='acc')&&!p.f?`<button class="btn ${p.ns?'':'y'}" data-ns="${p.id}">${p.ns?'☀️ رجّعه للدوام العادي':'🌙 حطّه بالشفت الليلي'}</button>`:''}${p.lv<4&&p.role!='tea'?`<button class="btn g" data-train="${p.id}">تدريب (${fm(trainCost(p))})</button>`:''}<button class="btn r" data-fire="${p.id}">فصل</button></div>`}</div>`}

function chart(){const s=$('#chart');if(!s)return;const W=s.clientWidth,H=s.clientHeight,h=S.hist,mn=Math.min(0,...h),mx=Math.max(1,...h),pad=10;
const X=i=>pad+(W-pad*2)*(h.length<2?1:i/(h.length-1)),Y=v=>H-pad-(H-pad*2)*(v-mn)/(mx-mn);
const pts=h.map((v,i)=>`${X(i)},${Y(v)}`).join(' ');
s.innerHTML=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="4 4"/><polygon points="${X(0)},${Y(mn)} ${pts} ${X(h.length-1)},${Y(mn)}" fill="var(--y)" opacity=".35"/><polyline points="${pts}" fill="none" stroke="var(--as)" stroke-width="3"/><circle cx="${X(h.length-1)}" cy="${Y(h[h.length-1])}" r="5" fill="${h[h.length-1]<0?'var(--r)':'var(--g)'}"/>`}

function lvlList(){return `<div class="lvls">${LT.map((n,i)=>{const l=i+1,b=BLD.find(x=>x.lv==l&&l>1);return `<div class="lvi ${l<S.lvl?'done':l==S.lvl?'now':''}"><b>${l}</b><span>${n}</span>${b?`<em>${b.n}</em>`:''}</div>`}).join('')}</div>`}

/* v33: 📋 تقرير الصبح — المحاسب ينبّه المدير على الموظفين والمشاريع والفلوس */
function repItems(){const L=[],st=S.staff||[],sals=st.reduce((a,p)=>a+sal(p),0),wk=Math.round((sals+B().rent)/30*7+(S.loan?S.loan.d*7:0)+S.projects.reduce((a,p)=>a+(p.crew>0?CREW*Math.min(7,p.crew):0),0));
const nm=p=>`${esc(p.nm)} (${ROLES[p.role].n} ${LVN[p.lv]})`;
if(S.money<0)L.push({k:'r',i:'🚨',t:`فلوسك بالسالب (${fm(S.money)})! إذا ظلّت هيچ الشركة تفلس.`,a:[['🏦 شوف البنك','tab:log']]});
else if(S.money<wk)L.push({k:'r',i:'💸',t:`فلوسك (${fm(S.money)}) ما تكفي مصاريف الأسبوع الجاي (${fm(wk)}: رواتب وإيجار${S.loan?' وقسط البنك':''}). خلّص مشروع أو اقبل عقد جديد حتى تجيك مقدّمته.`,a:[['📑 العقود','tab:proj']]});
st.filter(p=>!p.sick&&p.mood<30).forEach(p=>L.push({k:'r',i:'😴',t:`${nm(p)} متكاسل وزعلان (مزاجه ${Math.round(p.mood)}%)، يشتغل بنص قوّته. يمكن يترك الشركة.`,a:[['🎁 مكافأة للكل','bonus'],['👥 الموظفين','tab:staff']]}));
st.filter(p=>!p.sick&&p.mood>=30&&p.mood<50).forEach(p=>L.push({k:'y',i:'😟',t:`${nm(p)} مزاجه نازل (${Math.round(p.mood)}%). انتبه عليه قبل لا يتكاسل.`,a:[['👥 الموظفين','tab:staff']]}));
st.filter(p=>p.lv<4&&(p.er||[]).filter(d=>S.day-d<10).length>=2).forEach(p=>L.push({k:'y',i:'📚',t:`${nm(p)} غلط ${(p.er||[]).filter(d=>S.day-d<10).length} مرات هالأيام. يحتاج تدريب حتى يصير ${LVN[p.lv+1]}.`,a:[[`📚 درّبه (${fm(trainCost(p))})`,'tr:'+p.id]]}));
if(!L.some(x=>x.i=='📚')){const w=st.filter(p=>p.lv==1&&S.money>trainCost(p)*3);if(w.length)L.push({k:'g',i:'📚',t:`عندك ${w.length} موظف ضعيف وفلوسك تسمح. التدريب يقلّل الأغلاط ويسرّع الشغل. أوّلهم ${nm(w[0])}.`,a:[[`📚 درّب ${esc(w[0].nm)} (${fm(trainCost(w[0]))})`,'tr:'+w[0].id]]})}
st.filter(p=>p.sick).forEach(p=>L.push({k:'y',i:'🤒',t:`${nm(p)} مريض، يرجع بعد ${p.sick} يوم.`,a:[]}));
S.projects.forEach(p=>{if(p.out&&p.ph===0){L.push({k:'y',i:'📐',t:`«${esc(p.nm)}» ينتظر معاينتك بالحي.`,a:[['🚶 اطلع روح','out']]});return}const left=p.dl-S.day,pc=p.d/p.w;
if(left<0)L.push({k:'r',i:'⏰',t:`«${esc(p.nm)}» متأخر ${-left} يوم وعليه غرامة كل يوم. أنجزنا ${Math.floor(pc*100)}%.`,a:p.out?[['🚶 زور الموقع','out']]:[['👷 عمال من برة','tab:proj']]});
else if(left<=3&&pc<.85)L.push({k:'y',i:'⏳',t:`«${esc(p.nm)}» باقي عليه ${left} يوم وأنجزنا ${Math.floor(pc*100)}% بس. ممكن نتأخر.`,a:p.out?[['🚶 زور الموقع','out']]:[['👷 عمال من برة','tab:proj']]});
if(p.out&&p.ph!==0&&p.ph!==1&&slk(p))L.push({k:'y',i:'🏘️',t:`عمال «${esc(p.nm)}» متكاسلين، ما زرتهم من أيام.`,a:[['🚶 روح زورهم','out']]})});
const need=S.projects.length*8;if(S.projects.length&&S.mats<need)L.push({k:S.mats<2?'r':'y',i:'📦',t:`المواد بالمخزن ${Math.floor(S.mats)} وحدة بس، ما تكفي غير يوم أو يومين.`,a:[['📦 اشتري مواد','tab:co']]});
if(!S.projects.length)L.push({k:'y',i:'🏗️',t:'ماكو ولا مشروع شغّال، الرواتب تمشي والشغل واكف.',a:[['📑 شوف العقود','tab:proj']]});
else if(mains().length<maxProj()&&S.offers.some(o=>!o.out))L.push({k:'g',i:'📑',t:`عندك مكان لمشروع ثاني (${mains().length}/${maxProj()}) وأكو عقود معروضة.`,a:[['📑 العقود','tab:proj']]});
(S.recv||[]).forEach(r=>L.push({k:'g',i:'💰',t:`باقي فلوس «${esc(r.nm)}» ${fm(r.a)} توصلنا بعد ${Math.max(0,r.day-S.day)} يوم.`,a:[]}));
{const c=(S.cr||[])[0];if(c&&S.day-c.d<=2&&c.s<=3)L.push({k:c.s<=2?'r':'y',i:'👎',t:`زبون «${esc(c.n)}» انطانا ${c.s} نجوم بس: «${esc(c.c)}»${c.w?` (السبب: ${esc(c.w)})`:''}. التقييم الواطي يقلّل الزبائن.`,a:[['👍 شوف التقييمات','tab:proj']]})}
if(S.bb)L.push({k:'g',i:'🏗️',t:`نبني «${BLD[S.bb.n].n}»: باقي ${bbLeft()} يوم`,a:[['شوف','tab:co']]});if((S.mkt||[]).length&&S.money>=S.mkt[0].p)L.push({k:'g',i:'🏢',t:`«${S.mkt[0].nm}» معروضة للبيع بـ${fm(S.mkt[0].p)} وفلوسك تكفي`,a:[['شوفها','tab:co']]});const o={r:0,y:1,g:2};return L.sort((a,b)=>o[a.k]-o[b.k])}
function repView(){const L=repItems(),bad=L.filter(x=>x.k!='g').length;
return `<h2>📋 تقرير الصبح — اليوم ${S.day}</h2><p class="note">${(best('acc')?`المحاسب ${esc(of('acc')[0].nm)} جهّز التقرير`:'ماكو محاسب، التقرير كتبه السكرتير')}. ${bad?`أكو ${bad} شغلات تحتاج انتباهك.`:'✅ كلشي ماشي زين اليوم.'}</p>
<div class="rpl">${L.map(x=>`<div class="rpi ${x.k}"><span class="rpic">${x.i}</span><div class="rpb"><div>${x.t}</div>${x.a.length?`<div class="acts">${x.a.map(a=>`<button class="btn ${x.k=='r'?'r':x.k=='y'?'y':'g'}" data-rp="${a[1]}">${a[0]}</button>`).join('')}</div>`:''}</div></div>`).join('')||'<p class="note">ماكو شي.</p>'}</div>`}
function repDo(a){if(a.indexOf('tr:')==0){const p=byId(a.slice(3));if(p)train(p);save();render();return}
if(a.indexOf('tab:')==0){tab=a.slice(4);panel();$('#tabs').scrollIntoView({behavior:'smooth'});return}
if(a=='bonus'){const b=$('#bonus');tab='staff';panel();const c=$('#panel #bonus');if(c)c.click();return}
if(a=='out'){const g=$('#goOut');if(g&&!(W.dState&&W.dState()))g.click();else toast('انت برّه هسه، افتح 🗺️ الخارطة')}}
function repTab(){const b=$('#tabs [data-t=rep]');if(!b)return;const n=repItems().filter(x=>x.k=='r').length;b.innerHTML='📋 التقرير'+(n?` <span class="rpn">${n}</span>`:'')}
let rpT=0;function repAuto(){if(!S||S.over||S.job||S.day<2||S.rps===S.day||!S.boss)return;if(modal||(W.dState&&W.dState())||document.hidden){if(!rpT)rpT=setTimeout(()=>{rpT=0;repAuto()},15000);return}const L=repItems().filter(x=>x.k!='g');S.rps=S.day;if(!L.length)return;
show({t:`📋 تقرير الصبح — اليوم ${S.day}`,b:L.slice(0,4).map(x=>x.i+' '+x.t.replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,'')).join('\n')+(L.length>4?`\nو${L.length-4} شغلات ثانية…`:''),o:[['📋 شوف التقرير كامل',()=>{tab='rep'},'g'],['بعدين',null,'']]})}
/* v35: 🔎 دوّر على شغل — إعلان بالجريدة / مناقصة البلدية / اتصل بمعارفك */
const adCost=()=>200+S.lvl*60,bidCost=()=>100+S.lvl*30;
const BIDS=[['💸 سعر واطي',.8,.9,'فرصة الفوز كبيرة بس الربح أقل'],['⚖️ سعر وسط',.55,1,'فرصة متوسطة وربح عادي'],['💰 سعر عالي',.3,1.18,'فرصة قليلة بس الربح أعلى']];
function seekCard(){const ad=S.ad&&S.ad.d>S.day,bid=S.bid&&S.bid.d>S.day,bw=(S.bidL||-99)+5-S.day,cw=(S.callL||-99)+7-S.day;
return `<div class="card skc"><h3>🔎 دوّر على شغل</h3><p class="note">لا تنتظر العروض تجيك، روح دوّر عليها. كل طريقة إلها كلفة ووكت.</p><div class="skg">
<div class="ski"><b>📰 إعلان بالجريدة</b><span>بعد يوم أو يومين يتصل بيك زبونين: شغلات صغيرة وبيوت.</span>${ad?`<em>⏳ الإعلان منشور، الزبائن يتصلون بعد ${S.ad.d-S.day} يوم</em>`:`<button class="btn g" data-sk="ad">انشر إعلان (${fm(adCost())})</button>`}</div>
<div class="ski"><b>🏛️ مناقصة البلدية</b><span>مشروع أكبر من مستواك، تقدّم سعرك وتنافس الشركات الثانية.</span>${bid?`<em>⏳ النتيجة تطلع باچر</em>`:bw>0?`<em>المناقصة الجاية بعد ${bw} يوم</em>`:`<button class="btn y" data-sk="bid">ادخل المناقصة (${fm(bidCost())})</button>`}</div>
<div class="ski"><b>📞 اتصل بمعارفك</b><span>مجانًا، يدلّوك على شغل هسه. مرة كل أسبوع.</span>${cw>0?`<em>اتصلت بيهم قبل، ارجع بعد ${cw} يوم</em>`:`<button class="btn" data-sk="call">اتصل</button>`}</div></div></div>`}
function seek(k){if(k=='ad'){if(S.ad&&S.ad.d>S.day)return;spend(adCost(),()=>{S.ad={d:S.day+ri(1,2)};msHit('sk');log('📰 نشرنا إعلان بالجريدة عن الشركة','n');toast('📰 الإعلان انتشر، انتظر اتصالات الزبائن','g')});return}
if(k=='call'){if((S.callL||-99)+7>S.day)return;S.callL=S.day;msHit('sk');const f=R()<.5?genMain(0):genOut();f.exp=S.day+6;S.offers.push(f);const fr=['أبو مصطفى','الحاج كريم','أبو زينب','صديقك عباس','ابن عمك حيدر'][ri(0,4)];
log(`📞 ${fr} دلّنا على شغل: «${f.nm}»`,'g');show({t:'📞 اتصلت بمعارفك',b:`${fr} كال: «أكو واحد يريد ${f.nm}، يدفع تقريبًا ${fm(f.v)}. كلّمته عليك».\nالعرض صار بقائمة العقود.`,o:[['📑 شوف العقود',()=>{tab='proj'},'g']]});save();render();return}
if(k=='bid'){if((S.bidL||-99)+5>S.day||(S.bid&&S.bid.d>S.day))return;if(S.money<bidCost()){toast('الفلوس ما تكفي لأوراق المناقصة','r');return}const f=genMain(1);
show({t:'🏛️ مناقصة البلدية',b:`البلدية تريد «${f.nm}» (حجم الشغل ${f.w}، المدة ${f.days} يوم). تقديرها ${fm(f.v)}.\nأوراق المناقصة ${fm(bidCost())}. شكد تقدّم سعرك؟`,o:[...BIDS.map(b=>[`${b[0]}: ${fm(Math.round(f.v*b[2]/50)*50)}`,()=>{S.money-=bidCost();S.bidL=S.day;msHit('sk');f.v=Math.round(f.v*b[2]/50)*50;S.bid={d:S.day+1,p:b[1]*(crAvg()?.85+crAvg()*.05:1),f};log(`🏛️ قدّمنا على مناقصة «${f.nm}» بسعر ${fm(f.v)}`,'n');toast('🏛️ قدّمت، النتيجة باچر','g')},'']),['بعدين',null,'']]})}}
function seekTick(){if(S.ad&&S.ad.d<=S.day){S.ad=null;const a=genOut(),b=genMain(-1);a.exp=b.exp=S.day+7;S.offers.push(a,b);log(`📰 من الإعلان اتصل زبونين: «${a.nm}» و«${b.nm}»`,'g');toast('📰 زبائن من الإعلان! شوف العقود','g')}
if(S.bid&&S.bid.d<=S.day){const B=S.bid;S.bid=null;if(R()<B.p){B.f.exp=S.day+5;B.f.bid=1;S.offers.push(B.f);log(`🏛️ ربحنا مناقصة «${B.f.nm}» بـ${fm(B.f.v)}!`,'g');setTimeout(()=>show({t:'🏆 ربحت المناقصة!',b:`البلدية رسّت عليك «${B.f.nm}» بـ${fm(B.f.v)}. العقد بقائمة العقود، اقبله قبل ${5} أيام.`,o:[['📑 شوف العقود',()=>{tab='proj'},'g'],['تمام',null,'']]}),1200)}
else{log(`🏛️ مناقصة «${B.f.nm}» رست على شركة ثانية`,'r');toast('🏛️ المناقصة راحت لشركة ثانية','r')}}}
/* v36: 🎯 مهمات اليوم */
const MS={vis:'👷 زور موقع شغل وتفقّد العمال',tr:'📚 درّب موظف',mat:'📦 اشترِ مواد للمخزن',take:'📑 اقبل عقد جديد',hire:'🧑‍🔧 وظّف موظف جديد',sk:'🔎 دوّر على شغل (إعلان، مناقصة أو معارف)',bon:'🎁 وزّع مكافأة على الموظفين',done:'🏁 سلّم مشروع للزبون'};
const msR=()=>300+S.lvl*100,msB=()=>1000+S.lvl*200;
function msNew(){const ks=Object.keys(MS).filter(k=>k!='done'||S.projects.some(p=>p.d/p.w>.75));const L=[];while(L.length<3&&ks.length){L.push([ks.splice(ri(0,ks.length-1),1)[0],0])}S.ms={d:S.day,l:L,ok:0}}
function msHit(k){if(!S||S.job)return;if(!S.ms||S.ms.d!==S.day)msNew();const m=S.ms.l.find(x=>x[0]==k&&!x[1]);if(!m)return;m[1]=1;S.money+=msR();xp(5);log(`🎯 خلّصت مهمة: ${MS[k]} +${fm(msR())}`,'g');toast(`🎯 مهمة خلصت +${fm(msR())}`,'g');
if(!S.ms.ok&&S.ms.l.every(x=>x[1])){S.ms.ok=1;S.money+=msB();xp(15);log(`🏅 خلّصت كل مهمات اليوم! مكافأة ${fm(msB())}`,'g');setTimeout(()=>{snd('cel');show({t:'🏅 خلّصت مهمات اليوم!',b:`عفيه ${MD()}! خلّصت المهمات الثلاث، وهاي مكافأة ${fm(msB())}.\nباچر تجيك مهمات جديدة.`,o:[['تسلم',null,'g']]})},900)}}
function msCard(){if(S.job)return '';if(!S.ms||S.ms.d!==S.day)msNew();const L=S.ms.l,n=L.filter(x=>x[1]).length;
return `<div class="card msc"><h3>🎯 مهمات اليوم <small>${n}/${L.length}</small></h3>${L.map(x=>`<div class="msi${x[1]?' ok':''}">${x[1]?'✅':'⬜'} ${MS[x[0]]}<b>+${fm(msR())}</b></div>`).join('')}<p class="note">${S.ms.ok?'🏅 خلّصتها كلها اليوم، باچر مهمات جديدة.':`خلّص الثلاث وتاخذ مكافأة زايدة ${fm(msB())}.`}</p></div>`}
/* v36: 🧱 نوع المواد بكل عقد */
function matQ(p){const d=Math.round(p.w*.5*matP()*.3/50)*50;show({t:`🧱 شنو نوع المواد لـ«${p.nm}»؟`,b:`المواد العادية من المخزن. الممتازة تكلّف ${fm(d)} زيادة بس الزبون يفرح وتقييمك يصعد. الرخيصة توفّر ${fm(d)} بس الزبون ممكن يزعل ويشتكي.`,
o:[['⭐ ممتازة (+'+fm(d)+')',()=>{if(S.money<d){toast('الفلوس ما تكفي، خلّيناها عادية','r');p.q='n';return}S.money-=d;p.q='h';log(`🧱 اخترنا مواد ممتازة لـ«${p.nm}» (${fm(d)})`,'g')},'g'],['👍 عادية',()=>{p.q='n'},''],['💸 رخيصة (توفّر '+fm(d)+')',()=>{S.money+=d;p.q='l';log(`🧱 اخترنا مواد رخيصة لـ«${p.nm}» ووفّرنا ${fm(d)}`,'y')},'r']]})}
function panel(){const ae=document.activeElement;if(ae&&ae.tagName=='INPUT'&&$('#panel').contains(ae))return;let o='';const pm=$('#panel');
if(tab=='rep')o=msCard()+repView();
if(tab=='staff'){const sals=S.staff.reduce((a,p)=>a+sal(p),0),bonus=Math.round(sals*.5);
o=`<h2>الموظفين (${S.staff.length})</h2><p class="note">رواتب الشهر ${fm(sals)} + إيجار «${B().n}» ${fm(B().rent)}.<br>🕗 الدوام يبدي 8 الصبح: البنات لحد 4 العصر، والرجال لحد 6 المساء. بالليل تبقى بالشركة ${GF('إنت','إنتِ')} وشفت ليلي (اثنين بس، رجال: محاسب أو مدير موقع)، والخازن يحرس المخزن. كل تدريب يصعّد الشركة نقاط. الضعيف يغلط هواي: درّبه أو افصله ووظّف أقوى.</p>
<div class="acts" style="margin-bottom:10px"><button class="btn y" id="bonus" ${S.staff.length?'':'disabled'}>مكافأة للكل (${fm(bonus)})</button></div>
<div class="grid">${S.staff.map(p=>card(p)).join('')||'<p>ماكو موظفين! روح للتوظيف.</p>'}</div>`}
if(tab=='hire'){o=`<h2>سوق التوظيف</h2><p class="note">يتجدد كل 7 أيام (بعد ${7-S.day%7} يوم). أقوى موظف بالسوق هسه: ${LVN[cMax(S.lvl)]}. المكاتب: ${of('eng').length+of('acc').length}/${seats()} · العمال: ${of('wrk').length}/${wcap()} · الخازن: ${of('sto').length}/2</p>
<div class="acts" style="margin-bottom:10px"><button class="btn" id="ads">إعلان توظيف جديد (300 ألف)</button></div><div class="grid">${S.cands.map(p=>card(p,'hire')).join('')||'<p>ماكو أحد هسه.</p>'}</div>`}
if(tab=='proj'){const full=mains().length>=maxProj();
o=`<h2>مشاريعنا (${mains().length}/${maxProj()}) · برّه الشركة (${outs().length}/${Math.min(8,outCap())})</h2><p class="note">كل مهندس يكدر يمسك مشروع. الشغل ياكل مواد من المخزن. كل مشروع تخلصه يصعّدك نقاط.</p>${crCard()}${qkCard()}${seekCard()}<div class="grid">${S.projects.map(p=>{const left=p.dl-S.day;return `<div class="card"><h3>${p.out?'🏘️ ':''}${esc(p.nm)}</h3>${p.out?`<div class="note">بحيّ الجيران ورا الشارع${slk(p)?' · <b class="neg">العمال متكاسلين، روح زورهم بسيارتك</b>':''}</div>`:''}<div class="bar"><i style="width:${p.d/p.w*100}%"></i></div>
<div class="row">الإنجاز<b>${Math.floor(p.d/p.w*100)}%</b></div><div class="row">الفلوس<b>${fm(p.v)}</b></div>${p.q?`<div class="row">المواد<b>${p.q=='h'?'⭐ ممتازة':p.q=='l'?'💸 رخيصة':'👍 عادية'}</b></div>`:''}${p.pd!=null?`<div class="row">استلمنا منها<b class="pos">${fm(p.pd)}</b></div><div class="note">💵 ${p.m50?'الباقي بالتسليم':'30% لما يوصل الشغل للنص، والباقي بالتسليم'}</div>`:''}<div class="row">الموعد<b class="${left<0?'neg':''}">${left<0?`متأخر ${-left} يوم`:`باقي ${left} يوم`}</b></div>
${p.crew>0?`<div class="row">عمال من برة<b>${p.crew} أيام</b></div>`:''}${p.out?'':`<div class="acts"><button class="btn y" data-crew="${p.id}">عمال من برة 6 أيام (${fm(CREW)} باليوم)</button></div>`}</div>`}).join('')||'<p class="note">ماكو مشروع شغّال، اقبل عقد من تحت.</p>'}</div>
<h2>عقود معروضة</h2><div class="grid">${S.offers.map(f=>{const ok=f.out?outOk(f):!full;return `<div class="card"><h3>${f.out?'🏘️ ':''}${f.bid?'🏛️ ':''}${esc(f.nm)}${f.bid?' <small>(مناقصة البلدية)</small>':''}</h3>${f.out?`<div class="note">شغل برّه الشركة · يحتاج ${KITS[OJ[f.oj].kit].i} ${KITS[OJ[f.oj].kit].n} وعاملين</div>`:''}<div class="row">يدفع<b class="pos">${fm(f.v)}</b></div><div class="note">💵 ${f.out?'بعد الاتفاق':'لما تقبل'} تستلم 20% مقدّمة، و30% بنص الشغل، والباقي بالتسليم</div><div class="row">حجم الشغل<b>${f.w}</b></div><div class="row">مواد تحتاج تقريباً<b>${Math.round(f.w*.5)} وحدة</b></div><div class="row">المدة<b>${f.days} يوم</b></div><div class="row">العرض ينتهي بعد<b>${f.exp-S.day} يوم</b></div>
<div class="acts"><button class="btn g" data-take="${f.id}" ${ok===true?'':'disabled'}>اقبل العقد</button></div>${ok===true?'':`<div class="note">${f.out?ok:'تحتاج مهندس زيادة'}</div>`}</div>`}).join('')||'<p class="note">ماكو عروض هسه، تجي كل يومين تقريبًا.</p>'}</div>
${S.recv.length?`<h2>ديون عند الزبائن</h2><div class="grid">${S.recv.map(r=>`<div class="card"><div class="row">${esc(r.nm)}<b>${fm(r.a)}</b></div><div class="row">توصل بعد<b>${Math.max(0,r.day-S.day)} يوم</b></div></div>`).join('')}</div>`:''}`}
if(tab=='co'){const np=PCC[S.pc+1],nb=BLD[S.bld+1];
o=`<h2>البناية والمخزن</h2><div class="grid">
<div class="card"><h3>البناية: ${B().n}</h3><p class="note">${B().dk} مكاتب · ${B().wc} عامل · إيجار ${fm(B().rent)} بالشهر.</p>${S.bb?`<p class="note">🏗️ نبني «${BLD[S.bb.n].n}» هسه.</p><div class="bar"><i style="width:${Math.round((S.day-S.bb.d0)/S.bb.days*100)}%"></i></div><div class="row">باقي<b>${bbLeft()} يوم</b></div>`:nb?`<p class="note">الجاية: «${nb.n}» تنفتح بالمستوى ${nb.lv}، كلفتها ${fm(nb.p)} وتنبني بـ${BDAYS[S.bld+1]} أيام.</p><div class="acts"><button class="btn y" id="buyb" ${S.lvl<nb.lv?'disabled':''}>${S.lvl<nb.lv?`تحتاج المستوى ${nb.lv}`:`🏗️ ابني «${nb.n}»`}</button></div>`:'<b>عندك أكبر بناية!</b>'}</div>
${coCard()}<div class="card"><h3>الحاسبات: ${PCN[S.pc]}${S.pcBroken?' (عاطلة)':''}</h3><p class="note">حاسبات أحسن تخلي المهندسين أسرع ×${PCB[S.pc]}.</p><div class="acts">${np?(S.lvl<PCL[S.pc+1]?`<button class="btn" disabled>${PCN[S.pc+1]}: تحتاج المستوى ${PCL[S.pc+1]}</button>`:`<button class="btn y" id="buypc">اشتري ${PCN[S.pc+1]} (${fm(np)})</button>`):'<b>أحسن نوع عندك</b>'}${S.pcBroken?`<button class="btn" id="fixpc">صلّح (400 ألف)</button>`:''}</div></div>
<div class="card"><h3>المخزن: ${Math.floor(S.mats)} / ${mcap()}</h3><p class="note">الوحدة بـ${fm(matP())}. بلا خازن تكثر السرقات.</p><div class="acts"><button class="btn g" data-mat="10">+10 (${fm(MATP*10)})</button><button class="btn g" data-mat="50">+50 (${fm(MATP*50)})</button><button class="btn" id="buywh">وسّع المخزن (${fm(WHC)})</button></div></div>
<div class="card"><h3>🧰 عدّة العمل برّه الشركة</h3><p class="note">كل موقع برّه الشركة يحتاج عدّته. كل ما تشتري عدّة أكثر تكدر تاخذ مواقع أكثر بنفس الوقت.</p>${Object.keys(KITS).map(k=>`<div class="row">${KITS[k].i} ${KITS[k].n} <small>(${KITS[k].d})</small><b>${kitN(k)} · شغّالة ${kitUsed(k)}</b></div>`).join('')}<div class="acts">${Object.keys(KITS).map(k=>`<button class="btn y" data-kit="${k}">اشتري ${KITS[k].n} (${fm(KITS[k].p)})</button>`).join('')}</div></div>
<div class="card"><h3>السلامة: ${S.safety?'عدنا خوذ وأحزمة':'ماكو معدات'}</h3><p class="note">تمنع حوادث الموقع.</p><div class="acts">${S.safety?'':`<button class="btn y" id="safe">اشتري (${fm(SAFE)})</button>`}</div></div>
<div class="card"><h3>${MD()} والشركة</h3><p class="note">${MD()}: <b>${esc(S.boss)}</b>${S.age?` · العمر: <b>${S.age}</b>`:''} · الشركة: <b>${esc(S.name)}</b></p><div class="acts"><button class="btn" id="names">غيّر الأسماء</button><button class="btn r" id="reset">شركة جديدة</button></div></div></div>`}
if(tab=='up'){const l=S.lvl,b=XPT[l];o=upView()+`<h2>المستوى ${l}: ${LT[l-1]}</h2><p class="note">${l<20?`عندك ${S.xp} نقطة، والمستوى ${l+1} يحتاج ${b}. النقاط تجي من: تخليص المشاريع، تدريب الموظفين، توظيف الأقوياء، شراء البنايات، وتكريم البلدية.`:'وصلت لآخر مستوى! إنت إمبراطور المقاولات.'}</p>${lvlList()}`}
if(tab=='log'){o=`<h2>الفلوس بآخر ${S.hist.length} يوم</h2><div class="fig"><svg id="chart"></svg></div><p class="note">مشاريع خلصناها: ${S.done} · قيمة الشركة: ${fm(worth())}</p>
<h2>شصار بالشركة</h2><ul class="log">${S.log.map(l=>`<li class="${l.k}"><span>يوم ${l.d}</span>${esc(l.t)}</li>`).join('')}</ul>`}
if(tab=='dist')o=window.ON?ON.view():'';else if(tab=='adm')o=window.ON?ON.adm():'';else if(S.job)o=jobView();if(pm.__h!==o){pm.innerHTML=o;pm.__h=o}document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t==tab));chart()}

function render(){hud();repTab();if(W.ok)W.sync(VIS||S);panel()}let VIS=null;
function save(){S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}window.ON&&window.ON.saved&&window.ON.saved(S)}
const byId=id=>S.staff.find(p=>p.id==id);
function spend(c,f){if(S.money<c){toast('الفلوس ما تكفي','r');return}S.money-=c;f();save();render()}

let PD=null;$('#panel').addEventListener('pointerdown',e=>{const t=e.target.closest('button');PD=t&&!t.disabled?{id:t.id,dataset:{...t.dataset},at:Date.now()}:null});
$('#panel').addEventListener('click',e=>{let t=e.target.closest('button');if(t&&t.disabled)return;if(!t&&PD&&Date.now()-PD.at<1500)t=PD;PD=null;if(!t)return;const d=t.dataset;
if(d.sk){seek(d.sk)}
else if(d.rp){repDo(d.rp)}
else if(d.train){train(byId(d.train));save();render()}
else if(d.buyco)buyCo(+d.buyco);
else if(d.ns){const p=byId(d.ns);if(p){if(!p.ns&&S.staff.filter(x=>x.ns).length>=2){toast('الشفت الليلي بس اثنين، رجّع واحد للدوام العادي أول','r');return}p.ns=p.ns?0:1;log(p.ns?`🌙 ${p.nm} صار بالشفت الليلي`:`☀️ ${p.nm} رجع للدوام العادي`,'n');toast(p.ns?`🌙 ${p.nm} يبقى بالليل ويّاك`:`☀️ ${p.nm} رجع للدوام العادي`);if(window.W)W.sync(S);save();render()}}
else if(d.fire)fire(byId(d.fire));
else if(d.hire){const p=S.cands.find(x=>x.id==d.hire);if(p&&room(p.role)){S.staff.push(p);S.cands=S.cands.filter(x=>x!==p);msHit('hire');log(`وظّفنا ${p.nm} (${ROLES[p.role].n} ${LVN[p.lv]})`,'g');toast(`أهلاً ${p.nm}!`,'g');xp(5*p.lv);save();render()}}
else if(d.take){const f=S.offers.find(x=>x.id==d.take);const ok=f&&(f.out?outOk(f)===true:mains().length<maxProj());if(f&&f.out&&!ok){toast(outOk(f),'r')}if(ok){if(f.out){const u=new Set(outs().map(q=>q.lot));for(let i=0;i<8;i++)if(!u.has(i)){f.lot=i;break}f.st=S.day;f.ph=0;setTimeout(()=>show({t:'📐 روح عاين المكان',b:`صاحب «${f.nm}» ينتظرك بحيّ الجيران.\nاطلع من مكتبك وخذ المهندس ويّاك، روح بسيارتك للبيت وعاينوه، اتّفق ويّا صاحبه على السعر، وبعدها اتصل بالعمال حتى يجون يشتغلون.\nالشغل ما يبدي قبل المعاينة.`,o:[['تمام',null,'y']]}),0)}f.dl=S.day+f.days;S.projects.push(f);S.offers=S.offers.filter(x=>x!==f);log(`قبلنا عقد ${f.nm} بـ${fm(f.v)}`,'g');if(!f.out){f.pd=0;payIn(f,.2,'مقدّمة العقد');msHit('take');setTimeout(()=>matQ(f),300)}else msHit('take');save();render()}}
else if(d.crew){const p=S.projects.find(x=>x.id==d.crew);if(p){p.crew+=6;log(`جبنا عمال من برة لـ${p.nm}`);save();render()}}
else if(d.kit){const k=d.kit,K=KITS[k];spend(K.p,()=>{S.kits=S.kits||{};S.kits[k]=(S.kits[k]||0)+1;log(`اشترينا ${K.n}: ${K.d}`,'g');toast(`${K.i} صار عندك ${S.kits[k]} من ${K.n}`)})}
else if(d.mat){const n=Math.min(+d.mat,Math.floor(mcap()-S.mats));if(n<=0){toast('المخزن مليان','r');return}spend(n*matP(),()=>{S.mats+=n;msHit('mat');log(`اشترينا ${n} وحدة مواد`);W.fx('truck')})}
else if(t.id=='bonus'){const c=Math.round(S.staff.reduce((a,p)=>a+sal(p),0)*.5);spend(c,()=>{msHit('bon');S.staff.forEach(p=>p.mood=Math.min(100,p.mood+25));log('وزعنا مكافأة وفرح الكل','g')})}
else if(t.id=='ads')spend(300,()=>{S.cands=genCands()})
else if(t.id=='buyb')buyBld()
else if(t.id=='buypc')spend(PCC[S.pc+1],()=>{S.pc++;S.pcBroken=0;log(`اشترينا حاسبات ${PCN[S.pc]}`,'g')})
else if(t.id=='fixpc')spend(400,()=>{S.pcBroken=0})
else if(t.id=='buywh')spend(WHC,()=>{S.whLv++;log('وسّعنا المخزن','g')})
else if(t.id=='safe')spend(SAFE,()=>{S.safety=true;xp(10);log('اشترينا معدات سلامة','g')})
else if(d.up){const u=UP.find(x=>x.k==d.up),l=ul(u.k);if(l<5&&S.lvl>=u.u[l])spend(u.c[l],()=>{S.up=S.up||{};S.up[u.k]=l+1;log(`طوّرنا ${u.n} للدرجة ${l+1}: ${u.e(l+1)}`,'g');toast(`${u.n} صار ${l+1}/5`,'g');xp(10+6*(l+1))})}
else if(t.id=='loan'&&!S.loan){const a=loanAmt(),r=Math.round(a*1.12);S.money+=a;S.loan={a:r,d:Math.round(r/30)};log(`أخذنا قرض ${fm(a)} من البنك، نرجّع ${fm(r)}`,'y');save();render()}
else if(t.id=='ot'){const j=S.job;if(j&&j.ot!=S.day){j.ot=S.day;const b=Math.round(j.w*.6);j.sv+=b;S.money=j.sv;log(`اشتغلت ساعات إضافية: +${fm(b)}`,'g');if(j.sv>=GOAL)j.ok=1;save();render()}}
else if(t.id=='reopen'){reopen();save();render()}
else if(t.id=='names')nameModal(false)
else if(t.id=='reset')show({t:'شركة جديدة؟',b:'راح تنمسح الشركة الحالية كلها وتبدي من الصفر.',o:[['نعم، من جديد',()=>{clearInterval(timer);newGame()},'r'],['لا',null,'']]})});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;panel()}});
$('#vb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id=='goOut')return;if(b.id=='snd'){SND=!SND;try{localStorage.setItem('muqawalat-snd',SND?'1':'0')}catch(x){}sndBtn();snd('n');return}W.focus(b.dataset.f)});sndBtn();
/* v17: player controls the manager (walk / drive / visit the site) */
const stg=document.querySelector('.stage'),joy=$('#joy'),knob=joy.querySelector('b');let jp=null,dK='';
const drvOn=on=>{for(const k in AP)delete AP[k];CIN=0;document.querySelectorAll('#apad .on,#peds .on').forEach(b=>b.classList.remove('on'));if(!on&&S.lazy){S.lazy=0;AWT=0;toast('🏢 رجعت لمكتبك، الموظفين رجعوا للشغل')}if(!window.W||!W.drive||!W.ok)return;if(on&&(VIS||S.job)){toast('ارجع لشركتك أول');return}W.drive(on);$('#drv').hidden=!on;stg.classList.toggle('drvon',on);$('#goOut').textContent=on?'🏢 ارجع للمكتب':'🚶 اطلع من مكتبك';dK='';if(on)toast('حرّك الدائرة حتى تمشي، وروح لسيارتك')};
$('#goOut').addEventListener('click',()=>{const on=!(W.dState&&W.dState());if(!on)S.cmp=null;drvOn(on)});
const jset=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width/2-14;let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy);if(m>R){dx*=R/m;dy*=R/m}knob.style.transform=`translate(${dx}px,${dy}px)`;W.joy(dx/R,-dy/R)};
joy.addEventListener('pointerdown',e=>{jp=e.pointerId;try{joy.setPointerCapture(jp)}catch(x){}jset(e);e.preventDefault()});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jp)jset(e)});
const jend=e=>{if(e.pointerId!==jp)return;jp=null;knob.style.transform='';W.joy(0,0)};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
const KEYS={};addEventListener('keydown',e=>{if(!(W.dState&&W.dState())||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;KEYS[e.key]=1;kj();if(e.key.startsWith('Arrow'))e.preventDefault()});addEventListener('keyup',e=>{delete KEYS[e.key];if(W.dState&&W.dState())kj()});
/* v28 (owner: «اكو بريك وبانزين… خلي المدير داخل أو خارج السيارة بالنسبة للرؤيا… أوصل بالتقريب للمكان سهلة») */
let CIN=0;function gearT(){const g=W.gear&&W.gear();if(g===0){toast('🛑 وقّف السيارة أول، بعدين بدّل الگير','r');return}if(g==null)return;const b=$('#gear');b.textContent=g>0?'D':'R';b.classList.toggle('rv',g<0);toast(g>0?'⬆️ الگير قدّام (D)':'⬇️ الگير ريوس (R): البانزين يرجّعك لورا')}
$('#gear').addEventListener('click',gearT);
$('#camB').addEventListener('click',()=>{CIN=1-CIN;W.camIn(CIN);$('#camB').textContent=CIN?'🎥 من برّه':'🎥 من داخل'});
$('#zb').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b||!W.zoom)return;W.zoom(+b.dataset.z);if(CIN){CIN=0;$('#camB').textContent='🎥 من داخل'}});
const AP={};document.querySelectorAll('#apad button,#peds button[data-k]').forEach(b=>{const k=b.dataset.k,on=e=>{e.preventDefault();AP[k]=1;b.classList.add('on');ap()},off=()=>{delete AP[k];b.classList.remove('on');ap()};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,off));b.addEventListener('contextmenu',e=>e.preventDefault())});
function ap(){W.joy((AP.r?1:0)-(AP.l?1:0),0);if(W.ped)W.ped(AP.g,AP.b)}
function kj(){if(jp!==null)return;const k=n=>KEYS[n]?1:0;W.joy(k('ArrowRight')+k('d')-k('ArrowLeft')-k('a'),k('ArrowUp')+k('w')-k('ArrowDown')-k('s'))}
function outOk(f){const k=OJ[f.oj].kit;if(kitN(k)<=kitUsed(k))return `تحتاج «${KITS[k].n}» — اشتريها من «البناية والمخزن»`;if(outs().length>=outCap())return 'تحتاج عمّال زيادة: كل موقع برّه ياخذ عاملين';if(outs().length>=8)return 'عندك 8 مواقع برّه، خلّص واحد أول';return true}
/* v26 (owner: «إذا سيارة ضربت السيارة توقف، يصير بيها عطل، يروح يصلّحها، ويخسر فلوس إذا سوّى حادث») */
let CRW=0;const fixC=()=>Math.max(50,Math.round((S.carD||0)*12/50)*50);
function crash(sev){const now=Date.now();if(now-CRW<3000||!S)return;CRW=now;snd('crash');if(navigator.vibrate)try{navigator.vibrate([120,60,200])}catch(e){}
const d=Math.round(15+sev*55);S.carD=Math.min(100,(S.carD||0)+d);const f=Math.round((100+sev*1400)/50)*50;S.money-=f;S.rep=Math.max(0,S.rep-(sev>.5?2:1));
log(`💥 ${MD()} ${S.boss||''} ${GF('سوّى','سوّت')} حادث بالشارع: دفعنا تعويض ${fm(f)} لصاحب السيارة، وسيارتنا تضرّرت (${S.carD}%)`,'r');save();render();
show({t:'💥 صار حادث!',b:`دعمت سيارة بالشارع. صاحبها طالب بتعويض ${fm(f)} ودفعناه، والسمعة نقصت شوية.\nسيارتك تضرّرت: العطل صار ${S.carD}%${S.carD>=100?' — صارت عاطلة وتمشي ببطء كلش':' وصارت أبطأ'}.\nاضغط زر «🔧 اطلب فيتر» اللي يبقى بالشاشة، يجيك فيتر ويصلّحها بمكانها (${fm(mechC())})، أو روح لـ«🔧 كراج التصليح» شرق الشركة (أرخص).`,o:[['🔧 اطلب فيتر هسه',()=>mechCall(),'y'],['بعدين',null,'x']]})}
/* v37 call a mechanic to the car (owner: the repair button stays after a crash, a man comes and repairs it on the spot) */
const mechC=()=>fixC()+100;let MCH=0;
function mechCall(){if(MCH||W.mechOn&&W.mechOn())return toast('🔧 الفيتر جاي بالطريق…');const d=W.dState&&W.dState();if(d&&d.m=='car'&&d.v>1)return toast('🛑 وقّف السيارة أول حتى يجي الفيتر','r');const c=mechC();if(S.money<c)return toast('الفلوس ما تكفي للتصليح','r');
toast(`📞 اتصلت بالفيتر… جاي يصلّح السيارة بمكانها (${fm(c)})`);snd('h');MCH=c;setTimeout(()=>{if(!W.mech||!W.mech()){MCH=0;toast('ما لگينا السيارة، جرّب بعد شوية','r')}},1800)}
W.onMech=k=>{if(k=='h'){snd('h');return}if(k=='done'){const c=MCH||mechC();MCH=0;S.money-=c;log(`🔧 الفيتر صلّح سيارة ${MD()} بالشارع بـ${fm(c)}`,'g');S.carD=0;toast('🔧 الفيتر صلّح سيارتك، صارت زينة وتمشي');snd('g');save();render()}};
function carFix(){const c=fixC();spend(c,()=>{log(`🔧 صلّحنا سيارة ${MD()} بالكراج بـ${fm(c)}`,'g');S.carD=0;toast('🔧 سيارتك رجعت مثل الجديدة');snd('g')})}
const wkOn=p=>p.ph==null||p.ph>=2;
const INS={b:['الجدار الخلفي واقع والسقف متشقّق. نحتاج نشيل الأنقاض ونبني من جديد بالطابوق والسمنت.','نحسب تقريبًا {n} طابوقة و{c} كيس سمنت.'],e:['البيت ما بي واير ولا بلك. نحتاج نمدّ الواير بالجدران ونركّب لوحة كهرباء وقواطع.','نحسب تقريبًا {m} متر واير و{k} بلك.'],p:['الصبغ قديم ومقشّر. نحتاج نحكّ الجدران ونسوي معجون ونصبغ وجهين.','نحسب تقريبًا {g} سطل صبغ.'],t:['الحوش تراب. نحتاج نسوّي الأرضية ونصبّ نعلة ونبلّط.','نحسب تقريبًا {s} متر كاشي.']};
function engOf(){const e=of('eng');return e.length?e[0]:null}
function okFor(p){const k=OJ[p.oj].kit,used=outs().filter(q=>q!==p&&q.ph!==0&&OJ[q.oj].kit==k).length;if(kitN(k)<=used)return `تحتاج «${KITS[k].n}» — اشتريها من «البناية والمخزن» وارجع`;if(outs().filter(q=>q!==p&&q.ph!==0).length>=outCap())return 'ما عندك عمّال فاضين: كل شغل برّه ياخذ عاملين، وظّف عمّال زيادة';return true}
const CUSN=['أبو علي','أبو حسين','أم محمد','الحاج كاظم','أبو زينب','أبو عباس','حجي جاسم','أم حيدر','أبو مصطفى'],CUSQ={b:'بيتي قديم وطاح منه جدار، والسقف بدا يتشقّق. أريد أحد يرمّمه.',e:'بيتي ما بي كهرباء زينة، الواير محترق والبلكات عاطلة.',p:'أريد أصبغ بيتي، الصبغ قديم ومقشّر.',t:'حوش بيتي تراب، أريد أبلّطه.'};
/* v30 (owner: «يجي زبون عنده تصليح، يتّفق ويّا المدير، المدير ياخذ المهندس يشوفون العمل، إذا اتّفقوا على السعر ينادي الموظفين بالتلفون») */
function custVisit(){if(!S||S.over||S.job||VIS||S.cust)return;if(outs().length>=8)return;const f=genOut(),cn=CUSN[ri(0,CUSN.length-1)];f.cu=cn;S.cust=1;
const fe=cn.indexOf('أم ')==0;show({t:fe?'🚪 زبونة جات للشركة':'🚪 زبون جاء للشركة',b:`${cn} ${fe?'دخلت لمكتبك وتكول':'دخل لمكتبك ويكول'}:\n«${CUSQ[f.k]}»\n${fe?'تدفع':'يدفع'} تقريبًا ${fm(f.v)}. تروح ${fe?'ويّاها':'ويّاه'} تشوف الشغل؟`,o:[['👷 نروح نشوف',()=>{S.cust=0;const u=new Set(outs().map(q=>q.lot));for(let i=0;i<8;i++)if(!u.has(i)){f.lot=i;break}if(f.lot==null){toast('ماكو بيت فاضي بالحي هسه','r');return}f.st=S.day;f.ph=0;f.dl=S.day+f.days+4;S.projects.push(f);log(`${cn} طلب «${f.nm}»، لازم نروح نعاين`,'n');const e=engOf();setTimeout(()=>show({t:'📐 روح عاين المكان',b:`اطلع من مكتبك واركب سيارتك${e?`، والمهندس ${e.nm} يروح ويّاك`:''}. افتح «🗺️ الخارطة» واختار «📐 ${f.nm}» حتى توصل لبيت ${cn}.`,o:[['🚶 يلا نطلع',()=>{if(!(W.dState&&W.dState()))$('#goOut').click()},'g'],['بعدين',null,'']]}),0);W.sync(S)},'g'],['مو هسه، مشغولين',()=>{S.cust=0},'']]})}
function inspect(id){const p=S.projects.find(x=>x.id==id);if(!p||p.ph!==0)return;const T=INS[p.k]||INS.b,w=p.w,q=T[1].replace('{n}',w*40).replace('{c}',Math.round(w*1.5)).replace('{m}',w*6).replace('{k}',Math.max(4,Math.round(w/2))).replace('{g}',Math.max(4,Math.round(w/3))).replace('{s}',Math.round(w*1.6));
const e=S.cmp!=null?S.staff.find(x=>x.id==S.cmp):null,cu=p.cu||'صاحب البيت',ok=okFor(p);
show({t:`📐 معاينة: ${p.nm}`,b:`${cu} ${(p.cu||'').indexOf('أم ')==0?'استقبلتكم وفرّجتكم':'استقبلكم وفرّجكم'} على المكان.\n${e?`المهندس ${e.nm} قاس وكتب: `:''}${T[0]}\n${q}\nالمدة تقريبًا ${p.days} يوم. ${cu} ${(p.cu||'').indexOf('أم ')==0?'تكول':'يكول'}: «أنطيك ${fm(p.v)}».`+(ok===true?'':`\n⚠️ ${ok}`),
o:[['🤝 موافق — نتّفق',()=>agree(p),'g'],['💬 أطلب أكثر',()=>{if(p.hg){toast('طلبت قبل، هذا آخر سعره','r');setTimeout(()=>inspect(id),0);return}p.hg=1;if(R()<.55){p.v=Math.round(p.v*1.2/50)*50;snd('g');setTimeout(()=>show({t:'🤝 وافق!',b:`${cu} ${(p.cu||'').indexOf('أم ')==0?'فكّرت شوية وكالت':'فكّر شوية وكال'}: «ماشي، ${fm(p.v)}، بس اشتغلوا زين».`,o:[['🤝 اتّفقنا',()=>agree(p),'g']]}),0)}else{snd('r');setTimeout(()=>show({t:'🙅 ما قبل',b:`${cu} ${(p.cu||'').indexOf('أم ')==0?'كالت':'كال'}: «لا والله، ما أكدر أزيد. آخر سعري ${fm(p.v)}».`,o:[['🤝 تمام، نتّفق',()=>agree(p),'g'],['❌ ما اتّفقنا',()=>drop(p),'r']]}),0)}},'y'],['❌ ما اتّفقنا',()=>drop(p),'r'],['بعدين',null,'']]})}
function drop(p){S.projects=S.projects.filter(x=>x!==p);log(`ما اتّفقنا ويّا ${p.cu||'صاحب'} «${p.nm}»، الشغل انلغى`,'r');W.sync(S)}
function agree(p){const ok=okFor(p);if(ok!==true){toast(ok,'r');setTimeout(()=>show({t:'⚠️ ما نكدر نبدي هسه',b:ok+'\nالاتفاق يبقى، ارجع للبيت بعدين ودوس «📐 عاين».',o:[['تمام',null,'y']]}),0);return}
p.ag=1;p.st=S.day;p.vis=S.day;p.dl=S.day+p.days;if(p.pd==null){p.pd=0;payIn(p,.2,'مقدّمة الاتفاق')}xp(2);log(`${MD()} ${S.boss||''} ${GF('اتّفق','اتّفقت')} ويّا ${p.cu||'صاحب البيت'} على «${p.nm}» بـ${fm(p.v)}`,'g');setTimeout(()=>phoneCall(p),0)}
function phoneCall(p){const wk=of('wrk').slice().sort((a,b)=>a.id-b.id),i=outs().filter(q=>q!==p&&wkOn(q)).length,pr=wk.slice(i*2,i*2+2);const box=document.createElement('div');box.className='phn';
box.innerHTML=`<div class="phs"><div class="pht">📞 تتصل بالعمال</div>${pr.map((w,k)=>`<div class="phr" id="phr${k}"><b>${esc(w.nm)}</b><span>⏳ ينتظر…</span></div>`).join('')}<div class="phm" id="phm">${esc(p.nm)} · ${esc(p.cu||'')}</div><button class="btn g" id="phx" disabled>تمام</button></div>`;document.body.append(box);
const R2=['تمام أستاذ، جاييك هسه','على راسي، بالطريق','حاضر، نجيب العدّة ونجي','وصلت الرسالة، جايين'];let k=0;const nx=()=>{if(k>=pr.length){$('#phx').disabled=false;$('#phm').textContent='🚐 العمال جايين بسيارتهم — شوية ويوصلون';return}const r=$('#phr'+k);r.querySelector('span').textContent='📳 يرن…';r.classList.add('rg');if(SND&&AC)try{tone(440,0,.25,'sine',.05);tone(440,.45,.25,'sine',.05)}catch(x){}setTimeout(()=>{r.classList.remove('rg');r.classList.add('ok');r.querySelector('span').textContent='✅ «'+R2[(p.id+k)%R2.length].replace('أستاذ',GF('أستاذ','ست'))+'»';k++;setTimeout(nx,500)},1400)};setTimeout(nx,400);
$('#phx').onclick=()=>{box.remove();p.ph=1;p.wt=Date.now()+20000;toast('🚐 العمال بالطريق لـ«'+p.nm+'»');save();W.sync(S);render()}}
function outChk(){let ch=0;(S.projects||[]).forEach(p=>{if(p.ph===1&&Date.now()>=(p.wt||0)){p.ph=2;ch=1;toast(`👷 العمال وصلوا لـ«${p.nm}» وبدوا الشغل`,'g');log(`العمال وصلوا لـ«${p.nm}» وبدوا يشتغلون`,'g')}});if(ch){save();W.sync(S);render()}}
const PLD={'سوق العشار':'من أقدم أسواق البصرة، بقلب العشار يمّ شط العرب: قماش وذهب وتمور وبهارات، والناس رايحة جاية.','شط العرب':'يتكوّن من التقاء دجلة والفرات بالقرنة ويمر بالبصرة لحد الخليج. على كورنيشه يتمشّون أهل البصرة بالعصرية.','تمثال بدر شاكر السيّاب':'شاعر البصرة الكبير (1926–1964)، من جيكور بأبي الخصيب، ومن روّاد الشعر الحر. تمثاله واقف على كورنيش شط العرب.','شجرة آدم':'بالقرنة، يمّ ملتقى دجلة والفرات. شجرة قديمة يزورها الناس وصارت من معالم القرنة.','شارع المتنبي':'شارع الكتب ببغداد: مكتبات وبسطيات كتب، ويتجمّع بيه الناس يوم الجمعة.','نصب الحرية':'من أشهر نصب بغداد، بساحة التحرير، من عمل الفنان جواد سليم.','طاق كسرى':'إيوان قديم بالمدائن جنوب بغداد، من أكبر الأقواس المبنية بالطابوق بالعالم.'},
PLI={'🏠':'بيتك: أهلك فرحوا بيك، ارتاحيت شوية وشربت استكان چاي.','🛍️':'سوق المدينة: محلات وبسطيات وناس تتسوّق.','🌊':'نهر المدينة، والكورنيش يمّه مكان حلو للتمشّي.','🗿':'ساحة المدينة ومعلم من معالمها.','🌳':'حديقة فيها نخل ومكان للعوائل.','🏛️':'معلم قديم من معالم المحافظة.','🌴':'معلم يزوره الناس.'};
function plCard(n,i){const day=S.day,k='pl:'+n;S.seen=S.seen||{};const nw=S.seen[k]!==day;if(nw){S.seen[k]=day;xp(1);snd('cel')}show({t:`${i} ${n}`,b:(PLD[n]||PLI[i]||'معلم من معالم المدينة.')+(nw?'\n📸 أخذت صورة تذكارية! (+1 خبرة)':''),o:[['تمام',null,'y']]})}
function visit(){if(S.vis===S.day){toast('شفت الشغل اليوم، العمال متحمّسين');return}S.vis=S.day;msHit('vis');const w=of('wrk');w.forEach(p=>p.mood=Math.min(100,(p.mood||60)+8));mains().forEach(p=>{p.vis=S.day;p.d=Math.min(p.w,p.d+Math.max(1,p.w*.03))});S.rep=Math.min(100,S.rep+1);xp(3);snd('cel');log(`${MD()} ${S.boss||''} ${GF('زار','زارت')} الموقع، العمال تحمّسوا والشغل تقدّم`,'g');toast('👷 العمال فرحوا بزيارتك! الشغل تقدّم 3%');save();render()}
function visitOut(id){const p=S.projects.find(x=>x.id==id);if(!p)return;if(p.vis===S.day){toast('زرت هذا الموقع اليوم');return}const was=slk(p);p.vis=S.day;msHit('vis');p.d=Math.min(p.w,p.d+Math.max(1,p.w*.04));S.rep=Math.min(100,S.rep+1);xp(2);snd('cel');log(`${MD()} ${S.boss||''} ${GF('زار','زارت')} موقع ${p.nm} برّه الشركة`,'g');toast(was?'👷 رجعوا يشتغلون بقوة بعد ما شافوك!':'👷 العمال فرحوا بزيارتك، الشغل تقدّم 4%');save();render()}
function whVisit(){toast(`📦 بالمخزن ${Math.floor(S.mats)} وحدة مواد`+(S.mats<10?' — قليلة، اشتري من «البناية والمخزن»':''))}
setInterval(()=>{const d=W.dState&&W.dState();if(!d){if(!$('#drv').hidden){$('#drv').hidden=true;stg.classList.remove('drvon');$('#goOut').textContent='🚶 اطلع من مكتبك'}return}
{const e=engOf(),need=outs().some(q=>q.ph===0);const c=need&&e?e.id:null;if(S.cmp!==c){S.cmp=c;if(c!=null&&e)toast(`👷 المهندس ${e.nm} طلع ويّاك حتى تعاينون الشغل`)}}const inc=d.m=='car';$('#joy').style.display=inc?'none':'';$('#apad').style.display=$('#peds').style.display=$('#camB').style.display=inc?'':'none';stg.classList.toggle('incar',inc);if(!inc&&CIN){CIN=0;$('#camB').textContent='🎥 من داخل'}outChk();
const work=S.speed&&!S.job&&TOD<.5;if(d.away&&work){AWT+=.25;if(AWT>=45&&!S.lazy){S.lazy=1;toast('😴 طوّلت برّه الشركة… الموظفين بالمكتب بدوا يتكاسلون','r');log(GF('المدير طوّل','المديرة طوّلت')+' برّه وقت الدوام، الموظفين تكاسلوا','r');W.sync(S)}if(S.lazy)S.lzd=(S.lzd||0)+.25}
else if(!d.away){if(S.lazy){S.lazy=0;toast('🏢 رجعت للشركة، الموظفين رجعوا للشغل');W.sync(S)}AWT=0}
const sp=$('#dsp');if(d.m=='car'){sp.style.display='block';sp.textContent=(d.rv?'⬇️ رجوع · ':'')+Math.round(d.v*3.6)+' كم/س'+(S.carD?` · 🔧 عطل ${S.carD}%`:'')}else sp.style.display='none';
const b=[];if(d.m=='walk'&&d.car)b.push(['car','🚗 اركب سيارتك','w']);if(d.m=='car'&&d.v<1)b.push(['car','🚪 انزل من السيارة','x']);
if(d.site&&mains().length)b.push(['site','👷 تفقّد الشغل',''])
;if(d.out){const q=S.projects.find(x=>x.id==d.out);if(q)b.push(q.ph===0?['ins:'+q.id,'📐 عاين '+q.nm,'w']:q.ph===1?['otw','🚐 العمال بالطريق…','x']:['out:'+q.id,'👷 تفقّد '+q.nm,''])}if(d.pl)b.push(['pl',`${d.pi} شوف ${d.pl}`,'w']);if(d.wh)b.push(['wh','📦 شوف المخزن','']);if(S.carD>0&&!d.gar)b.push(W.mechOn&&W.mechOn()||MCH?['mfx','🔧 الفيتر يشتغل بسيارتك…','x']:['mech',`🔧 اطلب فيتر يصلّح السيارة (${fm(mechC())})`,'w']);if(d.gar&&S.carD>0)b.push(['fix',`🔧 صلّح السيارة (${fm(fixC())})`,'w']);else if(d.gar)b.push(['gok','🔧 الكراج: سيارتك سليمة','x']);if(d.hq)b.push(['hq','🏢 ادخل مكتبك','x']);
const k=b.map(x=>x[0]+x[1]).join();if(k!==dK){dK=k;$('#dacts').innerHTML=b.map(([a,t,c])=>`<button data-a="${a}" class="${c}">${t}</button>`).join('')}},250);
if(window.W)W.onCrash=crash;
/* v26 driving map: centred on the boss (tap = whole area), towns of the company's governorate, off-screen arrows */
let MAPZ=0,GOL=[];const mapB=$('#mapB'),dmap=$('#dmap'),mapC=$('#mapC');mapB.addEventListener('click',()=>{dmap.hidden=!dmap.hidden;if(!dmap.hidden){drawMap();goList()}});
function goList(){const M=W.mapInfo();GOL=[{n:'🏢 الشركة',x:M.HQ.x,z:M.HQ.z,k:'hq'},{n:'🏗️ الموقع',x:M.SITE.x,z:M.SITE.z},{n:'📦 المخزن',x:M.WH.x,z:M.WH.z+8,k:'n'},{n:'🔧 الكراج',x:M.GAR.x,z:38,k:'n'},{n:'🏘️ حيّ الجيران',x:-2,z:64}];
(S.projects||[]).forEach(p=>{if(p.out&&p.lot!=null&&M.OUTL[p.lot]){const L=M.OUTL[p.lot];GOL.push({n:(p.ph===0?'📐 ':'🚧 ')+p.nm,x:L.x+3.5*L.f,z:L.z+7.5*L.f,k:'n'})}});M.PLACES.forEach(p=>GOL.push({n:p.i+' '+p.n,x:p.x,z:p.z}));
$('#mapGo').innerHTML=GOL.map((g,i)=>`<button type="button" data-g="${i}">${esc(g.n)}</button>`).join('')}
$('#mapGo').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=GOL[+b.dataset.g];if(!g)return;const d=W.dState();if(d&&d.m=='car'&&d.v>1){toast('🛑 وقّف السيارة أول','r');return}if(W.goTo(g.x,g.z,g.k)){dmap.hidden=true;toast('📍 وصلت: '+g.n.replace(/^\S+ /,''))}else toast('ما لگينا مكان فاضي يمّه','r')});mapC.addEventListener('click',()=>{MAPZ=1-MAPZ;drawMap()});
function drawMap(){if(dmap.hidden||!W.mapInfo)return;let IDX=0;const M=W.mapInfo();if(!M.P)return;const g=mapC.getContext('2d'),w=mapC.width,h=mapC.height,sc=MAPZ?.2:.85,cx=MAPZ?10:M.P.x,cz=MAPZ?-30:M.P.z,X=x=>w/2+(x-cx)*sc,Y=z=>h/2+(z-cz)*sc;
g.fillStyle='#e9dfc6';g.fillRect(0,0,w,h);const rc=(r,c)=>{g.fillStyle=c;g.fillRect(X(r[0]),Y(r[2]),Math.max(1,(r[1]-r[0])*sc),Math.max(1,(r[3]-r[2])*sc))};
rc([-50,46,-30,19.6],'#d6cdb2');rc([-95,95,44,84],'#ddd3bb');M.MAPR.forEach(o=>rc(o.r,o.t=='w'?'#5f9fb0':'#7d7f82'));rc([-95,95,60.5,67.5],'#7d7f82');rc([-5,1,30,61],'#7d7f82');rc([-800,800,22,30],'#5d5f62');
const ic=(x,z,t,n,f)=>{const px=X(x),py=Y(z);if(px<-20||px>w+20||py<-20||py>h+20)return;g.font=(f||14)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,px,py);if(n){g.font='bold 11px Cairo,Tahoma,sans-serif';const tw=g.measureText(n).width,lx=Math.max(tw/2+3,Math.min(w-tw/2-3,px));g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.9)';g.strokeText(n,lx,py+13);g.fillStyle='#1b2126';g.fillText(n,lx,py+13)}};
ic(M.HQ.x,M.HQ.z,'🏢','الشركة');ic(M.SITE.x,M.SITE.z,'🏗️',MAPZ?'':'الموقع');ic(M.GAR.x,M.GAR.z,'🔧',MAPZ?'':'الكراج');ic(-2,64,'🏘️',MAPZ?'':'حيّ الجيران',12);
(S.projects||[]).forEach(p=>{if(p.out&&p.lot!=null&&M.OUTL[p.lot]){const L=M.OUTL[p.lot];ic(L.x,L.z,'🚧',MAPZ?'':p.nm,12)}});M.PLACES.forEach(p=>ic(p.x,p.z,p.i,(!MAPZ||p.big)?p.n:'',p.big?18:(MAPZ?11:14)));
const pa=M.P,px=X(pa.x),py=Y(pa.z),fx=Math.cos(pa.ry),fz=-Math.sin(pa.ry);g.save();g.translate(px,py);g.rotate(Math.atan2(fz,fx));g.fillStyle='#d62828';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(11,0);g.lineTo(-7,-7);g.lineTo(-3,0);g.lineTo(-7,7);g.closePath();g.fill();g.stroke();g.restore();
if(!MAPZ)[{x:M.HQ.x,z:M.HQ.z,n:'🏢 الشركة'},{x:M.GAR.x,z:M.GAR.z,n:'🔧 الكراج'}].concat(M.PLACES.filter(p=>p.big).map(p=>({x:p.x,z:p.z,n:p.i+' '+p.n}))).forEach(p=>{const qx=X(p.x),qy=Y(p.z);if(qx>8&&qx<w-8&&qy>8&&qy<h-8)return;const a=Math.atan2(qy-h/2,qx-w/2),dm=Math.round(Math.hypot(p.x-pa.x,p.z-pa.z));g.font='bold 11px Cairo,Tahoma,sans-serif';g.textAlign='center';g.textBaseline='middle';const tx=`${p.n} ${dm>999?(dm/1000).toFixed(1)+' كم':dm+' م'}`,tw=g.measureText(tx).width+10,ex=Math.max(tw/2+3,Math.min(w-tw/2-3,w/2+Math.cos(a)*w)),ey=Math.max(14,Math.min(h-26,h/2+Math.sin(a)*h)+(IDX++%2)*0);g.fillStyle='rgba(29,79,138,.88)';g.fillRect(ex-tw/2,ey-9,tw,18);g.fillStyle='#fff';g.fillText(tx,ex,ey)});
$('#mapT').textContent=MAPZ?'الخارطة كاملة — اضغط حتى تقرّب':'اضغط على الخارطة حتى تشوفها كاملة'}
setInterval(drawMap,300);
$('#dacts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a=='car'){W.carIn();snd('n')}else if(a=='fix')carFix();else if(a=='mech')mechCall();else if(a=='mfx')toast('🔧 الفيتر يشتغل… لحظات وتصير السيارة زينة');else if(a.indexOf('ins:')==0)inspect(+a.slice(4));else if(a=='otw')toast('🚐 العمال جايين بالطريق، شوية ويوصلون');else if(a=='pl'){const dd=W.dState();if(dd&&dd.pl)plCard(dd.pl,dd.pi)}else if(a=='gok')toast('🔧 سيارتك سليمة، ما تحتاج تصليح');else if(a=='site')visit();else if(a.indexOf('out:')==0)visitOut(+a.slice(4));else if(a=='wh')whVisit();else if(a=='hq')drvOn(false)});

$('#spd').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setSpeed(+b.dataset.s)});
function empModal(p){show({t:`${p.nm}: ${ROLES[p.role].n} ${LVN[p.lv]}`,b:`${ROLES[p.role].d}. الراتب ${fm(sal(p))} بالشهر، والمزاج ${Math.round(p.mood)}%.`,o:[...(p.lv<4?[[`تدريب (${fm(trainCost(p))})`,()=>train(p),'g']]:[]),['فصل',()=>setTimeout(()=>fire(p),0),'r'],['رجوع',null,'']]})}
W.onPick=k=>{if(modal||!S||VIS)return;if(k.t=='p'){const p=byId(k.id);if(p)empModal(p)}
else if(k.t=='boss')show({t:`${MD()} ${S.boss}`,b:`${GF('هذا إنت! مدير','هذه إنتِ! مديرة')} ${S.name}، بالمستوى ${S.lvl} «${LT[S.lvl-1]}».`,o:[['غيّر الأسماء',()=>setTimeout(()=>nameModal(false),0),''],['رجوع',null,'y']]})
else if(k.t=='hq'){if(BLD[S.bld+1]&&S.lvl>=BLD[S.bld+1].lv)buyBld();else{tab='co';panel();$('#tabs').scrollIntoView({behavior:'smooth'})}}
else if(k.t=='gen'){show({t:'⚡ مولدة المنطقة',b:'الكهرباء الوطنية تنقطع، والشركة تشتغل على مولدة الأمبيرات. الأسلاك من المولدة للأعمدة مثل أي شارع بالعراق.',o:[['تمام',null,'y']]})}
else if(k.t=='car'){const i=W.bcTier(S.lvl),c=W.BCAR,nx=c[i+1];show({t:`🚗 سيارة ${MD()} ${S.boss}`,b:`هسه عندك: ${c[i].n}.`+(nx?` لمن توصل المستوى ${nx.l} تبدّلها بـ«${nx.n}».`:' هاي أفخم سيارة باللعبة!'),o:[['تمام',null,'y']]})}
else if(k.t=='wh'){tab='co';panel();$('#tabs').scrollIntoView({behavior:'smooth'})}
else if(k.t=='site'){tab='proj';panel();$('#tabs').scrollIntoView({behavior:'smooth'})}};
const ro=new ResizeObserver(chart);ro.observe(document.body);
window.claude&&window.claude.hot&&window.claude.hot.snapshot&&window.claude.hot.snapshot(()=>S);
function migrate(){S.built=S.built||[];S.up=S.up||{};if(!S.ts)S.ts=Date.now();if(S.lvl==null){S.lvl=Math.min(20,1+(S.rank||0)*4);S.xp=XPT[S.lvl-1];S.bld=0;for(let i=1;i<BLD.length;i++)if(BLD[i].lv<=S.lvl&&(S.offices||1)>i)S.bld=i;delete S.offices;delete S.rank}
S.staff.concat(S.cands).forEach(p=>{if(p.f==null)p.f=FN.includes(p.nm)})}
function start(d){let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const st=(d&&d.staff)?d:saved;if(st&&st.staff){S=st;migrate();const sp=S.speed;S.speed=0;catchUp();save();render();if(S.over)show({t:'أفلست الشركة',b:'نبدي شركة جديدة؟',o:[['شركة جديدة',newGame,'y']]});else{if(!S.boss||!S.sex||!S.age)nameModal(!S.boss);if(sp)setSpeed(sp)}}else newGame()}
const boot=()=>{const el=$('#world');{const l=$('#ld');l&&l.remove()}if(!W.init||!W.init(el))el.innerHTML='<p class="nogl">جهازك ما يدعم الرسم المجسّم، بس تكدر تلعب من القوائم تحت.</p>';
((window.claude&&window.claude.hot)||{}).ready?window.claude.hot.ready(start):start(((window.claude&&window.claude.hot)||{}).data||{})};
Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,1500))]).then(boot);
window.__G={get S(){return S},repAuto,repItems,toast,xp,day,show,render,custVisit,qkCall,qkTick,gT,panel,esc,fm,LT,BLD,save,get modal(){return modal},
setTab(t){tab=t;panel()},visit(v){VIS=v;if(W.ok)W.focus('all');render()},
load(st){S=st;['staff','projects','offers','cands','recv','log','built','hist'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=S[k]?Object.values(S[k]):[]});migrate();const sp=S.speed;S.speed=0;catchUp();save();render();if(sp)setSpeed(sp)}};
}
