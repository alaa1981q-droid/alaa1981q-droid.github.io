const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),p=require('path');const O=__dirname,R=process.cwd();
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml'};
const s=http.createServer((q,r)=>{let f=p.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[p.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
const b=await chromium.launch(),c=await b.newContext({viewport:{width:412,height:820},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'}),g=await c.newPage();await g.addInitScript(()=>{Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>({release:async()=>{},addEventListener(){}})}})});g.setDefaultTimeout(9000);const X={};
const z=t=>g.waitForTimeout(t),shot=async(n,sel,o)=>{let r=null;if(sel){const l=g.locator(sel).first();await l.scrollIntoViewIfNeeded();if(o!==undefined){await l.evaluate((e,o)=>{const y=e.getBoundingClientRect().top-o;const d=e.closest('dialog');(d||window).scrollBy(0,y)},o)}await z(350);r=await l.boundingBox()}await g.evaluate(()=>{const e=[...document.querySelectorAll('body *')].find(e=>e.textContent.trim().endsWith('تراجع')&&getComputedStyle(e).position==='fixed');if(e)e.style.visibility='hidden'});await g.screenshot({path:`${O}/${n}.png`});X[n]=r&&[r.x+r.width/2,r.y+r.height/2,r.width,r.height]};
try{await g.goto(`http://localhost:${s.address().port}/hikma/`);await z(1800);
console.log(await g.evaluate(()=>[...document.querySelectorAll('a[href="#majlis"]')].map(e=>[e.closest('[id]')&&e.closest('[id]').id,e.textContent.trim(),e.getBoundingClientRect().width])));
console.log(await g.evaluate(()=>[...document.querySelectorAll('#babs a')].map(e=>e.getAttribute('href')+' '+e.textContent.trim())));
const bab=await g.evaluate(()=>{const e=[...document.querySelectorAll('a[href="#majlis"]')].map(x=>x.closest('[id^=bab-]')).find(Boolean);return e&&e.id});console.log(bab);
await shot('1home','#babs a[href="#'+bab+'"]');await g.click('#babs a[href="#'+bab+'"]');await z(900);await shot('2bab','#'+bab+' a[href="#majlis"]');await g.click('#'+bab+' a[href="#majlis"]');await z(1200);
await shot('3maj','#mj [data-a=quick]');await g.click('#mj [data-a=quick]');await g.waitForSelector('.mjk');await z(600);console.log(await g.evaluate(()=>[...document.querySelectorAll('.mjk .btn')].map(e=>e.textContent).join('|')));
await shot('4pick','.mjk .btn:text-is("الصبر")');await g.click('.mjk .btn:text-is("الصبر")');await g.waitForFunction(()=>!document.querySelector('#mjA').open&&/^#majlis-/.test(location.hash));await z(1200);await g.evaluate(()=>scrollTo(0,0));await z(300);await shot('5one');
await shot('5b','.mjs[data-j="0"]>summary',110);
await g.click('.mjs[data-j="2"]>summary');await z(500);await shot('6sec','.mjs[data-j="2"] [data-a=swap]',520);await g.click('.mjs[data-j="2"] [data-a=swap]');await z(900);await shot('7swap','.mjs[data-j="2"] [data-a=swap]',520);
await shot('8write','.mjs[data-j="2"] [data-a=write]',520);
await g.evaluate(()=>scrollTo(0,0));await z(400);await shot('9up','#mj a[href^="#minbar"]');await g.click('#mj a[href^="#minbar"]');await z(1500);await shot('10min','button:has-text("التالي"):visible');
await g.goBack();await z(900);await shot('11aft','#mj [data-a=send]',560);await shot('12book','#mj [data-a=book]',560)
}catch(e){console.log('ERR',e.message.slice(0,600));await g.screenshot({path:O+'/err.png'})}
fs.writeFileSync(O+'/x.json',JSON.stringify(X));console.log(JSON.stringify(X));await b.close();s.close()});
