/* v44 النواحي والمناطق داخل كل قضاء + فحص أسماء الشركات (طلب الشيخ: «النواحي داخل القضاء… الأسماء البذيئة ممنوعة»)
   NW['المحافظة|القضاء'] = نواحي ومناطق القضاء. القرنة من الإنترنت (ويكيبيديا + المعرفة + أخبار البصرة) — الشيخ يراجعها.
   قضاء ما عنده قائمة: اللاعب يكتب منطقته بنفسه، والباقي أسماء عامة. */
(()=>{
const NW={
'البصرة|القرنة':['مركز القرنة','الشرش','بني منصور','شلهة الحسن','حي الجمعة','النهيرات','شلهة الموحي','النصير','حي السلام','الثغر','طلحة','المزيرعة','السويب','الشافي','العزير']
};
const GEN=['الحي الشمالي','الحي الجديد','الحي الزراعي','حي الزهراء','حي العسكري'];
const list=l=>l&&l.c=='IQ'?(NW[l.p+'|'+l.a]||null):null;
/* كل الأسماء اللي يشتغل بيها اللاعب: ناحيته أول، بعدين باقي نواحي قضائه */
function all(l){const L=list(l),n=l&&l.n?String(l.n):'';let r=L?L.filter(x=>!/^مركز /.test(x)):GEN.slice();if(n&&!/^مركز /.test(n))r=[n].concat(r.filter(x=>x!=n));return r}
/* القرى الثلاث بالعالم: ناحيتك + اثنين بعدها */
const three=l=>all(l).slice(0,3);

/* ===== فحص أسماء الشركات والمديرين ===== */
const norm=t=>String(t||'').trim().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').toLowerCase().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
/* مفتاح الاسم: بلا مسافات ولا أرقام ولا تكرار حروف — «نور البصرة 2» = «نورالبصره» = «نور  البصرة٣» */
const FILL=['شركه','شركات','مكتب','مؤسسه','موسسه','مقاولات','للمقاولات','المقاولات','العامه','المحدوده','company','co','ltd','group'];
const key=t=>norm(t).replace(/[0-9]/g,'').split(' ').filter(w=>FILL.indexOf(w)<0).join(' ').replace(/[^a-zء-ي]/g,'').replace(/(.)\1+/g,'$1');
const BAD=['منيوك','نيوك','طيز','شرموط','عاهر','قحب','كحب','سكس','نياك','نيج','نكح','لوطي','مخنث','ديوث','قواد','كواد','زبي','كسخت','كسمك','كسم','خنزير','حقير','سافل','حمار','جحش','غبي','تافه','منغول','بهيم','شيطان','ابليس','ملعون','خايس','دايح','فاجر','فاسق','داعر','مومس','زانيه','دعار','عهر','كحاب','قحاب','كحبه','قحبه','ممحون','منيوج','لواط','سحاق','بغايا','حثاله','زباله','منحط','حرامي','حراميه','لصوص','نصاب','محتال','غشاش','نذل','خسيس'];
const BAD_W=['كس','زب','عير','كير','نيك','طز','تف','تفو','زنا','زاني','خرا','خره','كلب','جلب','مطي','زمال','قرد','نجس','بز','جماع','قذر','وسخ','عرص','بغي','شاذ','شواذ','زق','لص','واطي','جبان','ساقط','وقح','اثول','ثول','هطف','دلخ','غشاشين','نصابين'];
/* حيوانات اسمها إساءة (الأسد والنمر والذئب والفهد والصقر… مقبولة) */
const ANIM=['حمار','حمير','بغل','بغال','جحش','جحاش','كلب','كلاب','جلب','جلاب','خنزير','خنازير','قرد','قرود','سعدان','مطي','مطايا','زمال','زمايل','حيه','حيات','حيايه','حيايا','حيوه','افعي','افاعي','ثعبان','ثعابين','عقرب','عقارب','جربوع','جرابيع','فار','فيران','فاره','جرذ','جرذان','صرصر','صراصر','صرصور','صراصير','بق','بقه','قمل','قمله','برغوث','براغيث','ذباب','ذبابه','ذبان','بعوض','بعوضه','دود','دوده','ديدان','ضبع','ضباع','غراب','غربان','بوم','بومه','خفاش','خفافيش','حرباء','حربا','تيس','تيوس','ثور','ثيران','بقر','بقره','عجل','عجول','خروف','خرفان','نعجه','نعاج','دجاجه','عنز','معزه','ماعز','واوي','واويه','ثعلب','ثعالب','ضفدع','ضفادع','سحليه','وزغ','بريص','حشره','حشرات','بهايم','بهيمه','حيوان','حيوانات','دواب','دابه'];
const stripP=w=>w.replace(/^(و|ف|ب|ل)?(ال|لل)/,'').replace(/^و(?=..)/,'');
const BAD_EN=['fuck','fuk','fck','shit','bitch','btch','pussy','dick','cock','cunt','slut','whore','porn','sex','nigg','penis','vagina','boob','bastard','asshole','motherf','horny','nude','naked','satan','hitler','nazi','idiot','dildo','xxx','milf','hentai','nsfw','onlyfans','bullsh','stupid','retard'];
const BAD_EN_W=['ass','rape','fag','hoe','hell','tit','tits','piss','cum','anal','butt','suck','sucks','kys','gay'];
const leet=s=>s.replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/8/g,'b').replace(/@/g,'a').replace(/\$/g,'s');
/* يرجّع نص الخطأ، أو '' إذا الاسم زين */
function bad(t,what){t=String(t||'').trim().replace(/\s+/g,' ');const W=what||T('الاسم','The name');
if(t.replace(/\s/g,'').length<3)return T(`✍️ ${W} قصير، اكتب 3 حروف على الأقل`,`✍️ ${W} is too short. Write at least 3 letters`);
if(!/^[ء-يً-ْ٠-٩A-Za-z0-9 ]+$/.test(t))return T(`${W}: استعمل حروفًا عربية أو إنجليزية فقط، بلا رموز ولا وجوه تعبيرية`,`${W}: use Arabic or English letters only, no symbols or emoji`);
if(!/[ء-يA-Za-z]/.test(t))return T(`${W} يجب أن يحتوي على حروف`,`${W} must contain letters`);
const p=norm(t),en=leet(p),ew=en.split(' ').map(w=>w.replace(/[^a-z]/g,'')),ej=en.replace(/[^a-z]/g,''),ejs=ej.replace(/(.)\1+/g,'$1');
const B=T(`🚫 ${W} غير لائق. اختر اسمًا جميلًا ومحترمًا`,`🚫 ${W} is not allowed. Choose a nice, polite name`);
if(BAD_EN.some(w=>ej.indexOf(w)>=0||ejs.indexOf(w)>=0)||BAD_EN_W.some(w=>ew.indexOf(w)>=0||ew.indexOf(w+'s')>=0||ej===w))return B;
const ar=p.replace(/[^ء-ي ]/g,' ').replace(/\s+/g,' ').trim(),words=ar.split(' ').map(w=>w.replace(/(.)\1+/g,'$1'));
/* الحروف المفصولة بمسافات تنجمع: «ق ح ب» = «قحب» */
const glued=ar.split(' ').reduce((a,w)=>{const L=a.length-1;if(w.length<=2&&L>=0&&a[L].sh)a[L].s+=w;else a.push({s:w,sh:w.length<=2});return a},[]).map(x=>x.s.replace(/(.)\1+/g,'$1'));
const joined=ar.replace(/ /g,'').replace(/(.)\1+/g,'$1');
if(BAD.some(w=>joined.indexOf(w)>=0)||BAD_W.some(w=>words.indexOf(w)>=0||words.indexOf('ال'+w)>=0||glued.indexOf(w)>=0))return B;
if(words.concat(glued).some(w=>ANIM.indexOf(stripP(w))>=0||ANIM.indexOf(w)>=0))return T(`🚫 لا نقبل أسماء حيوانات فيها إساءة. أسماء القوة مثل الأسد والنمر والذئب والفهد والصقر مقبولة 🦁`,`🚫 Insulting animal names are not allowed. Strong ones like Lion, Tiger, Wolf, Leopard and Falcon are fine 🦁`);
return ''}
const hasNum=t=>/[0-9٠-٩]/.test(String(t||''));
/* v111 (owner: «رسائل القضاء تمنع السب والشتم والكلمات القبيحة والجنسية»): message check = the same bad-word lists as names, on the letters only (emoji/punctuation allowed) */
function badMsg(t){const s=String(t||'').replace(/[^ء-يً-ْ٠-٩A-Za-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();if(!/[ء-يA-Za-z]/.test(s))return '';const ws=s.split(' '),parts=[];let sh='';ws.forEach(w=>{if(w.length<=2&&/[ء-يA-Za-z]/.test(w)){sh+=w}else{if(sh)parts.push(sh);sh='';parts.push(w)}});if(sh)parts.push(sh);const jn=s.replace(/[ً-ْ ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه'),PH=['كسام','كساخت','كسخال','كسعم','ابنالقحب','بنتالقحب','ابنالكلب','ابنالحرام','نعلابوك','نعلاب','كسختك','عيرب','عيري'];if(PH.some(w=>jn.indexOf(w)>=0))return MSGB;const r=parts.map(w=>bad(w+' مرحبا','الرسالة')).find(x=>x&&x.indexOf('🚫')===0);return r?MSGB:''}
const MSGB=T('🚫 في رسالتك كلام غير لائق. الديوان للسلام والطلبات والكلام الطيب فقط، ولا نقبل السب أو الشتم أو الكلام القبيح','🚫 Your message has rude words. The chat is for greetings, requests and kind words only — no insults or bad language');
/* v129: English display names for areas (data stays Arabic; used only when LANG=en) */
const AEN={'مركز القرنة':'Qurna centre','الشرش':'Al-Sharsh','بني منصور':'Bani Mansour','شلهة الحسن':'Shalhat al-Hassan','شلهة الموحي':'Shalhat al-Mowahi','النصير':'Al-Nasir','حي السلام':'Al-Salam quarter','الثغر':'Al-Thaghr','طلحة':'Talha','النهيرات':'Al-Nuhairat','المزيرعة':'Al-Muzaira\'a','السويب':'Al-Suwaib','حي الجمعة':'Al-Jumaa quarter','الشافي':'Al-Shafi','العزير':'Al-Uzair','الحي الشمالي':'North Quarter','الحي الجديد':'New Quarter','الحي الزراعي':'Farm Quarter','حي الزهراء':'Al-Zahraa quarter','حي العسكري':'Al-Askari quarter'};
const en=n=>(window.LANG=='en'&&n&&AEN[n])||n;
window.NWH={NW,list,all,three,bad,badMsg,key,hasNum,en};
})();
