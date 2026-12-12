/* v130 «👤 ملفّي»: صورة اللاعب من الاستوديو (S.pic، بهاتفه وبحسابه فقط، لا يراها الجيران)،
   الاسم (يتغيّر مرتين فقط: S.bnc في nameModal)، العمر، الإيميل الذي دخل به،
   والرمز السري S.pcH (SHA-256): يُطلب فقط إذا دخل أحد بحساب الشركة من هاتف جديد (online.js pcGate). */
(function(){const G=()=>window.__G,S=()=>G()&&G().S,E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const av=(s,sz)=>s&&s.pic?`<img src="${E(s.pic)}" alt="" style="width:${sz}px;height:${sz}px">`:`<span style="font-size:${Math.round(sz*.55)}px">${s&&s.sex=='f'?'👩‍💼':'👨‍💼'}</span>`;
function top(){const s=S();if(!s)return;let b=document.getElementById('pfB');const t=document.querySelector('.top .ttl');if(!t)return;
if(!b){b=document.createElement('button');b.type='button';b.id='pfB';b.className='pfb';b.setAttribute('aria-label',T('ملفّي','My profile'));b.dataset.pf='open';t.parentNode.insertBefore(b,t)}
const k=(s.pic||'').length+'|'+s.sex;if(b.dataset.k!==k){b.dataset.k=k;b.innerHTML=av(s,30)}}
setInterval(top,1500);setTimeout(top,300);
function close(){const b=document.querySelector('#mbox [data-o]');if(b)b.click()}
function open(){const s=S(),g=G();if(!s||!g)return;if(g.modal){close();setTimeout(open,60);return}
const me=window.ON&&ON.me&&ON.me(),bn=s.bnc||0,adm=window.ON&&ON.isAdm&&ON.isAdm();
const row=(l,v)=>`<div class="pfr"><span>${l}</span><b>${v}</b></div>`;
const pc=!me?`<p class="note">${T('ادخل بحساب Google أولًا، ثم تستطيع وضع رمز سري لشركتك.','Sign in with Google first, then you can set a passcode for your company.')}</p>`
:s.pcH?`<p class="note">✅ ${T('الرمز السري مفعّل. إذا دخل أحد بحسابك من هاتف آخر يُطلب منه الرمز.','The passcode is on. If someone signs in to your account on another phone, the code is required.')}</p><div class="pfa"><button type="button" class="btn" data-pf="pcchg">${T('🔁 غيّر الرمز','🔁 Change code')}</button><button type="button" class="btn r" data-pf="pcdel">${T('🗑️ احذف الرمز','🗑️ Remove code')}</button></div>`
:`<p class="note">${T('ضع رمزًا سريًّا (من 4 إلى 8 أرقام). لا يُطلب في هذا الهاتف، بل إذا دخل أحد بحسابك من هاتف آخر.','Set a passcode (4 to 8 digits). It is not asked on this phone, only if someone signs in to your account on another phone.')}</p><div class="pfa"><button type="button" class="btn y" data-pf="pcset">${T('🔒 ضع رمزًا سريًّا','🔒 Set a passcode')}</button></div>`;
g.show({t:T('👤 ملفّي','👤 My profile'),b:'',html:`<div class="pfw"><div class="pfp">${av(s,96)}</div><div class="pfa"><label class="btn y">${T('📷 اختر صورة من الاستوديو','📷 Choose a photo from the gallery')}<input type="file" accept="image/*" id="pfF" hidden></label>${s.pic?`<button type="button" class="btn" data-pf="picdel">${T('🗑️ احذف الصورة','🗑️ Remove photo')}</button>`:''}</div>
<p class="note">${T('صورتك تظهر لك وحدك، ولا يراها اللاعبون الآخرون.','Your photo is shown only to you. Other players do not see it.')}</p>
<div class="pfrs">${row(T('الاسم','Name'),E(s.boss||'—'))}${row(T('تغيير الاسم','Name changes'),adm?T('بلا حدّ (المدير)','Unlimited (admin)'):bn>=2?T('غيّرته مرتين — انتهى','Changed twice — no more'):(bn==0?T('بقيت مرتان','2 left'):T('بقيت مرة واحدة','1 left')))}${row(T('العمر','Age'),s.age?E(s.age)+' '+T('سنة','years'):'—')}${row(T('الجنس','Gender'),s.sex=='f'?T('أنثى','Female'):T('ذكر','Male'))}${row(T('الشركة','Company'),E(s.name||'—'))}${row(T('المستوى','Level'),s.lvl)}${row(T('حساب Google','Google account'),me?`<span dir="ltr">${E(me.e)}</span>`:T('لم تدخل بعد','Not signed in'))}</div>
<div class="pfa"><button type="button" class="btn y" data-pf="ward">${T('👔 ملابسي: اختر لبسك وألوانه','👔 My clothes: choose your outfit and colours')}</button></div><div class="pfa"><button type="button" class="btn" data-pf="edit">${T('✍️ غيّر الاسم أو العمر أو اللباس','✍️ Change name, age or clothes')}</button>${me?'':`<button type="button" class="btn y" data-pf="login">${T('☁️ ادخل بحساب Google','☁️ Sign in with Google')}</button>`}</div>
<h3 class="pfh3">🔒 ${T('الرمز السري','Passcode')}</h3>${pc}</div>`,o:[[T('رجوع','Back'),null,'']]});
const f=document.getElementById('pfF');if(f)f.onchange=()=>{const x=f.files&&f.files[0];if(!x)return;pic(x)}}
function pic(file){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const n=160,c=document.createElement('canvas');c.width=c.height=n;const m=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,n,n);const s=S();s.pic=c.toDataURL('image/jpeg',.72);G().save();top();G().toast(T('📷 تغيّرت صورتك','📷 Your photo changed'));close();setTimeout(open,80)};im.onerror=()=>G().toast(T('لم نستطع قراءة الصورة','Could not read the photo'),'r');im.src=r.result};r.readAsDataURL(file)}
const dig=v=>String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();
const inp=(id,ph)=>`<label class="fl">${ph}<input type="password" id="${id}" inputmode="numeric" maxlength="8" autocomplete="off" dir="ltr"></label>`;
function setCode(){const g=G();g.show({t:T('🔒 رمز سري جديد','🔒 New passcode'),b:T('اكتب رمزًا من 4 إلى 8 أرقام واحفظه جيدًا.','Write a code of 4 to 8 digits and remember it well.'),html:inp('pc1',T('الرمز','Code'))+inp('pc2',T('أعد كتابة الرمز','Repeat the code')),o:[[T('✅ اعتمد الرمز','✅ Confirm'),()=>{const a=dig(document.getElementById('pc1').value),b=dig(document.getElementById('pc2').value);
if(!/^\d{4,8}$/.test(a)){g.toast(T('الرمز يجب أن يكون من 4 إلى 8 أرقام','The code must be 4 to 8 digits'),'r');setTimeout(setCode,0);return}if(a!==b){g.toast(T('الرمزان غير متطابقين','The two codes do not match'),'r');setTimeout(setCode,0);return}
const me=ON.me();ON.pcHash(me.u,a).then(h=>{ON.pcSave(h);g.toast(T('🔒 تفعّل الرمز السري','🔒 Passcode is on'));open()})},'y'],[T('رجوع','Back'),()=>setTimeout(open,0),'']]})}
function askOld(next,title){const g=G(),s=S();g.show({t:title,b:T('اكتب الرمز الحالي أولًا.','Type the current code first.'),html:inp('pc0',T('الرمز الحالي','Current code')),o:[[T('متابعة','Continue'),()=>{const c=dig(document.getElementById('pc0').value);const me=ON.me();ON.pcHash(me.u,c).then(h=>{if(h!==s.pcH){g.toast(T('الرمز غير صحيح','Wrong code'),'r');setTimeout(open,0);return}next()})},'y'],[T('رجوع','Back'),()=>setTimeout(open,0),'']]})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(!b)return;const a=b.dataset.pf,s=S(),g=G();if(!s||!g)return;
if(a=='open'){if(window.HUB&&HUB.on)HUB.hide();open();return}
if(a=='picdel'){delete s.pic;g.save();top();close();setTimeout(open,80);return}
if(a=='ward'){close();setTimeout(ward,80);return}
if(a=='edit'){close();setTimeout(()=>g.nameModal(false),80);return}
if(a=='login'){close();setTimeout(()=>ON.login&&ON.login(),80);return}
if(!window.ON||!ON.me||!ON.me())return;
if(a=='pcset'){close();setTimeout(setCode,80);return}
if(a=='pcchg'){close();setTimeout(()=>askOld(setCode,T('🔁 تغيير الرمز','🔁 Change code')),80);return}
if(a=='pcdel'){close();setTimeout(()=>askOld(()=>{ON.pcSave(null);g.toast(T('🗑️ حُذف الرمز السري','🗑️ Passcode removed'));open()},T('🗑️ حذف الرمز','🗑️ Remove code')),80)}});
/* v160 «👔 ملابسي» (owner: every player chooses his own clothes in the profile; other players see each boss dressed differently): style + main colour + second colour (tie / trousers / shemagh / hijab) + glasses. S.look / S.lk, published in pub.s (online.js) */
function wardH(){const s=S(),Wd=window.WARD;const fem=s.sex=='f',keys=Object.keys(Wd).filter(k=>fem?Wd[k].f:Wd[k].m);if(keys.indexOf(s.look)<0)s.look=keys[0];s.lk=s.lk||{c:0,t:0,g:0};
const EN=window.LANG=='en',L=EN?2:1,sw=(arr,cur,kind)=>arr.map((c,i)=>`<button type="button" class="wds${i==cur?' on':''}" data-wd="${kind}:${i}" title="${E(c[L])}"><i style="background:${c[0]&&c[0].length>1?c[0]:c[0]=='w'?'#f1eee6':c[0]=='k'?'#1d1d1f':c[0]=='r'?'repeating-linear-gradient(45deg,#b3202a 0 4px,#f6f4ef 4px 8px)':'repeating-linear-gradient(45deg,#ddd 0 3px,#fff 3px 6px)'}"></i><span>${E(c[L])}</span></button>`).join('');
const st=Wd[s.look],html=`<div class="wdw">${window.WCNT?'':''}<h3 class="pfh3">${T('نوع اللبس','Outfit')}</h3><div class="wdg">${keys.map(k=>`<button type="button" class="wdt${k==s.look?' on':''}" data-wd="s:${k}">${E(Wd[k].n[EN?1:0])}</button>`).join('')}</div>
<h3 class="pfh3">${T('اللون','Colour')}</h3><div class="wdc">${sw(st.c,s.lk.c|0,'c')}</div>${st.t?`<h3 class="pfh3">${s.look=='s'?T('ربطة العنق','Tie'):(s.look=='c'||s.look=='j')?T('البنطلون','Trousers'):s.look=='y'?T('الشماغ','Shemagh'):T('الحجاب','Hijab')}</h3><div class="wdc">${sw(st.t,s.lk.t|0,'t')}</div>`:''}
<div class="pfa"><button type="button" class="wdt${s.lk.g?' on':''}" data-wd="g:1">🕶️ ${s.lk.g?T('بنظارة','With glasses'):T('بلا نظارة','No glasses')}</button></div>
<p class="note">${T('يتغيّر لبسك فورًا، ويراه اللاعبون الآخرون عندما يزورون شركتك.','Your clothes change at once, and other players see them when they visit your company.')}</p></div>`;
return html}
function ward(){const s=S(),g=G();if(!s||!g||!window.WARD)return;if(g.modal){close();setTimeout(ward,60);return}const html=wardH();
g.show({t:T('👔 ملابسي','👔 My clothes'),b:'',html,o:[[T('👀 شاهد لبسك','👀 See your outfit'),()=>{setTimeout(()=>{window.W&&W.lookBoss&&W.lookBoss()},400)},'y'],[T('رجوع','Back'),()=>setTimeout(open,0),'']]})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wd]');if(!b)return;const s=S(),g=G();if(!s||!g)return;const [k,v]=b.dataset.wd.split(':');s.lk=s.lk||{c:0,t:0,g:0};
if(k=='s'){if(s.look!==v){s.look=v;s.lk.c=0;s.lk.t=0}}else if(k=='c')s.lk.c=+v;else if(k=='t')s.lk.t=+v;else if(k=='g')s.lk.g=s.lk.g?0:1;
g.save();window.W&&W.sync&&W.sync(s);const w=document.querySelector('#mbox .wdw');if(w)w.outerHTML=wardH()});
window.MLF={open,ward,wardH};})();
