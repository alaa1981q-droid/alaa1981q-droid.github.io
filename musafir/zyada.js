/* أنا مسافر v22 — الإضافات: تنبيه الميزانية، الطوارئ والسفارة، الكلمات، أوراقي، الصلاة والقبلة، حلال ومساجد، صور المفكرة، بطاقة الذكرى، الطقس */
(function(){
var M={get S(){return window.MS.S},get V(){return window.MS.V}};function W(){return window.MS}
function save(){W().save()}function render(){W().render()}function sheet(a,b){return W().sheet(a,b)}function toast(a){W().toast(a)}function nf(a,b){return W().nf(a,b)}function esc(a){return W().esc(a)}function fLoc(a,b){return W().fLoc(a,b)}function calc(a){return W().calc(a)}function tCs(a){return W().tCs(a)}function dTxt(a){return W().dTxt(a)}function dOf(a,b){return W().dOf(a,b)}function todayIdx(a){return W().todayIdx(a)}
var R=Math.PI/180;
function sn(x){return Math.sin(x*R)}function cs(x){return Math.cos(x*R)}function tn(x){return Math.tan(x*R)}
function as(x){return Math.asin(x)/R}function ac(x){return Math.acos(x)/R}function at2(y,x){return Math.atan2(y,x)/R}
function fx(a){a=a-360*Math.floor(a/360);return a<0?a+360:a}function fh(a){a=a-24*Math.floor(a/24);return a<0?a+24:a}
function E(s){return esc(s)}
function N(n,d){return nf(n,d)}

/* ===== الموقع والمنطقة الزمنية ===== */
function ct(c,city){return (c.cities||[]).filter(function(x){return x.n===city&&x.ll})[0]}
function ll(c,city){var x0=city&&ct(c,city);if(x0)return x0.ll;if(c.cities&&c.cities[0]&&c.cities[0].ll)return c.cities[0].ll;if(city&&ZLL[city])return ZLL[city];var cs0=(c.cities||[]);for(var i=0;i<cs0.length;i++)if(ZLL[cs0[i].n])return ZLL[cs0[i].n];return null}
function tz(c,city){var x=city&&ct(c,city);return x&&x.tz||ZTZ[c.id]||Intl.DateTimeFormat().resolvedOptions().timeZone}
function ymdIn(z,d){var p=new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}).format(d||new Date()).split('-');return [+p[0],+p[1],+p[2]]}

/* ===== أوقات الصلاة ===== */
function jd(y,m,d){if(m<=2){y--;m+=12}var A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunAt(j){var D=j-2451545,g=fx(357.529+.98560028*D),q=fx(280.459+.98564736*D),L=fx(q+1.915*sn(g)+.02*sn(2*g)),e=23.439-.00000036*D,RA=at2(cs(e)*sn(L),cs(L))/15;return{dec:as(sn(e)*sn(L)),eqt:q/15-fh(RA)}}
function times(lat,lng,y,m,d){var j=jd(y,m,d)-lng/360+.5,s=sunAt(j),noon=12-s.eqt-lng/15;
 function T(a){var v=(-sn(a)-sn(s.dec)*sn(lat))/(cs(s.dec)*cs(lat));return v<-1||v>1?NaN:ac(v)/15}
 var aa=Math.atan(1/(1+tn(Math.abs(lat-s.dec))))/R,va=(sn(aa)-sn(s.dec)*sn(lat))/(cs(s.dec)*cs(lat)),ta=va<-1||va>1?NaN:ac(va)/15;
 return [['🌅','الفجر',noon-T(18)],['☀️','الشروق',noon-T(.833)],['🕛','الظهر',noon+1/60],['🌤️','العصر',noon+ta],['🌇','الغروب',noon+T(.833)],['🌆','المغرب (بعد ذهاب الحُمرة)',noon+T(4)],['🌙','العشاء',noon+T(17)]]}
function hm(h,y,m,d,z){if(isNaN(h))return '—';return new Date(Date.UTC(y,m-1,d)+h*36e5).toLocaleTimeString('ar-IQ',{timeZone:z,hour:'numeric',minute:'2-digit'})}
function qibla(lat,lng){var p=21.4225,l=39.8262,dl=l-lng;return fx(at2(sn(dl),cs(lat)*tn(p)-sn(lat)*cs(dl)))}
function dirName(b){return ['الشمال','الشمال الشرقي','الشرق','الجنوب الشرقي','الجنوب','الجنوب الغربي','الغرب','الشمال الغربي'][Math.round(b/45)%8]}

/* ===== تنبيه الميزانية ===== */
function bud(t,k){var ti=k.ti;if(!(ti>=0&&ti<t.days))return '';var s=k.dsp[ti],plan=k.rec>0?k.rec:k.base;if(!s||s<=plan*1.02)return '';
 var c=k.c,to=0;for(var i=0;i<=ti;i++)to+=k.dsp[i];var left=t.days-ti-1,nr=left>0?(k.use-to)/left:0;
 var h='<div class="zwarn"><b>⚠️ زدت اليوم على حصّتك '+fLoc(s-plan,c)+'</b><br>صرفت '+fLoc(s,c)+' وحصّتك اليوم '+fLoc(plan,c)+'.';
 if(left>0)h+=nr>0?'<br>حتى يكفيك مالك، اصرف ابتداءً من الغد <b>'+fLoc(nr,c)+'</b> باليوم.':'<br>انتهت ميزانيتك كلها؛ فلا تصرف من الاحتياط إلا للضرورة.';
 return h+'</div>'}
function over(t,k){var ti=k.ti;if(!(ti>=0&&ti<t.days))return 0;var s=k.dsp[ti],plan=k.rec>0?k.rec:k.base;return s&&s>plan*1.02?s-plan:0}

/* ===== صور (IndexedDB) ===== */
var DB=null,DBW=[];
function db(cb){if(DB)return cb(DB);DBW.push(cb);if(DBW.length>1)return;try{var r=indexedDB.open('musafir_ph',1);r.onupgradeneeded=function(){r.result.createObjectStore('p')};r.onsuccess=function(){DB=r.result;DBW.splice(0).forEach(function(f){f(DB)})};r.onerror=function(){DBW.splice(0).forEach(function(f){f(null)})}}catch(e){DBW.splice(0).forEach(function(f){f(null)})}}
function put(k,v,cb){db(function(d){if(!d)return cb&&cb(0);var x=d.transaction('p','readwrite');x.objectStore('p').put(v,k);x.oncomplete=function(){cb&&cb(1)};x.onerror=function(){cb&&cb(0)}})}
function get(k,cb){db(function(d){if(!d)return cb(null);var r=d.transaction('p').objectStore('p').get(k);r.onsuccess=function(){cb(r.result||null)};r.onerror=function(){cb(null)}})}
function del(k){db(function(d){if(d)d.transaction('p','readwrite').objectStore('p').delete(k)})}
function delPre(pre){db(function(d){if(!d)return;var r=d.transaction('p').objectStore('p').getAllKeys();r.onsuccess=function(){(r.result||[]).forEach(function(k){if(String(k).indexOf(pre)===0)del(k)})}})}
function shrink(file,max,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL('image/jpeg',.72))};im.onerror=function(){cb(null)};im.src=fr.result};fr.readAsDataURL(file)}
function rid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function fill(root){(root||document).querySelectorAll('img[data-ph]:not([src])').forEach(function(im){get(im.dataset.ph,function(v){if(v)im.src=v;else im.style.display='none'})})}
new MutationObserver(function(){fill()}).observe(document.documentElement,{childList:true,subtree:true});
function pick(cap,cb){var i=document.createElement('input');i.type='file';i.accept='image/*';if(cap)i.setAttribute('capture','environment');i.onchange=function(){if(i.files[0])cb(i.files[0])};i.click()}
function big(k,onDel){get(k,function(v){if(!v)return;sheet('<img src="'+v+'" style="width:100%;border-radius:12px;display:block"><div class="nav">'+(onDel?'<button class="btn r" data-y>🗑️ احذف الصورة</button>':'')+'<button class="btn w" data-n>رجوع</button></div>',function(el,close){var y=el.querySelector('[data-y]');if(y)y.onclick=function(){close();onDel()};el.querySelector('[data-n]').onclick=close})})}

/* صور المفكرة داخل نافذة التعديل */
function dayPh(el,t,i,d){var box=el.querySelector('#dPh');if(!box)return;d.ph=d.ph||[];
 function draw(){box.innerHTML=d.ph.map(function(k,j){return '<span class="zpt"><img data-ph="'+k+'"><button data-zx="'+j+'">✖</button></span>'}).join('')+(d.ph.length<4?'<button class="zadd" data-zadd="1">📷 صوّر</button><button class="zadd" data-zadd="0">🖼️ من الصور</button>':'');fill(box);
  box.querySelectorAll('[data-zx]').forEach(function(b){b.onclick=function(){var k=d.ph.splice(+b.dataset.zx,1)[0];del(k);draw()}});
  box.querySelectorAll('[data-zadd]').forEach(function(b){b.onclick=function(){pick(b.dataset.zadd==='1',function(f){shrink(f,1100,function(u){if(!u)return toast('تعذّرت قراءة الصورة');var k='p_'+t.id+'_'+i+'_'+rid();put(k,u,function(ok){if(!ok)return toast('لم تُحفظ الصورة');d.ph.push(k);draw()})})})}})}
 draw()}
function dayThumbs(d){return (d&&d.ph&&d.ph.length)?'<div class="zphs">'+d.ph.map(function(k){return '<img data-ph="'+k+'" data-zbig="'+k+'">'}).join('')+'</div>':''}

/* ===== التبويب «مهم» ===== */
var LBL=['🛂 جواز السفر','📄 الفيزا','🎫 تذكرة الطيران','🏨 حجز الفندق','💉 بطاقة التطعيم','📎 ورقة أخرى'];
function mh(c,city,t){
 var p=ll(c,city),z=tz(c,city),h='';
 var cn=city||(c.cities&&c.cities[0]&&c.cities[0].n)||c.n;
 /* الطقس */
 h+=wxCard(c,city,t);
 /* الصلاة والقبلة */
 if(p){var dd,ti=t?todayIdx(t):0;if(t&&ti<0){var s0=t.start.split('-');dd=[+s0[0],+s0[1],+s0[2]]}else dd=ymdIn(z);
  var T=times(p[0],p[1],dd[0],dd[1],dd[2]),q=qibla(p[0],p[1]);
  h+='<div class="card" id="zs-pr"><h2>🕌 أوقات الصلاة في '+E(cn)+'</h2><div class="hint" style="margin-top:-4px">'+(t&&ti<0?'أول يوم من رحلتك':'اليوم')+' — بتوقيت '+E(c.n)+' المحلي</div><div class="zpr">'+T.map(function(x){return '<div><span>'+x[0]+' '+x[1]+'</span><b>'+hm(x[2],dd[0],dd[1],dd[2],z)+'</b></div>'}).join('')+'</div><div class="hint">الأوقات محسوبة حسابًا فلكيًا تقريبيًا؛ تأكد من الجامع القريب.</div>';
  h+='<div class="zqb"><div class="zdial" id="zdial"><span class="zn">ش</span><i id="zndl" style="transform:rotate('+q+'deg)">🕋<b>⬆</b></i></div><div><b>🧭 القبلة: '+N(Math.round(q))+' درجة</b><br><span class="hint">باتجاه '+dirName(q)+' من الشمال</span><br><button class="btn sm" data-zcmp="'+q+'">📱 شغّل البوصلة</button></div></div></div>'}
 /* حلال ومساجد */
 if(c.id!=='xx')h+='<div class="card"><h2>🥙 أكل حلال ومساجد في '+E(cn)+'</h2><div class="nav"><a class="btn" target="_blank" rel="noopener" href="'+mp('halal restaurant '+cn+' '+c.n)+'">🥙 مطاعم حلال</a><a class="btn w" target="_blank" rel="noopener" href="'+mp('mosque '+cn+' '+c.n)+'">🕌 مساجد قريبة</a></div><div class="hint">تفتح الخريطة على المطاعم والمساجد القريبة.</div></div>';
 /* الطوارئ */
 var so=ZSOS[c.id]||ZSOS.xx;
 h+='<div class="card" id="zs-sos"><h2>🆘 أرقام الطوارئ في '+E(c.n)+'</h2><div class="zsos">'+so.map(function(x){return '<a href="tel:'+x[2]+'"><span>'+x[0]+' '+x[1]+'</span><b>'+x[2]+'</b></a>'}).join('')+'</div>';
 h+='<div class="hint">قد تتغيّر الأرقام، فتأكد منها عند وصولك. ورقم 112 يعمل من الهاتف المحمول في أغلب الدول.</div>';var H=W().hc();if(c.id!==H.id)h+='<div style="height:8px"></div><a class="btn w full" target="_blank" rel="noopener" href="'+mp('Embassy of '+H.en+' in '+(c.en||c.n))+'">'+H.f+' سفارة '+E(H.n)+' أو قنصليتها (على الخريطة)</a><div class="hint">افتحها قبل السفر واحفظ رقمها وعنوانها، وراجعها إذا ضاع جوازك.</div>';
 h+='</div>';
 /* الكلمات */
 var lg=ZLG[c.id],H0=W().hc();
 if(lg&&c.id!==H0.id){var L=ZLGN[lg],tts=('speechSynthesis' in window);
  h+='<div class="card" id="zs-ph"><h2>🗣️ كلمات تحتاجها بـ'+L[0]+'</h2>'+(c.tl&&c.tl!==lg?'<div class="hint" style="margin-top:-4px">لغة البلد هي '+E(c.ln)+'؛ استعمل لها ترجمة جوجل. والجمل الجاهزة هنا بـ'+L[0]+'.</div>':ZLGNOTE[c.id]?'<div class="hint" style="margin-top:-4px">'+ZLGNOTE[c.id]+'</div>':'')+trBox(c.tl||GTL[lg],c.ln||L[0])+'<h3 class="zh3">📋 جمل جاهزة</h3><div class="zcat">'+ZPC.map(function(g,j){return '<button data-zpc="'+j+'" class="'+(j===PCAT?'on':'')+'">'+g[0]+' '+g[1]+'</button>'}).join('')+'</div><div class="zphr" id="zphl" data-lg="'+lg+'">'+phl(lg)+'</div>'+(lg==='fa'?'<div class="hint">تُكتب الفارسية بحروف مثل حروفنا، فاقرأها كما هي.</div>':'')+'</div>'}
 else if(!lg&&c.id!==H0.id&&c.id!=='xx')h+='<div class="card" id="zs-ph"><h2>🗣️ اللغة</h2><p>يتكلمون العربية في '+E(c.n)+'، فلا تحتاج إلى كلمات خاصة.</p></div>';
 /* أوراقي */
 if(t){var D=t.docs||[];
  h+='<div class="card"><h2>🛂 أوراقي</h2><p class="hint" style="margin-top:-4px">صوّر جوازك وتأشيرتك وتذكرتك وحجز الفندق؛ فإن ضاعت بقيت صورتها في هاتفك.</p><div class="zdocs">'+D.map(function(x,j){return '<button class="zdoc" data-zdoc="'+j+'"><img data-ph="'+x.k+'"><small>'+E(x.l)+'</small></button>'}).join('')+'</div>';
  h+='<div class="nav"><button class="btn g sm" data-zdadd="1">📷 صوّر ورقة</button><button class="btn sm" data-zdadd="0">🖼️ من الصور</button></div><div class="hint">🔒 تبقى الصور في هاتفك فقط، ولا تُرسل إلى أحد.</div></div>'}
 return h}
function wxCard(c,city,t,sm){var p=ll(c,city);if(!p)return '';var cn=city||(c.cities&&c.cities[0]&&c.cities[0].n)||c.n;
 return '<div class="card'+(sm?' zwsm':'')+'" id="zs-wx"><h2>🌤️ الطقس '+(t&&t.start?'في أيام رحلتك ':'الآن ')+'في '+E(cn)+'</h2><div id="zwx" data-lat="'+p[0]+'" data-lng="'+p[1]+'" data-st="'+(t&&t.start?t.start:'')+'" data-dn="'+(t&&t.days?t.days:0)+'"><div class="hint">⏳ يجلب الطقس من الإنترنت…</div></div></div>'}
var PCAT=0,GTL={fa:'fa',tr:'tr',ru:'ru',en:'en'};
function openX(u){var a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
function gtu(sl,tl,tx){return 'https://translate.google.com/?sl='+sl+'&tl='+tl+(tx?'&text='+encodeURIComponent(tx):'')+'&op=translate'}
function trBox(lg,ln){return '<div class="ztr"><b>🌐 ترجمة جوجل</b><div class="hint" style="margin:2px 0 8px">اكتب ما تريد، ويترجمه لك جوجل إلى '+ln+'.</div><textarea id="ztrT" rows="2" maxlength="500" placeholder="مثلًا: أريد غرفة مطلّة على البحر"></textarea><div class="nav"><button class="btn g" data-ztr="'+lg+'">🌐 ترجم إلى '+ln+'</button><button class="btn w" data-ztb="'+lg+'">👂 ترجم كلامه إلى العربية</button></div><div class="hint">«ترجم كلامه إلى العربية» يفتح ترجمة جوجل: دعه يتكلم في الميكروفون 🎤 أو صوّر اللوحة أو قائمة الطعام بالكاميرا 📷، فتظهر الترجمة بالعربية.</div></div>'}
function phl(lg){var tts=('speechSynthesis' in window);return ZPC[PCAT][2].map(function(x,j){var w=x[1][lg];return '<div class="zw"><small>'+x[0]+'</small><b dir="auto">'+E(w[0])+'</b>'+(w[1]?'<span>🔤 '+E(w[1])+'</span>':'')+(tts?'<button data-zsay="'+lg+'|'+PCAT+'|'+j+'">🔊</button>':'')+'</div>'}).join('')}
function mp(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}

/* الطقس */
var WXC={};
function wxIc(c){return c===0?['☀️','صحو']:c<=2?['🌤️','غائم جزئيًا']:c===3?['☁️','غائم']:c<=48?['🌫️','ضباب']:c<=57?['🌦️','رذاذ']:c<=67?['🌧️','مطر']:c<=77?['❄️','ثلج']:c<=82?['🌧️','زخّات مطر']:c<=86?['🌨️','ثلج']:['⛈️','عاصفة رعدية']}
function wx(){var b=document.getElementById('zwx');if(!b||b.dataset.ok)return;b.dataset.ok=1;var la=b.dataset.lat,lo=b.dataset.lng,key=la+','+lo;
 function show(j){if(!j||!j.daily){b.innerHTML='<div class="hint">تعذّر جلب الطقس؛ تأكد من الإنترنت.</div>';return}
  var D=j.daily,st=b.dataset.st,dy=+b.dataset.dn,idx=[];
  if(st){for(var i=0;i<D.time.length;i++){var x=D.time[i];var e=new Date(st+'T00:00:00');e.setDate(e.getDate()+dy);if(x>=st&&new Date(x+'T00:00:00')<e)idx.push(i)}}
  var tl='';if(st&&!idx.length){var dd=Math.round((new Date(st+'T00:00:00')-new Date())/864e5);tl='<div class="hint">رحلتك بعد '+N(dd)+' يومًا؛ تظهر توقعات أيام رحلتك قبل السفر بأسبوعين. وهذا الطقس الآن:</div>';}
  if(!idx.length)idx=[0,1,2,3,4,5,6];
  var mx=-99,mn=99,rn=0;
  var h=tl+'<div class="zwx">'+idx.slice(0,10).map(function(i){var w=wxIc(D.weather_code[i]),a=Math.round(D.temperature_2m_max[i]),z=Math.round(D.temperature_2m_min[i]),pp=D.precipitation_probability_max?D.precipitation_probability_max[i]:0;mx=Math.max(mx,a);mn=Math.min(mn,z);if(pp>=50||D.weather_code[i]>=51)rn=1;
   var dt=new Date(D.time[i]+'T12:00:00');return '<div><small>'+dTxt(dt)+'</small><i>'+w[0]+'</i><b>'+N(a)+'°</b><span>'+N(z)+'°</span></div>'}).join('')+'</div>';
  var tp=[];if(mx>=35)tp.push('🥵 حار: خذ ملابس خفيفة وقبعة واشرب ماءً كثيرًا');if(mn<=5)tp.push('🥶 بارد: خذ ملابس شتوية');else if(mn<=12)tp.push('🧥 الليل بارد قليلًا: خذ سترة خفيفة');if(rn)tp.push('☔ مطر متوقّع: خذ مظلة أو سترة للمطر');
  if(tp.length)h+='<div class="tip" style="margin-top:8px">'+tp.join('<br>')+'</div>';
  b.innerHTML=h}
 if(WXC[key])return show(WXC[key]);
 fetch('https://api.open-meteo.com/v1/forecast?latitude='+la+'&longitude='+lo+'&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16').then(function(r){return r.json()}).then(function(j){WXC[key]=j;show(j)}).catch(function(){show(null)})}
new MutationObserver(function(){wx()}).observe(document.documentElement,{childList:true,subtree:true});

/* البوصلة */
var CMP=null;
function compass(q){var nd=document.getElementById('zndl'),dial=document.getElementById('zdial');if(!nd)return;
 function on(e){var hd=e.webkitCompassHeading!=null?e.webkitCompassHeading:(e.absolute||e.type==='deviceorientationabsolute')&&e.alpha!=null?360-e.alpha:null;if(hd==null)return;var n=document.getElementById('zndl'),d=document.getElementById('zdial');if(!n){stop();return}
  d.style.transform='rotate('+(-hd)+'deg)';var diff=Math.abs(((q-hd)%360+540)%360-180);d.classList.toggle('ok',diff<6);if(diff<6&&navigator.vibrate&&!CMP.v){navigator.vibrate(60);CMP.v=1}if(diff>=10)CMP.v=0}
 function stop(){if(!CMP)return;window.removeEventListener('deviceorientationabsolute',CMP.f);window.removeEventListener('deviceorientation',CMP.f);CMP=null}
 function go(){stop();CMP={f:on};window.addEventListener('deviceorientationabsolute',on);window.addEventListener('deviceorientation',on);toast('📱 ضع الهاتف أفقيًا، ودُر معه حتى يصير السهم إلى الأعلى ويخضرّ')}
 if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().then(function(s){if(s==='granted')go();else toast('لم يُسمح باستعمال البوصلة')}).catch(function(){toast('البوصلة لا تعمل هنا')});
 else if(window.DeviceOrientationEvent)go();else toast('لا توجد بوصلة في هاتفك؛ استعمل الدرجة المكتوبة')}

/* نطق الكلمات */
function say(lg,g,j){try{var w=ZPC[g][2][j][1][lg][0],u=new SpeechSynthesisUtterance(w);u.lang=ZLGN[lg][1];u.rate=.85;var vs=speechSynthesis.getVoices().filter(function(v){return v.lang&&v.lang.replace('_','-').indexOf(ZLGN[lg][1].slice(0,2))===0});if(vs[0])u.voice=vs[0];else if(speechSynthesis.getVoices().length)toast('لا يوجد في هاتفك صوت لهذه اللغة؛ اقرأها من الكتابة');speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){toast('الصوت لا يعمل هنا')}}

/* أوراقي */
function trip(){return M.S.trips.filter(function(x){return x.id===M.V.id})[0]}
function docAdd(cam){var t=trip();if(!t)return;
 sheet('<h3>ما هذه الورقة؟</h3><div class="zlb">'+LBL.map(function(l,j){return '<button class="btn w" data-l="'+j+'">'+l+'</button>'}).join('')+'</div><div class="nav"><button class="btn w" data-n>رجوع</button></div>',function(el,close){
  el.querySelector('[data-n]').onclick=close;
  el.querySelectorAll('[data-l]').forEach(function(b){b.onclick=function(){close();pick(cam,function(f){shrink(f,1500,function(u){if(!u)return toast('تعذّرت قراءة الصورة');var k='d_'+t.id+'_'+rid();put(k,u,function(ok){if(!ok)return toast('لم تُحفظ الصورة');t.docs=t.docs||[];t.docs.push({k:k,l:LBL[+b.dataset.l]});save();render();toast('✅ حُفظت '+LBL[+b.dataset.l])})})})}})})}
function docOpen(j){var t=trip();if(!t||!t.docs[j])return;var x=t.docs[j];big(x.k,function(){del(x.k);t.docs.splice(j,1);save();render();toast('🗑️ حُذفت')})}

/* ===== بطاقة ذكرى الرحلة ===== */
function rr(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
function card(t){var k=calc(t),c=k.c,ph=null,pl=[],md=[],nc={};
 for(var i=0;i<t.days;i++){var d=(t.dy||{})[i];if(!d)continue;if(!ph&&d.ph&&d.ph[0])ph=d.ph[0];(d.pv||[]).forEach(function(p){if(pl.indexOf(p)<0)pl.push(p)});if(d.m!=null)md.push(W().MOOD[d.m]);if(d.c)nc[d.c]=1}
 tCs(t).forEach(function(x){nc[x]=1});
 function draw(img){var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b5f8a');g.addColorStop(1,'#1fa37a');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.globalAlpha=.08;x.font='520px serif';x.textAlign='center';x.fillText('✈️',W/2,860);x.globalAlpha=1;
  x.direction='rtl';x.fillStyle='#fff';x.textAlign='center';
  x.font='800 46px Cairo';x.fillText('✈️ رحلتي إلى',W/2,95);
  x.font='900 92px Cairo';x.fillText(c.n+' '+c.f,W/2,200);
  var top=250;
  if(img){var iw=960,ih=520,s=Math.max(iw/img.width,ih/img.height),sw=iw/s,sh=ih/s;x.save();rr(x,60,top,iw,ih,36);x.clip();x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,60,top,iw,ih);x.restore();x.lineWidth=8;x.strokeStyle='rgba(255,255,255,.85)';rr(x,60,top,iw,ih,36);x.stroke();top+=ih+40}
  else{x.font='300px serif';x.fillText(c.f,W/2,top+290);top+=360}
  var cl=Object.keys(nc).slice(0,4).join('، ');if(cl){x.font='700 44px Cairo';x.fillText('🏙️ '+cl,W/2,top+10,1000);top+=70}
  x.font='700 38px Cairo';x.fillStyle='rgba(255,255,255,.9)';x.fillText('📅 من '+dTxt(dOf(t,0))+' إلى '+dTxt(dOf(t,t.days-1)),W/2,top);top+=50;
  var bx=[['📅',nf(t.days),'أيام'],['📍',nf(pl.length),'مكان زرته'],['🏙️',nf(Object.keys(nc).length),'مدينة']],bw=300;
  bx.forEach(function(b,j){var X=W/2+(1-j)*bw*1.05;x.fillStyle='rgba(255,255,255,.16)';rr(x,X-bw/2+8,top,bw-16,150,28);x.fill();x.fillStyle='#fff';x.font='900 56px Cairo';x.fillText(b[0]+' '+b[1],X,top+70);x.font='700 32px Cairo';x.fillText(b[2],X,top+120)});
  top+=190;
  if(pl.length){x.font='700 34px Cairo';x.fillStyle='#fff';var ln='📍 '+pl.slice(0,6).join('، ');x.fillText(ln,W/2,top,1000);top+=60}
  if(md.length){x.font='60px serif';x.fillText(md.slice(0,10).join(''),W/2,top+20);top+=80}
  x.font='700 30px Cairo';x.fillStyle='rgba(255,255,255,.85)';x.fillText('— تطبيق «أنا مسافر» —',W/2,H-50);
  cv.toBlob(function(bl){var f=new File([bl],'rihla.jpg',{type:'image/jpeg'}),u=URL.createObjectURL(bl);
   sheet('<h3>🖼️ بطاقة ذكرى رحلتك</h3><img src="'+u+'" style="width:100%;border-radius:14px;display:block"><div class="nav"><button class="btn g" data-sh>📤 شاركها</button><a class="btn w" data-dl href="'+u+'" download="rihla-'+c.id+'.jpg">⬇️ نزّلها</a></div><div class="hint">إذا لم يعمل الزر: اضغط مطوّلًا على الصورة واحفظها.</div><div class="nav"><button class="btn w" data-n>رجوع</button></div>',function(el,close){
    el.querySelector('[data-n]').onclick=close;
    if(window.MusafirApp&&MusafirApp.save)el.querySelector('[data-dl]').onclick=function(e){e.preventDefault();toast(MusafirApp.save('rihla-'+c.id+'.jpg','image/jpeg',cv.toDataURL('image/jpeg',.88).split(',')[1])?'✅ حُفظت الصورة في مجلد التنزيلات':'تعذّر حفظ الصورة')};
    el.querySelector('[data-sh]').onclick=function(){if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],text:'✈️ رحلتي إلى '+c.n}).catch(function(){});else toast('هاتفك لا يدعم المشاركة هنا؛ نزّلها أو اضغط عليها مطوّلًا')}})},'image/jpeg',.88)}
 var go2=function(){if(!ph)return draw(null);get(ph,function(v){if(!v)return draw(null);var im=new Image();im.onload=function(){draw(im)};im.onerror=function(){draw(null)};im.src=v})};
 if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('800 40px Cairo'),document.fonts.load('700 40px Cairo')]).then(go2,go2);else go2()}

/* ===== النقرات ===== */
document.addEventListener('click',function(e){var b=e.target.closest('[data-zcmp],[data-zsay],[data-zpc],[data-ztr],[data-ztb],[data-zdadd],[data-zdoc],[data-zbig],[data-zcard]');if(!b)return;
 if(b.dataset.zcmp)compass(+b.dataset.zcmp);
 else if(b.dataset.zsay){var p=b.dataset.zsay.split('|');say(p[0],+p[1],+p[2])}
 else if(b.dataset.ztr){var tx=(document.getElementById('ztrT')||{}).value||'';if(!tx.trim())return toast('اكتب الجملة أولًا');openX(gtu('ar',b.dataset.ztr,tx.trim()))}
 else if(b.dataset.ztb){openX(gtu(b.dataset.ztb,'ar',''))}
 else if(b.dataset.zpc!=null){PCAT=+b.dataset.zpc;var l=document.getElementById('zphl');if(l)l.innerHTML=phl(l.dataset.lg);document.querySelectorAll('[data-zpc]').forEach(function(x){x.classList.toggle('on',x===b)})}
 else if(b.dataset.zdadd)docAdd(b.dataset.zdadd==='1');
 else if(b.dataset.zdoc!=null)docOpen(+b.dataset.zdoc);
 else if(b.dataset.zbig)big(b.dataset.zbig);
 else if(b.hasAttribute('data-zcard')){var t=trip();if(t)card(t)}});

window.ZY={wxCard:wxCard,mh:mh,bud:bud,over:over,dayPh:dayPh,dayThumbs:dayThumbs,delTrip:function(id){delPre('p_'+id+'_');delPre('d_'+id+'_')},times:times,qibla:qibla,ll:ll};
})();
