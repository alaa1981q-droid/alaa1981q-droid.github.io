const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),p=require('path');const O=__dirname,R=process.cwd();
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{let f=p.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[p.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
const H=`http://localhost:${s.address().port}/hikma/`,b=await chromium.launch(),c=await b.newContext({viewport:{width:412,height:820},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'});
const shot=async(n,h,f,w=1800)=>{const g=await c.newPage();await g.goto(H+h);await g.waitForTimeout(w);if(f){await f(g);await g.waitForTimeout(1500)}await g.screenshot({path:`${O}/${n}.png`});await g.close()};
await Promise.all([shot('home',''),
shot('ask','',async g=>{await g.fill('#q','شلون أبر والديّ');await g.press('#q','Enter');await g.waitForTimeout(2500)}),
shot('ask0','',async g=>{await g.fill('#q','شلون أبر والديّ')}),
shot('quran','#quran'),shot('aya','#q-2-255',null,3500),shot('ash','#ashhur'),shot('ash2','#ashhur-r-17',null,2500),shot('tal','#talaba'),shot('raf','#raf')]);
await b.close();s.close()});
