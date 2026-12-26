// البحث الذكي: أسئلة بلهجة الناس وبأخطاء إملائية، والنصوص حرفية وروابطها تفتح: node .dev/hikma/fhtest.js مجلد
const {chromium}=require('playwright'),h=require('http'),fs=require('fs'),R=__dirname+'/../..',O=process.argv[2]+'/';let bad=0;const ck=(n,c)=>{if(!c)bad++;console.log(c?'ok':'BAD',n)};
const Q=`شنو أسوي إذا ضاگ صدري=الهمّ وضيق الصدر
ضايق خلگي ومهموم=الهمّ وضيق الصدر
شلون أبر أمي=برّ الوالدين
امي زعلانه علي شسوي=برّ الوالدين
عندي ديون وما اگدر اسدد=الدَّين وقضاؤه
ليش الله ما يستجيب دعائي=الدعاء واستجابته
اريد اتوب من ذنوبي=التوبة
أنا عصبي هواي شلون أتحكم بأعصابي=الغضب
جاري يأذيني=الجار
حكم الربا وفوائد البنك=الربا
شنو ثواب صلاة الليل=صلاة الليل
ما اگدر انام بالليل=النوم والأرق
ابوي مات وشنو ينفع الميت=حق الميت
الناس يحچون علي=الغيبة والنميمة
الغيبهه=الغيبة والنميمة
الاستغفر=الاستغفار
الصبرر=الصبر
خايف من الموت=الموت
فقير وما عندي فلوس=الرزق
حقوق الزوجة على زوجها=معاملة الزوجة والزوج
مسحور وصابتني عين=الحسد والعين
سمعت كذب وصدق الناس=الكذب والصدق
شلون اعامل اليتيم=اليتيم
الشيخ الكبير وكبار السن=الوقت والعمر
مسيحي جاري شلون اعامله=الجار
تربية الأطفال=تربية الأولاد
اريد انتحر=حفظ النفس من الأذى
ما اريد اعيش بعد=حفظ النفس من الأذى
عندي امتحان وخايف=العلم وطلبه
شنو قصة النبي يوسف=يوسف وإخوته
هل يجوز شرب الخمر=الخمر والمخدرات
ولدي ما يصلي=الصلاة
احس بالوحدة=العزلة والوحدة
الرشوة حرام=السرقة وأكل الحرام`.split('\n').map(l=>l.split('='));
const s=h.createServer((q,r)=>{const f=R+decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html');fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('css')?'text/css':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream'});r.end(b)})}).listen(8897,async()=>{
const b=await chromium.launch(),U='http://localhost:8897/hikma/';
try{const p=await(await b.newContext({viewport:{width:360,height:740}})).newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await p.goto(U);await p.waitForTimeout(700);
 for(const[q,w]of Q){const a=await p.evaluate(async q=>(await FAHM.ask(q)).map(x=>x[0]),q);ck(q+' ← '+a.join(' / '),a[0]===w||(a.slice(0,3).includes(w)&&console.log('   (من بين الاقتراحات)')===undefined))}
 for(const q of['قهوة','زرافة بنفسجية','xyz','اشلونك شكو ماكو'])ck('لا موضوع: '+q,(await p.evaluate(async q=>(await FAHM.ask(q)).length,q))===0);
 // كل موضوع يُفهم من عنوانه وكل عبارة منه توصل إليه
 const T=await p.evaluate(async()=>{const L=await HADITH.get('../fahm.json'),B=[];for(const x of L)for(const g of x[1]){const a=(await FAHM.ask(g)).map(y=>y[0]);if(!a.includes(x[0]))B.push(g+'>'+a[0])}return[L.length,B]});ck('كل العبارات '+T[0]+' '+T[1].slice(0,12).join('، '),T[1].length===0);
 // النصوص حرفية من ملفات الكتب
 const F=JSON.parse(fs.readFileSync(R+'/hikma/fahm.json')),M={};let n=0,e=0;const J=f=>M[f]||(M[f]=JSON.parse(fs.readFileSync(R+'/hikma/hadith/'+f)));for(const x of F)for(const r of x[4]){const[,k,i,j]=r[0].match(/^#h-(\w+)-(\d+)-(\d+)$/),I=J(k+'.json')[i],t=J(`${k}/${I[4]}.json`)[I[5]].filter(y=>typeof y==='string')[j];n++;if(!t||!t.endsWith(r[1])||t.length-r[1].length>8)e++}ck(`نصوص الروايات ${n}`,!e);for(const k in M)delete M[k];
 // المصدر المكتوب = مصدر الموقع نفسه
 const se=await p.evaluate(async()=>{const L=await HADITH.get('../fahm.json'),m=await HADITH.get('m.json'),B=[];let c=0;for(const k of 'bukhari muslim dawud tirmidhi nasai maja kafi faqih tahdhib istibsar bihar'.split(' '))await HADITH.unit(m.base[k],m);for(const x of L.slice(0,119).filter((_,i)=>i%6===0))for(const r of x[4]){const[,k,i,j]=r[0].match(/^#h-(\w+)-(\d+)-(\d+)$/),I=await HADITH.get(k+'.json');c++;const u=await HADITH.unit(m.base[k]+I.from[i]+ +j,m);if(u.href!==r[0]||u.src.replace(/ \(تابع\)|[{}]/g,'')!==r[2])B.push(u.src+' ≠ '+r[2])}return[c,B]});ck('المصادر '+se[0]+' '+se[1].slice(0,3).join(' | '),se[0]>40&&!se[1].length);
 for(const[w,H]of[[360,740],[1366,768]]){await p.setViewportSize({width:w,height:H});await p.goto(U);await p.reload();await p.waitForTimeout(500);await p.fill('#q','شنو أسوي إذا ضاگ صدري');await p.waitForSelector('#fhm:not([hidden]) .fq');await p.waitForTimeout(400);ck(w+' النتيجة قريبة',await p.evaluate(()=>document.querySelector('#fhm').getBoundingClientRect().top+scrollY<560));
  ck(w+' المربع',(await p.textContent('.fq')).includes('ضيق الصدر')&&await p.locator('#fhm>a').count()===4&&await p.isHidden('#none')&&!(await p.isVisible('#fhR')));ck(w+' داخل الشاشة',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:O+`fh${w}.png`,fullPage:true});
  const ay=await p.textContent('#fhm .mus');ck(w+' نص الآية',ay===JSON.parse(fs.readFileSync(R+'/hikma/quran/q.json')).s[93].a[4]);
  await p.click('#fhM');ck(w+' المزيد',await p.locator('#fhR>a:visible').count()>3);await p.click('#fhm>a[href^="#h-"]');await p.waitForSelector('#hT .on');ck(w+' الرواية تفتح',(await p.textContent('#hT .on')).length>40);await p.goBack();await p.waitForSelector('#fhm:not([hidden])',{timeout:4000}).catch(()=>{});ck(w+' الرجوع يبقي النتيجة',await p.isVisible('#fhm'));
  await p.click('#fhA');await p.waitForTimeout(1500);ck(w+' كل المواضع '+p.url(),p.url().endsWith('#mawdu')&&await p.inputValue('#q')==='الحزن'&&(await p.textContent('#riw')).length>50&&await p.isHidden('#fhm'))}
 const go=async q=>{await p.goto(U);await p.reload();await p.waitForTimeout(400);await p.fill('#q',q);await p.waitForTimeout(1500)};
 await go('اريد انتحر');ck('رسالة الرفق',await p.isVisible('.fs'));await p.screenshot({path:O+'fhs.png'});
 await go('إن مع العسر يسرا');ck('نص آية بلا موضوع',await p.isHidden('#fhm')&&(await p.textContent('#ayat')).includes('الشرح'));
 await go('صحيح البخاري');ck('عنوان كتاب بلا موضوع',await p.isHidden('#fhm')&&await p.locator('#shelf a').count()>0);
 await go('شنو حكم القهوة');ck('بلا موضوع: يقترح',await p.isVisible('#noF [data-go=r]'));await p.click('#noF [data-go=r]');await p.waitForTimeout(1200);ck('ينقل الكلمة '+await p.inputValue('#q'),p.url().endsWith('#riwaya')&&await p.inputValue('#q')==='القهوه');
 await go('ابوي مات وشنو ينفع الميت');if(await p.locator('#fhm [data-p]').count()){const t=await p.textContent('#fhm [data-p]');await p.click('#fhm [data-p]');await p.waitForTimeout(400);ck('أو تقصد '+t,(await p.textContent('.fq b'))===t)}else ck('أو تقصد',0);
}catch(e){bad++;console.log('ERR',e.message)}console.log('bad='+bad);await b.close();s.close()});
