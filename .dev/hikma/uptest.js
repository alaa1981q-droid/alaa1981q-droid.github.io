// تحديث تطبيق الهاتف: node .dev/hikma/uptest.js
const {chromium}=require('playwright'),h=require('http'),fs=require('fs'),R=__dirname+'/../..';let ver='',bad=0,mode='ok';const ck=(n,c)=>{if(!c)bad++;console.log(c?'ok':'BAD',n)};
const s=h.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/hikma-v.txt'){if(mode==='fail'){r.writeHead(503);return r.end()}return r.end(ver)}if(u==='/hikma-f.json'){const j=JSON.parse(fs.readFileSync(R+u));j.v=+ver;return r.end(JSON.stringify(j))}const f=R+decodeURIComponent(u).replace(/\/$/,'/index.html');fs.readFile(f,(e,b)=>{if(!e&&u==='/hikma/'&&mode!=='old')b=Buffer.from(b.toString().replace(/\?v=\d+/g,'?v='+ver));if(mode==='stale'&&f.endsWith('styles.css')){r.writeHead(200,{'content-type':'text/css'});return r.end('body{outline:9px solid red}')}if(mode==='css'&&f.endsWith('styles.css')){r.writeHead(503);return r.end()}r.writeHead(e?404:200,{'content-type':f.endsWith('css')?'text/css':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream'});r.end(b)})}).listen(8896,async()=>{
const cur=fs.readFileSync(R+'/hikma-v.txt','utf8').trim(),b=await chromium.launch();ck('رقم الملف = رقم الصفحة',fs.readFileSync(R+'/hikma/index.html','utf8').includes('script.js?v='+cur));
const c=await b.newContext({viewport:{width:360,height:740}}),p=await c.newPage();await p.addInitScript(()=>{window.HikmaApp={ver:()=>'1',text(){},image(){}}});p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});let nav=0;p.on('framenavigated',()=>nav++);const U='http://localhost:8896/hikma/';
const old=()=>p.evaluate(()=>getComputedStyle(document.body).outlineWidth==='9px');
// علّة ٢٦-١٢: الصفحة جديدة وملف الشكل قديم، والتطبيق يظن نفسه محدّثًا
ver=cur;mode='stale';await p.goto(U);await p.waitForTimeout(3000);ck('شكل قديم مع صفحة جديدة',await old()&&nav===1);mode='ok';await p.waitForTimeout(9500);ck('يصلح نفسه وحده',!(await old())&&nav===2);
nav=0;await p.goto(U);await p.waitForTimeout(2500);ck('لا إعادة فتح بلا جديد',nav===1);await p.click('#upB');await p.waitForTimeout(500);ck('آخر إصدار',(await p.textContent('#upM')).includes('عندك آخر إصدار'));
mode='fail';await p.click('#upB');await p.waitForTimeout(500);ck('فشل صريح',(await p.textContent('#upM')).includes('ضعيف'));mode='ok';
const V=()=>p.evaluate(()=>document.querySelector('script[src*="script.js?v="]').src.split('v=')[1]);const up=(n)=>{ver=String(+cur+n)};
await p.goto(U);await p.waitForTimeout(1500);nav=0;mode='fail';up(1);await p.goto(U.replace('hikma/','hikma/')+'#quran');await p.reload();mode='old';await p.waitForTimeout(300);
// صفحة قديمة والموقع بعده ما اكتمل: لا نفتح شيئًا، ثم يصل وحده
await p.goto(U+'?x');nav=0;await p.waitForTimeout(3000);ck('الصفحة الجديدة ناقصة: لا يفتح',nav===0&&await V()===cur);mode='css';await p.waitForTimeout(9500);ck('ملف لم ينزل: لا يفتح',nav===0);mode='ok';await p.waitForTimeout(11000);ck('يعيد وحده ويفتح الجديد',nav===1&&await V()===ver);
// من يقرأ لا تُقطع صفحته
await p.waitForTimeout(1500);await p.evaluate(()=>location.hash='quran');await p.waitForTimeout(15500);nav=0;up(2);await p.evaluate(()=>dispatchEvent(new Event('online')));await p.waitForTimeout(2000);ck('القارئ لا يُقطع',nav===0);await p.evaluate(()=>location.hash='');await p.waitForTimeout(2500);ck('يُفتح عند الرجوع إلى الواجهة',await V()===ver);
up(3);await p.click('#upB');await p.waitForTimeout(2000);ck('الزر يفتح الجديد',await V()===ver);
await p.waitForTimeout(1500);up(4);await p.waitForTimeout(62000);ck('مفتوح أمامه: يصل وحده خلال دقيقة',await V()===ver);
console.log('bad='+bad);await b.close();s.close()});
