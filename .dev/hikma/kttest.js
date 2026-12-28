// فحص الكتابة في نص طويل: الصفحة لا تقفز. node .dev/hikma/kttest.js [مجلد]
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');const R=path.join(__dirname,'../..'),D=process.argv[2];let bad=0;const ck=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok':'BAD',n,x)};
http.createServer((a,r)=>{let p=path.join(R,decodeURI(a.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';try{const b=fs.readFileSync(p);r.setHeader('content-type',{html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json'}[p.split('.').pop()]||'application/octet-stream');r.end(b)}catch(e){r.statusCode=404;r.end()}}).listen(0,async function(){
const U=`http://localhost:${this.address().port}/hikma/`,b=await chromium.launch();
await Promise.all([[412,390],[340,300],[1280,500]].map(async([w,h])=>{try{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
await p.addInitScript(()=>{if(!localStorage.hikma_majlis)localStorage.hikma_majlis=JSON.stringify({m:[{id:'abcd1',t:'م',d:30,s:[{n:'الموضوع',i:[{x:Array(70).fill('هذا نوع من أنواع الجهاد وهو جهاد أكبر').join('\n')}]}]}],r:[],b:[]})});
await p.goto(U+'#majlis-abcd1');await p.waitForTimeout(500);await p.evaluate(()=>{const d=document.querySelector('.mjs[data-j="0"]');if(!d.open)d.querySelector('summary').click()});await p.waitForTimeout(400);
for(const [n,f] of [['آخر النص',1],['وسط النص',.5],['أول النص',0]]){
 await p.evaluate(f=>{const t=document.querySelector('.mjs textarea');t.focus({preventScroll:true});const i=Math.round(t.value.length*f);t.setSelectionRange(i,i);const r=t.getBoundingClientRect();scrollTo(0,r.top+scrollY+r.height*f-innerHeight*.7)},f);await p.waitForTimeout(150);
 let max=0,pr=await p.evaluate(()=>scrollY);const s0=pr;
 for(const c of 'فهنا نعلم أن'){await p.keyboard.type(c);await p.waitForTimeout(30);const y=await p.evaluate(()=>scrollY);max=Math.max(max,Math.abs(y-pr));pr=y}
 ck(`${w} الكتابة في ${n} لا تقفز`,max<=60,`أكبر حركة ${max}`);
 if(f===1){for(let i=0;i<6;i++){await p.keyboard.press('Enter');await p.keyboard.type('سطر');}await p.waitForTimeout(100);const o=await p.evaluate(()=>{const r=document.querySelector('.mjs textarea').getBoundingClientRect();return innerHeight-r.bottom});ck(`${w} السطر الجديد يبقى ظاهرًا`,o>=0&&o<h-60,o);if(D)await p.screenshot({path:`${D}/kt-${w}.png`})}
}
ck(w+' حُفظ ما كُتب',await p.waitForTimeout(500).then(()=>p.evaluate(()=>localStorage.hikma_majlis.split('فهنا نعلم أن').length===4)));
// الحذف يصغّر الخانة
const hh=()=>p.evaluate(()=>document.querySelector('.mjs textarea').offsetHeight),a=await hh();await p.evaluate(()=>{const t=document.querySelector('.mjs textarea');t.focus();t.select()});await p.keyboard.type('نص');ck(w+' تصغر عند الحذف',await hh()<a/4);
}catch(e){bad++;console.log('ERR',w,e.message)}}));console.log('bad='+bad);process.exit(bad?1:0)});
