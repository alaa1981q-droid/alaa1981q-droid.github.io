/* v44 النواحي والمناطق داخل كل قضاء + فحص أسماء الشركات (طلب الشيخ: «النواحي داخل القضاء… الأسماء البذيئة ممنوعة»)
   NW['المحافظة|القضاء'] = نواحي ومناطق القضاء. القرنة من الإنترنت (ويكيبيديا + المعرفة + أخبار البصرة) — الشيخ يراجعها.
   قضاء ما عنده قائمة: اللاعب يكتب منطقته بنفسه، والباقي أسماء عامة. */
(()=>{
const NW={
'البصرة|القرنة':['مركز القرنة','الشرش','بني منصور','الشلهة','النصير','حي السلام','الثغر','طلحة','النهيرات','المزيرعة','السويب']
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
const BAD=['منيوك','نيوك','طيز','شرموط','عاهر','قحب','كحب','سكس','نياك','نيج','نكح','لوطي','مخنث','ديوث','قواد','كواد','زبي','كسخت','كسمك','كسم','خنزير','حقير','سافل','حمار','جحش','غبي','تافه','منغول','بهيم','شيطان','ابليس','ملعون','خايس','دايح','فاجر','فاسق','داعر','مومس','زانيه'];
const BAD_W=['كس','زب','عير','كير','نيك','طز','تف','تفو','زنا','زاني','خرا','خره','كلب','جلب','مطي','زمال','قرد','نجس','بز','جماع','قذر','وسخ','عرص'];
const BAD_EN=['fuck','fuk','fck','shit','bitch','btch','pussy','dick','cock','cunt','slut','whore','porn','sex','nigg','penis','vagina','boob','bastard','asshole','motherf','horny','nude','naked','satan','hitler','nazi','idiot','dildo','xxx','milf','hentai','nsfw','onlyfans','bullsh','stupid','retard'];
const BAD_EN_W=['ass','rape','fag','hoe','hell','tit','tits','piss','cum','anal','butt','suck','sucks','kys','gay'];
const leet=s=>s.replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/8/g,'b').replace(/@/g,'a').replace(/\$/g,'s');
/* يرجّع نص الخطأ، أو '' إذا الاسم زين */
function bad(t,what){t=String(t||'').trim().replace(/\s+/g,' ');const W=what||'الاسم';
if(t.replace(/\s/g,'').length<3)return `✍️ ${W} قصير، اكتب 3 حروف على الأقل`;
if(!/^[ء-يً-ْ٠-٩A-Za-z0-9 ]+$/.test(t))return `${W}: حروف عربية أو إنكليزية بس، بلا رموز ولا إيموجي`;
if(!/[ء-يA-Za-z]/.test(t))return `${W} لازم بيه حروف`;
const p=norm(t),en=leet(p),ew=en.split(' ').map(w=>w.replace(/[^a-z]/g,'')),ej=en.replace(/[^a-z]/g,''),ejs=ej.replace(/(.)\1+/g,'$1');
const B=`🚫 ${W} مو لائق. اختار اسمًا حلوًا ومحترمًا`;
if(BAD_EN.some(w=>ej.indexOf(w)>=0||ejs.indexOf(w)>=0)||BAD_EN_W.some(w=>ew.indexOf(w)>=0||ew.indexOf(w+'s')>=0||ej===w))return B;
const ar=p.replace(/[^ء-ي ]/g,' ').replace(/\s+/g,' ').trim(),words=ar.split(' ').map(w=>w.replace(/(.)\1+/g,'$1'));
/* الحروف المفصولة بمسافات تنجمع: «ق ح ب» = «قحب» */
const glued=ar.split(' ').reduce((a,w)=>{const L=a.length-1;if(w.length<=2&&L>=0&&a[L].sh)a[L].s+=w;else a.push({s:w,sh:w.length<=2});return a},[]).map(x=>x.s.replace(/(.)\1+/g,'$1'));
const joined=ar.replace(/ /g,'').replace(/(.)\1+/g,'$1');
if(BAD.some(w=>joined.indexOf(w)>=0)||BAD_W.some(w=>words.indexOf(w)>=0||words.indexOf('ال'+w)>=0||glued.indexOf(w)>=0))return B;
return ''}
const hasNum=t=>/[0-9٠-٩]/.test(String(t||''));
window.NWH={NW,list,all,three,bad,key,hasNum};
})();
