const {chromium}=require('playwright');const OUT=process.env.OUT||'/tmp/muqsw/';
const SIZES=[['ph',915,412,1],['pp',412,860,1],['pc',1366,700,0]];
(async()=>{const b=await chromium.launch();
for(const [nm,w,h,mob] of SIZES){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!mob,isMobile:!!mob});
p.on('pageerror',e=>console.log('ERR',nm,e.message));
await p.route(/gstatic|googleapis|firebase/,r=>r.abort());
await p.goto('http://localhost:8799/muqawalat/');await p.waitForTimeout(3500);
await p.evaluate(()=>{const G=__G,S=G.S;Object.assign(S,{name:'نور البصرة',boss:'علاء',sex:'m',age:40,loc:{p:'البصرة',a:'القرنة',n:'الشرش'},lvl:7,money:28800000});S.nwA=1;
document.querySelectorAll('.mo').forEach(m=>m.remove());document.documentElement.classList.add('rotok');try{localStorage.setItem('muqawalat-tut','1')}catch(e){}
const mk=(u,n,b,l,x)=>({u,n,b,l,bl:3,sx:'m',ag:40,t:Date.now(),s:JSON.stringify(Object.assign({cr:[5,4],wk:[Math.floor((Date.now()/864e5+5)/7),u=='u3'?2e5:7e6,1],mk:[{id:'a'+u,t:'m',q:50,p:45},{id:'b'+u,t:'e',k:'rl',d:10,p:180},{id:'c'+u,t:'e',k:'mx',d:10,p:72}]},x||{}))});
ON._x({dz:'u1'});ON._t({uid:'me',email:'',displayName:'x'},[mk('u1','نور البصرة','علاء',7),mk('u2','تاج البصرة','عدنان',3),mk('u3','شركة أور الحديثة للمقاولات والإنشاءات','محمد',5)],[{u:'u1',b:'علاء',n:'نور البصرة',x:'السلام عليكم يا جماعة',t:Date.now(),k:'1'}]);});
await p.waitForTimeout(800);
await p.screenshot({path:OUT+nm+'_top.png',clip:{x:0,y:0,width:w,height:Math.min(h,160)}});
for(const t of ['home','rep','proj','log','staff','hire','up','co','dist']){
 await p.evaluate(t=>{HUB.show();document.querySelector('#tabs [data-t="'+t+'"]').click()},t);await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelectorAll('.mo').forEach(m=>m.remove()));
 const r=await p.evaluate(()=>{const out=[];const root=document.getElementById('hub');
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!='hidden'};
  root.querySelectorAll('*').forEach(e=>{if(!vis(e))return;const cs=getComputedStyle(e);if(/auto|scroll/.test(cs.overflowX)||cs.textOverflow=='ellipsis')return;
   if(e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&e.children.length<6&&e.textContent.trim())out.push('OVF '+e.tagName+'.'+e.className+' '+e.clientWidth+'/'+e.scrollWidth+' «'+e.textContent.trim().slice(0,40)+'»')});
  root.querySelectorAll('*').forEach(par=>{if(!vis(par))return;const k=[...par.children].filter(c=>vis(c)&&getComputedStyle(c).position!='absolute'&&c.textContent.trim());
   for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const a=k[i].getBoundingClientRect(),c=k[j].getBoundingClientRect();const ix=Math.min(a.right,c.right)-Math.max(a.left,c.left),iy=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);
    if(ix>4&&iy>4)out.push('OVL '+k[i].tagName+'.'+k[i].className+' «'+k[i].textContent.trim().slice(0,25)+'» X '+k[j].tagName+'.'+k[j].className+' «'+k[j].textContent.trim().slice(0,25)+'» '+Math.round(ix)+'x'+Math.round(iy))}});
  return [...new Set(out)]});
 if(r.length)console.log('== '+nm+' '+t+'\n'+r.slice(0,25).join('\n'));
 const H=await p.evaluate(()=>document.getElementById('hubM').scrollHeight);
 await p.evaluate(()=>{const m=document.getElementById('hubM');m.style.height=m.scrollHeight+'px';m.style.maxHeight='none';const h=document.getElementById('hub');h.style.position='absolute';h.style.bottom='auto';h.style.height=(m.scrollHeight+60)+'px';document.body.style.overflow='visible';document.body.style.height='auto'});
 await p.screenshot({path:OUT+nm+'_'+t+'.png',fullPage:true});
 await p.evaluate(()=>{const m=document.getElementById('hubM');m.style.height='';m.style.maxHeight='';const h=document.getElementById('hub');h.style.position='';h.style.bottom='';h.style.height=''});
}
await p.close()}await b.close()})();
