// خدمات Google وهمية + خادم ملفات
const http=require('http'),fs=require('fs'),vm=require('vm'),cr=require('crypto'),path=require('path');
const root='/home/user/alaa1981q-droid.github.io',files={},mails=[],props={};let nid=0,fail=2;
class Blob_{constructor(b,t,n){this.b=b;this.t=t;this.n=n}getBytes(){return this.b}getDataAsString(){return this.b.toString('utf8')}}
class File_{constructor(n,b,t){this.id='FILEfile'+String(++nid).padStart(6,'0');this.n=n;this.b=b;this.t=t;files[this.id]=this}getId(){return this.id}getName(){return this.n}getBlob(){return new Blob_(this.b)}setContent(s){this.b=Buffer.from(s)}setTrashed(x){this.tr=x}setSharing(a){this.sh=a}}
const iter=a=>({hasNext:()=>a.length>0,next:()=>a.shift()}),live=()=>Object.values(files).filter(f=>!f.tr);
const folder={getId:()=>'folder1',createFile:(a,c,t)=>a instanceof Blob_?new File_(a.n,a.b,a.t):new File_(a,Buffer.from(c),t),getFilesByName:n=>iter(live().filter(f=>f.n===n)),searchFiles:q=>iter(live().filter(f=>f.n.includes(q.match(/'(.*)'/)[1])))};
const GD='/tmp/fakegh';fs.rmSync(GD,{recursive:true,force:true});fs.mkdirSync(GD+'/bin',{recursive:true});
const cx={UrlFetchApp:{fetch:u=>{const p=GD+'/rel/'+u.split('/releases/download/')[1],y=fs.existsSync(p);return{getResponseCode:()=>y?200:404,getContent:()=>fs.readFileSync(p)}}},console,JSON,Date,DriveApp:{createFolder:()=>folder,getFolderById:()=>folder,getFileById:i=>files[i],Access:{ANYONE_WITH_LINK:1},Permission:{VIEW:1}},PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v}})},
Utilities:{getUuid:()=>cr.randomUUID(),base64Encode:b=>Buffer.from(b).toString('base64'),base64Decode:s=>{const b=Buffer.from(s,'base64');return b},newBlob:(b,t,n)=>new Blob_(Buffer.from(b),t,n),computeDigest:(a,s)=>cr.createHash('sha256').update(s).digest(),DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1}},
LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},MailApp:{sendEmail:(t,s,b)=>mails.push([s,b])},Session:{getEffectiveUser:()=>({getEmail:()=>'x'})},ContentService:{MimeType:{JSON:1},createTextOutput:s=>({setMimeType:()=>s})}};
vm.createContext(cx);vm.runInContext(fs.readFileSync(root+'/hikma/idad/code.txt','utf8'),cx);cx.setup();
const T={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',txt:'text/plain'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/exec'){const a=[];q.on('data',d=>a.push(d));q.on('end',()=>{const body=Buffer.concat(a).toString();if(q.method==='POST'&&body.includes('"a":"part"')&&fail-->0){q.socket.destroy();return}r.setHeader('content-type','application/json');const cut=global.CUTNET&&body.includes('"moved"');if(cut){cx.doPost({postData:{contents:body}});q.socket.destroy();return}r.end(q.method==='POST'?cx.doPost({postData:{contents:body}}):cx.doGet())});return}
let p=path.join(root,decodeURI(u));if(p.endsWith('/'))p+='index.html';if(!fs.existsSync(p)){r.statusCode=404;return r.end()}let b=fs.readFileSync(p);if(p.endsWith('hikma/data.js'))b=b.toString().replace(/upload: "[^"]+"/,'upload: "/exec"');r.setHeader('content-type',T[p.split('.').pop()]||'application/octet-stream');r.end(b)});
const {chromium}=require('playwright');let bad=0;const ck=(n,c)=>{if(!c)bad++;console.log(c?'ok ':'BAD',n)};
srv.listen(8801,async()=>{const U='http://localhost:8801/hikma/',b=await chromium.launch(),D=process.argv[2];
try{fs.writeFileSync('/tmp/big.pdf',Buffer.concat([Buffer.from('%PDF-1.4\n'),cr.randomBytes(19.5*1048576)]));fs.writeFileSync('/tmp/fake.pdf','hello world '.repeat(50));
const c=await b.newContext({viewport:{width:412,height:860}}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});p.on('dialog',d=>{bad++;d.dismiss()});
const send=async(f,t,who='me')=>{await p.goto(U+'?'+Math.random()+'#raf');await p.click(`input[value=${who}]+span`);await p.fill('[name=author]','محمد <img src=x onerror=alert(1)>');await p.fill('[name=title]',t);await p.selectOption('#uCat','قصص');await p.setInputFiles('[name=pdf]',f);await p.check('[name=ok]');await p.click('#upF button');await p.waitForFunction(()=>{const m=document.querySelector('#uMsg').textContent;return m},null,{timeout:30000});return p.textContent('#uMsg')};
let m=await send('/tmp/big.pdf','كتاب "كبير" \'تجربة\'');ck('رفع 19.5MB مع انقطاعين: '+m,m.includes('✅'));
const pdf=()=>live().filter(f=>f.t==='application/pdf');ck('الملف مطابق',pdf().length===1&&pdf()[0].b.equals(fs.readFileSync('/tmp/big.pdf')));ck('لا أجزاء باقية',!live().some(f=>f.n.startsWith('part-')));ck('وصل البريد',mails.length===2);
m=await send('/tmp/fake.pdf','مزيف');ck('ملف مزيف مرفوض: '+m,!m.includes('✅'));m=await send('/tmp/big.pdf','الثاني','other');ck('ثاني',m.includes('✅'));await p.screenshot({path:D+'/a0.png',fullPage:true});
const api=o=>p.evaluate(o=>fetch('/exec',{method:'POST',body:JSON.stringify(o)}).then(r=>r.json()),o);const pub=()=>JSON.parse(cx.doGet()).b;
ck('غير منشور قبل الموافقة',pub().length===0);const id=JSON.parse(files[props.db].b)[0].id;
ck('إدارة بلا مفتاح',(await api({a:'admin'})).er==='key');ck('موافقة بلا مفتاح',(await api({a:'do',id,st:'ok',k:'x'})).er==='key');ck('جزء لكتاب غيره',(await api({a:'part',id,t:'x',i:0,d:'AAAA'})).er==='bad');ck('حجم أكبر',(await api({a:'new',author:'a',title:'b',cat:'c',ok:true,size:3e7})).er==='size');ck('بلا تعهد',(await api({a:'new',author:'a',title:'b',cat:'c',size:3e4})).er==='bad');
const c2=await b.newContext({viewport:{width:412,height:860}}),q=await c2.newPage();q.on('pageerror',e=>{bad++;console.log('ERR',e.message)});q.on('dialog',d=>{bad++;d.dismiss()});
await q.goto(U+'idara/');await q.waitForTimeout(400);ck('إدارة بلا رابط مقفولة',(await q.locator('.card').count())===0);
await q.goto(U+'idara/?1'+mails[0][1].match(/#k=\w+/)[0]);await q.waitForSelector('.card');ck('بطاقتان والمفتاح اختفى من العنوان',(await q.locator('.card').count())===2&&!q.url().includes('k='));await q.screenshot({path:D+'/a1.png'});
const card=q.locator('.card',{has:q.locator('input[value*="كبير"]')});await card.locator('[name=title]').fill('كتاب كبير معدّل');await q.locator('.card').last().locator('[data-do=ok]').click();await q.waitForFunction(()=>document.querySelector('#msg').textContent.includes('نُشر'));ck('نُشر',pub().length===1&&pub()[0].title==='كتاب كبير معدّل');
await q.click('[data-ask=back]');await q.fill('[name=note]','الملف ناقص <b>');await q.screenshot({path:D+'/a2.png'});await q.click('[data-do=back]');await q.waitForFunction(()=>document.querySelector('#msg').textContent.includes('أُرجِع'));ck('أرجع والملف مُسح',pdf().length===1&&pub().length===1);
await p.goto(U+'?z#raf');await p.waitForSelector('#mine p');m=await p.textContent('#mine');ck('صاحبه يرى الملاحظة: '+m,m.includes('الملف ناقص')&&m.includes('نُشر'));
await p.goto(U+'?y#maktaba');await p.waitForTimeout(500);await p.click('[data-tab=others]');ck('ظهر للزوار',(await p.locator('.book').count())===1);await p.screenshot({path:D+'/a3.png'});await p.fill('#q','معدل');ck('البحث يجده',(await p.locator('.book').count())===1);await p.click('.book');await p.waitForTimeout(200);ck('صفحته',(await p.locator('.parts li').count())===1);await p.screenshot({path:D+'/a4.png'});
// النقل إلى GitHub (gh وهمي)
fs.writeFileSync(GD+'/bin/gh',`#!/usr/bin/env node
const fs=require('fs'),a=process.argv.slice(2),R='${GD}/rel/',[,c,t]=a;
if(c==='view'){if(!fs.existsSync(R+t))process.exit(1);console.log(process.env.FULL===t?900:fs.readdirSync(R+t).length)}
if(c==='create')fs.mkdirSync(R+t,{recursive:true});
if(c==='upload'){const b=fs.readFileSync(a[3]);if(process.env.CUT)b[500]^=1;fs.writeFileSync(R+t+'/'+require('path').basename(a[3]),b)}
if(c==='delete-asset')fs.unlinkSync(R+t+'/'+a[3]);`,{mode:0o755});
const move=env=>new Promise(r=>require('child_process').execFile('node',[root+'/tools/kutub.mjs'],{env:{...process.env,PATH:GD+'/bin:'+process.env.PATH,KUTUB_URL:'http://localhost:8801/exec',NO_PROXY:'localhost',...env}},(e,o,x)=>{if(process.env.V)console.log(o,x);r(e?1:0)}));
const mid=JSON.parse(files[props.db].b).find(x=>x.st==='ok').id,G=t=>GD+'/rel/'+t+'/'+mid+'.pdf';
ck('منشور من المحطة قبل النقل',pub()[0].f.startsWith('FILE'));ck('ادعاء نقل كاذب مرفوض',(await api({a:'moved',id:mid,g:'kutub-1'})).er==='diff'&&(await api({a:'moved',id:mid,g:'../x'})).er==='bad');
ck('نسخة تالفة: النقل يفشل ودرايف باقٍ',await move({CUT:'1'})===1&&pdf().length===1);
fs.mkdirSync(GD+'/rel/kutub-1',{recursive:true});global.CUTNET=1;ck('انقطاع بعد التأكيد: الكتاب لا يضيع',await move({FULL:'kutub-1'})===1&&fs.existsSync(G('kutub-2')));global.CUTNET=0;ck('الدورة التالية بلا عمل',await move({FULL:'kutub-1'})===0);ck('مطابق في GitHub',fs.readFileSync(G('kutub-2')).equals(fs.readFileSync('/tmp/big.pdf')));ck('درايف صار فارغًا من الكتب',pdf().length===0);
ck('الزائر يأخذه من GitHub',pub()[0].f==='kutub-2/'+mid+'.pdf');ck('قراءة الأجزاء مقفولة بعد النقل',(await api({a:'get',id:mid,i:0})).er==='bad');
await p.goto(U+'?w#maktaba');await p.waitForFunction(()=>(localStorage.hikma_others||'').includes('kutub-2'));await p.click('[data-tab=others]');await p.click('.book');await p.waitForTimeout(200);ck('زر التحميل',(await p.locator('.parts a').count())===1&&(await p.getAttribute('.parts a','href'))==='https://github.com/alaa1981q-droid/alaa1981q-droid.github.io/releases/download/kutub-2/'+mid+'.pdf');await p.screenshot({path:D+'/a5.png'});
await q.click('#re');await q.waitForTimeout(500);await q.click('[data-t=ok]');ck('الإدارة: في مكانه الدائم',(await q.textContent('#list')).includes('في مكانه الدائم'));await q.screenshot({path:D+'/a6.png'});
ck('ادعاء حذف كاذب مرفوض',(await api({a:'dropped',id:mid})).er==='bad');
await q.click('[data-t=ok]');await q.click('[data-do=wait]');await q.waitForFunction(()=>document.querySelector('#msg').textContent.includes('توقف'));ck('أوقف النشر',pub().length===0);await q.click('[data-t=wait]');await q.click('[data-ask=no]');await q.click('[data-do=no]');await q.waitForFunction(()=>document.querySelector('#msg').textContent.includes('حُذف'));ck('حُذف',pdf().length===0);ck('ينمسح من GitHub',await move()===0&&!fs.existsSync(G('kutub-2'))&&JSON.parse(files[props.db].b).every(x=>!x.drop));
const old=mails[0][1].match(/k=(\w+)/)[1];cx.setup();ck('المفتاح القديم يتوقف',(await api({a:'admin',k:old})).er==='key');
}catch(e){bad++;console.log('FAIL',e.message.slice(0,400))}console.log('bad='+bad);await b.close();srv.close();process.exit()});
