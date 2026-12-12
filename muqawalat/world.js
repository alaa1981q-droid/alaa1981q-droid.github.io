/* عالم شركة المقاولات المجسّم — الإصدار 4: رسم واقعي للكبار (three.js r149)
   مقاسات حقيقية بالمتر · ناس بتناسب حقيقي · طابوق وحجر وزجاج · نخيل · سماء وأفق
   W.init(el) · W.sync(S) · W.focus(name) · W.fx(name) · W.onPick(k) · W._step(n) للفحص */
window.W=(()=>{
let VMODE='a';const api={ok:false,onPick:null,T:null,setT(f){api.T=f},vm(m){VMODE=m||'a'},sync(){},focus(){},fx(){}};
const T=window.THREE;if(!T)return api;
/* i18n: T is THREE here, so the language helper is TL(arabic,english); EN = English mode; PNM = display name of a place (Arabic names stay the keys) */
const EN=window.LANG=='en',TL=(a,e)=>EN&&e!=null?e:a,DIR=EN?'ltr':'rtl';
const PNE={'البصرة':'Basra','بغداد':'Baghdad','نينوى':'Nineveh','صلاح الدين':'Salah al-Din','واسط':'Wasit','ميسان':'Maysan','الأنبار':'Anbar','بابل':'Babylon','كربلاء':'Karbala','النجف':'Najaf','الديوانية':'Diwaniyah','المثنى':'Muthanna','ذي قار':'Dhi Qar','ديالى':'Diyala','كركوك':'Kirkuk','أربيل':'Erbil','السليمانية':'Sulaymaniyah','دهوك':'Duhok','حلبجة':'Halabja','القرنة':'Qurna','المدائن':'Al-Mada\'in','مركز البصرة':'Basra city','مركز بغداد':'Baghdad city','شط العرب':'Shatt al-Arab','نهر دجلة':'Tigris River','نهر الفرات':'Euphrates River','شط الحلة':'Hilla River','نهر الحسينية':'Husseiniya River','نهر الكوفة':'Kufa River','شط الديوانية':'Diwaniyah River','نهر ديالى':'Diyala River','نهر الخاصة':'Khasa River','نهر الزاب':'Zab River','نهر تانجرو':'Tanjaro River','نهر دهوك':'Duhok River','نهر سيروان':'Sirwan River','سوق العشار':'Ashar Market','تمثال بدر شاكر السيّاب':'Badr Shakir al-Sayyab Statue','شجرة آدم':'Adam\'s Tree','شارع المتنبي':'Mutanabbi Street','نصب الحرية':'Liberty Monument','طاق كسرى':'Taq Kasra','السوق الكبير':'Grand Market','بيتك':'Your home','الحي الشمالي':'North Quarter','الحي الجديد':'New Quarter','الحي الزراعي':'Farm Quarter','الشرش':'Al-Sharsh','بني منصور':'Bani Mansour','النصير':'Al-Naseer'};
const PNM=n=>{if(!EN||!n)return n;if(PNE[n])return PNE[n];let m=/^مركز (.+)$/.exec(n);if(m)return (PNE[m[1]]||m[1])+' city';m=/^ساحة (.+)$/.exec(n);if(m)return (PNE[m[1]]||m[1])+' Square';m=/^حديقة (.+)$/.exec(n);if(m)return (PNE[m[1]]||m[1])+' Park';return n};

const FL=[1,2,3,5,7,9],BW=[12,13,15,17,19,21],DP=[4.2,11,11,12,12,12],FH=3.6;
const TRIM=['#cfc3aa','#c0a676','#b39a70','#7f8a92','#2b2f33','#dcd3c0'];
const SEAT=['#3b3f45','#3b3f45','#2f5d46','#2b4a73','#7a5f1e'];
const JOBH=[2,2,3,4,6,7,4,8];
const HQ={x:16,z:-2},WH={x:-8,z:-10},SITE={x:-34,z:-4};
const PRESET={all:{t:[-6,3,-4],r:105,th:.34,ph:1.08},hq:{t:[HQ.x,4,HQ.z+1],r:30,th:.15,ph:1.4},wh:{t:[WH.x,1.5,WH.z+5],r:30,th:.3,ph:1.18},site:{t:[SITE.x,6,SITE.z],r:48,th:.5,ph:1.12}};

let R,scene,cam,hemi,sun,sky,G=null,t=0,last=0,CS=true;
const MC={},TX={},PICK=[],K={},RB={};
const mat=(c,o)=>{const k=c+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{})))};
const sh=m=>{m.castShadow=CS;m.receiveShadow=true;return m};
function mesh(p,geo,m,x,y,z){const o=sh(new T.Mesh(geo,typeof m=='string'?mat(m):m));o.position.set(x,y,z);p.add(o);return o}
const bx=(p,w,h,d,m,x,y,z)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cy=(p,rt,rb,h,m,x,y,z,s=16)=>mesh(p,new T.CylinderGeometry(rt,rb,h,s),m,x,y,z);
function rbg(w,h,d,r){const k=[w,h,d,r].join();if(RB[k])return RB[k];r=Math.min(r,w/2-.005,h/2-.005,d/2-.005);const W=w-2*r,H=h-2*r,s=new T.Shape();s.moveTo(-W/2,-H/2);s.lineTo(W/2,-H/2);s.lineTo(W/2,H/2);s.lineTo(-W/2,H/2);s.lineTo(-W/2,-H/2);
const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:3});g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();g.shared=true;return RB[k]=g}
const rb=(p,w,h,d,r,m,x,y,z)=>mesh(p,rbg(w,h,d,r),m,x,y,z);
function grp(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p&&p.add(g);return g}
function clear(g){while(g.children.length){const c=g.children.pop();c.traverse(o=>{if(o.geometry&&!o.isSprite&&!o.geometry.shared)o.geometry.dispose();rmPick(o)})}}
function rmPick(o){const i=PICK.indexOf(o);if(i>=0)PICK.splice(i,1)}
function setPick(g,k){g.traverse(o=>{if(o.isMesh)o.userData.pick=k});PICK.push(g)}
function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=16;if(rep){x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(rep[0],rep[1])}return x}
const rep=(tx,a,b)=>{const x=tx.clone();x.needsUpdate=true;x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(a,b);return x};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const noise=(g,w,h,n,a,c1,c2)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?c1:c2},${rnd()*a})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};
function merge(list){let n=0;const L=list.map(g=>{g=g.index?g.toNonIndexed():g;n+=g.attributes.position.count;return g});const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
L.forEach(g=>{const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)U.set(g.attributes.uv.array,o*2);o+=c});
const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(P,3));r.setAttribute('normal',new T.BufferAttribute(N,3));r.setAttribute('uv',new T.BufferAttribute(U,2));return r}
const place=(geo,x,y,z,rx=0,ry=0,rz=0,s=[1,1,1])=>{const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(...s));return geo.clone().applyMatrix4(m)};

/* ---- text labels ---- */
function tTex(text,bg,fg,sz){const k=text+bg+fg+sz;if(TX[k])return TX[k];const c=document.createElement('canvas'),g=c.getContext('2d'),f=`700 ${sz}px Cairo, Tahoma, sans-serif`;g.font=f;
const w=Math.ceil(g.measureText(text).width)+sz*1.1,h=Math.ceil(sz*1.65);c.width=w;c.height=h;g.font=f;g.direction=DIR;g.fillStyle=bg;rr(g,0,0,w,h,h*.22);g.fill();
g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+sz*.06);const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;return TX[k]={x,a:w/h}}
function spr(text,o={}){const s=new T.Sprite(new T.SpriteMaterial({depthWrite:false,fog:false}));s.renderOrder=5;s.userData.h=o.h||1;setSpr(s,text,o);return s}
function setSpr(s,text,o={}){const k=text+'|'+(o.bg||'')+(o.fg||'');if(s.userData.k===k)return;s.userData.k=k;const q=tTex(text,o.bg||'rgba(17,22,27,.8)',o.fg||'#ffffff',o.sz||46);s.material.map=q.x;s.material.needsUpdate=true;s.scale.set(s.userData.h*q.a,s.userData.h,1);s.visible=!!text}

/* ---- textures ---- */
const TX2={};
function brick(g,x0,y0,w,h,bw,bh,base,mort){g.fillStyle=mort;g.fillRect(x0,y0,w,h);for(let y=y0,r=0;y<y0+h;y+=bh,r++)for(let x=x0-(r%2)*bw/2;x<x0+w;x+=bw){const v=rnd()*16-8;g.fillStyle=`hsl(${base[0]+v*.3},${base[1]}%,${base[2]+v*.6}%)`;g.fillRect(x+1,y+1,bw-2,bh-2)}}
function win(g,x,y,w,h,frame,dark){g.fillStyle=frame;g.fillRect(x-4,y-4,w+8,h+8);const gr=g.createLinearGradient(x,y,x+w*.6,y+h);gr.addColorStop(0,dark?'#24343f':'#6f8fa3');gr.addColorStop(.55,dark?'#1a252d':'#3d5566');gr.addColorStop(1,dark?'#33495a':'#8fa9b9');g.fillStyle=gr;g.fillRect(x,y,w,h);
g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(x+w*.1,y+h);g.lineTo(x+w*.45,y);g.lineTo(x+w*.6,y);g.lineTo(x+w*.25,y+h);g.fill();g.fillStyle=frame;g.fillRect(x+w/2-2,y,4,h)}
const FAC=[
(g,w,h)=>{g.fillStyle='#e3ddcf';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=12){g.fillStyle='rgba(0,0,0,.07)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+4,0,2,h)}win(g,70,62,116,92,'#c9ccce');g.fillStyle='#9aa0a4';g.fillRect(0,h-14,w,14)},
(g,w,h)=>{brick(g,0,0,w,h,32,11,[38,48,62],'#ddd0b4');win(g,62,48,132,118,'#f1ede4');g.fillStyle='#d8d2c4';g.fillRect(54,168,148,10);g.fillRect(54,36,148,10)},
(g,w,h)=>{g.fillStyle='#d6c9ad';g.fillRect(0,0,w,h);g.strokeStyle='rgba(90,70,40,.22)';g.lineWidth=2;for(let y=0;y<h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/32%2)*40;x<w;x+=80){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}noise(g,w,h,900,.12,'80,60,30','255,250,235');win(g,48,40,160,150,'#5b4a3a',1);g.fillStyle='#c4b596';g.fillRect(40,194,176,12)},
(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#5f7d8f');gr.addColorStop(.5,'#2e4656');gr.addColorStop(1,'#7f9cad');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(20,h);g.lineTo(130,0);g.lineTo(170,0);g.lineTo(60,h);g.fill();g.fillStyle='#4b555d';g.fillRect(0,h-46,w,46);g.fillStyle='#9aa4ab';g.fillRect(0,0,w,5);g.fillRect(0,h-48,w,4);g.fillRect(0,0,5,h);g.fillRect(w/2-2,0,4,h-46)},
(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#26323a');gr.addColorStop(.6,'#111a20');gr.addColorStop(1,'#33434e');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.moveTo(40,h);g.lineTo(150,0);g.lineTo(185,0);g.lineTo(75,h);g.fill();g.fillStyle='#8c7550';g.fillRect(0,0,w,5);g.fillRect(0,0,5,h);g.fillRect(w/2-2,0,4,h);g.fillStyle='#1b2227';g.fillRect(0,h-40,w,40)},
(g,w,h)=>{g.fillStyle='#ece6d8';g.fillRect(0,0,w,h);noise(g,w,h,1200,.1,'120,100,70','255,255,255');g.strokeStyle='rgba(120,100,70,.18)';for(let y=0;y<h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}win(g,36,30,74,188,'#b8a27a',1);win(g,146,30,74,188,'#b8a27a',1);g.fillStyle='#d9d0bc';g.fillRect(118,0,20,h)}];
function textures(){
TX2.ground=ctex(512,512,(g,w,h)=>{g.fillStyle='#b8a982';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const x=rnd()*w,y=rnd()*h,r=10+rnd()*50;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rnd()<.45?'120,130,70':'160,140,100'},.35)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}noise(g,w,h,9000,.18,'90,75,50','235,225,200')},[90,90]);
TX2.lawn=ctex(256,256,(g,w,h)=>{g.fillStyle='#7a7f4c';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=`hsl(${58+rnd()*24},${18+rnd()*16}%,${28+rnd()*18}%)`;g.fillRect(rnd()*w,rnd()*h,1,2+rnd()*2)}for(let i=0;i<14;i++){const x=rnd()*w,y=rnd()*h,r=14+rnd()*40,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(170,150,100,.45)');gr.addColorStop(1,'rgba(170,150,100,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}},[1,1]);
TX2.road=ctex(512,128,(g,w,h)=>{g.fillStyle='#3b3e41';g.fillRect(0,0,w,h);noise(g,w,h,5000,.12,'0,0,0','200,200,200');g.fillStyle='rgba(30,30,30,.25)';g.fillRect(0,h*.28,w,10);g.fillRect(0,h*.62,w,10);g.fillStyle='#e8e6df';for(let x=0;x<w;x+=80)g.fillRect(x+10,h/2-2,44,4);g.fillStyle='#d9d4c4';g.fillRect(0,7,w,3);g.fillRect(0,h-10,w,3)},[18,1]);
TX2.pave=ctex(256,256,(g,w,h)=>{g.fillStyle='#bdb9b0';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=64){const v=rnd()*14-7;g.fillStyle=`hsl(40,6%,${70+v}%)`;g.fillRect(x+(y/32%2)*32+1,y+1,62,30)}noise(g,w,h,2000,.1,'0,0,0','255,255,255')},[1,1]);
TX2.conc=ctex(256,256,(g,w,h)=>{g.fillStyle='#a9a7a0';g.fillRect(0,0,w,h);noise(g,w,h,6000,.14,'60,60,60','230,230,225');g.strokeStyle='rgba(0,0,0,.08)';g.strokeRect(0,0,w,h)},[1,1]);
TX2.brickY=ctex(256,256,(g,w,h)=>brick(g,0,0,w,h,32,11,[38,48,62],'#ddd0b4'),[1,1]);
TX2.metal=ctex(128,128,(g,w,h)=>{g.fillStyle='#b9c0c4';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,0,4,h);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+6,0,3,h)}noise(g,w,h,600,.08,'0,0,0','255,255,255')},[1,1]);
TX2.bark=ctex(128,512,(g,w,h)=>{g.fillStyle='#5c4a36';g.fillRect(0,0,w,h);const rows=22,rh=h/rows;for(let r=0;r<rows;r++)for(let k=-1;k<5;k++){const x=k*32+(r%2)*16,y=r*rh;const gr=g.createLinearGradient(0,y,0,y+rh);gr.addColorStop(0,`hsl(32,${18+rnd()*8}%,${46+rnd()*10}%)`);gr.addColorStop(.75,`hsl(30,${20+rnd()*8}%,${30+rnd()*8}%)`);gr.addColorStop(1,'#2a2017');g.fillStyle=gr;g.beginPath();g.moveTo(x,y+rh*.15);g.lineTo(x+15,y+rh*.55);g.lineTo(x,y+rh*1.05);g.lineTo(x-15,y+rh*.55);g.fill();g.strokeStyle='rgba(30,22,14,.6)';g.lineWidth=1.5;g.stroke()}for(let i=0;i<1500;i++){g.fillStyle=`rgba(${rnd()<.5?'40,30,20':'200,180,150'},.15)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*3)}},[2,1]);
TX2.barkE=ctex(64,256,(g,w,h)=>{g.fillStyle='#cfc8b8';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(${rnd()<.5?'140,120,95':'235,230,220'},.45)`;g.fillRect(rnd()*w,rnd()*h,4+rnd()*20,6+rnd()*40)}for(let i=0;i<400;i++){g.fillStyle='rgba(60,50,40,.25)';g.fillRect(rnd()*w,rnd()*h,1,2+rnd()*5)}},[1,2]);
TX2.leafT=ctex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<420;i++){const a=rnd()*6.3,r=Math.sqrt(rnd())*110,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;g.fillStyle=`hsl(${84+rnd()*28},${22+rnd()*18}%,${20+rnd()*20}%)`;g.beginPath();g.ellipse(x,y,9,3.2,rnd()*3.2,0,7);g.fill()}});
TX2.pine=ctex(128,128,(g,w,h)=>{g.fillStyle='#24361f';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){g.strokeStyle=`hsl(${100+rnd()*30},${25+rnd()*15}%,${12+rnd()*18}%)`;g.lineWidth=1;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*6,y+4+rnd()*5);g.stroke()}},[3,2]);
TX2.dates=ctex(64,64,(g,w,h)=>{g.fillStyle='#8a4a14';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const x=rnd()*w,y=rnd()*h;const gr=g.createRadialGradient(x-1,y-1,0,x,y,5);gr.addColorStop(0,'#f0b04a');gr.addColorStop(.6,'#c8701c');gr.addColorStop(1,'rgba(90,40,10,.9)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,3.5,5,0,0,7);g.fill()}},[2,2]);
TX2.frond=ctex(512,128,(g,w,h)=>{g.clearRect(0,0,w,h);const m=h/2;g.strokeStyle='#a89a62';g.lineWidth=4;g.beginPath();g.moveTo(0,m);g.lineTo(w,m);g.stroke();for(let x=8;x<w*.14;x+=9){g.strokeStyle='#7a6d44';g.lineWidth=1.5;g.beginPath();g.moveTo(x,m);g.lineTo(x+5,m-7);g.moveTo(x,m);g.lineTo(x+5,m+7);g.stroke()}
for(let x=w*.12;x<w-3;x+=5.6){const u=x/w,L=(Math.sin(Math.min(1,(u-.1)/.9)*Math.PI*.92+.12))*58+4;for(const sgn of[-1,1]){g.strokeStyle=`hsl(${74+rnd()*16},${16+rnd()*14}%,${30+rnd()*16}%)`;g.lineWidth=1.7;g.beginPath();g.moveTo(x,m);g.lineTo(x+L*.7,m+sgn*L*.75);g.stroke()}}});
TX2.leaf=ctex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<120;i++){const x=20+rnd()*88,y=10+rnd()*100;g.fillStyle=`hsl(${95+rnd()*25},${28+rnd()*20}%,${22+rnd()*16}%)`;g.beginPath();g.ellipse(x,y,7,3.5,rnd()*3,0,7);g.fill()}});
TX2.fence=ctex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(170,175,178,.95)';g.lineWidth=2;for(let i=-64;i<128;i+=12){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.moveTo(i+64,0);g.lineTo(i,64);g.stroke()}},[1,1]);
TX2.board=ctex(256,128,(g,w,h)=>{g.fillStyle='#f6f6f3';g.fillRect(0,0,w,h);g.strokeStyle='#2f5f8f';g.lineWidth=3;g.beginPath();g.moveTo(20,100);g.lineTo(70,74);g.lineTo(120,82);g.lineTo(180,40);g.lineTo(235,30);g.stroke();g.fillStyle='#555';for(let i=0;i<4;i++)g.fillRect(20,18+i*12,60+rnd()*40,4)});
TX2.books=ctex(256,64,(g,w,h)=>{g.fillStyle='#4a3a2a';g.fillRect(0,0,w,h);for(let x=2;x<w-6;){const bw=6+rnd()*8;g.fillStyle=`hsl(${rnd()*360},${25+rnd()*20}%,${25+rnd()*25}%)`;g.fillRect(x,6+rnd()*8,bw,h-8);x+=bw+1}});
TX2.res=ctex(256,256,(g,w,h)=>{g.fillStyle='#d9ccb0';g.fillRect(0,0,w,h);noise(g,w,h,1500,.1,'80,60,30','255,255,255');win(g,40,50,70,90,'#efe9dc');win(g,146,50,70,90,'#efe9dc');g.fillStyle='#8d8f8c';g.fillRect(30,150,196,8);for(let x=34;x<222;x+=8)g.fillRect(x,120,3,30);g.fillRect(30,118,196,4)});
TX2.resL=ctex(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#ffd9a0';g.fillRect(40,50,70,90);g.fillStyle='#6b4a2a';g.fillRect(146,50,70,90)});
TX2.siteB=ctex(256,256,(g,w,h)=>{brick(g,0,0,w,h,32,11,[36,45,58],'#cfc2a6');g.fillStyle='#2a2622';g.fillRect(60,50,136,110);g.fillStyle='#a5a39c';g.fillRect(0,h-26,w,26)},[1,1]);
TX2.flag=ctex(240,160,(g,w,h)=>{g.fillStyle='#ce1126';g.fillRect(0,0,w,h/3);g.fillStyle='#fff';g.fillRect(0,h/3,w,h/3);g.fillStyle='#111';g.fillRect(0,2*h/3,w,h/3);g.fillStyle='#007a3d';g.font='700 34px Cairo, Tahoma';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText('الله أكبر',w/2,h/2+2)});
/* v154 (owner: «ألوان الشركة مو واقعية»): facades drawn at 512 px (sharper) and weathered like real Iraqi buildings — dust settling at the bottom, rain/AC streaks under the windows, sun-faded patches */
FAC.forEach((f,i)=>TX2['f'+i]=ctex(512,512,(g,w,h)=>{g.save();g.scale(w/256,h/256);f(g,256,256);g.restore();facWeather(g,w,h,i>=3&&i<=4?.35:1)},[1,1]))}
function facWeather(g,w,h,k){let gr=g.createLinearGradient(0,h*.72,0,h);gr.addColorStop(0,'rgba(120,98,66,0)');gr.addColorStop(1,`rgba(120,98,66,${.32*k})`);g.fillStyle=gr;g.fillRect(0,h*.72,w,h*.28);
for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h*.7,L=40+rnd()*140,sw=2+rnd()*6;gr=g.createLinearGradient(0,y,0,y+L);gr.addColorStop(0,`rgba(70,58,42,${(.1+rnd()*.12)*k})`);gr.addColorStop(1,'rgba(70,58,42,0)');g.fillStyle=gr;g.fillRect(x,y,sw,L)}
for(let i=0;i<10;i++){const x=rnd()*w,y=rnd()*h,r=40+rnd()*90;gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rnd()<.5?'255,246,225':'150,128,92'},${.1*k})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
noise(g,w,h,6000,.08*k,'80,66,48','255,250,238')}

/* ---- sky ---- */
const SKY={top:new T.Color('#3a77c4'),hor:new T.Color('#d3dee8'),rtop:new T.Color('#69737a'),rhor:new T.Color('#a9b0b3')};
function mkSky(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:SKY.top.clone()},hor:{value:SKY.hor.clone()},sun:{value:new T.Vector3(.45,.62,.55).normalize()},sk:{value:1}},
vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform vec3 top;uniform vec3 hor;uniform vec3 sun;uniform float sk;varying vec3 vP;void main(){float h=max(vP.y,0.);vec3 c=mix(hor,top,pow(h,.5));float s=max(dot(vP,sun),0.);c+=sk*vec3(1.,.93,.8)*(pow(s,900.)*1.6+pow(s,12.)*.22);if(vP.y<0.)c=hor;gl_FragColor=vec4(c,1.);}'});
const s=new T.Mesh(new T.SphereGeometry(900,32,16),m);s.renderOrder=-1;return s}

/* ---- people (real proportions, metres) ---- */
const PG={},HITM=new T.MeshBasicMaterial({visible:false});
/* sculpt a sphere into a human head: jaw, chin, brow, nose, eye sockets, cheekbones (works in head-local units, r≈.112) */
function sculpt(geo){const p=geo.attributes.position,v=new T.Vector3(),R0=.112,b=(x,c,w)=>Math.exp(-((x-c)*(x-c))/(w*w));
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const L=v.length(),n=v.clone().divideScalar(L),x=n.x,y=n.y,z=n.z;let s=1;
if(y<0)s*=1-.2*Math.pow(-y,1.6)*(1-.4*Math.max(0,z));if(z<0)s*=1+.07*(-z)*(1-Math.abs(y));v.multiplyScalar(s);
const fz=Math.max(0,z);let d=0;
d+=.012*b(y,.26,.09)*b(x,0,.42)*fz;
d+=.026*b(x,0,.075)*b(y,-.1,.2)*Math.pow(fz,4)+.012*b(x,0,.11)*b(y,-.28,.07)*fz;
d-=.009*(b(x,-.34,.14)+b(x,.34,.14))*b(y,.1,.09)*fz;
d+=.006*(b(x,-.55,.15)+b(x,.55,.15))*b(y,-.08,.12)*fz;
d+=.012*b(y,-.78,.14)*b(x,0,.3)*fz;
d+=.004*b(y,-.48,.06)*b(x,0,.25)*fz;
v.addScaledVector(n,d*L/R0);p.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo}
/* v12 body: lathe-shaped torso, tapered limbs, hands, belt, fabric weave */
const LG=(pts,seg=24)=>{if(pts[0][1]>pts[pts.length-1][1])pts=pts.slice().reverse();const g=new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg);g.computeVertexNormals();return g};
/* v101 khimar: one cloth from the hood down over the shoulders, chest-length in front, longer at the back, short at the arms, with soft folds */
function khimGeo(){const pr=[[.06,.03],[.072,0],[.1,-.03],[.15,-.06],[.2,-.09],[.232,-.13],[.246,-.18],[.25,-.24],[.246,-.3],[.24,-.37],[.236,-.44],[.232,-.52],[.23,-.56]];const g=LG(pr,72),p=g.attributes.position;
for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const th=Math.atan2(x,z),c=Math.cos(th),hem=c>=0?-.3+(-.42+.3)*c*c:-.3+(-.55+.3)*c*c;if(y<hem)y=hem;const f=Math.max(0,Math.min(1,(-.12-y)/.35)),k=1+.045*f*Math.sin(th*9+Math.sin(th*2.3)*1.3)+.03*f*Math.sin(th*17+1.7)+.04*f*f;p.setXYZ(i,x*k,y,z*k)}g.computeVertexNormals();return g}
function pleat(geo,n,a,y0){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.01)continue;const th=Math.atan2(z,x),k=1+a*Math.sin(th*n+Math.sin(th*3)*.8)*Math.max(0,(y0-y)/y0);p.setX(i,x*k);p.setZ(i,z*k)}geo.computeVertexNormals();return geo}
function wideSh(geo,w){const p=geo.attributes.position,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};for(let i=0;i<p.count;i++){const y=p.getY(i),k=ss(1.22,1.4,y)*(1-ss(1.47,1.53,y));p.setX(i,p.getX(i)*(1+w*k))}geo.computeVertexNormals();return geo}
function hijGeo(){const g=new T.SphereGeometry(.127,72,48,0,Math.PI*2,0,Math.PI*.9),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();if(n.z<=0)continue;const az=Math.atan2(n.x,n.z),el=Math.asin(n.y),e=Math.sqrt((az/.62)**2+((el+.24)/.62)**2);if(e>=1.08)continue;const t=Math.max(0,Math.min(1,(e-.8)/.28)),k=.5+.5*t*t*(3-2*t);v.multiplyScalar(k);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
const VP=[[.172,.99],[.168,1.08],[.178,1.16],[.192,1.26],[.2,1.34],[.2,1.405],[.185,1.445]],vr=y=>{for(let i=1;i<VP.length;i++)if(y<=VP[i][1]){const a=VP[i-1],b=VP[i],t=(y-a[1])/(b[1]-a[1]);return a[0]+(b[0]-a[0])*t}return VP[VP.length-1][0]},vband=y=>wideSh(LG([[vr(y-.018)+.003,y-.018],[vr(y)+.003,y],[vr(y+.018)+.003,y+.018]],28),.03);
/* v20 (owner: «الاجسام صير طبيعية»): chest/back/waist shaping of the lathe torso */
function torsoShape(geo){const p=geo.attributes.position,b=(v,c,w)=>Math.exp(-Math.pow((v-c)/w,2));for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=Math.hypot(x,z);if(r<.02)continue;const fz=z/r,fx=Math.abs(x)/r;
z+=(fz>0?.04*b(y,1.3,.08)*Math.pow(fz,1.5)*(1-.5*b(x,0,.035)):-.028*b(y,1.32,.09)*Math.pow(-fz,1.2))-.012*b(y,1.05,.06)*fz*(fz>0?1:.3);
x*=1-.05*b(y,1.1,.07)*fx;{const q=Math.max(0,Math.min(1,(y-1.36)/.14)),qq=q*q*(3-2*q);z*=1-.3*qq*(1-.6*b(x,0,.05));x*=1-.02*qq*Math.pow(fx,2);}if(y>1.36){const rr=Math.max(0,Math.min(1,(r-.07)/.13));y-=.012*rr*rr*Math.pow(fx,1.3)*Math.min(1,(y-1.36)/.08)}p.setXYZ(i,x,y,z)}geo.computeVertexNormals();return geo}
/* v86 طيّات الملابس: profile resampled densely then radial wrinkles (once, shared geometries) */
function dense(pts,n){if(pts[0][1]>pts[pts.length-1][1])pts=pts.slice().reverse();const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T0=L[L.length-1],o=[];let k=1;for(let i=0;i<n;i++){const d=T0*i/(n-1);while(k<pts.length-1&&L[k]<d)k++;const a=pts[k-1],b=pts[k],u=(d-L[k-1])/((L[k]-L[k-1])||1);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}return o}
function wrink(geo,f){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.012)continue;const th=Math.atan2(x,z),d=f(y,th,r);p.setX(i,x*(1+d/r));p.setZ(i,z*(1+d/r))}geo.computeVertexNormals();return geo}
const FB=(v,c,w)=>Math.exp(-Math.pow((v-c)/w,2)),FN=(th,y,a)=>.55+.45*Math.sin(th*2.3+y*17+a)*Math.sin(th*1.3-y*9+a*2);
function bodyGeo(){PG.vest2=torsoShape(wideSh(LG(VP,28),.03));PG.vb0=vband(1.06);PG.vb1=vband(1.3);Object.assign(PG,{
 shirt:torsoShape(wideSh(wrink(LG(dense([[.001,1.492],[.06,1.49],[.11,1.481],[.155,1.468],[.182,1.452],[.195,1.425],[.196,1.39],[.191,1.34],[.184,1.26],[.17,1.16],[.158,1.08],[.159,1.0],[.163,.965],[.12,.958],[.001,.955]],64),40),(y,th,r)=>{if(y<.97||y>1.5)return 0;const bl=0.0154*FB(y,1.03,.035),hz=0.0062*Math.sin(y*150+th*1.5)*FB(y,1.07,.07)*FN(th,y,1),vt=0.0077*Math.sin(th*7+Math.sin(y*12)*1.2)*FB(y,1.13,.1)*FN(th,y,3),ax=0.0066*Math.sin(y*120)*FB(y,1.33,.04)*Math.pow(Math.abs(Math.sin(th)),6);return bl+hz+vt+ax}),.03)),collar2:new T.CylinderGeometry(.052,.062,.032,22,1,true),
 hips:(g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i);if(z<0)p.setZ(i,z*(1+.28*Math.exp(-Math.pow((y-.9)/.06,2))))}g.computeVertexNormals();return g})(LG([[.001,1.01],[.157,1.01],[.163,.98],[.169,.92],[.16,.865],[.12,.84],[.001,.83]],28)),
 neck2:LG([[.053,1.44],[.047,1.5],[.045,1.56],[.05,1.6]],14),
 belt:new T.CylinderGeometry(.165,.166,.036,24,1,true),buckle:new T.BoxGeometry(.045,.032,.01),
 upper2:wrink(LG(dense([[.001,.03],[.024,.027],[.039,.017],[.048,.004],[.052,-.05],[.047,-.14],[.042,-.24],[.04,-.29],[.001,-.3]],36),20),(y,th)=>y>-.12||y<-.29?0:0.0057*Math.sin(y*140+th*.8)*FB(y,-.235,.045)*FN(th,y,5)*(.6+.4*Math.cos(th))),
 fore2:LG([[.001,.02],[.04,.016],[.043,-.03],[.04,-.1],[.031,-.2],[.027,-.245],[.001,-.252]],16),
 fore2c:wrink(LG(dense([[.001,.02],[.04,.016],[.043,-.03],[.04,-.1],[.031,-.2],[.027,-.245],[.001,-.252]],32),20),(y,th)=>y>.01||y<-.245?0:0.0053*Math.sin(y*150+th)*FB(y,-.02,.04)*FN(th,y,7)+0.0035*Math.sin(y*170)*FB(y,-.2,.025)),
 cuff:new T.CylinderGeometry(.031,.03,.03,14),palm:rbg(.03,.09,.085,.013),thumb:new T.CapsuleGeometry(.011,.035,3,8),
 thigh2:wrink(LG(dense([[.001,.045],[.07,.035],[.082,-.03],[.077,-.15],[.064,-.32],[.053,-.43],[.045,-.47],[.001,-.485]],44),24),(y,th)=>y>.03||y<-.475?0:0.0070*Math.sin(y*90+th*2)*FB(y,-.02,.05)*Math.max(0,Math.cos(th))*FN(th,y,9)+0.0062*Math.sin(y*130+th)*FB(y,-.42,.04)*Math.max(.2,-Math.cos(th))),
 shin2:wrink(LG(dense([[.001,.04],[.047,.03],[.053,-.04],[.057,-.12],[.05,-.26],[.046,-.38],[.049,-.43],[.051,-.448],[.001,-.452]],44),24),(y,th)=>y>.03||y<-.445?0:0.0075*Math.sin(y*120+th*1.4)*FB(y,-.39,.045)*FN(th,y,11)+0.0048*Math.sin(y*110)*FB(y,0,.03)*Math.max(0,-Math.cos(th))+0.0026*Math.sin(th*3+y*6)*FB(y,-.2,.12)),
 shoe2:(()=>{const g=new T.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI/2);g.scale(.054,.078,.14);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z>0)p.setY(i,p.getY(i)*(1-.45*Math.pow(z/.14,1.6)))}g.computeVertexNormals();return g})(),sole:rbg(.108,.02,.285,.009),delt:new T.SphereGeometry(.057,18,12),knee:new T.SphereGeometry(.05,16,10),elb:new T.SphereGeometry(.04,14,10),hand2:(()=>{const g=new T.CapsuleGeometry(.03,.055,6,12);g.scale(.62,1,1.3);return g})(),
 skirt:pleat(pleat(LG(dense([[.15,1.0],[.168,.94],[.19,.8],[.22,.55],[.25,.3],[.275,.06],[.28,.03]],24),64),9,.05,1),17,.018,1),
 tunic:pleat(LG([[.165,1.0],[.172,.95],[.185,.86],[.19,.82]],40),11,.02,1),
 hij2:hijGeo(),khim:khimGeo(),drape2:pleat(LG([[.062,.02],[.076,-.015],[.12,-.035],[.185,-.06],[.222,-.09],[.24,-.125],[.246,-.175],[.248,-.235],[.249,-.285]],56),12,.014,.1)})}
const FAB={};function fab(k){if(FAB[k])return FAB[k];const tx=ctex(256,256,(g,w,h)=>{g.fillStyle='#f3f3f3';g.fillRect(0,0,w,h);const st=k=='d'?3:2;for(let y=0;y<h;y+=st){g.fillStyle=`rgba(0,0,0,${.05+Math.random()*.06})`;g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=st){g.fillStyle=`rgba(255,255,255,${.05+Math.random()*.06})`;g.fillRect(x,0,1,h)}
for(let i=0;i<12;i++){const x=Math.random()*w,q=g.createLinearGradient(x-10,0,x+10,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,`rgba(0,0,0,${k=='w'?.015:.03})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-10,0,20,h)}},k=='d'?[3,2]:[5,3]);return FAB[k]={map:tx,nm:nmapOf(tx,k=='d'?3.5:2.2)}}
const HJM={};const CMC={};function cloth(c,k='c',o){const key=c+k+(o?JSON.stringify(o):'');if(CMC[key])return CMC[key];const f=fab(k);return CMC[key]=new T.MeshStandardMaterial(Object.assign({color:c,map:f.map,normalMap:f.nm,normalScale:new T.Vector2(.7,.7),roughness:k=='w'?.62:k=='d'?.9:.82},o||{}))}
function pGeo(){bodyGeo();Object.assign(PG,{brk:rbg(.11,.065,.23,.01),bag:rbg(.42,.13,.3,.05),bagS:new T.BoxGeometry(.2,.06,.005),tray:rbg(.62,.2,.78,.05),wwh:new T.TorusGeometry(.15,.05,8,18),hdl:new T.CylinderGeometry(.018,.018,.85,6),thigh:new T.CapsuleGeometry(.068,.32,4,10),shin:new T.CapsuleGeometry(.054,.34,4,10),foot:rbg(.1,.07,.25,.03),pelvis:new T.SphereGeometry(.16,16,10),
torso:new T.CylinderGeometry(.19,.155,.52,18),shoulder:new T.SphereGeometry(.075,12,8),neck:new T.CylinderGeometry(.048,.052,.11,10),head:new T.SphereGeometry(.112,40,30),
hair:(new T.SphereGeometry(.1165,40,16,0,Math.PI*2,0,Math.PI*.5)),upper:new T.CapsuleGeometry(.047,.22,4,8),fore:new T.CapsuleGeometry(.04,.2,4,8),hand:new T.SphereGeometry(.043,10,8),
vest:new T.CylinderGeometry(.2,.168,.42,18,1,true),stripe:new T.CylinderGeometry(.203,.19,.035,18,1,true),helm:new T.SphereGeometry(.135,18,10,0,Math.PI*2,0,Math.PI/2),brim:new T.CylinderGeometry(.165,.165,.018,20),
hij:new T.SphereGeometry(.127,20,14,Math.PI/2+.85,Math.PI*2-1.7,0,Math.PI*.72),drape:new T.CylinderGeometry(.1,.24,.26,20,1,true),dress:new T.CylinderGeometry(.18,.3,.95,20,1,true),
tie:new T.BoxGeometry(.055,.3,.012),collar:new T.CircleGeometry(.08,3),nose:new T.ConeGeometry(.018,.045,6),cap:new T.SphereGeometry(.12,16,8,0,Math.PI*2,0,Math.PI*.42),peak:new T.CylinderGeometry(.09,.09,.015,16,1,false,0,Math.PI),
hit:new T.CylinderGeometry(.55,.55,1.9,8),face:new T.SphereGeometry(.1126,40,32,Math.PI/2-.95,1.9,Math.PI*.28,Math.PI*.55),ear:new T.SphereGeometry(.028,12,10),lap:new T.BoxGeometry(.05,.27,.014),pflap:new T.BoxGeometry(.09,.03,.012),knot:new T.CylinderGeometry(.02,.013,.04,8),btn:new T.CylinderGeometry(.008,.008,.006,10),lens:new T.TorusGeometry(.019,.0028,6,20),load:rbg(.42,.24,.3,.02)});Object.values(PG).forEach(g=>g.shared=true)}
const SKIN=['#c99a74','#b8875f','#d8ad86','#a8764f','#c48e63'];
/* ---- v10: painted realistic faces (eyes, brows, nose, lips, moustache/beard) ---- */
const FTX={};
function faceTex(o){const sk=o.skin||SKIN[0],hr=o.hair||'#1d1712',k=[sk,hr,o.fem?1:0,o.must||0,o.beard||0,o.eye||0].join();if(FTX[k])return FTX[k];
/* v13: friendly cartoon face (owner: the realistic face looked scary) */
const W=256,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle=sk;g.fillRect(0,0,W,H);
const rg=(x,y,r,col,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
g.translate(128,122);g.scale(1.4,1.45);g.translate(-128,-122);rg(128,60,80,'255,245,232',.18);[86,170].forEach(x=>rg(x,134,24,'235,110,100',o.fem?.32:.2));
const ey=100,iris=['92,58,34','64,42,26','110,80,44','70,96,70'][o.eye||0];
[-1,1].forEach(s=>{const x=128+s*34;
g.fillStyle='#fff';g.beginPath();g.ellipse(x,ey,13,15,0,0,7);g.fill();
g.fillStyle=`rgb(${iris})`;g.beginPath();g.arc(x,ey+2,9.5,0,7);g.fill();
g.fillStyle='#1a120c';g.beginPath();g.arc(x,ey+2,5.2,0,7);g.fill();
g.fillStyle='#fff';g.beginPath();g.arc(x+3.5,ey-2.5,3.2,0,7);g.fill();g.beginPath();g.arc(x-3,ey+5,1.4,0,7);g.fill();
g.strokeStyle='#2a1a12';g.lineCap='round';g.lineWidth=3.2;g.beginPath();g.ellipse(x,ey+1,13.5,15.5,0,Math.PI*1.1,Math.PI*1.9);g.stroke();
if(o.fem){g.lineWidth=2.2;[[-1,-.2],[0,-.6]].forEach(([d,q])=>{g.beginPath();g.moveTo(x+s*(9+d*3),ey-12+d*-2);g.lineTo(x+s*(14+d*3),ey-17+d*-1);g.stroke()})}
g.strokeStyle=hr;g.lineWidth=o.fem?3.4:5;g.beginPath();g.moveTo(x-s*12,ey-21);g.quadraticCurveTo(x+s*2,ey-(o.fem?28:27),x+s*15,ey-21);g.stroke()});
g.strokeStyle='rgba(120,60,40,.35)';g.lineWidth=2.4;g.beginPath();g.moveTo(122,130);g.quadraticCurveTo(128,135,134,130);g.stroke();
const my=150;
if(o.beard){g.fillStyle=hr;g.globalAlpha=.85;g.beginPath();g.moveTo(80,120);g.quadraticCurveTo(80,196,128,200);g.quadraticCurveTo(176,196,176,120);g.lineTo(168,120);g.quadraticCurveTo(166,140,150,141);g.lineTo(106,141);g.quadraticCurveTo(90,140,88,120);g.closePath();g.fill();g.globalAlpha=1}
if(o.must||o.beard){g.fillStyle=hr;g.beginPath();g.moveTo(106,my-2);g.quadraticCurveTo(116,my-13,128,my-9);g.quadraticCurveTo(140,my-13,150,my-2);g.quadraticCurveTo(140,my-6,128,my-5);g.quadraticCurveTo(116,my-6,106,my-2);g.fill()}
g.fillStyle='#7a2e26';g.beginPath();g.moveTo(110,my+1);g.quadraticCurveTo(128,my+22,146,my+1);g.quadraticCurveTo(128,my+7,110,my+1);g.fill();
g.fillStyle='#fff';g.beginPath();g.moveTo(113,my+2.5);g.quadraticCurveTo(128,my+8,143,my+2.5);g.lineTo(141,my+6);g.quadraticCurveTo(128,my+10,115,my+6);g.fill();
g.fillStyle='#e0787a';g.beginPath();g.ellipse(128,my+14,7,3,0,0,7);g.fill();
const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=16;return FTX[k]=x}
/* ---- v10: real scanned human head (Lee Perry-Smith scan, CC BY 3.0, from the three.js examples) ---- */
const ALLJ=[];const HEAD={geo:null,map:null,nm:null,M:{}};const HB='vendor/head/';
function headLoad(){if(!T.GLTFLoader)return;const L=new T.TextureLoader();Promise.all([new T.GLTFLoader().loadAsync(HB+'LeePerrySmith.glb'),L.loadAsync(HB+'Map-COL.jpg'),L.loadAsync(HB+'Infinite-Level_02_Tangent_SmoothUV.jpg')]).then(([gl,map,nm])=>{let m;gl.scene.traverse(o=>{if(o.isMesh&&!m)m=o});if(!m)return;
const src=m.geometry,p=src.attributes.position,ix=src.index.array,keep=[];for(let i=0;i<ix.length;i+=3){if(p.getY(ix[i])>-1.75&&p.getY(ix[i+1])>-1.75&&p.getY(ix[i+2])>-1.75)keep.push(ix[i],ix[i+1],ix[i+2])}
const geo=src.clone();geo.setIndex(keep);geo.computeBoundingSphere();geo.shared=true;map.encoding=T.sRGBEncoding;map.anisotropy=16;
/* v98 hair: smooth per-vertex weight (soft hairline), shell pushed out along the normal (thick on top, 0 at the edge) + same area painted on the scalp texture */
const sst=(a,b,v)=>{const q=Math.max(0,Math.min(1,(v-a)/(b-a)));return q*q*(3-2*q)},hwF=(x,y,z)=>{const ax=Math.abs(x),front=2.9-.45*sst(.45,1.3,ax),side=ax>1.25?1.95+.25*sst(.15,-.35,z):9,back=.7,tb=sst(.35,-.75,z),lim=Math.min(front*(1-tb)+back*tb,side);let w=sst(lim-.04,lim+.2,y);if(ax>1.45&&y<2.4&&y>.9&&z<.35&&z>-.85)w*=sst(1.45,1.25,ax)+sst(2.25,2.45,y);return Math.min(1,w)};
const N0=src.attributes.normal,HW=new Float32Array(p.count);for(let v=0;v<p.count;v++)HW[v]=hwF(p.getX(v),p.getY(v),p.getZ(v));HEAD.hw=HW;
const hk=[];for(let i=0;i<keep.length;i+=3)if(HW[keep[i]]>.02||HW[keep[i+1]]>.02||HW[keep[i+2]]>.02)hk.push(keep[i],keep[i+1],keep[i+2]);
const hg=src.clone();const hp=hg.attributes.position.clone();for(let v=0;v<hp.count;v++){const y=hp.getY(v),th=HW[v]*HW[v]*(.035+.13*sst(1.9,3.6,y));hp.setXYZ(v,hp.getX(v)+N0.getX(v)*th,y+N0.getY(v)*th,hp.getZ(v)+N0.getZ(v)*th)}hg.setAttribute('position',hp);hg.setIndex(hk);hg.computeVertexNormals();hg.computeBoundingSphere();hg.shared=true;HEAD.hair=hg;
HEAD.img=map.image;HEAD.geo=geo;HEAD.fgeo=femGeo(geo);HEAD.map=map;HEAD.nm=nm;ALLJ.forEach(scanify)}).catch(e=>console.warn('head',e))}
function headMat(j){const k=[j.skin,j.beard,j.must,j.hairC,j.fem?1:0,j.eye].join();if(HEAD.M[k])return HEAD.M[k];let map=HEAD.map;
if(HEAD.img){const im=HEAD.img,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);g.globalCompositeOperation='multiply';g.fillStyle='#'+new T.Color(j.skin).lerp(new T.Color('#ffffff'),.45).getHexString();g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';const base=document.createElement('canvas');base.width=c.width;base.height=c.height;base.getContext('2d').drawImage(c,0,0);if(j.fem)femPaint(g,c.width,c.height,j,base);else{hairPaint(g,c.width,c.height,j.hairC);beardPaint(g,c.width,c.height,j);const s=c.width/1024;g.save();g.beginPath();g.ellipse(512*s,479*s,52*s,16*s,0,0,7);g.clip();g.drawImage(base,0,0);g.restore()}eyes3D(g,c.width/1024,j,j.fem);map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.anisotropy=16}
const tint=HEAD.img?new T.Color('#ffffff'):new T.Color(j.skin).lerp(new T.Color('#ffffff'),.45);return HEAD.M[k]=new T.MeshStandardMaterial({map,normalMap:HEAD.nm,normalScale:j.fem?new T.Vector2(.45,.45):new T.Vector2(1,1),color:tint,roughness:j.fem?.48:.52})}
/* eyes painted in the head's own 3D space: every texel of the eye area is mapped back onto the scan, so the eye stays round whatever the UV stretch */
function eyeTris(){if(HEAD.et)return HEAD.et;const g=HEAD.geo,p=g.attributes.position,uv=g.attributes.uv,ix=g.index.array,out=[];
for(let i=0;i<ix.length;i+=3){const t=[];let ok=true;for(let q=0;q<3;q++){const v=ix[i+q],u=uv.getX(v)*1024,w=(1-uv.getY(v))*1024;if(u<370||u>680||w<235||w>340)ok=false;t.push(u,w,p.getX(v),p.getY(v),p.getZ(v))}if(ok)out.push(t)}return HEAD.et=out}
const EYES=[{cx:-.79,o:1},{cx:.55,o:-1}];
function eyeShade(X,Y,j,fem){const IR=[[58,36,20],[40,26,16],[86,58,30],[62,60,38]][j.eye||0];for(const e of EYES){const a=.34,nx=(X-e.cx)/a;if(Math.abs(nx)>1.2)continue;const cy=1.755,t=nx*e.o,k=Math.max(0,1-nx*nx),top=cy+(fem?.112:.108)*Math.pow(k,.75)+.012*t,bot=cy-(fem?.08:.072)*Math.pow(k,.9)+.008*t;
if(Math.abs(nx)<1&&Y<top&&Y>bot){const ix=e.cx+e.o*.012,iy=cy+.012,d=Math.hypot(X-ix,Y-iy),R=.128;let c;
if(d<R){const f=d/R;c=f<.42?[8,6,5]:IR.map(v=>v*(f>.82?.45:1-.25*f+.12*Math.sin(Math.atan2(Y-iy,X-ix)*14)));if(Math.hypot(X-ix-.04,Y-iy-.045)<.022)c=[250,250,250]}
else{const m=Math.pow(Math.abs(nx),3);c=[239-50*m,230-60*m,220-66*m];if(t>.75)c=[c[0],c[1]-25*(t-.75)*4,c[2]-22*(t-.75)*4]}
const sd=top-Y;if(sd<.045){const f=.45+.55*sd/.045;c=c.map(v=>v*f)}if(Y-bot<.012)c=c.map(v=>v*.85);return [c[0],c[1],c[2],1]}
if(Math.abs(nx)<1.06&&Y>=top&&Y-top<(fem?.03:.022)*(1+.4*Math.max(0,-t)))return [22,13,8,fem?.97:.9];
if(fem&&Math.abs(nx)<1&&Y>=top&&Y-top<.075&&((X*55)%1+1)%1<.4)return [30,18,10,.55*(1-(Y-top)/.075)];
if(Math.abs(nx)<1&&Y<=bot&&bot-Y<.014)return [95,55,42,.45];
if(Math.abs(nx)<1.1&&Y>top&&Y-top<.11)return [70,40,30,.10]}return null}
function eyes3D(g,S,j,fem){const x0=370*S|0,y0=235*S|0,w=(310*S)|0,h=(105*S)|0,id=g.getImageData(x0,y0,w,h),D=id.data;
for(const t of eyeTris()){const ax=t[0]*S-x0,ay=t[1]*S-y0,bx=t[5]*S-x0,by=t[6]*S-y0,cx=t[10]*S-x0,cy=t[11]*S-y0,den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<1e-9)continue;
for(let py=Math.max(0,Math.floor(Math.min(ay,by,cy)));py<=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));py++)for(let px=Math.max(0,Math.floor(Math.min(ax,bx,cx)));px<=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)));px++){const qx=px+.5,qy=py+.5,l1=((by-cy)*(qx-cx)+(cx-bx)*(qy-cy))/den,l2=((cy-ay)*(qx-cx)+(ax-cx)*(qy-cy))/den,l3=1-l1-l2;if(l1<-.01||l2<-.01||l3<-.01)continue;
const X=l1*t[2]+l2*t[7]+l3*t[12],Y=l1*t[3]+l2*t[8]+l3*t[13],c=eyeShade(X,Y,j,fem);if(!c)continue;const i=(py*w+px)*4,a=c[3];D[i]=D[i]*(1-a)+c[0]*a;D[i+1]=D[i+1]*(1-a)+c[1]*a;D[i+2]=D[i+2]*(1-a)+c[2]*a}}g.putImageData(id,x0,y0)}
function beardPaint(g,W,H,j){const S=W/1024,P=(x,y)=>[x*S,y*S],hr=j.hairC;
const hair=(cx,cy,rx,ry,n,a,len,skip)=>{g.strokeStyle=hr;g.lineWidth=1.3*S;for(let i=0;i<n;i++){const t=Math.random()*Math.PI*2,r=Math.sqrt(Math.random());const x=cx+Math.cos(t)*rx*r,y=cy+Math.sin(t)*ry*r;if(skip&&skip(x,y))continue;g.globalAlpha=a*(.6+Math.random()*.4);const [X,Y]=P(x,y);g.beginPath();g.moveTo(X,Y);g.lineTo(X+(x-512)*.015*S,Y+len*S);g.stroke()}g.globalAlpha=1};
const lips=(x,y)=>Math.abs(x-512)<58&&y>460&&y<500;
if(j.beard){g.save();g.filter=`blur(${10*S}px)`;g.fillStyle=hr;g.globalAlpha=.5;g.beginPath();const p=[[360,330],[372,470],[420,610],[512,690],[604,610],[652,470],[664,330],[636,330],[620,440],[578,505],[512,512],[446,505],[404,440],[388,330]];g.moveTo(...P(...p[0]));p.slice(1).forEach(q=>g.lineTo(...P(...q)));g.closePath();g.fill();g.restore();
hair(512,570,140,120,9000,.45,5,(x,y)=>lips(x,y)||y<455&&Math.abs(x-512)<110)}
if(j.must||j.beard){g.save();g.filter=`blur(${2.5*S}px)`;g.fillStyle=hr;g.globalAlpha=.88;g.beginPath();g.moveTo(...P(458,467));g.quadraticCurveTo(...P(468,438),...P(512,445));g.quadraticCurveTo(...P(556,438),...P(566,467));g.quadraticCurveTo(...P(540,457),...P(512,459));g.quadraticCurveTo(...P(484,457),...P(458,467));g.fill();g.restore();hair(512,452,50,9,1400,.6,6)}}
/* women: same real scan, softened to a woman's face (clean skin, thin brows, lashes, lips) */
function femPaint(g,W,H,j,im){const S=W/1024,P=(x,y)=>[x*S,y*S];const sk=g.getImageData(512*S|0,175*S|0,1,1).data,skc=`rgb(${sk[0]},${sk[1]},${sk[2]})`;
g.save();g.filter=`blur(${16*S}px)`;g.fillStyle=skc;g.globalAlpha=.94;g.beginPath();const p=[[330,330],[345,480],[400,620],[512,720],[624,620],[679,480],[694,330],[640,360],[600,430],[512,440],[424,430],[384,360]];g.moveTo(...P(...p[0]));p.slice(1).forEach(q=>g.lineTo(...P(...q)));g.closePath();g.fill();
[[440,262],[584,262]].forEach(([x,y])=>{g.beginPath();g.ellipse(...P(x,y),74*S,20*S,0,0,7);g.fill()});g.restore();
for(let i=0;i<5000;i++){g.fillStyle=`rgba(${Math.random()<.5?'120,70,55':'255,235,220'},.04)`;g.fillRect(Math.random()*W,(.2+Math.random()*.55)*H,2*S,2*S)}
{g.save();g.beginPath();g.ellipse(...P(512,479),56*S,19*S,0,0,7);g.clip();g.drawImage(im,0,0);g.fillStyle='rgba(185,70,85,.38)';g.fillRect(0,0,W,H);g.restore()}
[[420,405],[604,405]].forEach(([x,y])=>{const q=g.createRadialGradient(...P(x,y),2,...P(x,y),60*S);q.addColorStop(0,'rgba(225,120,115,.22)');q.addColorStop(1,'rgba(225,120,115,0)');g.fillStyle=q;g.fillRect(0,0,W,H)});
g.strokeStyle=j.hairC;g.lineCap='round';[[392,272,440,242,486,258],[632,272,584,242,538,258]].forEach(([a,b,c,d,e,f])=>{for(let k=0;k<3;k++){g.globalAlpha=.55;g.lineWidth=(5.5-k*1.5)*S;g.beginPath();g.moveTo(...P(a,b+k));g.quadraticCurveTo(...P(c,d+k),...P(e,f));g.stroke()}});g.globalAlpha=1}
function femGeo(src){const geo=src.clone(),p=geo.attributes.position.clone();geo.setAttribute('position',p);const b=(x,c,w)=>Math.exp(-((x-c)*(x-c))/(w*w));
for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=Math.max(0,Math.min(1,(z-.3)/1.5)),jw=Math.max(0,Math.min(1,(1-y)/2.2));
x*=1-.13*jw;z-=.14*jw*f*b(x,0,1.2);const nz=b(x,0,.55)*b(y,1.1,.75)*Math.max(0,z-1.8);z-=nz*.38;x*=1-.14*b(y,1.1,.7)*b(x,0,.6)*f;
z-=.11*b(y,2.15,.3)*f*b(x,0,1.3);z+=.05*b(y,.36,.18)*b(x,0,.5)*f;p.setXYZ(i,x*.95,y*.96,z*.96)}geo.computeVertexNormals();geo.computeBoundingSphere();geo.shared=true;return geo}
/* v98 hand: palm + 4 two-joint fingers + thumb, merged; palm faces the body (−s x), fingers curl in a little */
const HGC={};function handG(s){if(HGC[s])return HGC[s];const L=[],V=T.Vector3,up=new V(0,1,0);const cap=(r,a,b)=>{const d=new V().subVectors(b,a),l=d.length(),g=new T.CapsuleGeometry(r,Math.max(.001,l),3,8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));const m=new V().addVectors(a,b).multiplyScalar(.5);g.translate(m.x,m.y,m.z);L.push(g)};
const pm=rbg(.034,.072,.078,.015);pm.translate(0,.012,0);L.push(pm);const ln=[.044,.05,.047,.036],zs=[.027,.009,-.009,-.026];
for(let i=0;i<4;i++){const a=new V(-s*.002,-.022,zs[i]),k1=new V(-s*.012,-.022-ln[i]*.58,zs[i]*1.04),k2=new V(-s*.026,-.022-ln[i],zs[i]*1.06);cap(.0088-i*.0004,a,k1);cap(.0082-i*.0005,k1,k2)}
const t0=new V(-s*.008,.022,.036),t1=new V(-s*.018,-.008,.05),t2=new V(-s*.03,-.03,.052);cap(.011,t0,t1);cap(.0095,t1,t2);
const g=merge(L);g.shared=true;return HGC[s]=g}
function scanify(j){if(!HEAD.geo||!j||j.scan)return;const m=sh(new T.Mesh(j.fem?HEAD.fgeo:HEAD.geo,headMat(j)));m.scale.setScalar(.045);m.position.set(0,-.058,-.008);m.userData.pick=j.hs[0].userData.pick;m.receiveShadow=true;j.head.add(m);j.hs.forEach(x=>x.visible=false);j.scan=m;if(j.shD){j.shD.geometry=PG.drape2;j.shD.position.y=-.075;j.shD.scale.set(1.06,1,.8)}if(j.gls){j.gls[0].position.set(-.035,.022,.094);j.gls[1].position.set(.025,.022,.094);j.gls[2].position.set(-.005,.024,.1);j.gls[2].scale.x=.65;j.gls.forEach(l=>l.scale.multiplyScalar(.95))}if(j.fem&&j.hijM){j.hijM.geometry=PG.hij2;j.hijM.scale.set(.74,.99,.88);j.hijM.position.set(0,.004,-.012);j.drM.geometry=PG.khim;j.drM.position.y=-.075;j.drM.scale.set(.8,.56,.74)}if(j.hairM&&HEAD.hair){j.hairM.visible=false;const hm=new T.Mesh(HEAD.hair,hairMat(j.hairC));hm.scale.setScalar(.045);hm.position.set(0,-.058,-.008);hm.castShadow=true;hm.userData.pick=m.userData.pick;j.head.add(hm);j.scanH=hm}}
const HMT={};let HBM=null;function hairMat(c){if(HMT[c])return HMT[c];const tx=ctex(256,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){const lt=Math.random()<.45;g.strokeStyle=lt?'rgba(255,235,210,.10)':'rgba(0,0,0,.28)';g.lineWidth=.8+Math.random()*.7;const x=Math.random()*w,y=Math.random()*h,l=4+Math.random()*9,a=Math.random()*.5-.25;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+a*l,y+l*.5,x+a*l*1.6,y+l);g.stroke()}},[5,5]);
if(!HBM)HBM=ctex(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.strokeStyle=Math.random()<.5?'#b0b0b0':'#4a4a4a';g.lineWidth=1;const x=Math.random()*w,y=Math.random()*h,l=4+Math.random()*8;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*3,y+l);g.stroke()}},[5,5]);
return HMT[c]=new T.MeshStandardMaterial({map:tx,bumpMap:HBM,bumpScale:.6,color:'#ffffff',roughness:.62,metalness:.04,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
/* v98 paint the hair area onto the scalp texture with a soft edge (weights HEAD.hw), so the shell's thin edge blends into painted hair */
function hairPaint(g,W,H,c){const geo=HEAD.geo,uv=geo.attributes.uv,ix=geo.index.array,hw=HEAD.hw;if(!hw)return;const m=document.createElement('canvas');m.width=W;m.height=H;const q=m.getContext('2d');
for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],d=ix[i+2],w=(hw[a]+hw[b]+hw[d])/3;if(w<.03)continue;q.fillStyle=`rgba(255,255,255,${Math.min(1,w*1.15)})`;q.beginPath();q.moveTo(uv.getX(a)*W,(1-uv.getY(a))*H);q.lineTo(uv.getX(b)*W,(1-uv.getY(b))*H);q.lineTo(uv.getX(d)*W,(1-uv.getY(d))*H);q.closePath();q.fill();q.strokeStyle=q.fillStyle;q.lineWidth=1;q.stroke()}
const k=document.createElement('canvas');k.width=W;k.height=H;const r=k.getContext('2d');r.fillStyle=c;r.fillRect(0,0,W,H);for(let i=0;i<W*H/14;i++){r.fillStyle=Math.random()<.5?'rgba(0,0,0,.25)':'rgba(255,235,210,.07)';r.fillRect(Math.random()*W,Math.random()*H,1,2+Math.random()*3)}
r.globalCompositeOperation='destination-in';r.filter=`blur(${3*W/1024}px)`;r.drawImage(m,0,0);r.filter='none';g.save();g.globalAlpha=.93;g.drawImage(k,0,0);g.restore()}
let SHT=null;
/* v160 (owner: «كل لاعب يختار ملابسه من ملفّي… مو كل المدراء نفس القاط الأزرق»): the boss wardrobe. look = style key (s suit / c shirt & trousers / d dishdasha / y dishdasha + shemagh; women h hijab & suit / a abaya / k hijab & long dress), lk = {c main colour, t second colour (tie / trousers / hijab / shemagh), g glasses}. Used by the boss figure, trips and (later) visits; published inside pub.s */
const WARD={
 s:{m:1,n:['بدلة رسمية','Suit'],c:[['#1c2540','كحلي','Navy'],['#1a1b1f','أسود','Black'],['#4a4f57','رمادي','Grey'],['#4a3428','بني','Brown'],['#b9a27c','بيج','Beige'],['#2c4d7a','أزرق','Blue'],['#2f3b2e','زيتي غامق','Dark olive'],['#5a1f2a','عنابي','Burgundy'],['#7d8188','رصاصي فاتح','Silver grey'],['#e9e4d6','أبيض عاجي','Ivory']],t:[['#6e1f2a','ربطة عنابية','Maroon tie'],['#22407a','ربطة زرقاء','Blue tie'],['#1f5a3a','ربطة خضراء','Green tie'],['#b08a2e','ربطة ذهبية','Gold tie'],['#151515','ربطة سوداء','Black tie'],['#9a9da3','ربطة فضية','Silver tie'],['#c0533a','ربطة برتقالية','Orange tie'],['','بلا ربطة','No tie']]},
 c:{m:1,n:['قميص وبنطلون','Shirt and trousers'],c:[['#f2f2ef','أبيض','White'],['#9cc3e0','سماوي','Sky blue'],['#c9ccd1','رمادي فاتح','Light grey'],['#7a7f52','زيتوني','Olive'],['#7a2a33','خمري','Maroon'],['#2d3d5c','كحلي','Navy'],['#1a1b1f','أسود','Black'],['#e3d3b0','بيج فاتح','Light beige'],['#5b7d5a','أخضر','Green'],['#d9b9c0','وردي باهت','Dusty pink']],t:[['#3a3d42','بنطلون رمادي','Grey trousers'],['#b9a27c','بنطلون بيج','Beige trousers'],['#1e2a44','بنطلون كحلي','Navy trousers'],['#151515','بنطلون أسود','Black trousers'],['#5a4030','بنطلون بني','Brown trousers'],['#3d5a78','جينز أزرق','Blue jeans']]},
 d:{m:1,n:['دشداشة','Dishdasha'],c:[['#f3f1ea','أبيض','White'],['#e3d8c2','كريمي','Cream'],['#8d8f92','رمادي','Grey'],['#6b5340','بني','Brown'],['#26314a','كحلي','Navy'],['#1d1d20','أسود','Black'],['#b7c2b0','أخضر فاتح','Sage'],['#a9b8c9','سماوي','Light blue'],['#4a3a32','قهوائي','Coffee']]},
 y:{m:1,n:['دشداشة وشماغ','Dishdasha and shemagh'],c:[['#f3f1ea','أبيض','White'],['#e3d8c2','كريمي','Cream'],['#8d8f92','رمادي','Grey'],['#6b5340','بني','Brown'],['#26314a','كحلي','Navy'],['#1d1d20','أسود','Black'],['#4a3a32','قهوائي','Coffee']],t:[['r','شماغ أحمر','Red shemagh'],['w','غترة بيضاء','White ghutra'],['k','يشماغ أسود','Black shemagh']]},
 j:{m:1,n:['جاكيت وبنطلون','Jacket and trousers'],c:[['#3a4a5e','أزرق رمادي','Slate blue'],['#5a4636','بني جلدي','Leather brown'],['#2f3b2e','زيتي','Olive'],['#1a1b1f','أسود','Black'],['#8a8f96','رمادي','Grey'],['#b39b72','جملي','Camel'],['#6e2a30','عنابي','Burgundy'],['#24324f','كحلي','Navy']],t:[['#1e2a44','بنطلون كحلي','Navy trousers'],['#3a3d42','بنطلون رمادي','Grey trousers'],['#151515','بنطلون أسود','Black trousers'],['#b9a27c','بنطلون بيج','Beige trousers'],['#3d5a78','جينز أزرق','Blue jeans']]},
 h:{f:1,n:['حجاب وبدلة رسمية','Hijab and suit'],c:[['#2a3242','كحلي','Navy'],['#1a1b1f','أسود','Black'],['#4a4f57','رمادي','Grey'],['#6b4a3a','بني','Brown'],['#b9a27c','بيج','Beige'],['#5a1f2a','عنابي','Burgundy'],['#2f4a3a','أخضر غامق','Dark green'],['#e9e4d6','عاجي','Ivory'],['#3a4a6e','أزرق','Blue']],t:[['#5a3d6b','حجاب بنفسجي','Purple hijab'],['#17161b','حجاب أسود','Black hijab'],['#7a2a33','حجاب خمري','Maroon hijab'],['#d9c9b0','حجاب بيج','Beige hijab'],['#2c4d7a','حجاب أزرق','Blue hijab'],['#3f5e4a','حجاب أخضر','Green hijab'],['#f0ece4','حجاب أبيض','White hijab'],['#c9a7b0','حجاب وردي','Pink hijab'],['#8d8f92','حجاب رمادي','Grey hijab']]},
 a:{f:1,n:['عباءة وحجاب','Abaya and hijab'],c:[['#17161b','أسود','Black'],['#1e2a44','كحلي','Navy'],['#4a3428','بني','Brown'],['#3a3d42','رمادي','Grey'],['#2f3b2e','زيتي','Olive'],['#5a1f2a','عنابي','Burgundy'],['#8a7a66','رملي','Sand']],t:[['#17161b','حجاب أسود','Black hijab'],['#5a3d6b','حجاب بنفسجي','Purple hijab'],['#7a2a33','حجاب خمري','Maroon hijab'],['#d9c9b0','حجاب بيج','Beige hijab'],['#2c4d7a','حجاب أزرق','Blue hijab'],['#f0ece4','حجاب أبيض','White hijab']]},
 k:{f:1,n:['حجاب وفستان طويل','Hijab and long dress'],c:[['#3f5e4a','أخضر','Green'],['#7a2a33','خمري','Maroon'],['#2c4d7a','أزرق','Blue'],['#6b4a3a','بني','Brown'],['#b9a27c','بيج','Beige'],['#17161b','أسود','Black'],['#5a3d6b','بنفسجي','Purple'],['#a9b8c9','سماوي','Light blue'],['#c9a7b0','وردي باهت','Dusty pink']],t:[['#17161b','حجاب أسود','Black hijab'],['#d9c9b0','حجاب بيج','Beige hijab'],['#5a3d6b','حجاب بنفسجي','Purple hijab'],['#f0ece4','حجاب أبيض','White hijab'],['#7a2a33','حجاب خمري','Maroon hijab'],['#2c4d7a','حجاب أزرق','Blue hijab']]}};
function bossOpt(look,lk){const st=WARD[look]||WARD.s;lk=lk||{};const ci=Math.min(st.c.length-1,lk.c|0),ti=st.t?Math.min(st.t.length-1,lk.t|0):0,C=st.c[ci][0],Tt=st.t?st.t[ti][0]:'';let o;
 if(look=='c')o={top:C,low:Tt,shirt:C,sleeve:1};
 else if(look=='d')o={top:C,low:C,sleeve:1,dish:1};
 else if(look=='y')o={top:C,low:C,sleeve:1,dish:1,shem:Tt||'r'};
 else if(look=='h')o={fem:1,top:C,low:C,hij:Tt,sleeve:1};
 else if(look=='a')o={fem:1,top:C,low:C,hij:Tt,sleeve:1};
 else if(look=='k')o={fem:1,top:C,low:C,hij:Tt,sleeve:1};
 else{o={top:C,low:C,shirt:'#f4f4f2',sleeve:1,suit:1};if(Tt)o.tie=Tt}
 if(lk.g)o.gl=1;return o}
window.WARD=WARD;window.bossOpt=bossOpt;
function shemTex(c){c=c||'r';SHT=SHT||{};if(SHT[c])return SHT[c];return SHT[c]=(ctex(128,128,(g,w,h)=>{g.fillStyle='#f6f4ef';g.fillRect(0,0,w,h);g.fillStyle=c=='k'?'#1d1d1f':'#b3202a';if(c=='w'){g.fillStyle='#ece9e0';}for(let y=0;y<h;y+=16)for(let x=(y/16%2)*8;x<w;x+=16){g.fillRect(x,y,8,8)}},[2,2]))}
/* v87 القاط: جاكيت حقيقي — فتحة V يبين منها القميص، ياقة عريضة، ذيل الجاكيت يغطي الورك، جيوب، صوف ناعم */
const WLC={};function woolD(c){const k=c+'D';return WLC[k]||(WLC[k]=new T.MeshStandardMaterial({color:c,roughness:.7,side:T.DoubleSide,normalMap:fab('w').nm,normalScale:new T.Vector2(.18,.18)}))}
function wool(c){return WLC[c]||(WLC[c]=new T.MeshStandardMaterial({color:c,roughness:.7,normalMap:fab('w').nm,normalScale:new T.Vector2(.18,.18)}))}
function subGeo(src,keep,push){const P=src.attributes.position,N=src.attributes.normal,ix=src.index.array,out=[],nor=[],v=new T.Vector3();for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];if(![a,b,c].every(k=>keep(P.getX(k),P.getY(k),P.getZ(k))))continue;for(const k of[a,b,c]){v.fromBufferAttribute(P,k);const nx=N.getX(k),ny=N.getY(k),nz=N.getZ(k),d=typeof push=='function'?push(v.x,v.y,v.z):push;out.push(v.x+nx*d,v.y+ny*d,v.z+nz*d);nor.push(nx,ny,nz)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g}
let SUITG=null;function suitGeo(){if(SUITG)return SUITG;
const tm=new T.Mesh(PG.shirt,new T.MeshBasicMaterial({side:T.DoubleSide}));tm.scale.z=.64;tm.updateMatrixWorld(true);const rc=(function(){const r=new T.Raycaster();r.layers.enableAll();return r})(),O=new T.Vector3(),D=new T.Vector3(0,0,-1);
const at=(x,y,d)=>{O.set(x,y,1);rc.set(O,D);const h=rc.intersectObject(tm)[0];if(!h)return [x,y,.1+d];const n=h.face.normal.clone().transformDirection(tm.matrixWorld);return [h.point.x+n.x*d,h.point.y+n.y*d,h.point.z+n.z*d]};
/* band: rows from y0..y1, cols across xl(y)..xr(y), each vertex projected onto the torso front */
const band=(y0,y1,R,C,xl,xr,dp)=>{const P=[],I=[];for(let r=0;r<=R;r++){const y=y0+(y1-y0)*r/R;for(let c=0;c<=C;c++){const u=c/C,x=xl(y)+(xr(y)-xl(y))*u;P.push(...at(x,y,dp(u,y)))}}for(let r=0;r<R;r++)for(let c=0;c<C;c++){const a=r*(C+1)+c,b=a+1,e=a+C+1,f=e+1;I.push(a,b,f,a,f,e)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
const mg=(a,b)=>{const P=[...a.attributes.position.array,...b.attributes.position.array],n=a.attributes.position.count,I=[...a.index.array,...Array.from(b.index.array,x=>x+n)];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
const vw=y=>.054*Math.pow(Math.max(0,Math.min(1,(y-1.09)/.36)),1.05),lw=y=>.066*Math.min(1,Math.max(0,(y-1.09)/.1))*(y>1.4?Math.max(.45,1-(y-1.4)/.1):1);
const v=band(1.09,1.478,26,10,y=>-vw(y)-.004,y=>vw(y)+.004,()=>.003);
const L=s=>band(1.095,1.45,26,6,y=>s>0?vw(y):-vw(y)-lw(y),y=>s>0?vw(y)+lw(y):-vw(y),(u,y)=>.007+.006*(s>0?1-u:u)*Math.min(1,(y-1.09)/.06));
const l=mg(L(1),L(-1));
const tw=y=>.021-.006*Math.min(1,Math.max(0,(y-1.32)/.12)),tsw=y=>Math.min(tw(y),Math.max(.003,vw(y)-.003)),tieS=band(1.1,1.468,24,4,y=>-tsw(y),tsw,u=>.0075+.0025*Math.sin(u*Math.PI)),tie=band(.99,1.468,30,4,y=>-(.021-.006*Math.max(0,(y-1.32)/.12)),y=>.021-.006*Math.max(0,(y-1.32)/.12),u=>.0075+.0025*Math.sin(u*Math.PI));
const k=new T.LatheGeometry([[.171,1.03],[.172,.98],[.178,.9],[.183,.83],[.18,.82]].map(([r,y])=>new T.Vector2(r,y)),40,.3,Math.PI*2-.6);k.computeVertexNormals();
const kp=at(0,1.474,.014);return SUITG={v,l,k,tie,tieS,kp}}
function person(o){const g=new T.Group(),FK=o.suit?'w':o.vest||o.cap?'d':'c',skin=mat(o.skin||SKIN[0],{roughness:.6}),low=o.suit?wool(o.low||'#2e3238'):cloth(o.low||'#2e3238',o.vest?'d':'c'),top=o.suit?wool(o.top||'#1f2229'):cloth(o.top||'#dfe3e6',FK),shoe=mat(o.vest?'#3a2a1c':'#16130f',{roughness:o.vest?.8:.35}),soleM=mat('#0d0c0b',{roughness:.9});
const j={h:[],k:[],s:[],e:[]},skinH=mat('#'+new T.Color(o.skin||SKIN[0]).multiplyScalar(.5).lerp(new T.Color('#7a3f2c'),.38).getHexString(),{roughness:.55});
[-1,1].forEach(s=>{const hip=grp(g,s*.095,.92,0);const th=sh(new T.Mesh(PG.thigh2,low));th.scale.z=.92;hip.add(th);const kn=grp(hip,0,-.44,0);const sn=sh(new T.Mesh(PG.shin2,low));sn.scale.z=.95;kn.add(sn);const ft=sh(new T.Mesh(PG.shoe2,shoe));ft.position.set(0,-.468,.045);kn.add(ft);const so=new T.Mesh(PG.sole,soleM);so.position.set(0,-.476,.05);kn.add(so);const kc=sh(new T.Mesh(PG.knee,low));kc.scale.set(1,1.15,.93);kn.add(kc);j.h.push(hip);j.k.push(kn)});
const pel=mesh(g,PG.hips,low,0,0,0);pel.scale.z=.66;
const tor=mesh(g,PG.shirt,top,0,0,0);tor.scale.z=.64;
if(!o.fem&&!o.shem){const cl=mesh(g,PG.collar2,o.suit?cloth(o.shirt||'#f1f1ef','c',{side:T.DoubleSide}):cloth(o.top||'#dfe3e6',FK,{side:T.DoubleSide}),0,1.49,.004);cl.scale.z=.92}
mesh(g,PG.neck2,skin,0,0,0);
if(!o.fem&&!o.vest&&!o.dish&&!o.suit){const bm=mat('#1b1714',{roughness:.45});const b=mesh(g,PG.belt,bm,0,.99,0);b.scale.z=.67;const bk=new T.Mesh(PG.buckle,mat('#b9b4a8',{metalness:.8,roughness:.3}));bk.position.set(0,.99,.112);g.add(bk)}
if(o.shirt){const c=new T.Mesh(PG.collar,mat(o.shirt));c.rotation.z=-Math.PI/2;c.position.set(0,1.41,.124);c.scale.set(1,.8,1);g.add(c)}
if(o.suit){const sm=cloth(o.shirt||'#f1f1ef','c'),VP2=suitGeo();mesh(g,VP2.v,sm,0,0,0);const lp=mesh(g,VP2.l,new T.MeshStandardMaterial({color:new T.Color(o.top||'#1f2229').multiplyScalar(.82),roughness:.42}),0,0,0);const jk=mesh(g,VP2.k,woolD(o.top||'#1f2229'),0,0,0);jk.scale.z=.72;j.jsk=jk;
const fl=mat('#'+new T.Color(o.top).multiplyScalar(.85).getHexString(),{roughness:.75});[-1,1].forEach(s=>{const f=new T.Mesh(PG.pflap,top);f.position.set(s*.112,.93,.1);f.rotation.y=s*.55;g.add(f)});
const bt=new T.Mesh(PG.btn,mat('#0d0d0d',{roughness:.3}));bt.rotation.x=Math.PI/2;bt.position.set(0,1.075,.124);g.add(bt);const pq=new T.Mesh(PG.pflap,mat('#f2f2ee'));pq.scale.set(.5,1,1);pq.position.set(.118,1.335,.138);pq.rotation.y=.4;g.add(pq)}
if(o.tie){const tm=mat(o.tie,{roughness:.6});mesh(g,o.suit?suitGeo().tieS:suitGeo().tie,tm,0,0,0);const kn=new T.Mesh(PG.knot,tm);kn.position.set(...suitGeo().kp);kn.rotation.x=-.35;g.add(kn)}
if(o.vest){const v=mesh(g,PG.vest2,cloth(o.vest,'c',{roughness:.6,side:T.DoubleSide}),0,0,0);v.scale.z=.7;v.castShadow=false;[0,1].forEach(i=>{const s=new T.Mesh(PG['vb'+i],mat('#d8dde0',{metalness:.7,roughness:.25}));s.scale.z=.7;g.add(s)})}
[-1,1].forEach(s=>{const shd=grp(g,s*.196,1.392,0);shd.rotation.z=s*.035;const dl=sh(new T.Mesh(PG.delt,top));dl.scale.set(.88,.7,.88);dl.position.set(-s*.022,-.01,0);shd.add(dl);const u=sh(new T.Mesh(PG.upper2,top));u.scale.z=.9;shd.add(u);const el=grp(shd,0,-.29,0);{const eb=sh(new T.Mesh(PG.elb,top));eb.scale.z=.9;el.add(eb)}const f=sh(new T.Mesh(o.sleeve?PG.fore2c:PG.fore2,o.sleeve?top:skinH));f.scale.z=.85;el.add(f);if(o.sleeve){const cf=new T.Mesh(PG.cuff,o.suit?mat(o.shirt||'#f1f1ef'):top);cf.position.y=-.235;el.add(cf)}const hd=sh(new T.Mesh(handG(s),skinH));hd.position.y=-.305;el.add(hd);j.s.push(shd);j.e.push(el)});
const head=grp(g,0,1.62,0);const hm=sh(new T.Mesh(PG.head,skin));hm.scale.set(.9,1.08,1);head.add(hm);const fc=new T.Mesh(PG.face,new T.MeshStandardMaterial({map:faceTex(o),roughness:.62}));fc.scale.set(.9,1.08,1);head.add(fc);j.hs=[hm,fc];j.skin=o.skin||SKIN[0];j.fem=!!o.fem;j.beard=!!o.beard;j.must=!!o.must;j.hairC=o.hair||'#1d1712';[-1,1].forEach(s=>{const e=new T.Mesh(PG.ear,skin);e.scale.set(.38,1,.7);e.position.set(s*.1,-.002,-.008);head.add(e);j.hs.push(e)});
if(o.gl){const gm=mat('#1a1a1a',{metalness:.6,roughness:.3});j.gls=[-1,1].map(s=>{const l=new T.Mesh(PG.lens,gm);l.position.set(s*.036,.012,.112);head.add(l);return l});j.gls.push(bx(head,.024,.004,.004,gm,0,.014,.118))}
if(o.fem){/* v144 (owner: «البنات كلش مو حلوات»): smooth plain crepe instead of the crinkled weave */const hj=HJM[o.hij||'#2b2f3a']||(HJM[o.hij||'#2b2f3a']=new T.MeshStandardMaterial({color:o.hij||'#2b2f3a',roughness:.78,side:T.DoubleSide}));const a=sh(new T.Mesh(PG.hij,hj));a.scale.set(.92,1.08,1.02);head.add(a);const d=sh(new T.Mesh(PG.drape,hj));d.position.y=-.17;head.add(d);j.hijM=a;j.drM=d}
else if(o.shem){const sm=new T.MeshStandardMaterial({map:shemTex(o.shem===1||o.shem===true?'r':o.shem),roughness:.9,side:T.DoubleSide});const a=sh(new T.Mesh(PG.hij,sm));a.scale.set(.96,1.1,1.05);head.add(a);const d=sh(new T.Mesh(PG.drape,sm));d.position.y=-.17;d.scale.set(1.05,1,1.1);head.add(d);j.shD=d;const ag=new T.Mesh(new T.TorusGeometry(.105,.012,6,24),mat('#111',{roughness:.5}));ag.rotation.x=Math.PI/2;ag.position.y=.075;head.add(ag);const ag2=ag.clone();ag2.position.y=.095;ag2.scale.setScalar(.96);head.add(ag2)}
else if(o.helm){const hmM=mat(o.helm,{roughness:.35});const h=sh(new T.Mesh(PG.helm,hmM));h.position.y=.03;h.scale.set(.95,.9,1.05);head.add(h);const b=new T.Mesh(PG.brim,hmM);b.position.set(0,.035,.02);b.scale.set(.95,1,1.08);head.add(b)}
else if(o.cap){const cm=mat(o.cap);const c=sh(new T.Mesh(PG.cap,cm));c.position.y=.025;head.add(c);const p=new T.Mesh(PG.peak,cm);p.rotation.y=Math.PI/2;p.position.set(0,.03,.08);head.add(p)}
else{const h=sh(new T.Mesh(PG.hair,mat(o.hair||'#1d1712',{roughness:.95})));h.position.set(0,.012,-.006);h.rotation.x=-.55;h.scale.set(.91,1.08,1.02);head.add(h);j.hairM=h}
let dress=null;if(o.fem||o.dish){const dm=cloth(o.dish?'#f3f1ea':(o.low||'#2b2f3a'),'c',{side:T.DoubleSide});dress=mesh(g,PG.skirt,dm,0,0,0);dress.scale.z=.82;if(o.fem){const tu=mesh(g,PG.tunic,top,0,0,0);tu.scale.z=.66}}
const load=mesh(g,PG.load,mat('#c9a46b'),0,1.12,.3);load.visible=false;
let ld=null;if(o.vest){load.visible=false;const bm=mat('#a5523a',{roughness:.85}),bb=grp(g,0,1.02,.32);bb.userData.y0=1.02;for(let r=0;r<4;r++)for(let c2=0;c2<2;c2++){const b=new T.Mesh(PG.brk,bm);b.scale.setScalar(1.15);b.position.set((c2-.5)*.135,r*.08,0);b.castShadow=true;bb.add(b)}
const cb=grp(g,-.19,1.53,-.01);cb.scale.setScalar(1.25);const bag=new T.Mesh(PG.bag,mat('#e2ddcf',{roughness:.95}));bag.rotation.z=.25;bag.castShadow=true;cb.add(bag);const st2=new T.Mesh(PG.bagS,mat('#2c5a8a'));st2.position.set(0,.0,.15);st2.rotation.z=.25;cb.add(st2);
const wb=grp(g,0,0,.95),wm=mat('#3b6f9a',{roughness:.5,metalness:.4}),dk=mat('#222');const tr=new T.Mesh(PG.tray,wm);tr.position.set(0,.5,.05);tr.castShadow=true;wb.add(tr);const wh=new T.Mesh(PG.wwh,dk);wh.rotation.y=Math.PI/2;wh.position.set(0,.19,.42);wb.add(wh);
[-1,1].forEach(s2=>{const hd=new T.Mesh(PG.hdl,dk);hd.rotation.x=1.25;hd.position.set(s2*.2,.6,-.4);wb.add(hd);const lg=new T.Mesh(PG.hdl,dk);lg.scale.y=.35;lg.position.set(s2*.18,.22,-.22);wb.add(lg)});
const wbl=grp(wb,0,.62,.05);for(let r=0;r<2;r++){const b=new T.Mesh(PG.brk,bm);b.position.set((r-.5)*.12,0,0);wbl.add(b)}const cm2=new T.Mesh(PG.bag,mat('#e2ddcf',{roughness:.95}));cm2.position.set(0,.06,-.12);cm2.rotation.x=1.5;wbl.add(cm2);
bb.visible=cb.visible=wb.visible=false;ld={b:bb,c:cb,w:wb,wb:wbl}}
const hit=new T.Mesh(PG.hit,HITM);hit.position.y=.95;g.add(hit);
const bub=spr('',{h:.42});bub.position.y=2.05;g.add(bub);
g.rotation.order='YXZ';Object.assign(j,{head,load:ld?ld.b:load,ld,bub,dress,ring:{visible:false},g,c0:t,ph0:Math.random()*20});g.traverse(m=>{if(m.isMesh&&m!==hit)m.receiveShadow=true});g.userData.j=j;ALLJ.push(j);scanify(j);return g}
/* v85 «حياة» للأشخاص: طبقة حركة تُضاف فوق أي وضعية (مشي طبيعي، توزيع الوزن، تنفّس، التفات) */
function lvB(j,id,o,k){const l=j.L[id];return l&&l.w===o[k]?l.w-l.a:o[k]}
function lvA(j,id,o,k,v){const b=lvB(j,id,o,k);o[k]=b+v;j.L[id]={w:o[k],a:v}}
function alive(j,g){if(!j.L)j.L={};const ph=j.ph0,H0=lvB(j,'h0',j.h[0].rotation,'x'),H1=lvB(j,'h1',j.h[1].rotation,'x'),K0=lvB(j,'k0',j.k[0].rotation,'x'),K1=lvB(j,'k1',j.k[1].rotation,'x');
const walk=H0*H1<-.0004&&Math.abs(H0-H1)>.05,sit=H0<-1&&H1<-1,stand=!walk&&!sit&&Math.abs(H0)<.2&&Math.abs(H1)<.2&&K0<.3&&K1<.3,br=Math.sin(t*1.7+ph);
let gz=0,gx=0,hy=0,hx=0,k0=0,k1=0,h0=0,h1=0,sz=0,e0=0,e1=0,sy=br*.005;
if(walk){const a=Math.min(1,Math.abs(H0-H1)/.8),sv=Math.max(-1,Math.min(1,(H0-H1)/.8));gz=sv*.035*a;gx=.045*a;k0=k1=.07*a;sz=.06*a;const S0=lvB(j,'s0',j.s[0].rotation,'x'),S1=lvB(j,'s1',j.s[1].rotation,'x');e0=-Math.max(0,-S0)*.55-.08;e1=-Math.max(0,-S1)*.55-.08;hy=Math.sin(t*.45+ph)*.1;sy=0}
else if(stand){const w=Math.sin(t*.33+ph)+.35*Math.sin(t*.81+ph*2),f=Math.max(-1,Math.min(1,w));gz=f*.02;k0=Math.max(0,f)*.16;k1=Math.max(0,-f)*.16;h0=-Math.max(0,f)*.06;h1=-Math.max(0,-f)*.06;sz=.06;e0=e1=-.12;const gl=Math.sin(t*.23+ph);hy=gl*gl*gl*.42+Math.sin(t*.9+ph)*.04;hx=Math.sin(t*.31+ph*1.3)*.05}
else if(sit){hy=Math.sin(t*.27+ph)*.12}if(j.jsk)j.jsk.visible=!sit;
lvA(j,'gz',g.rotation,'z',gz);lvA(j,'gx',g.rotation,'x',gx);lvA(j,'hy',j.head.rotation,'y',hy);lvA(j,'hx',j.head.rotation,'x',hx);
lvA(j,'h0',j.h[0].rotation,'x',h0);lvA(j,'h1',j.h[1].rotation,'x',h1);lvA(j,'k0',j.k[0].rotation,'x',k0);lvA(j,'k1',j.k[1].rotation,'x',k1);
lvA(j,'e0',j.e[0].rotation,'x',e0);lvA(j,'e1',j.e[1].rotation,'x',e1);lvA(j,'z0',j.s[0].rotation,'z',-sz);lvA(j,'z1',j.s[1].rotation,'z',sz);lvA(j,'y0',j.s[0].position,'y',sy);lvA(j,'y1',j.s[1].position,'y',sy)}
function aliveAll(){for(let i=ALLJ.length-1;i>=0;i--){const j=ALLJ[i],g=j.g;if(!g||j.frozen)continue;if(!g.parent){if(t-j.c0>8)ALLJ.splice(i,1);continue}if(!g.visible)continue;alive(j,g)}}
function pose(j,h,k,s,e){j.h[0].rotation.x=h[0];j.h[1].rotation.x=h[1];j.k[0].rotation.x=k[0];j.k[1].rotation.x=k[1];j.s[0].rotation.x=s[0];j.s[1].rotation.x=s[1];j.e[0].rotation.x=e[0];j.e[1].rotation.x=e[1]}
const SIT=-.43;/* v151 (owner screenshot: boss legs through the café table): SIT left the hips .47 m ABOVE café/park seats (knees over the table top) and office hips ~5 cm inside the cushion. SITL = hips 8 cm above a plain seat (café, park bench); office chairs get +.1 */const SITL=SIT-.37,SITO=SIT+.1;
function sitPose(j,typing,ph,sad){if(j.jsk)j.jsk.visible=false;pose(j,[-1.5,-1.5],[1.45,1.45],typing?[-.55,-.55]:[-.2,-.2],typing?[-1+Math.sin(t*11+ph)*.06,-1+Math.cos(t*10+ph)*.06]:[-.9,-.9]);if(j.dress)j.dress.visible=false;j.head.rotation.x=sad?.38:.08+Math.sin(t*.6+ph)*.05}

/* ---- props ---- */
function desk(p,x,y,z,ry,o={}){const g=grp(p,x,y,z);g.rotation.y=ry;CS=false;const w=o.big?2.2:1.5,d=o.big?1:.75,top=mat(o.big?'#4a3324':'#e6e1d6',{roughness:o.big?.45:.6}),frame=mat('#3a3d41',{metalness:.6,roughness:.4});
bx(g,w,.035,d,top,0,.74,0);if(o.big){bx(g,w-.05,.68,.05,top,0,.38,d/2-.06);bx(g,.05,.7,d-.1,top,-w/2+.05,.37,0);bx(g,.05,.7,d-.1,top,w/2-.05,.37,0)}else{bx(g,.04,.72,d-.1,frame,-w/2+.06,.36,0);bx(g,.04,.72,d-.1,frame,w/2-.06,.36,0);bx(g,w-.1,.04,.04,frame,0,.6,-d/2+.1)}
const scr=o.scr||'#9cc6e0';
if(o.big){const lp=grp(g,0,.76,.05);bx(lp,.34,.012,.24,'#b8bcc0',0,0,0);const sc=grp(lp,0,0,.12);sc.rotation.x=.35;bx(sc,.34,.22,.01,'#2a2d30',0,.11,0);const s2=new T.Mesh(new T.PlaneGeometry(.3,.18),mat(scr,{emissive:scr,emissiveIntensity:.7}));s2.rotation.y=Math.PI;s2.position.set(0,.11,-.006);sc.add(s2);
bx(g,.25,.03,.33,'#f0ece2',-.6,.77,-.05);cy(g,.035,.03,.1,'#efefef',.7,.8,-.15,10);const fl=grp(g,.85,.76,.25);cy(fl,.006,.006,.3,'#999',0,.15,0,6);const f=new T.Mesh(new T.PlaneGeometry(.16,.1),new T.MeshStandardMaterial({map:TX2.flag,side:T.DoubleSide}));f.position.set(.08,.26,0);fl.add(f)}
else{const mg=grp(g,0,.76,.22);bx(mg,.2,.012,.14,'#2a2d30',0,0,0);bx(mg,.03,.22,.03,'#2a2d30',0,.12,0);bx(mg,.56,.33,.025,'#1c1f22',0,.38,0);const sc=new T.Mesh(new T.PlaneGeometry(.52,.29),mat(scr,{emissive:scr,emissiveIntensity:.6}));sc.rotation.y=Math.PI;sc.position.set(0,.38,-.014);mg.add(sc);
bx(g,.44,.015,.14,'#2a2d30',0,.765,-.05);if(o.papers)bx(g,.22,.04,.3,'#f2efe6',-.5,.77,-.05);else cy(g,.04,.035,.1,'#e9e9e9',.55,.8,-.1,10)}
const ch=grp(g,0,0,o.big?-.85:-.72),cc=mat(o.big?'#2b1f19':SEAT[1],{roughness:o.big?.4:.85});const seat=rb(ch,.5,.08,.48,.03,cc,0,.47,0);rb(ch,.48,o.big?.8:.55,.07,.03,cc,0,o.big?.95:.82,-.24);
cy(ch,.025,.025,.36,'#2a2a2a',0,.27,0,8);for(let i=0;i<5;i++){const l=bx(ch,.32,.03,.04,'#2a2a2a',Math.cos(i*1.257)*.15,.06,Math.sin(i*1.257)*.15);l.rotation.y=-i*1.257}CS=true;return seat}
function pot(p,x,y,z,s=1){const g=grp(p,x,y,z);g.scale.setScalar(s);cy(g,.2,.15,.45,'#4a4a48',0,.22,0,14);const m=new T.MeshStandardMaterial({map:TX2.leaf,alphaTest:.5,side:T.DoubleSide,roughness:.8});for(let i=0;i<3;i++){const l=new T.Mesh(new T.PlaneGeometry(.75,.95),m);l.position.y=.85;l.rotation.y=i*1.05;g.add(l)}}

/* ---- palms & trees (merged) ---- */
let FROND=null;
/* v154 (owner: «احنه بصره نخيل وهذا الي حاطهن مو نخيل… كل مدينة أشجارها حسب ما تشتهر بيه»): a real DATE PALM — thick trunk with the cut frond bases (كرب) in a diamond pattern, a dense crown of ~34 long V-folded grey-green fronds in three layers (young upright heart, spreading, drooping), a brown skirt of dry fronds and orange date bunches (عذوق). Northern provinces get oak/pine/poplar, Baghdad palms mixed with eucalyptus. All trees go in one group per call (TREES) so they are rebuilt when the province changes */
function frondGeo(){if(FROND)return FROND;const L=4.1,g=new T.PlaneGeometry(L,1.25,9,2);g.translate(L/2,0,0);const p=g.attributes.position;
for(let i=0;i<p.count;i++){const x=p.getX(i),u=x/L,y0=p.getY(i),wd=u<.13?.06:Math.sin(Math.min(1,(u-.1)/.9)*Math.PI*.92+.12)*(1-u*.55),yw=y0*wd;p.setZ(i,yw);p.setY(i,-1.05*Math.pow(u,2.2)*1.05+Math.abs(yw)*.6)}g.computeVertexNormals();return FROND=g}
const TREES=[];let TREEK='palm';
function treeKind(l){const p=(l&&l.p)||'البصرة';if(/نينوى|أربيل|اربيل|دهوك|السليمانية|حلبجة/.test(p))return 'north';if(/كركوك/.test(p))return 'kirkuk';if(/بغداد/.test(p))return 'mix';return 'palm'}
function treeSet(l){const k=treeKind(l);if(k===TREEK)return;TREEK=k;for(const g of TREES)if(g.parent)treeBuild(g)}
function palms(list){const g=new T.Group();g.userData.tl=list;g.userData.nosol=0;scene.add(g);TREES.push(g);treeBuild(g);return g}
function treeBuild(g){while(g.children.length){const c=g.children.pop();if(c.geometry)c.geometry.dispose()}const list=g.userData.tl,k=TREEK,P=[],O=[];
list.forEach((e,i)=>{const t=k=='palm'?'p':k=='mix'?(i%3==1?'e':'p'):k=='kirkuk'?(i%2?'e':'p'):(['o','pi','po'][i%3]);(t=='p'?P:O).push([e[0],e[1],e[2],t])});
if(P.length)datePalms(g,P);if(O.length)otherTrees(g,O)}
function datePalms(G,list){const tr=[],kr=[],cr=[],young=[],dead=[],dt=[],F=frondGeo(),trunkG=new T.CylinderGeometry(.27,.36,1,10,1,true),ringG=new T.CylinderGeometry(.5,.36,.55,10,1,true),bunch=new T.IcosahedronGeometry(.26,0),stem=new T.CylinderGeometry(.025,.025,.7,5);
list.forEach(([x,z,h])=>{const lean=(rnd()-.5)*.09,la=rnd()*6.3,tx=x+Math.cos(la)*Math.sin(lean)*h,tz=z+Math.sin(la)*Math.sin(lean)*h;
tr.push(place(trunkG,(x+tx)/2,h/2,(z+tz)/2,Math.sin(la)*lean,0,-Math.cos(la)*lean,[1,h,1]));kr.push(place(ringG,tx,h-.2,tz,0,0,0));
const n=28;for(let i=0;i<n;i++){const layer=i%3,a=i*2.39996+rnd()*.25,tilt=layer==0?.7+rnd()*.25:layer==1?.3+rnd()*.2:-.02-rnd()*.18,s=layer==0?.85:1+rnd()*.12;cr.push(place(F,tx,h+(layer==0?.15:0),tz,0,a,tilt,[s,1,1]))}
for(let i=0;i<4;i++)young.push(place(F,tx,h+.2,tz,0,rnd()*6.3,1.15+rnd()*.2,[.6,1,1]));
for(let i=0;i<4;i++)dead.push(place(F,tx,h-.3,tz,0,i*1.6+rnd()*.5,-.75-rnd()*.25,[.55,1,1]));
if(rnd()<.75)for(let i=0;i<3+(rnd()*3|0);i++){const a=rnd()*6.3,r=.55;dt.push(place(bunch,tx+Math.cos(a)*r,h-.75,tz+Math.sin(a)*r,0,a,0,[.9,1.7,.9]));dt.push(place(stem,tx+Math.cos(a)*r*.6,h-.35,tz+Math.sin(a)*r*.6,0,a,.6))}});
const bark=new T.MeshStandardMaterial({map:rep(TX2.bark,2,1),roughness:.97}),kur=new T.MeshStandardMaterial({map:rep(TX2.bark,2,.2),color:'#9a8466',roughness:1,side:T.DoubleSide});
const fm=new T.MeshStandardMaterial({map:TX2.frond,alphaTest:.4,side:T.DoubleSide,roughness:.8,color:'#e9ecdf'}),ym=new T.MeshStandardMaterial({map:TX2.frond,alphaTest:.4,side:T.DoubleSide,roughness:.8,color:'#f4f7e8'}),dm=new T.MeshStandardMaterial({map:TX2.frond,color:'#a88a5c',alphaTest:.45,side:T.DoubleSide,roughness:1});
const dd=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:TX2.frond,alphaTest:.45});
const tg=merge(tr);
const a=new T.Mesh(tg,bark);a.castShadow=true;a.receiveShadow=true;G.add(a);const r=new T.Mesh(merge(kr),kur);r.castShadow=true;G.add(r);
const b=new T.Mesh(merge(cr),fm);b.castShadow=true;b.customDepthMaterial=dd;G.add(b);const y=new T.Mesh(merge(young),ym);y.customDepthMaterial=dd;y.castShadow=true;G.add(y);const c=new T.Mesh(merge(dead),dm);c.customDepthMaterial=dd;c.castShadow=true;G.add(c);
if(dt.length){const m=new T.Mesh(merge(dt),new T.MeshStandardMaterial({map:TX2.dates,color:'#ffffff',roughness:.55}));m.castShadow=true;G.add(m)}}
function otherTrees(G,list){const tr=[],cn=[],lf=[],pc=[],trunkG=new T.CylinderGeometry(.16,.24,1,9,1,true),leafP=new T.PlaneGeometry(2.2,2.2),cone=new T.ConeGeometry(1,1,10,1);
list.forEach(([x,z,h,t])=>{if(t=='pi'){tr.push(place(trunkG,x,h*.25,z,0,0,0,[.9,h*.5,.9]));for(let i=0;i<8;i++){const r=(1-i/8)*1.7*(h/7)+.3,yy=h*.22+i*h*.1;for(let q=0;q<5;q++){const an=q*1.257+i*.6+rnd()*.4;pc.push(place(leafP,x+Math.cos(an)*r*.45,yy,z+Math.sin(an)*r*.45,-.5,an,0,[r*.8,r*.55,r*.8]))}}return}
const tall=t=='po'?1.35:t=='e'?1.25:1,ch=h*tall,trw=t=='e'?.8:1;tr.push(place(trunkG,x,ch*.32,z,0,0,(rnd()-.5)*.06,[trw,ch*.64,trw]));
const R=t=='po'?1.1:t=='e'?1.9:2.4,cy0=ch*(t=='po'?.62:.72),nb=t=='po'?9:12;for(let i=0;i<nb;i++){const a=rnd()*6.3,rr=rnd()*R*.7,yy=cy0+(rnd()-.4)*(t=='po'?ch*.55:R*.9),s=t=='po'?1.1:1.2+rnd()*.6;for(let q=0;q<3;q++)lf.push(place(leafP,x+Math.cos(a)*rr,yy,z+Math.sin(a)*rr,rnd()*.6-.3,q*1.05+rnd(),rnd()*.6-.3,[s,s*(t=='po'?1.5:1),s]))}});
const bk=new T.MeshStandardMaterial({map:TX2.barkE,roughness:.9});if(tr.length){const m=new T.Mesh(merge(tr),bk);m.castShadow=true;G.add(m)}
const lm2=new T.MeshStandardMaterial({map:TX2.leafT,alphaTest:.45,side:T.DoubleSide,roughness:.85}),dd=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:TX2.leafT,alphaTest:.45});
if(lf.length){const m=new T.Mesh(merge(lf),lm2);m.castShadow=true;m.customDepthMaterial=dd;G.add(m)}
if(pc.length){const m=new T.Mesh(merge(pc),new T.MeshStandardMaterial({map:TX2.leafT,color:'#6d8a70',alphaTest:.45,side:T.DoubleSide,roughness:.9}));m.castShadow=true;m.customDepthMaterial=dd;G.add(m)}}
/* v154 (owner: colours not real): lawns were a flat bright green; Basra grass is a sun-tired olive with patches */
function lawnM(w,d){return new T.MeshStandardMaterial({map:rep(TX2.lawn,w/5,d/5),color:'#c4bb96',roughness:1})}
function bushes(list){const g=[],P=new T.PlaneGeometry(1.6,1.3);P.translate(0,.65,0);list.forEach(([x,z,s])=>{for(let i=0;i<3;i++)g.push(place(P,x,0,z,0,i*1.05,0,[s,s,s]))});
const m=new T.Mesh(merge(g),new T.MeshStandardMaterial({map:TX2.leaf,alphaTest:.5,side:T.DoubleSide,roughness:.85}));m.castShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:TX2.leaf,alphaTest:.5});scene.add(m)}

/* ---- vehicles ---- */
function prof(pts){const s=new T.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(p=>p.length==4?s.quadraticCurveTo(...p):s.lineTo(...p));return s}
const CARG={};
function carGeo(){if(CARG.body)return CARG;const ex=(sh,d,b)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2);g.computeVertexNormals();g.shared=true;return g};
CARG.body=ex(prof([[-2.25,.32],[2.15,.32],[2.32,.42,2.32,.6],[2.25,.82],[2.1,.9,1.3,.95],[-1.9,.98],[-2.28,.92],[-2.3,.5],[-2.3,.32,-2.25,.32]]),1.62,.07);
CARG.glass=ex(prof([[1.28,.95],[.45,1.4],[-1.05,1.42],[-1.85,.98]]),1.44,.04);
CARG.pick=ex(prof([[-2.5,.4],[2.3,.4],[2.42,.55,2.42,.72],[2.35,.95],[1.55,1.02],[.05,1.03],[.05,.98],[-2.5,.98]]),1.66,.06);
CARG.cab=ex(prof([[1.5,1.0],[.85,1.55],[-.4,1.58],[-.4,1.0]]),1.5,.04);
CARG.wheel=new T.CylinderGeometry(.34,.34,.24,20);CARG.wheel.rotateX(Math.PI/2);CARG.wheel.shared=true;CARG.rim=new T.CylinderGeometry(.2,.2,.25,12);CARG.rim.rotateX(Math.PI/2);CARG.rim.shared=true;CARG.tyre=new T.TorusGeometry(.29,.11,12,26);CARG.tyre.shared=true;CARG.hub=new T.CylinderGeometry(.06,.06,.06,10);CARG.hub.rotateX(Math.PI/2);CARG.hub.shared=true;return CARG}
/* v17: real car body (owner: «طامسة بالقاع»): side profile with wheel arches cut out, wheels fully visible */
const CB={};
function carBody(L,pk){const k=L+'|'+pk;if(CB[k])return CB[k];const h=L/2,W=h-.95,ar=.47,s=new T.Shape(),y0=.3,wc=.4;
s.moveTo(-h+.05,y0);s.lineTo(-W-ar,y0);s.lineTo(-W-ar,wc);s.absarc(-W,wc,ar,Math.PI,0,true);s.lineTo(-W+ar,y0);s.lineTo(W-ar,y0);s.lineTo(W-ar,wc);s.absarc(W,wc,ar,Math.PI,0,true);s.lineTo(W+ar,y0);s.lineTo(h-.05,y0);
s.quadraticCurveTo(h+.1,y0,h+.1,.55);s.quadraticCurveTo(h+.08,.82,h-.15,.86);
if(pk){s.lineTo(h-1.2,.98);s.lineTo(-h+.05,1.0)}else{s.lineTo(h-1.25,.96);s.lineTo(-h+.55,1.0);s.quadraticCurveTo(-h-.02,.98,-h-.06,.75)}
s.quadraticCurveTo(-h-.08,y0,-h+.05,y0);
const g=new T.ExtrudeGeometry(s,{depth:1.56,bevelEnabled:true,bevelThickness:.1,bevelSize:.08,bevelSegments:3,curveSegments:14});g.translate(0,0,-.78);g.computeVertexNormals();g.shared=true;
const gs=new T.Shape(),f=pk?h-1.2:h-1.25;if(pk){gs.moveTo(f,.98);gs.lineTo(f-.5,1.5);gs.lineTo(f-1.75,1.52);gs.lineTo(f-1.8,.98)}else{gs.moveTo(f,.96);gs.quadraticCurveTo(f-.45,1.3,f-.8,1.47);gs.lineTo(-h+1.55,1.5);gs.quadraticCurveTo(-h+.9,1.3,-h+.55,1.0)}
const gg=new T.ExtrudeGeometry(gs,{depth:1.44,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2,curveSegments:10});gg.translate(0,0,-.72);gg.computeVertexNormals();gg.shared=true;
return CB[k]={body:g,gl:gg,f}}
/* ---- v20: real car body (owner: «السيارة جسمها مو حلو… المدير يفتح باب السيارة، خليها واقعية») ----
   lofted smooth body + greenhouse with pillars, see-through tinted glass, interior, opening driver door (left, −z) */
const VSP={u:{L:4.85,hw:.97,yb:.46,wr:.42,ra:.5,wx:1.45,nose:1.02,xa:.98,ya:1.17,xrf:.22,yr:1.9,xrr:-2.1,xb:-2.36,yd:1.2,belt:1.19,tail:1.2,door:[.9,-.2],rdoor:[-.33,-1.42],bp:[-.2,-.33],seatY:.8,dsx:-.12},
p:{L:5.3,hw:.95,yb:.44,wr:.41,ra:.5,wx:1.62,nose:1.0,xa:1.05,ya:1.16,xrf:.3,yr:1.86,xrr:-.86,xb:-.98,yd:.8,belt:1.16,tail:.8,door:[1.0,-.03],rdoor:[-.1,-.9],bp:[-.03,-.1],seatY:.8,dsx:.02,rsx:-.68,bed:1},
s:{L:4.75,hw:.91,yb:.32,wr:.36,ra:.43,wx:1.46,nose:.88,xa:1.0,ya:1.0,xrf:.12,yr:1.48,xrr:-.72,xb:-1.56,yd:1.0,belt:.99,tail:1.0,door:[.95,-.2],rdoor:[-.33,-1.22],bp:[-.2,-.33],seatY:.57,dsx:-.1}};
const VG={};
function vGeo(k){if(VG[k])return VG[k];const P=VSP[k],h=P.L/2,lerp=(a,b,t)=>a+(b-a)*t,cl=t=>Math.max(0,Math.min(1,t)),ss=t=>{t=cl(t);return t*t*(3-2*t)};
const endK=x=>{const d=h-Math.abs(x),re=.24;return d>=re?1:.86+.14*Math.sqrt(Math.max(0,1-Math.pow(1-d/re,2)))};
const hwA=x=>P.hw*endK(x)*(1-.05*ss((x-1.1)/(h-1.1)));
const yb=x=>{let y=P.yb+Math.max(0,.55-(h-Math.abs(x)))*.22;for(const c of[P.wx,-P.wx]){const d=x-c;if(Math.abs(d)<P.ra)y=Math.max(y,P.wr+Math.sqrt(P.ra*P.ra-d*d))}return y};
const yt0=x=>x>P.xa?lerp(P.ya,P.nose,Math.pow(cl((x-P.xa)/(h-P.xa)),1.25)):x>P.xb?lerp(P.belt,P.ya,ss((x-P.xb)/(P.xa-P.xb))*.6+.4*((x-P.xb)/(P.xa-P.xb))):lerp(P.yd,P.tail,cl((P.xb-x)/(P.xb+h)));
const yt=x=>{const y=yt0(x),k=endK(x),yc=(y+yb(x))/2;return yc+(y-yc)*k};
const yr=x=>x>P.xrf?lerp(P.yr,yt(P.xa),Math.pow(cl((x-P.xrf)/(P.xa-P.xrf)),.9)):x>P.xrr?P.yr-.035*Math.pow((x-(P.xrf+P.xrr)/2)/((P.xrf-P.xrr)/2),2):lerp(P.yr,yt(P.xb),Math.pow(cl((P.xrr-x)/(P.xrr-P.xb)),k=='u'?1.6:k=='p'?.6:1.1));
const xs=[];for(let x=-h;x<=h+1e-6;x+=.05)xs.push(+x.toFixed(4));[P.xa,P.xb,P.xrf,P.xrr,...P.door,...P.rdoor,...P.bp].forEach(v=>{if(!xs.some(q=>Math.abs(q-v)<.012))xs.push(v)});xs.sort((a,b)=>a-b);
const M=32,N=26,sg=v=>v<0?-1:1,pw=(v,e)=>sg(v)*Math.pow(Math.abs(v),e);
const low=x=>{const a=[],b=yb(x),t=yt(x),yc=(b+t)/2,hh=(t-b)/2,w=hwA(x);for(let i=0;i<M;i++){const q=-Math.PI/2-2*Math.PI*i/M,y=yc+hh*pw(Math.sin(q),2/4.6);let z=pw(Math.cos(q),2/4.4)*w;const f=(yc-y)/hh;if(f>0)z*=1-.07*f*f;else z*=1-.03*f*f;a.push([z,y])}return a};
const gh=x=>{const t=yt(x),hgt=Math.max(0,yr(x)-t),wb=hwA(x)-.035,wt=wb-(k=='s'?.17:.13),a=[];for(let i=0;i<=N;i++){const q=Math.PI*(1-i/N),yy=Math.pow(Math.abs(Math.sin(q)),2/4),zz=pw(Math.cos(q),2/4);a.push([zz*(wb-(wb-wt)*yy),t-.01+hgt*yy])}return a};
const B={};const bk=n=>B[n]||(B[n]={p:[],ix:[],map:{}});
const vid=(b,key,x,z,y)=>{if(b.map[key]===undefined){b.map[key]=b.p.length/3;b.p.push(x,y,z)}return b.map[key]};
const nrm=(a,b2,c)=>{const u=[b2[0]-a[0],b2[1]-a[1],b2[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]};
const L=xs.map(low),Gs=xs.map(x=>x<=P.xa+1e-6&&x>=P.xb-1e-6?gh(x):null),inD=(x,r)=>x<=r[0]+1e-6&&x>=r[1]-1e-6;
const quad=(b,ka,kb,kc,kd,A,Bq,Cq,D)=>{const i0=vid(b,ka,...A),i1=vid(b,kb,...Bq),i2=vid(b,kc,...Cq),i3=vid(b,kd,...D);b.ix.push(i0,i1,i2,i0,i2,i3)};
for(let s=0;s<xs.length-1;s++){const x0=xs[s],x1=xs[s+1],xc=(x0+x1)/2;
 for(let i=0;i<M;i++){const j=(i+1)%M,a=L[s][i],b2=L[s][j],c=L[s+1][j],d=L[s+1][i];const A=[x0,a[0],a[1]],Bq=[x0,b2[0],b2[1]],Cq=[x1,c[0],c[1]],D=[x1,d[0],d[1]];
  const zc=(a[0]+b2[0]+c[0]+d[0])/4,ycq=(a[1]+b2[1]+c[1]+d[1])/4,n=nrm([A[0],A[2],A[1]],[Cq[0],Cq[2],Cq[1]],[Bq[0],Bq[2],Bq[1]]),nl=Math.hypot(...n)||1;
  const side=Math.abs(zc)/hwA(xc)>.93,dr=zc<0&&side&&inD(xc,P.door)&&ycq>yb(xc)+.07;
  quad(bk(dr?'door':'body'),'L'+s+'_'+i,'L'+s+'_'+j,'L'+(s+1)+'_'+j,'L'+(s+1)+'_'+i,[A[0],A[1],A[2]],[Bq[0],Bq[1],Bq[2]],[Cq[0],Cq[1],Cq[2]],[D[0],D[1],D[2]])}
 if(Gs[s]&&Gs[s+1])for(let i=0;i<N;i++){const sc=(i+.5)/N,a=Gs[s][i],b2=Gs[s][i+1],c=Gs[s+1][i+1],d=Gs[s+1][i];
  let m;const sd=sc<.19||sc>.81,cor=!sd&&(sc<.26||sc>.74);
  if(cor)m='body';else if(!sd)m=(xc>P.xrf||xc<P.xrr)?'gl':'body';
  else if(inD(xc,P.bp))m='trim';else if(k=='u'?xc<P.xrr+.1:k=='p'?xc<P.xrr+.02:xc<P.xrr-.22)m='body';else m=(sc<.19&&inD(xc,P.door))?'dg':'gl';
  quad(bk(m),'G'+s+'_'+i,'G'+s+'_'+(i+1),'G'+(s+1)+'_'+(i+1),'G'+(s+1)+'_'+i,[x0,a[0],a[1]],[x0,b2[0],b2[1]],[x1,c[0],c[1]],[x1,d[0],d[1]])}}
/* end caps */
[0,xs.length-1].forEach(s=>{const b=bk('body'),x=xs[s],r=L[s],c=vid(b,'C'+s,x,0,(r[0][1]+r[M/2][1])/2);for(let i=0;i<M;i++){const j=(i+1)%M,i0=vid(b,'L'+s+'_'+i,x,r[i][0],r[i][1]),i1=vid(b,'L'+s+'_'+j,x,r[j][0],r[j][1]);if(s)b.ix.push(c,i1,i0);else b.ix.push(c,i0,i1)}});
const hz=-hwA(P.door[0]),piv=new T.Vector3(P.door[0],0,hz);
const out={P,yb,yt,yr,hwA,low,piv};
for(const n in B){const b=B[n],g=new T.BufferGeometry();let p=b.p;if(n=='door'||n=='dg'){p=p.slice();for(let i=0;i<p.length;i+=3){p[i]-=piv.x;p[i+2]-=piv.z}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(b.ix);g.computeVertexNormals();g.shared=true;out[n]=g}
/* make normals point outward: test the roof */
const tn=out.body.attributes.normal,tp=out.body.attributes.position;let top=0,ti=0;for(let i=0;i<tp.count;i++)if(tp.getY(i)>top){top=tp.getY(i);ti=i}
if(tn.getY(ti)<0)for(const n in B){const g=out[n],ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}g.index.needsUpdate=true;g.computeVertexNormals()}
/* inside of the door */
const di=out.door.clone();{const ix=di.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}di.computeVertexNormals()}out.dIn=di;out.dgIn=out.dg?out.dg.clone():null;
/* door seams */
const seam=(x,sd,y0,y1)=>{const r=low(x),pts=[];r.forEach(([z,y])=>{if(z*sd>0&&Math.abs(z)/hwA(x)>.9&&y>y0&&y<y1)pts.push(new T.Vector3(x,y,z+sd*.004))});pts.sort((a,b)=>a.y-b.y);return pts.length>1?new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.0055,4):null};
out.seams=[];[[...P.door,...P.rdoor]].forEach(a=>a.forEach(x=>[-1,1].forEach(sd=>{const g=seam(x,sd,yb(x)+.06,yt(x)-.01);if(g)out.seams.push(g)})));
return VG[k]=out}
/* v91 لوحات سيارات عراقية (canvas, 8 cached variations) */
let LENSM=null;const LENS=()=>LENSM||(LENSM=new T.MeshStandardMaterial({color:'#dfe8ee',roughness:.02,metalness:.2,transparent:true,opacity:.35,depthWrite:false}));
/* v92 car wheel: tread tyre, 5-spoke alloy, dark barrel, brake disc + caliper, centre cap (wheel units: r .4, axis z) */
const CWG={};function carWheel(wg,s,u,o){if(!CWG.sp){const sp=new T.Shape();sp.moveTo(-.035,.07);sp.lineTo(.035,.07);sp.lineTo(.055,.245);sp.lineTo(-.055,.245);sp.lineTo(-.035,.07);CWG.sp=new T.ExtrudeGeometry(sp,{depth:.035,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:1});CWG.sp.translate(0,0,-.0175);CWG.sp.computeVertexNormals();CWG.sp.shared=true;
CWG.ring=new T.TorusGeometry(.252,.022,8,40);CWG.ring.shared=true;CWG.bar=new T.CylinderGeometry(.25,.25,.2,28,1,true);CWG.bar.rotateX(Math.PI/2);CWG.bar.shared=true;CWG.disc=new T.CylinderGeometry(.19,.19,.025,28);CWG.disc.rotateX(Math.PI/2);CWG.disc.shared=true;CWG.cap=new T.CylinderGeometry(.06,.07,.04,16);CWG.cap.rotateX(Math.PI/2);CWG.cap.shared=true}
const rimM=mat(o.chr?'#d9dde1':(u?'#7c8288':'#a7adb3'),{metalness:.9,roughness:.22}),dk=mat('#1c1d1f',{roughness:.6,metalness:.4});mesh(wg,tyreG(.4,.26,u?46:64,u?.009:.005),mat('#121314',{roughness:.88}),0,0,0);mesh(wg,CWG.bar,dk,0,0,0);
const ds=mesh(wg,CWG.disc,mat('#5d6063',{metalness:.8,roughness:.45}),0,0,s*.02);const cl=rb(wg,.09,.12,.06,.015,mat(o.chr?'#b31b1b':'#2a2b2d',{roughness:.4}),0,.15,s*.045);
const fc=grp(wg,0,0,s*.1);mesh(fc,CWG.ring,rimM,0,0,0);for(let i=0;i<5;i++){const sp=mesh(fc,CWG.sp,rimM,0,0,0);sp.rotation.z=i*Math.PI*2/5}mesh(fc,CWG.cap,rimM,0,0,0);for(let i=0;i<5;i++){const b=cy(fc,.012,.012,.05,dk,Math.cos(i*1.2566+.63)*.045,Math.sin(i*1.2566+.63)*.045,0,6);b.rotation.x=Math.PI/2}}
const PLM=[];function plateM(){if(PLM.length<8){const ar='٠١٢٣٤٥٦٧٨٩',n=String(10000+Math.floor(Math.random()*89999)),gv=['بغداد','البصرة','نينوى','النجف','كربلاء','ذي قار','ميسان','بابل'][PLM.length],L='ABCDEFGHKMNR'[Math.floor(Math.random()*12)];
const tx=ctex(256,72,(g,w,h)=>{g.fillStyle='#f6f6f1';g.fillRect(0,0,w,h);g.strokeStyle='#222';g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#1d3f8f';g.fillRect(6,6,54,h-12);g.fillStyle='#fff';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText('IRQ',33,30);g.font='bold 13px sans-serif';g.fillText('العراق',33,52);
g.fillStyle='#111';g.font='bold 30px sans-serif';g.fillText(n.split('').map(d=>ar[+d]).join('')+' '+L,158,34);g.font='bold 18px sans-serif';g.fillText(n+' '+gv,158,60)});PLM.push(new T.MeshStandardMaterial({map:tx,roughness:.4}))}return PLM[Math.floor(Math.random()*PLM.length)]}

/* v135: seated drivers/operators visible behind the glass (3 meshes each, cached geometry) */
let DRVC=null;
function drvGeo(){if(DRVC)return DRVC;const tr=(g,x,y,z,rx,ry,rz,sx,sy,sz)=>{g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),new T.Vector3(sx||1,sy||1,sz||1)));return g};
const V=(x,y,z)=>new T.Vector3(x,y,z),limb=(a,b,r)=>{const d=new T.Vector3().subVectors(b,a),L=d.length(),g=new T.CylinderGeometry(r,r*.9,L,8);g.translate(0,L/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));g.translate(a.x,a.y,a.z);return g};
const cloth=merge([tr(new T.CylinderGeometry(.16,.19,.56,12),0,.3,0,0,0,0,1,1,.72),tr(new T.SphereGeometry(.17,12,8),0,.56,0,0,0,0,1.05,.55,.75),limb(V(0,.5,-.17),V(.2,.32,-.21),.056),limb(V(.2,.32,-.21),V(.42,.42,-.13),.05),limb(V(0,.5,.17),V(.2,.32,.21),.056),limb(V(.2,.32,.21),V(.42,.42,.13),.05),tr(new T.BoxGeometry(.44,.15,.17),.2,.04,-.1),tr(new T.BoxGeometry(.44,.15,.17),.2,.04,.1)]);
const skin=merge([tr(new T.SphereGeometry(.115,14,10),.01,.77,0,0,0,0,.95,1.08,.9),tr(new T.CylinderGeometry(.05,.055,.1,8),0,.64,0),tr(new T.SphereGeometry(.045,8,6),.44,.43,-.13),tr(new T.SphereGeometry(.045,8,6),.44,.43,.13)]);
const hair=tr(new T.SphereGeometry(.123,14,8,0,Math.PI*2,0,Math.PI*.5),-.012,.79,0,0,0,0,.98,.9,.93);
const shem=merge([tr(new T.SphereGeometry(.132,14,8,0,Math.PI*2,0,Math.PI*.55),-.006,.78,0),tr(new T.CylinderGeometry(.1,.18,.3,12,1,true),-.05,.63,0,0,0,.22)]);
const agal=tr(new T.TorusGeometry(.12,.014,6,18),-.01,.865,0,Math.PI/2);
const helm=merge([tr(new T.SphereGeometry(.137,14,8,0,Math.PI*2,0,Math.PI*.5),0,.8,0),tr(new T.CylinderGeometry(.165,.165,.014,16),.02,.8,0)]);
return DRVC={cloth,skin,hair,shem,agal,helm,M:{}}}
function dMat(c){const C=drvGeo().M;return C[c]||(C[c]=new T.MeshStandardMaterial({color:c,roughness:.8}))}
const DLK=[['#f3f1ea','#a8754f','s'],['#2d3a4a','#c39272','h'],['#e9e7df','#8e5f42','s'],['#5b6f5a','#d1a07f','h'],['#e4e1d8','#9a6a4a','s'],['#3c3f44','#b88563','h']];
function driver(P,x,y,z,i,o){o=o||{};const D=drvGeo(),L=DLK[(i||0)%DLK.length],g=grp(P,x,y,z);const m=(geo,c)=>{const e=new T.Mesh(geo,dMat(c));e.castShadow=false;g.add(e);return e};
m(D.cloth,o.vest?'#e8701a':L[0]);m(D.skin,L[1]);if(o.helm)m(D.helm,'#f2c21b');else if(L[2]=='s'){m(D.shem,i%4==0?'#c94b4b':'#f4f4f2');m(D.agal,'#141414')}else m(D.hair,'#1d1611');g.userData.drv=1;return g}
function vehicle(c,k,o={}){const V=vGeo(k),P=V.P,h=P.L/2,g=new T.Group(),u=k!='s',pk=k=='p';
const paint=(QL>0?new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.24,metalness:.55,clearcoat:.9,clearcoatRoughness:.1,side:T.DoubleSide},o.pm||{})):mat(c,Object.assign({roughness:.24,metalness:.55,side:T.DoubleSide},o.pm||{}))),glass=new T.MeshStandardMaterial({color:'#2a3d48',roughness:.03,metalness:.45,transparent:true,opacity:.44,depthWrite:false,side:T.DoubleSide}),blk=mat('#17181a',{roughness:.55}),trim=mat('#0c0d0f',{roughness:.2,metalness:.4}),chr=mat('#dfe3e6',{roughness:.12,metalness:1}),inn=mat('#2c2926',{roughness:.9}),seatM=mat(u?'#c9b597':'#3a3532',{roughness:.7});
const add=(geo,m,p)=>{const o2=sh(new T.Mesh(geo,m));(p||g).add(o2);return o2};
add(V.body,paint);if(V.gl){const gm=add(V.gl,glass);gm.castShadow=false}if(V.trim)add(V.trim,trim);V.seams.forEach(s=>add(s,blk));
const door=grp(g,V.piv.x,0,V.piv.z);add(V.door,paint,door);add(V.dIn,mat('#3b3734',{roughness:.8}),door);if(V.dg){const d2=add(V.dg,glass,door);d2.castShadow=false}
/* interior: dark cabin, seats, dash, wheel */
const cx=(P.xa+P.xb)/2-.05,cw=P.xa-P.xb-.05,fy=P.seatY-.2;bx(g,cw,fy-P.yb,P.hw*2-.14,inn,cx,(fy+P.yb)/2,0);bx(g,P.L-1.1,.04,P.hw*2-.2,inn,0,V.yt(0)-.08,0).visible=false;
for(const z of[-.42,.42]){rb(g,.52,.13,.5,.05,seatM,P.dsx,P.seatY-.06,z);const bk2=rb(g,.13,.62,.48,.05,seatM,P.dsx-.3,P.seatY+.25,z);bk2.rotation.z=.18;rb(g,.09,.16,.26,.04,seatM,P.dsx-.36,P.seatY+.62,z)}
{const rx=P.rsx!=null?P.rsx:P.dsx-(u?1.0:.9),rw=(V.hwA(rx)-.16)*2;rb(g,.5,.13,rw,.05,seatM,rx,P.seatY-.06,0);const rbk=rb(g,.12,u?.6:.5,rw,.05,seatM,rx-.28,P.seatY+(u?.25:.2),0);rbk.rotation.z=.2}
const dsh=rb(g,.36,.2,(V.hwA(P.xa-.25)-.14)*2,.06,mat('#1f1d1b',{roughness:.6}),P.xa-.3,P.ya-.1,0);
const sw=new T.Mesh(new T.TorusGeometry(.17,.022,8,24),blk);sw.rotation.y=Math.PI/2;sw.rotation.x=0;sw.rotation.z=.0;const swg=grp(g,P.dsx+.52,P.seatY+.42,-.42);swg.rotation.z=.45;swg.add(sw);
/* wheels */
const ws=P.wr/.4;[[P.wx,1],[P.wx,-1],[-P.wx,1],[-P.wx,-1]].forEach(([a,s])=>{const wg=grp(g,a,P.wr,s*(P.hw-.15));wg.scale.setScalar(ws);wg.userData.wh=1;carWheel(wg,s,u,o);
if(u){const ar=new T.Mesh(new T.TorusGeometry(P.ra+.02,.05,6,24,Math.PI),blk);ar.position.set(a,P.wr,s*(P.hw-.03));ar.scale.z=.7;g.add(ar)}});
/* underbody + rockers */
bx(g,P.L-.9,.08,P.hw*1.45,mat('#0b0b0c',{roughness:.9}),0,P.yb-.01,0);for(const s of[-1,1])bx(g,P.wx*2-P.ra*2-.06,.09,.05,u?chr:blk,0,P.yb+.06,s*(V.hwA(0)-.01));
if(u)for(const s of[-1,1])rb(g,P.wx*2-P.ra*2-.1,.04,.22,.02,blk,0,P.yb-.06,s*(P.hw-.02));
/* front: grille, lights, bumper, plate */
const ny=V.yt(h-.05),by=V.yb(h-.05),fx=h,gw=u?1.05:.7,gh2=u?.32:.2;
rb(g,.06,gh2,gw,.03,trim,fx,ny-.1-gh2/2,0);for(let i=0;i<(u?4:3);i++)bx(g,.02,.018,gw-.06,o.chr||u?chr:blk,fx+.03,ny-.12-i*(gh2/(u?4:3)),0);
const hl=mat('#fffbe8',{emissive:'#fff1c0',emissiveIntensity:.6,roughness:.05,metalness:.3}),tl=mat('#b3121b',{emissive:'#700',emissiveIntensity:.6,roughness:.15});
for(const s of[-1,1]){const hg=grp(g,fx-.03,ny-.1,s*(gw/2+.2));hg.rotation.y=-s*.22;rb(hg,.07,u?.16:.13,u?.34:.4,.03,trim,-.015,0,0);const lens=rb(hg,.05,u?.13:.105,u?.31:.37,.03,LENS(),.012,0,0);lens.castShadow=false;
for(const zz of[-.08,.07]){const b=cy(hg,.042,.05,.03,hl,.03,-.005,zz*(u?.85:1),14);b.rotation.z=Math.PI/2}bx(hg,.012,.016,u?.26:.3,mat('#eaf4ff',{emissive:'#cfe6ff',emissiveIntensity:.8}),.045,u?.05:.04,0);
const tg=grp(g,-h+.02,pk?1.0:V.yt(-h+.05)-.12,s*(V.hwA(-h+.05)-.22));rb(tg,.07,u?.26:.14,.32,.03,trim,0,0,0);rb(tg,.05,u?.22:.11,.29,.03,tl,-.016,0,0);for(let i=0;i<3;i++)bx(tg,.012,.014,.24,mat('#ff3b3b',{emissive:'#a00',emissiveIntensity:.9}),-.044,(u?-.06:-.025)+i*(u?.06:.025),0);
const ind=rb(g,.12,.03,.012,.01,mat('#ff9a1f',{emissive:'#a85000',emissiveIntensity:.5}),P.xa+.25,V.yt(P.xa+.25)-.12,s*(V.hwA(P.xa+.25)+.004))}
/* wipers + exhaust */
for(const zz of[-.32,.18]){const w=bx(g,.02,.015,.55,mat('#0d0d0d',{roughness:.6}),P.xa-.02,V.yt(P.xa)+.03,zz);w.rotation.y=.35}
const ex=cy(g,.035,.035,.16,mat('#b8bcc0',{metalness:1,roughness:.25}),-h-.02,V.yb(-h+.2)+.05,.45*P.hw,10);ex.rotation.z=Math.PI/2;
rb(g,.2,.24,V.hwA(h-.1)*2*.9,.08,u?blk:paint,fx-.06,by+.15,0);rb(g,.2,.24,V.hwA(-h+.1)*2*(pk?1.02:.9),.08,pk?chr:u?blk:paint,-h+.06,V.yb(-h+.05)+.15,0);
{const pl=plateM();const a=bx(g,.03,.12,.44,pl,fx+.05,by+.17,0);const b=bx(g,.03,.12,.44,pl,-h-.05,V.yb(-h+.05)+.2,0);b.rotation.y=Math.PI}
/* mirrors, handles, chrome belt, roof rails */
for(const s of[-1,1]){const mz=s*(V.hwA(P.xa-.2)+.09),m2=rb(g,.12,.12,.2,.03,paint,P.xa-.2,V.yt(P.xa-.2)+.07,mz);m2.rotation.y=s*.15;bx(g,.06,.03,.1,blk,P.xa-.22,V.yt(P.xa-.2)+.03,mz-s*.08)}
const hy=V.yt(0)-.12,hd=(x,s,p)=>{const z=s*(V.hwA(x)+.012);const m2=rb(p||g,.17,.035,.03,.012,chr,x-(p?V.piv.x:0),hy,z-(p?V.piv.z:0));return m2};
hd(P.door[1]+.22,-1,door);hd(P.door[1]+.22,1);hd(P.rdoor[1]+.3,-1);hd(P.rdoor[1]+.3,1);
if(o.chr||u)for(const s of[-1,1])bx(g,P.xa-P.xb-.3,.018,.012,chr,(P.xa+P.xb)/2-.05,V.yt((P.xa+P.xb)/2)+.003,s*(V.hwA(0)-.02));
if(o.rail)for(const s of[-1,1]){bx(g,P.xrf-P.xrr-.1,.04,.04,chr,(P.xrf+P.xrr)/2,P.yr+.04,s*(P.hw-.28));}
if(pk){const x0=-h+.04,x1=P.xb+.02,bl=x1-x0,bc=(x0+x1)/2,wz=V.hwA(bc)-.05,top=1.2,fl=P.yd,wh=top-fl,cap=mat('#1b1c1e',{roughness:.5}),lin=mat('#26272a',{roughness:.95});
bx(g,bl,.04,wz*2-.08,lin,bc,fl+.02,0);for(const s of[-1,1]){bx(g,bl,wh,.07,paint,bc,fl+wh/2,s*wz);bx(g,bl+.02,.05,.13,cap,bc,top+.02,s*(wz-.02));bx(g,bl-.1,wh-.08,.02,lin,bc,fl+wh/2,s*(wz-.045));rb(g,P.ra*2,.32,.26,.06,lin,-P.wx,fl+.16,s*(wz-.17))}
bx(g,.07,wh,wz*2+.07,paint,x0+.035,fl+wh/2,0);bx(g,.02,wh-.1,wz*2-.12,lin,x0+.08,fl+wh/2,0);bx(g,.03,.06,.3,blk,x0-.01,top-.13,0);bx(g,.09,.05,wz*2+.1,cap,x0+.035,top+.02,0);
bx(g,.07,wh+.06,wz*2+.07,paint,x1-.035,fl+wh/2+.03,0);for(let i=0;i<3;i++)bx(g,.04,.05,wz*2-.1,chr,x1-.02,top+.12+i*.16,0);for(const s of[-1,1])bx(g,.05,.5,.05,chr,x1-.02,top+.25,s*(wz-.1));
if(o.load){const L2=o.load,bm=mat('#c9724a',{roughness:.95}),cm=mat('#e8e0cf',{roughness:.9}),lm=mat('#d2b26a',{roughness:.8});if(L2.b)for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let e=0;e<2;e++)rb(g,.24,.1,.12,.01,bm,x0+.35+a*.27,fl+.07+e*.11+b*0,-.45+b*.14);
if(L2.c)for(let i=0;i<4;i++){const q=rb(g,.5,.14,.34,.06,cm,x1-.45-(i%2)*.55,fl+.09+Math.floor(i/2)*.15,.25+(i%2)*.05);q.rotation.y=.1*(i%2)}
if(L2.l){const ld=grp(g,bc,top+.06,-wz+.3);ld.rotation.z=-.08;for(const zz of[-.17,.17])bx(ld,bl+.9,.05,.04,lm,0,0,zz);for(let i=0;i<8;i++)bx(ld,.04,.035,.34,lm,-bl/2-.3+i*(bl+.6)/7,0,0)}}}
g.traverse(m=>{if(m.isMesh)m.receiveShadow=true});
if(o.drv!=null)g.userData.dr=driver(g,P.dsx-.1,P.seatY,-.42,o.drv);g.userData.veh={k,V,sw:swg,dsh,door,P,seat:new T.Vector3(P.dsx+.02,P.seatY,-.42),out:new T.Vector3(P.door[1]+.15,0,-(P.hw+.6)),open:0};
return g}
/* v147 (owner: «السيارة من داخل خلّيها واقعية أكثر»): a real cockpit, built only for the boss's own car: dark cabin lining (the painted pillars no longer show from inside), shaped dashboard with a wood/metal strip, live instrument cluster (speed needle + digital km/h), centre screen, AC vents, centre console with the gear lever, a proper leather steering wheel that turns with the steering, rear-view mirror, sun visors, and the boss's hands on the wheel (only in the inside view) */
function cockpit(g){const VH=g.userData.veh;if(!VH||!VH.V||g.userData.ck)return;const V=VH.V,P=V.P,u=VH.k!='s',ck=grp(g),sy=P.seatY,dz=-.42;g.userData.ck=ck;
const lin=new T.MeshStandardMaterial({color:'#2a2826',roughness:.95,side:T.DoubleSide}),head=new T.MeshStandardMaterial({color:'#6f6a63',roughness:1}),soft=mat('#141312',{roughness:.85,envMapIntensity:.25}),pl=mat('#1a1918',{roughness:.5,metalness:.1}),wood=mat(u?'#5b3a22':'#4b4f55',{roughness:.35,metalness:u?.05:.7}),chr=mat('#c9cdd1',{roughness:.2,metalness:1});
/* lining: the car body again, faces turned inward, slightly smaller → dark cabin walls + light roof lining */
{const b=V.body.clone();const ix=b.index.array;for(let i=0;i<ix.length;i+=3){const t2=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t2}b.computeVertexNormals();const cx=(P.xa+P.xb)/2,cyy=(V.yb(cx)+V.yt(cx))/2;b.translate(-cx,-cyy,0);b.scale(.985,.97,.975);b.translate(cx,cyy,0);
const m1=new T.Mesh(b,lin);m1.castShadow=false;ck.add(m1);
const hl=new T.Mesh(new T.PlaneGeometry(P.xa-P.xb-.35,(V.hwA(0)-.12)*2),head);hl.rotation.x=Math.PI/2;hl.position.set((P.xa+P.xb)/2-.05,V.yt(0)-.06,0);hl.castShadow=false;ck.add(hl)}
VH.sw.visible=false;VH.dsh.visible=false;
/* dashboard */
const dx=P.xa-.33,dw=(V.hwA(dx)-.07)*2,dy=P.ya-.17;
rb(ck,.62,.26,dw,.09,soft,dx+.02,dy,0);rb(ck,.42,.06,dw-.04,.03,soft,dx+.12,dy+.15,0);
rb(ck,.05,.07,dw-.18,.02,wood,dx-.29,dy-.02,0);
/* instrument binnacle + live cluster */
const bn=rb(ck,.22,.15,.52,.06,soft,dx-.03,dy+.22,dz);bn.rotation.z=-.18;
const cv=document.createElement('canvas');cv.width=512;cv.height=192;const ct=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
const dial=(x,y,r,a,lab,max,step)=>{ct.strokeStyle='rgba(120,190,255,.55)';ct.lineWidth=3;ct.beginPath();ct.arc(x,y,r,Math.PI*.75,Math.PI*2.25);ct.stroke();ct.fillStyle='#e9f2ff';ct.strokeStyle='#e9f2ff';ct.font='bold 13px sans-serif';ct.textAlign='center';
for(let v=0;v<=max;v+=step){const q=Math.PI*.75+v/max*Math.PI*1.5;ct.lineWidth=2;ct.beginPath();ct.moveTo(x+Math.cos(q)*(r-4),y+Math.sin(q)*(r-4));ct.lineTo(x+Math.cos(q)*(r-14),y+Math.sin(q)*(r-14));ct.stroke();ct.fillText(String(v),x+Math.cos(q)*(r-26),y+Math.sin(q)*(r-26)+4)}
const q=Math.PI*.75+Math.min(1,a/max)*Math.PI*1.5;ct.strokeStyle='#ff4b3a';ct.lineWidth=4;ct.beginPath();ct.moveTo(x,y);ct.lineTo(x+Math.cos(q)*(r-10),y+Math.sin(q)*(r-10));ct.stroke();ct.fillStyle='#222';ct.beginPath();ct.arc(x,y,8,0,7);ct.fill();ct.fillStyle='#9fb6cc';ct.font='11px sans-serif';ct.fillText(lab,x,y+r*.55)};
let lastK=-1;const draw=(kmh,rv)=>{const k=Math.round(kmh)*2+(rv?1:0);if(k===lastK)return;lastK=k;ct.fillStyle='#07090c';ct.fillRect(0,0,512,192);dial(110,100,84,kmh,'km/h',60,10);dial(402,100,84,Math.min(7,.9+kmh/12),'x1000 rpm',7,1);
ct.fillStyle='#e9f2ff';ct.font='bold 34px sans-serif';ct.textAlign='center';ct.fillText(String(Math.round(kmh)),256,92);ct.font='13px sans-serif';ct.fillStyle='#9fb6cc';ct.fillText('km/h',256,112);ct.font='bold 20px sans-serif';ct.fillStyle=rv?'#ffb14a':'#7dff9a';ct.fillText(rv?'R':'D',256,150);tx.needsUpdate=true};draw(0,0);
const cl=new T.Mesh(new T.PlaneGeometry(.44,.165),new T.MeshBasicMaterial({map:tx,toneMapped:false}));cl.position.set(dx-.15,dy+.215,dz);cl.rotation.y=-Math.PI/2;cl.rotation.x=0;cl.rotateX(-.25);cl.castShadow=false;ck.add(cl);ck.userData.draw=draw;
/* centre screen */
{const sc=ctex(256,160,(g2,w,h)=>{const gr=g2.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#10263d');gr.addColorStop(1,'#071422');g2.fillStyle=gr;g2.fillRect(0,0,w,h);g2.strokeStyle='#2f5f86';g2.lineWidth=7;for(const [a,b,c,d] of [[0,110,256,80],[60,0,90,160],[150,0,200,160],[0,40,256,55]]){g2.beginPath();g2.moveTo(a,b);g2.lineTo(c,d);g2.stroke()}
g2.fillStyle='#3fa0ff';g2.beginPath();g2.moveTo(128,70);g2.lineTo(140,100);g2.lineTo(128,93);g2.lineTo(116,100);g2.closePath();g2.fill();g2.fillStyle='rgba(0,0,0,.45)';g2.fillRect(0,0,w,26);g2.fillStyle='#e9f2ff';g2.font='bold 15px sans-serif';g2.textAlign='center';g2.fillText('N  ·  GPS',128,18)});
const sb=rb(ck,.05,.2,.32,.02,pl,dx-.29,dy+.12,0);sb.rotation.z=-.15;const sp2=new T.Mesh(new T.PlaneGeometry(.29,.18),new T.MeshBasicMaterial({map:sc,toneMapped:false}));sp2.position.set(dx-.32,dy+.125,0);sp2.rotation.y=-Math.PI/2;sp2.rotateX(-.15);ck.add(sp2)}
/* AC vents */
for(const z of[-dw/2+.16,-.13,.13,dw/2-.16]){const vg=grp(ck,dx-.3,dy+.02,z);rb(vg,.03,.07,.14,.02,pl,0,0,0);for(let i=0;i<3;i++)bx(vg,.012,.006,.12,chr,-.016,-.02+i*.02,0)}
/* centre console + gear lever */
{const cx2=P.dsx+.15;rb(ck,dx-.3-cx2+.05,.26,.24,.05,soft,(dx-.3+cx2)/2,sy+.02,0);rb(ck,.6,.03,.2,.01,wood,cx2+.25,sy+.155,0);const lv=cy(ck,.012,.014,.16,chr,cx2+.25,sy+.24,0,8);cy(ck,.032,.03,.06,pl,cx2+.25,sy+.33,0,12);rb(ck,.5,.08,.22,.03,soft,cx2-.25,sy+.12,0)}
/* steering column + wheel (turns with the steering) */
{const col=grp(ck,P.dsx+.45,sy+.27,dz);col.rotation.z=.45;cy(col,.035,.045,.32,pl,.16,0,0,10).rotation.z=Math.PI/2;const wh=grp(col,0,0,0);
const rim=new T.Mesh(new T.TorusGeometry(.185,.026,10,36),mat('#141312',{roughness:.55}));rim.rotation.y=Math.PI/2;wh.add(rim);
const hub=rb(wh,.06,.12,.13,.03,pl,.01,0,0);const lg=cy(wh,.028,.028,.012,chr,-.025,0,0,16);lg.rotation.z=Math.PI/2;
{const spm=mat('#1d1c1b',{roughness:.5});bx(wh,.022,.04,.13,spm,0,-.01,.095);bx(wh,.022,.04,.13,spm,0,-.01,-.095);bx(wh,.022,.12,.045,spm,0,-.1,0)}bx(wh,.022,.03,.06,chr,-.005,.0,.11);bx(wh,.022,.03,.06,chr,-.005,.0,-.11);ck.userData.swh=wh;
/* the boss's hands on the wheel at «ten to two» + sleeves (inside view only) */
const arms=grp(ck),skn=mat('#b7845f',{roughness:.7}),slv=mat(G&&G.look=='s'?'#24303f':'#eeeae0',{roughness:.85});ck.userData.arms=arms;arms.visible=false;
col.updateMatrix();for(const s2 of[-1,1]){const hp=new T.Vector3(0,.1,s2*.16).applyMatrix4(col.matrix);const h=new T.Mesh(new T.SphereGeometry(.036,12,8),skn);h.scale.set(1.1,.85,1.25);h.position.copy(hp);arms.add(h)}}
/* rear-view mirror + sun visors */
{const mx=P.xa-.32+(P.xrf-P.xa)*.25,my=V.yt(mx)-.1;cy(ck,.01,.01,.08,pl,mx,my+.04,0,6);const mr=rb(ck,.03,.07,.24,.025,pl,mx,my-.02,0);const gl2=new T.Mesh(new T.PlaneGeometry(.22,.055),mat('#8fa4b2',{roughness:.05,metalness:.9}));gl2.position.set(mx-.017,my-.02,0);gl2.rotation.y=-Math.PI/2;ck.add(gl2);
for(const z of[-.42,.42]){const v=rb(ck,.2,.02,.36,.01,head,mx-.06,V.yt(mx-.06)-.05,z);v.rotation.z=.1}}
ck.traverse(o=>{if(o.isMesh)o.castShadow=false})}
function car(c,x,z,ry,type='car',o){{const v=vehicle(c,type=='pick'?'p':'s',type=='pick'?Object.assign({load:{b:1,c:1,l:1}},o||{}):(o||{}));v.position.set(x,0,z);v.rotation.y=ry;scene.add(v);return v}const G2=carGeo(),g=grp(scene,x,0,z);g.rotation.y=ry;g.userData.veh0=1;
const paint=mat(c,{roughness:.22,metalness:.55}),gl=mat('#121a21',{roughness:.04,metalness:.9}),blk=mat('#16171a',{roughness:.6}),chr=mat('#dfe3e6',{roughness:.12,metalness:1}),pk=type=='pick';
const L=pk?4.9:4.6,h=L/2,W=h-.95,cb=carBody(L,pk);
mesh(g,cb.body,paint,0,0,0);mesh(g,cb.gl,gl,0,0,0);
const f=cb.f;if(pk){rb(g,1.85,.08,1.66,.03,paint,f-1.15,1.54,0);rb(g,h+f-1.85,.07,1.6,.02,blk,(-h+f-1.85)/2,1.0,0);for(const zz of[-.82,.82])rb(g,h+f-1.9,.42,.09,.03,paint,(-h+f-1.9)/2,1.2,zz);rb(g,.1,.42,1.7,.03,paint,-h+.05,1.2,0)}
else{for(const zz of[-.76,.76]){bx(g,.08,.5,.05,paint,-.05,1.24,zz)}}
/* dark underbody (no floating look) + side skirts, chrome belt line, mirrors, handles */
bx(g,L-.4,.12,1.6,blk,0,.24,0);
for(const zz of[-.86,.86]){bx(g,L*.6,.025,.02,chr,0,.97,zz*1.03);rb(g,.18,.11,.14,.03,paint,pk?h-1.3:h-1.4,1.06,zz*1.12);bx(g,.2,.04,.02,chr,.2,.82,zz*1.03);bx(g,.2,.04,.02,chr,-.9,.82,zz*1.03);bx(g,W*2-1.05,.12,.04,blk,0,.36,zz*1.0)}
/* bumpers, grille, lights */
rb(g,.16,.22,1.78,.07,blk,h+.08,.42,0);rb(g,.16,.22,1.78,.07,blk,-h-.08,.42,0);
bx(g,.04,.2,.95,blk,h+.12,.68,0);for(let i=0;i<3;i++)bx(g,.02,.02,.9,chr,h+.145,.62+i*.06,0);
const hl=mat('#fffbe8',{emissive:'#fff1c0',emissiveIntensity:.6,roughness:.05,metalness:.3}),tl=mat('#c0141d',{emissive:'#800',emissiveIntensity:.6,roughness:.15});
for(const zz of[-.6,.6]){rb(g,.1,.13,.36,.04,hl,h+.06,.76,zz);rb(g,.1,.12,.38,.04,tl,-h-.06,.78,zz)}
bx(g,.03,.13,.46,mat('#f4f4ee'),h+.21,.44,0);bx(g,.03,.13,.46,mat('#f4f4ee'),-h-.21,.47,0);
/* wheels: tyre + alloy rim with spokes + brake disc */
[[W,.84],[W,-.84],[-W,.84],[-W,-.84]].forEach(([a,b])=>{const wg=grp(g,a,.4,b);wg.userData.wh=1;const t1=mesh(wg,G2.tyre,'#111214',0,0,0);mesh(wg,G2.rim,chr,0,0,Math.sign(b)*.05);mesh(wg,G2.hub,'#3a3d40',0,0,Math.sign(b)*.12);
for(let i=0;i<5;i++){const sp=bx(wg,.05,.28,.03,chr,0,0,Math.sign(b)*.11);sp.rotation.z=-i*Math.PI*2/5;sp.position.set(Math.sin(i*1.2566)*.12,Math.cos(i*1.2566)*.12,Math.sign(b)*.11)}});
return g}


/* ---- v13: district sign + map board (owner: «علامة مكتوب بيها هاي منطقة القرنة، وخريطة القضاء تطلع») ---- */
let DB=null;
function mapCanvas(l){const M=window.IQMAP,W=1024,H=640,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
g.fillStyle='#f7f3e8';g.fillRect(0,0,W,H);g.fillStyle='#1f6b45';g.fillRect(0,0,W,92);g.fillStyle='#f2c21b';g.fillRect(0,92,W,8);
g.direction=DIR;g.textAlign='right';g.fillStyle='#fff';g.font='800 50px Cairo, Tahoma, sans-serif';
const iq=l&&l.c=='IQ',pn=iq?(l.p||''):'',an=l?(l.a||''):'';
g.fillText(an?TL('📍 قضاء '+an,'📍 '+an+' District'):TL('📍 موقع شركتك','📍 Your company location'),W-30,64);g.font='600 30px Cairo, Tahoma, sans-serif';g.textAlign='left';g.fillText(pn?TL('محافظة '+pn,PNM(pn)+' Province'):'',30,62);
if(!M||!iq){g.textAlign='center';g.fillStyle='#4a4f55';g.font='700 40px Cairo, Tahoma, sans-serif';g.fillText(l?TL('شركتك في '+an,'Your company is in '+an):TL('اختر مكان شركتك من «القضاء»','Choose your company location in "District"'),W/2,H/2+20);return c}
const gov=M.g[pn]||M.g[pn=='حلبجة'?'السليمانية':''],dc=(M.d[pn]||{})[an];
/* zoom box = the governorate (+ margin), main map on the right 680px, Iraq inset on the left */
const box=(rings,pad)=>{let a=1e9,b=1e9,cc=-1e9,d=-1e9;rings.forEach(r=>r.forEach(([x,y])=>{a=Math.min(a,x);b=Math.min(b,y);cc=Math.max(cc,x);d=Math.max(d,y)}));const w=cc-a,h=d-b;return[a-w*pad,b-h*pad,cc+w*pad,d+h*pad]};
const all=[].concat(...Object.values(M.g));
const draw=(bb,X0,Y0,Wd,Hd,hi,thin)=>{let [x0,y0,x1,y1]=bb;const k=Math.min(Wd/((x1-x0)*Math.cos(33*Math.PI/180)),Hd/(y1-y0)),cx=(x0+x1)/2,cy=(y0+y1)/2,kx=k*Math.cos(33*Math.PI/180);
const P=(x,y)=>[X0+Wd/2+(x-cx)*kx,Y0+Hd/2-(y-cy)*k];
g.save();g.beginPath();g.rect(X0,Y0,Wd,Hd);g.clip();g.fillStyle='#dbe9ef';g.fillRect(X0,Y0,Wd,Hd);
const ring=r=>{g.beginPath();r.forEach(([x,y],i)=>{const q=P(x,y);i?g.lineTo(...q):g.moveTo(...q)});g.closePath()};
Object.entries(M.g).forEach(([n,rs])=>rs.forEach(r=>{ring(r);g.fillStyle=n==pn||(pn=='حلبجة'&&n=='السليمانية')?(hi||'#cfe7b8'):'#efe6d2';g.fill();g.strokeStyle='#a89f8a';g.lineWidth=thin?1:2;g.stroke()}));
if(gov&&!thin)gov.forEach(r=>{ring(r);g.strokeStyle='#1f6b45';g.lineWidth=4;g.stroke()});
g.strokeStyle='#3d8fd1';g.lineWidth=thin?1.5:4;g.lineCap='round';g.lineJoin='round';M.r.forEach(r=>{g.beginPath();r.forEach(([x,y],i)=>{const q=P(x,y);i?g.lineTo(...q):g.moveTo(...q)});g.stroke()});
g.restore();g.strokeStyle='#5b5f63';g.lineWidth=3;g.strokeRect(X0,Y0,Wd,Hd);return P};
const P=draw(gov?box(gov,.18):box(all,.02),330,118,672,500,null,false);
g.textAlign='center';g.direction=DIR;
{const used=dc?[P(...dc)]:[];Object.entries(M.d[pn]||{}).forEach(([n,[x,y]])=>{if(n==an)return;const [a,b]=P(x,y);g.fillStyle='#6b6f73';g.beginPath();g.arc(a,b,6,0,7);g.fill();if(used.some(([u,v])=>Math.hypot(u-a,v-b)<70))return;used.push([a,b]);g.font='600 21px Cairo, Tahoma, sans-serif';g.fillStyle='#3b3f44';g.fillText(n,a,b-12)})}
if(dc){const [a,b]=P(...dc);g.fillStyle='rgba(200,55,45,.18)';g.beginPath();g.arc(a,b,34,0,7);g.fill();g.fillStyle='#c8372d';g.beginPath();g.moveTo(a,b);g.arc(a,b-34,17,Math.PI*.8,Math.PI*.2);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(a,b-34,7,0,7);g.fill();
g.font='800 34px Cairo, Tahoma, sans-serif';const tw=g.measureText(an).width+28;g.fillStyle='rgba(255,255,255,.92)';g.fillRect(a-tw/2,b-104,tw,46);g.strokeStyle='#c8372d';g.lineWidth=3;g.strokeRect(a-tw/2,b-104,tw,46);g.fillStyle='#c8372d';g.fillText(an,a,b-69)}
/* inset: all Iraq, governorate in red */
draw(box(all,.03),24,118,280,330,'#e0605a',true);g.fillStyle='#2b2f33';g.font='700 26px Cairo, Tahoma, sans-serif';g.fillText(TL('العراق','Iraq'),164,486);
g.font='500 19px Cairo, Tahoma, sans-serif';g.fillStyle='#5b6268';g.textAlign='right';(EN?['— Rivers: Tigris & Euphrates','— Green: your province','— Red: your district']:['— الأنهار: دجلة والفرات','— الأخضر: محافظتك','— الأحمر: قضاؤك']).forEach((t,i)=>g.fillText(t,300,530+i*28));
return c}
function signCanvas(t,s2){const c=document.createElement('canvas');c.width=1024;c.height=420;const g=c.getContext('2d');g.fillStyle='#16784a';rr(g,0,0,1024,420,46);g.fill();g.strokeStyle='#fff';g.lineWidth=14;rr(g,22,22,980,376,34);g.stroke();
g.fillStyle='#fff';g.textAlign='center';g.direction=DIR;g.font='800 150px Cairo, Tahoma, sans-serif';let f=150;while(g.measureText(t).width>900&&f>60){f-=8;g.font=`800 ${f}px Cairo, Tahoma, sans-serif`}g.fillText(t,512,215);
g.font='600 64px Cairo, Tahoma, sans-serif';g.fillText(s2,512,330);return c}
function distBoard(l){if(DB){scene.remove(DB);DB.traverse(o=>{if(o.material&&o.material.map&&o.userData.own){o.material.map.dispose();o.material.dispose()}})}
DB=grp(scene);const an=l&&l.a,pn=l&&l.c=='IQ'?l.p:'';
const tex=c=>{const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=16;return x};
const face=(c,w,h,x,y,z,ry,p,bas)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),bas?new T.MeshBasicMaterial({map:tex(c),color:'#c9c9c9'}):new T.MeshStandardMaterial({map:tex(c),roughness:.6}));m.userData.own=1;m.position.set(x,y,z);m.rotation.y=ry;(p||DB).add(m);return m};
const post='#6b7278';
/* map board inside the wall, facing the street */
const b=grp(DB,2,0,17.9);[-3,3].forEach(x=>cy(b,.09,.11,4.4,post,x,2.2,-.06,10));rb(b,6.5,4.1,.16,.04,'#2b2f33',0,4.35,-.12);face(mapCanvas(l),6.2,3.875,0,4.35,-.03,0,b,1);
/* green road sign on the sidewalk */
if(an){const s=grp(DB,HQ.x+12.5,0,20.3);[-1.7,1.7].forEach(x=>cy(s,.07,.08,4.4,post,x,2.2,0,10));rb(s,4.2,1.8,.14,.03,'#16784a',0,4.1,0);const cv=signCanvas(an,pn?TL('محافظة '+pn+' — أهلاً بكم',PNM(pn)+' Province — Welcome'):TL('أهلاً بكم','Welcome'));face(cv,4.1,1.68,0,4.1,.09,0,s);face(cv,4.1,1.68,0,4.1,-.09,Math.PI,s)}
DB.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})}

function taxi(x,z,ry){const g=car('#f2c21b',x,z,ry);const sg=grp(g,-.42,1.53,0);rb(sg,.5,.16,.22,.04,'#1d1f22',0,0,0);bx(g,2.9,.1,.02,'#f4f4f2',-.2,.66,.915);bx(g,2.9,.1,.02,'#f4f4f2',-.2,.66,-.915);return g}
function kia(x,z,ry){const g=grp(scene,x,0,z);g.rotation.y=ry;const w=mat('#f1f1ec',{roughness:.35,metalness:.3}),gl=mat('#1b2730',{roughness:.06,metalness:.85});rb(g,5.6,1.9,2,.2,w,0,1.35,0);rb(g,4.2,.6,2.02,.08,gl,-.4,1.75,0);rb(g,.1,.8,1.7,.05,gl,2.78,1.7,0);bx(g,5.62,.14,2.04,mat('#1f6b45'),0,1.0,0);const W2=CARG.wheel||carGeo().wheel;[[1.9,.95],[1.9,-.95],[-1.9,.95],[-1.9,-.95]].forEach(([a,b])=>mesh(g,W2,'#141516',a,.36,b));return g}
function fireworks(x,y,z){const N=420,P=new Float32Array(N*3),V=[],C=new Float32Array(N*3),cols=[[1,.8,.2],[1,.3,.3],[.3,.9,.4],[.4,.7,1],[1,1,1]];for(let i=0;i<N;i++){const b=Math.floor(i/70),c=cols[b%5],a=Math.random()*Math.PI*2,e=Math.random()*2-1,sp=6+Math.random()*5,r=Math.sqrt(1-e*e);V.push([Math.cos(a)*r*sp,e*sp,Math.sin(a)*r*sp,b*.45]);P[i*3]=x+(b%3-1)*6;P[i*3+1]=y+(b%2)*5;P[i*3+2]=z;C.set(c,i*3)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));const m=new T.PointsMaterial({size:1.5,vertexColors:true,transparent:true,depthWrite:false,fog:false});const pts=new T.Points(g,m);pts.renderOrder=6;scene.add(pts);if(FW){scene.remove(FW.p);FW.p.geometry.dispose()}FW={p:pts,V,O:P.slice(),t:0}}
function fwStep(dt){if(!FW)return;FW.t+=dt;const a=FW.p.geometry.attributes.position;for(let i=0;i<FW.V.length;i++){const v=FW.V[i],k=Math.max(0,FW.t-v[3]);a.setXYZ(i,FW.O[i*3]+v[0]*k,FW.O[i*3+1]+v[1]*k-4.9*k*k*.4,FW.O[i*3+2]+v[2]*k)}a.needsUpdate=true;FW.p.material.opacity=Math.max(0,1-Math.max(0,FW.t-2.2)/2);if(FW.t>4.6){scene.remove(FW.p);FW.p.geometry.dispose();FW=null}}
/* ---- static world ---- */
const WXO={},STC=[],LOTC=[];let BHM=null,CTK=0,WXK='',dust=0,heat=0,frost=0,FLASH=0;let whL=null,INC=null,BIN=null,LOOKT=-99,CL={y:0,p:0},SND_HIT=0,BCG=null,DRV=null,JX=0,JY=0,PGs=0,PB=0,PBt=0,GEAR=1,PEDS=[],lunchG,FW=null,people,hqG,whG,crG,siteG,cityG,crane,truck,mixer,rain,whS,noSto,siteS,flag,crew=[],cars=[],DESKS=[],BOSSP=null,bossP=null;
/* v23 (owner: «الشغل مو بس داخل الشركة: بيت مهدوم يصلحوه، بيت ما بي كهرباء…»): a neighbourhood behind the street with houses; outside jobs happen at the OUTL lots */
const OUTL=[];let hoodG=null;const LM={};
const HN=[-78,-60,-42,-24,22,40,58,76],HS=[-78,-60,-42,-24,-2,22,40,58,76],JOBL=[['n',-60],['s',-42],['n',22],['s',40],['n',-24],['s',-2],['n',58],['s',-78]];
function lm(){if(LM.ok)return LM;LM.ok=1;LM.fac=c=>LM['f'+c]||(LM['f'+c]=new T.MeshStandardMaterial({map:rep(TX2.res,10/3,1.03),color:c,roughness:.9}));LM.fac6=new T.MeshStandardMaterial({map:rep(TX2.res,2,1.03),color:'#cbbfa8',roughness:.9});
LM.br=new T.MeshStandardMaterial({map:rep(TX2.brickY,1,.5),roughness:.9});LM.raw=new T.MeshStandardMaterial({map:rep(TX2.siteB,1.3,1),roughness:.95});LM.tile=new T.MeshStandardMaterial({map:rep(TX2.pave,3,1),roughness:.85});LM.dirt=new T.MeshStandardMaterial({map:rep(TX2.ground,2,1),color:'#b9a27c',roughness:1});
LM.wall=mat('#cdbf9f',{roughness:.95});LM.gate=mat('#2b3238',{roughness:.5,metalness:.4});LM.wood=mat('#b9a37a',{roughness:.85});LM.cem=mat('#d6d1c4',{roughness:1});LM.st=mat('#8d9499',{metalness:.6,roughness:.4});LM.rub=mat('#9c8f7a',{roughness:1});return LM}
function houseBody(p,w,h,m,x0){bx(p,w,h,8,m,x0||0,h/2,0);bx(p,w+.3,.55,8.3,'#d8cfbd',x0||0,h+.27,0)}
function houseX(p,h,i){const tk=grp(p,2.4,h+.55,-1.8);cy(tk,.55,.55,1.1,i%2?'#1e1f21':'#eeeeea',0,.55,0,14);bx(tk,1.4,.12,1.4,'#6b6f73',0,0,0);const ac=bx(p,.8,.55,.3,'#ecece8',-2.6,2.1,4.17);ac.castShadow=false}
function yardWall(p){const M=lm(),wz=6.5;bx(p,8.9,1.9,.25,M.wall,-2.55,.95,wz);bx(p,1.9,1.9,.25,M.wall,6.05,.95,wz);[-7,7].forEach(x=>bx(p,.25,1.6,4.4,M.wall,x,.8,wz-2.2));
const a=bx(p,.08,1.8,1.55,M.gate,1.95,.9,wz+.8),b=bx(p,.08,1.8,1.55,M.gate,5.05,.9,wz+.8);a.castShadow=b.castShadow=false}
/* v93 بيوت عراقية واقعية: plaster with weathering, parapet, cornices, framed windows with iron grills, metal door, split ACs, water tanks, satellite dish — all baked into one mesh per material */
function bake(g){g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),B=new Map(),kill=[];g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.nobake||Array.isArray(o.material))return;const m=o.material;let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
if(!geo.attributes.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const k in geo.attributes)if(k!='position'&&k!='normal'&&k!='uv')geo.deleteAttribute(k);(B.get(m)||B.set(m,[]).get(m)).push(geo);kill.push(o)});
kill.forEach(o=>{o.parent.remove(o);if(!o.geometry.shared)o.geometry.dispose()});B.forEach((L,m)=>{let n=0;L.forEach(q=>n+=q.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;L.forEach(q=>{P.set(q.attributes.position.array,o*3);N.set(q.attributes.normal.array,o*3);U.set(q.attributes.uv.array,o*2);o+=q.attributes.position.count;q.dispose()});
const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setAttribute('normal',new T.BufferAttribute(N,3));ge.setAttribute('uv',new T.BufferAttribute(U,2));ge.computeBoundingSphere();const me=new T.Mesh(ge,m);me.castShadow=CS;me.receiveShadow=true;g.add(me)});return g}
let PLA=null;function plaster(c){if(!PLA)PLA={tx:ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=Math.random();g.fillStyle=v<.5?`rgba(0,0,0,${Math.random()*.05})`:`rgba(255,255,255,${Math.random()*.08})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}
for(let i=0;i<14;i++){const x=Math.random()*w,y=Math.random()*h,rr=20+Math.random()*50,q=g.createRadialGradient(x,y,0,x,y,rr);q.addColorStop(0,'rgba(120,100,70,.07)');q.addColorStop(1,'rgba(120,100,70,0)');g.fillStyle=q;g.fillRect(x-rr,y-rr,rr*2,rr*2)}
const q=g.createLinearGradient(0,h,0,h*.75);q.addColorStop(0,'rgba(110,85,55,.38)');q.addColorStop(1,'rgba(110,85,55,0)');g.fillStyle=q;g.fillRect(0,h*.75,w,h*.25);for(let i=0;i<8;i++){const x=Math.random()*w,l=30+Math.random()*70;const q2=g.createLinearGradient(0,0,0,l);q2.addColorStop(0,'rgba(80,70,60,.16)');q2.addColorStop(1,'rgba(80,70,60,0)');g.fillStyle=q2;g.fillRect(x,0,3+Math.random()*5,l)}}),M:{}};
return PLA.M[c]||(PLA.M[c]=new T.MeshStandardMaterial({color:c,map:PLA.tx,roughness:.92}))}
function iqWin(p,x,y,z,ry,ww,hh,M,grill){const g=grp(p,x,y,z);g.rotation.y=ry;bx(g,ww,hh,.06,M.gl,0,0,-.04);const t=.08;bx(g,ww+2*t,t,.12,M.fr,0,hh/2+t/2,0);bx(g,ww+2*t,t,.12,M.fr,0,-hh/2-t/2,0);bx(g,t,hh,.12,M.fr,-ww/2-t/2,0,0);bx(g,t,hh,.12,M.fr,ww/2+t/2,0,0);bx(g,.04,hh,.05,M.fr,0,0,0);bx(g,ww+.4,.07,.22,M.sill,0,-hh/2-t-.03,.06);
if(grill){for(let i=1;i<5;i++)bx(g,.025,hh+.1,.025,M.ir,-ww/2+i*ww/5,0,.14);for(const yy of[-hh/4,hh/4])bx(g,ww+.1,.025,.025,M.ir,0,yy,.14);bx(g,ww+.14,.04,.12,M.ir,0,hh/2+.06,.1)}}
function iqAC(p,x,y,z,ry,M){const g=grp(p,x,y,z);g.rotation.y=ry;bx(g,.82,.56,.3,M.ac,0,0,.15);const f=cy(g,.2,.2,.02,M.dk,-.12,0,.31,16);f.rotation.x=Math.PI/2;for(let i=0;i<4;i++)bx(g,.36,.015,.01,M.ac,-.12,-.15+i*.1,.325);bx(g,.03,.3,.03,M.ir,.3,-.42,.05);bx(g,.06,.04,.34,M.ir,-.3,-.3,.17);bx(g,.06,.04,.34,M.ir,.3,-.3,.17)}
function iqDecor(g,W,D,fl,col,i,o={}){const M={gl:mat('#2b3640',{roughness:.12,metalness:.5}),fr:mat(['#f4f2ec','#6b4a2e','#e6e1d6','#3d4a3f'][i%4],{roughness:.6}),sill:mat('#d9d2c2',{roughness:.85}),ir:mat(['#262626','#2d4b3a','#3a2a22'][i%3],{roughness:.5,metalness:.5}),ac:mat('#eeeeea',{roughness:.5}),dk:mat('#2d2f31',{roughness:.7}),cap:mat('#e8e2d4',{roughness:.85}),st:mat('#b9ad95',{roughness:.95})};
const H=fl*3.3,x0=o.x0||0,pl=plaster(col);bx(g,W,H,D,pl,x0,H/2,0);bx(g,W+.08,.5,D+.08,M.st,x0,.25,0);for(let f=1;f<=fl;f++)bx(g,W+.16,.16,D+.16,M.cap,x0,f*3.3-(f==fl?0:.05),0);
const ph=.85;bx(g,W,ph,.18,pl,x0,H+ph/2,D/2-.09);bx(g,W,ph,.18,pl,x0,H+ph/2,-D/2+.09);bx(g,.18,ph,D-.36,pl,x0+W/2-.09,H+ph/2,0);bx(g,.18,ph,D-.36,pl,x0-W/2+.09,H+ph/2,0);bx(g,W+.1,.08,.28,M.cap,x0,H+ph+.04,D/2-.09);bx(g,W+.1,.08,.28,M.cap,x0,H+ph+.04,-D/2+.09);bx(g,.28,.08,D,M.cap,x0+W/2-.09,H+ph+.04,0);bx(g,.28,.08,D,M.cap,x0-W/2+.09,H+ph+.04,0);
const fz=D/2+.02,dx=o.door!=null?o.door:W/2-1.6;for(let f=0;f<fl;f++){const y=f*3.3+1.7,xs=f==0?[-W/2+1.6,dx-2.6].filter(v=>v>-W/2+1&&v<dx-1.6):(W>8?[-W/2+1.7,0,W/2-1.7]:[-W/4,W/4]);xs.forEach((xx,k)=>{iqWin(g,x0+xx,y,fz,0,1.2,1.35,M,f==0||((i+k)%2==0));if(f>0&&(i+k+f)%3==0)iqAC(g,x0+xx+.15,y-1.25,fz,0,M)});
for(const sd of[-1,1])if((i+f+(sd>0?1:0))%2==0)iqWin(g,x0+sd*(W/2+.02),y,0,sd*Math.PI/2,1.0,1.2,M,true)}
const dg=grp(g,x0+dx,0,fz);bx(dg,1.3,2.35,.12,M.fr,0,1.18,0);const dm=mat(['#4b5d4b','#6b3f2a','#3c4a5c','#7a7a76'][i%4],{roughness:.45,metalness:.4});bx(dg,1.1,2.2,.08,dm,0,1.12,.04);for(const yy of[.55,1.35])bx(dg,.9,.6,.02,dm,0,yy,.09);const hd=cy(dg,.025,.025,.12,M.ir,.4,1.05,.12,6);hd.rotation.x=Math.PI/2;bx(dg,1.7,.12,.7,M.st,0,.06,.3);bx(dg,1.6,.08,.6,M.cap,0,2.45,.28);
const ty=H+.1;for(let k=0;k<(fl>1?2:1);k++){const tk=grp(g,x0+W/2-1.6-k*1.6,ty,-D/2+1.4);bx(tk,1.3,.12,1.3,M.dk,0,.5,0);for(const a of[-.55,.55])for(const b of[-.55,.55])bx(tk,.06,.5,.06,M.dk,a,.25,b);cy(tk,.55,.55,1.05,(i+k)%2?mat('#1e1f21',{roughness:.6}):mat('#eeeeea',{roughness:.5}),0,1.1,0,14);cy(tk,.2,.2,.08,M.dk,0,1.66,0,10)}
if(i%2==0){const ds=grp(g,x0-W/2+1.4,ty,-D/2+1.2);cy(ds,.03,.03,.9,M.ir,0,.45,0,6);const dish=new T.Mesh(new T.SphereGeometry(.42,14,8,0,Math.PI*2,0,Math.PI*.32),M.ac);dish.rotation.x=-1.0;dish.rotation.z=.3;dish.position.set(0,.95,0);ds.add(dish)}
iqAC(g,x0-W/2-.02,1.0,-1.5,-Math.PI/2,M);return g}
/* v141: real Iraqi plaster tones (cream, sand, light ochre, old grey) instead of near-white */
const HCOL=['#e4d4b4','#d6c3a0','#ead9b9','#cbb592','#ddd0b8','#d2b98f','#c9c1b1','#e6cfa8'];
function house(x,z,f,i){const g=grp(hoodG,x,0,z);g.rotation.y=f>0?0:Math.PI;const fl=1+(i*7%3==0?1:0);iqDecor(g,10,8,fl,HCOL[i%HCOL.length],i);yardWall(g);bake(g);return g}
function hood(){hoodG=grp(scene);const asp=mat('#3d4043',{roughness:.93}),swm=mat('#a7a199',{roughness:.9});
const st=new T.Mesh(new T.PlaneGeometry(190,7),asp);st.rotation.x=-Math.PI/2;st.position.set(0,.035,64);st.receiveShadow=true;hoodG.add(st);
const cn=new T.Mesh(new T.PlaneGeometry(6,28.6),asp);cn.rotation.x=-Math.PI/2;cn.position.set(-2,.035,46.9);cn.receiveShadow=true;hoodG.add(cn);
[60.1,67.9].forEach(z=>{const m=bx(hoodG,190,.14,.8,swm,0,.07,z);m.castShadow=false});
for(let x=-86;x<=86;x+=24)[59.9,68.1].forEach((z,k)=>{const l=grp(hoodG,x+(k?12:0),0,z);cy(l,.07,.1,6,'#5b6167',0,3,0,10);rb(l,.3,.1,.6,.04,HLM||(HLM=(LAMPM.push(mat('#d8d8d0',{emissive:'#fff2c8',emissiveIntensity:.25})),LAMPM[LAMPM.length-1])),0,5.9,k?-.4:.4)});
const lab=spr(TL('🏘️ حيّ الجيران — أعمال خارج الشركة','🏘️ Neighborhood — jobs outside the company'),{h:1});lab.position.set(-2,4,40);hoodG.add(lab);
const jk=JOBL.map(([r,x])=>r+x);let i=0;HN.forEach(x=>{if(!jk.includes('n'+x))house(x,52,1,i++)});HS.forEach(x=>{if(!jk.includes('s'+x))house(x,76,-1,i++)});
JOBL.forEach(([r,x])=>{const z=r=='n'?52:76,f=r=='n'?1:-1,g=grp(hoodG,x,0,z);g.rotation.y=f>0?0:Math.PI;OUTL.push({x,z,f,g,key:''})});
SEGS=SEGX.map(x=>({x,z:58,f:1,g:grp(hoodG,x,0,58),key:'',st:1}));const sl=spr(TL('🛣️ شارع حيّ الجيران','🛣️ Neighborhood Street'),{h:.8});sl.position.set(-88,3.2,64);hoodG.add(sl)}
/* v53 أشغال البلدية: 4 segments of the neighbourhood street (OUTL 11..14, pushed after the 3 area lots in areas()). Local frame: street centre z 6 (world 64), x −18..18 */
const SEGX=[-63,-27,9,45];let SEGS=[];
function segDraw(n,p,S){const L=OUTL[n],si=n-11,dn=(S.stw&&S.stw[si])||{},q=p?Math.min(1,p.d/p.w):1,k=p?p.k:'',key=['seg',p?p.id+'#'+pNo(S,p):'-',k,Math.floor(q*24),p?p.ph:'',dn.s?1:0,dn.w?1:0,dn.r?1:0,S.name,(p&&(p.eqR||[]).concat(p.eqO||[]).join(''))||''].join('|');if(L.key===key)return;L.key=key;const g=L.g,M=lm(),SL=36;clear(g);rmPick(g);
const ASP=mat('#1d1f21',{roughness:.86}),OLD=mat('#585b5e',{roughness:.97}),HOLE=mat('#2b2a28',{roughness:1}),LIN=mat('#efefe6',{roughness:.6}),KY=mat('#e2b31b',{roughness:.6}),KB=mat('#1c1c1c',{roughness:.6}),TR=mat('#241c14',{roughness:1}),PIPE=mat('#aaa69d',{roughness:.95}),IRON=mat('#2e3134',{metalness:.55,roughness:.45}),PAT=mat('#4a4c4e',{roughness:.95}),OR=mat('#e8661c',{roughness:.5}),WH=mat('#f4f4ee',{roughness:.5});
const flat=(w,d,m,x,z,y)=>{const o=bx(g,w,y,d,m,x,.035+y/2,z);o.castShadow=false;o.receiveShadow=true;return o};
const eq=p?(p.eqR||[]).concat(p.eqO||[]):[],act=p&&k;
/* paving */
const rq=k=='r'?q:dn.r?1:0;if(k=='r'){flat(SL,7,OLD,0,6,.012);for(let i=0;i<9;i++){const h=cy(g,.35+(i%3)*.2,.35+(i%3)*.2,.02,HOLE,-16+i*4+(i%2)*1.3,.06,4+(i*37%5)*.9,10);h.castShadow=false}}
if(rq>0){const ln=SL*rq;flat(ln,7,ASP,-18+ln/2,6,.024);for(let x=-16.5;x<-18+ln-1;x+=4)flat(2,.14,LIN,x+1,6,.028)}
/* sewer */
if(k=='s'&&q<.85){const ld=SL*Math.min(1,q/.45+.04);flat(ld,1.5,TR,-18+ld/2,4.6,.03);for(const z of[3.4,5.85]){const m=rb(g,ld,.55,.8,.25,M.dirt,-18+ld/2,.3,z);m.castShadow=true}
const np=Math.max(0,Math.min(9,Math.floor((q-.18)/.5*9)));for(let i=0;i<np;i++){const c=cy(g,.36,.36,3.5,PIPE,-16+i*4,.2,4.6,14);c.rotation.z=Math.PI/2}
const st=grp(g,13.5,0,1.5);let c=0;for(let r=0;r<3&&c<9-np;r++)for(let i=0;i<3-r&&c<9-np;i++,c++){const pp=cy(st,.36,.36,3.5,PIPE,0,.37+r*.66,(i-(2-r)/2)*.74,14);pp.rotation.z=Math.PI/2}
if(q>.6)[-12,0,12].slice(0,Math.floor((q-.6)/.25*3)+1).forEach(x=>cy(g,.62,.62,.9,mat('#9a968e',{roughness:.95}),x,.45,4.6,16));
if(q<.6&&eq.indexOf('dz')>=0)mkDz(g,Math.min(15,-18+ld+2.6),4.4,Math.PI);if(q<.25&&eq.indexOf('tk')>=0)mkTk(g,13,4.6,Math.PI)}
if(dn.s||(k=='s'&&q>=.85)){if(!rq)flat(SL,1.4,PAT,0,4.6,.02);[-12,0,12].forEach(x=>{const m=cy(g,.42,.42,.05,IRON,x,.07,4.6,18);m.castShadow=false})}
/* sidewalks + kerbs */
const wq=k=='w'?q:dn.w?1:0;if(k=='w'){for(const z of[2.1,9.9]){flat(SL,.8,M.dirt,0,z,.16);for(let i=0;i<6;i++){const r=mesh(g,new T.DodecahedronGeometry(.25,0),M.rub,-15+i*6.2,.28,z+(i%2?.2:-.2));r.castShadow=false}}}
if(wq>0){const ln=SL*wq;for(const [z,kz] of[[2.05,2.47],[9.95,9.53]]){flat(ln,.72,M.tile,-18+ln/2,z,.18);for(let x=0;x<ln-.5;x+=1){bx(g,.98,.24,.16,(Math.floor(x)%2?KY:KB),-18+x+.5,.2,kz).castShadow=false}}
if(k=='w'&&q<1){const st=grp(g,Math.min(16,-18+ln+2),0,3.4);for(let r=0;r<3;r++)for(let i=0;i<3;i++)bx(st,.98,.24,.16,(i+r)%2?KY:KB,0,.12+r*.25,(i-1)*.2);if(eq.indexOf('mx')>=0){const mx=grp(g,Math.min(14,-18+ln+4.5),0,3.7);const dr=cy(mx,.55,.4,1.1,OR,0,1.05,0,14);dr.rotation.z=.7;cy(mx,.05,.05,.9,M.st,-.3,.45,0,6);[-.45,.45].forEach(z2=>{const w=cy(mx,.28,.28,.12,KB,.2,.28,z2,12);w.rotation.x=Math.PI/2})}}}
if(rq<1&&k=='r'&&q<.95){if(eq.indexOf('rl')>=0)mkRl(g,Math.min(16,-18+SL*q+1.8),4.4,0);if(eq.indexOf('tk')>=0&&q<.7)mkTk(g,13,4.6,Math.PI)}
/* barriers + cones + sign while a job runs */
if(act){for(const x of[-18.6,18.6]){const b=grp(g,x,0,6);for(const z of[-2.6,0]){bx(b,.12,.32,2.3,OR,0,.85,z);bx(b,.13,.12,2.3,WH,0,.85,z);[-1,1].forEach(s2=>bx(b,.08,.85,.08,M.st,0,.42,z+s2*1.05))}}
for(let x=-16;x<=16;x+=4){cy(g,.02,.17,.55,OR,x,.31,2.95,10);cy(g,.115,.135,.1,WH,x,.36,2.95,10)}
const sg=grp(g,-20.4,0,1.6);cy(sg,.05,.05,2,M.st,0,1,0,6);const tri=new T.Mesh(new T.CircleGeometry(.55,3),mat('#e0a21a',{roughness:.5,side:T.DoubleSide}));tri.position.set(0,2.1,0);tri.rotation.z=Math.PI/2;sg.add(tri);
const lab=p.ph===0?TL(`📐 مشروع رقم ${pNo(S,p)}: ${p.nm} — ينتظر معاينة المدير`,`📐 Project ${pNo(S,p)}: ${p.nm} — waiting for the boss to inspect`):p.ph===1?TL(`🚐 مشروع رقم ${pNo(S,p)}: ${p.nm} — العمال في الطريق`,`🚐 Project ${pNo(S,p)}: ${p.nm} — workers on the way`):TL(`🚧 مشروع رقم ${pNo(S,p)} · ${S.name||'شركتنا'} · البلدية: ${p.nm} · ${Math.floor(q*100)}%`,`🚧 Project ${pNo(S,p)} · ${S.name||'Our company'} · Municipality: ${p.nm} · ${Math.floor(q*100)}%`);const s=spr(lab,{h:.7});s.position.set(0,4.6,6);g.add(s);setPick(g,{t:'out',id:p.id})}
else if(dn.s&&dn.w&&dn.r){const s=spr(TL(`✨ شارع جديد — ${S.name||'شركتنا'}`,`✨ New street — ${S.name||'Our company'}`),{h:.5,bg:'rgba(20,90,60,.85)'});s.position.set(0,3,2.1);g.add(s)}}
const lw=(L,lx,lz)=>[L.x+lx*L.f,L.z+lz*L.f];
function ladder(p,x,z,ht){const M=lm(),l=grp(p,x,0,z);l.rotation.x=-.28;[-.25,.25].forEach(a=>bx(l,.06,ht,.06,M.wood,a,ht/2,0));for(let y=.3;y<ht;y+=.4)bx(l,.5,.04,.05,M.wood,0,y,0);return l}
/* one lot: a normal house, or the job in progress (b ترميم بيت مهدوم / e تأسيس كهرباء / p صبغ / t تبليط) */
/* v167 project number shown on its sign = its place among the running projects (same order as the map list) */function pNo(S,p){const a=(S.projects||[]).filter(q=>!q.xw).sort((x,y)=>x.id-y.id);return a.indexOf(p)+1}
function vSlot(L,p){if(L.ar==null||!p||!VH[L.ar])return;const s=p.vs!=null?p.vs%4:(p.id*7+3)%4;if(L.sl===s)return;L.sl=s;const x0=AX[L.ar],z0=AZS[L.ar];L.x=x0+VSL[s][0];L.z=z0+VSL[s][1];L.g.position.set(L.x,0,L.z);const fr=[0,1,2,3].filter(q=>q!==s);VH[L.ar].forEach((h,j)=>{const q=fr[j];h.position.set(x0+VSL[q][0],0,z0+VSL[q][1]);h.updateMatrixWorld(true)});L.g.updateMatrixWorld(true);SOL=null;GRD=null}
/* v167: each job's land looks different (soil colour, size, patches, fence kind, things left on it), seeded by the project id */
function landX(g,p){let sd=(p?p.id*9301+49297:7)%233280;const R=()=>(sd=(sd*9301+49297)%233280)/233280;const GC=['#9c8460','#8a7458','#a8916a','#7d6a52','#9a8a70','#b09a74','#8f7d5c'],gc=GC[Math.floor(R()*GC.length)],W=13+Math.floor(R()*3),D=11+Math.floor(R()*2);
const pl=bx(g,W,.05,D,mat(gc,{roughness:1}),0,.025,0);pl.castShadow=false;const pc=new T.Color(gc);for(let i=0;i<7;i++){const c=pc.clone().offsetHSL(0,(R()-.5)*.08,(R()-.5)*.12),r=.8+R()*1.8,m=new T.Mesh(new T.CircleGeometry(r,14),mat('#'+c.getHexString(),{roughness:1}));m.rotation.x=-Math.PI/2;m.position.set((R()-.5)*(W-2),.056+i*.001,(R()-.5)*(D-2));m.receiveShadow=true;g.add(m)}
const hw=W/2,hd=D/2,fk=Math.floor(R()*4);if(fk==0)[[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd]].forEach(([a,b])=>cy(g,.06,.06,1,'#c94c2a',a,.5,b,6));
else if(fk==1){const pm=mat('#6e5a44',{roughness:1});for(let x=-hw;x<=hw+.01;x+=W/4)cy(g,.06,.07,1.3,pm,x,.65,-hd,6);for(let z=-hd;z<=hd-2;z+=D/3){cy(g,.06,.07,1.3,pm,-hw,.65,z,6);cy(g,.06,.07,1.3,pm,hw,.65,z,6)}const wm=mat('#4a4a48',{roughness:.6,metalness:.4});[.45,.85,1.2].forEach(y=>{bx(g,W,.025,.025,wm,0,y,-hd);bx(g,.025,.025,D-2,wm,-hw,y,-1);bx(g,.025,.025,D-2,wm,hw,y,-1)})}
else if(fk==2){const bm=mat('#b9ae98',{roughness:.95});bx(g,W,.55,.22,bm,0,.27,-hd);bx(g,.22,.55,D-2.5,bm,-hw,.27,-1.25);bx(g,.22,.55,D-2.5,bm,hw,.27,-1.25)}
else{const st=grp(g,-hw+.6,0,hd-.3);cy(st,.05,.05,1.6,'#5d5d5d',0,.8,0,6);bx(st,1,.6,.04,mat('#e9e2cf'),0,1.5,0)}
const PR=[];if(R()<.6)PR.push('r');if(R()<.5)PR.push('t');if(R()<.5)PR.push('k');if(R()<.6)PR.push('w');if(R()<.35)PR.push('p');const spots=[[-hw+1.2,-hd+1.2],[hw-1.2,-hd+1.2],[-hw+1,0],[hw-1,-1.5],[0,-hd+.9]];
PR.forEach((k,i)=>{const [a,b]=spots[(i+Math.floor(R()*5))%5];if(k=='r'){const rb=new T.Mesh(new T.DodecahedronGeometry(.7,0),mat('#8d877c',{roughness:1}));rb.scale.set(1.3,.45,1);rb.position.set(a,.2,b);rb.castShadow=true;g.add(rb)}
else if(k=='t'){const tr=cy(g,.22,.26,1.1+R()*.8,'#6b5236',a,.6,b,8)}else if(k=='k'){cy(g,.04,.04,1.2,'#555',a-.3,.6,b,5);cy(g,.04,.04,1.2,'#555',a+.3,.6,b,5);cy(g,.45,.45,.9,R()<.5?'#2b3a4a':'#e8e6e0',a,1.65,b,14)}
else if(k=='w'){for(let q=0;q<5;q++){const c=new T.Mesh(new T.ConeGeometry(.12+R()*.1,.35+R()*.3,5),mat('#6d7a3e',{roughness:1}));c.position.set(a+(R()-.5)*1.2,.2,b+(R()-.5)*1.2);g.add(c)}}
else{const m=new T.Mesh(new T.CircleGeometry(.9+R()*.6,16),mat('#4b4a44',{roughness:.15,metalness:.2}));m.rotation.x=-Math.PI/2;m.position.set(a,.07,b);m.scale.x=1.5;g.add(m)}})}
function lotDraw(n,p,S){if(OUTL[n].st)return segDraw(n,p,S);vSlot(OUTL[n],p);const L=OUTL[n],q=p?Math.min(1,p.d/p.w):1,k=p?p.k:'',key=p?[p.id,k,Math.floor(q*10),S.name,p.ph,pNo(S,p)].join('|'):'h';if(L.key===key)return;L.key=key;const g=L.g,M=lm(),h=3.3;clear(g);rmPick(g);
if(L.ar!=null&&(!p||p.k==='h')){if(!p){landX(g,null);const s0=spr(p?`📍 ${p.nm}`:TL('📍 أرض فارغة للبناء','📍 Empty plot for building'),{h:.6});s0.position.set(0,2.4,4);g.add(s0);if(p)setPick(g,{t:'out',id:p.id});return}
landX(g,p);const fin=q>=.85;bx(g,10.6,.35,8.6,M.raw,0,.17,0);if(q>=.08){const rh=Math.max(.3,h*2*Math.min(1,(q-.08)/.62));bx(g,10,rh,8,fin?M.fac('#efe3cc'):M.raw,0,.35+rh/2,0);if(q>=.7)bx(g,10.3,.45,8.3,'#d8cfbd',0,.35+rh+.22,0);if(fin){bx(g,1.2,2.1,.1,mat('#6b4a2e'),0,1.4,4.05);[-3,3].forEach(a=>bx(g,1.3,1,.1,mat('#9ec3d6',{roughness:.2,metalness:.3}),a,2,4.05))}}
const rent=(p.eqR||[]).concat(p.eqO||[]);if(q<.45&&rent.indexOf('dz')>=0)mkDz(g,-5,7.5,.4);if(q<.3&&rent.indexOf('rl')>=0)mkRl(g,4.5,7.2,0);
const left=1-q,pile=grp(g,5.6,0,-4.8);for(let r=0;r<Math.max(1,Math.round(4*left+1));r++)bx(pile,1.1,.24,.9,M.br,0,.12+r*.25,0);
const s1=spr(p.ph===0?TL(`📐 مشروع رقم ${pNo(S,p)}: ${p.nm} — ينتظر معاينة المدير`,`📐 Project ${pNo(S,p)}: ${p.nm} — waiting for the boss to inspect`):p.ph===1?TL(`🚐 مشروع رقم ${pNo(S,p)}: ${p.nm} — العمال في الطريق`,`🚐 Project ${pNo(S,p)}: ${p.nm} — workers on the way`):TL(`🏗️ مشروع رقم ${pNo(S,p)} · ${S.name||'شركتنا'}: ${p.nm} · ${q<.08?'حفر الأساس':q<.7?'البناء':fin?'التشطيب':'السقف'} · ${Math.floor(q*100)}%`,`🏗️ Project ${pNo(S,p)} · ${S.name||'Our company'}: ${p.nm} · ${q<.08?'Digging foundations':q<.7?'Building':fin?'Finishing':'Roof'} · ${Math.floor(q*100)}%`),{h:.7});s1.position.set(0,h*2+2.4,2);g.add(s1);setPick(g,{t:'out',id:p.id});return}
yardWall(g);if(!p){iqDecor(g,10,8,Math.max(1,Math.round(h/3.3)),HCOL[n%HCOL.length],n);bake(g);return}
const left=1-q,pile=grp(g,4.6,0,4.7);if(k=='b'||k=='t')for(let r=0;r<Math.max(1,Math.round(4*left+1));r++)bx(pile,1.1,.24,.9,M.br,0,.12+r*.25,0);for(let r=0;r<Math.max(1,Math.round(3*left+1));r++)rb(pile,.62,.16,.42,.05,M.cem,-1.15,.09+r*.17,.15);
if(k=='b'){houseBody(g,6,h,M.fac6,-2);const fin=q>=.85,rh=Math.max(.3,h*Math.min(1,q*1.25));bx(g,4,rh,8,fin?M.fac('#efe3cc'):M.raw,3,rh/2,0);
if(q<1){const rub=mesh(g,new T.DodecahedronGeometry(1.4,0),M.rub,3,.2,2.2);rub.scale.set(1.6*left+.2,.6*left+.1,1.1*left+.2);CS=false;for(const x of[1.2,3,4.8])cy(g,.04,.04,rh+1,M.st,x,(rh+1)/2,4.35,6);bx(g,4,.05,.05,M.st,3,Math.min(rh,2.2),4.35);CS=true}}
else if(k=='p'){const col=new T.Color('#8e8676').lerp(new T.Color('#f2e6cc'),q);houseBody(g,10,h,mat('#'+col.getHexString(),{roughness:.9}));[[-1.5,.3],[-1,.55]].forEach(([x,z])=>cy(g,.16,.14,.32,'#e8e2d0',x,.16,4.3+z,12));ladder(g,-3.5+6*q,4.5,3.2)}
else if(k=='e'){houseBody(g,10,h,M.fac(HCOL[p.id%HCOL.length]));const wm=mat('#151515',{roughness:.6}),nw=Math.round(q*6);for(let w=0;w<nw;w++)bx(g,9-w*.6,.035,.035,wm,0,.8+w*.42,4.03);
const dr=cy(g,.45,.45,.55,mat('#7a5a3a',{roughness:.9}),3.3,.45,5.4,16);dr.rotation.z=Math.PI/2;bx(g,.5,.7,.2,mat('#cfd3d6',{metalness:.3,roughness:.5}),-4,1.6,4.12);ladder(g,1.5,4.6,3)}
else{houseBody(g,10,h,M.fac(HCOL[(p.id+3)%HCOL.length]));const tw=Math.max(.2,9.4*q),tl=bx(g,tw,.06,2,M.tile,-4.7+tw/2,.03,5.2);tl.castShadow=false;if(q<1){const d=bx(g,9.4-tw,.04,2,M.dirt,-4.7+tw+(9.4-tw)/2,.02,5.2);d.castShadow=false}}
const s=spr(p.ph===0?TL(`📐 مشروع رقم ${pNo(S,p)}: ${p.nm} — ينتظر معاينة المدير`,`📐 Project ${pNo(S,p)}: ${p.nm} — waiting for the boss to inspect`):p.ph===1?TL(`🚐 مشروع رقم ${pNo(S,p)}: ${p.nm} — العمال في الطريق`,`🚐 Project ${pNo(S,p)}: ${p.nm} — workers on the way`):TL(`🏗️ مشروع رقم ${pNo(S,p)} · ${S.name||'شركتنا'}: ${p.nm} · ${Math.floor(q*100)}%`,`🏗️ Project ${pNo(S,p)} · ${S.name||'Our company'}: ${p.nm} · ${Math.floor(q*100)}%`),{h:.7});s.position.set(0,h+2.2,2);g.add(s);setPick(g,{t:'out',id:p.id})}
function lots(S){if(!hoodG)return;const ps=S.projects.filter(p=>p.out&&p.lot!=null);OUTL.forEach((L,n)=>lotDraw(n,ps.find(p=>p.lot==n),S))}
/* v26 (owner: «خلّي المجال مفتوح للمدير يفتر… نزّل خارطة البصرة… كل واحد يختار مدينته… يطلعلي القرنة، سوق العشار»):
   the main road runs on: east = the governorate centre (town E), west = a second town (W). Basra gets its real landmarks; other governorates get their names + a generic town. */
const RIV={'بغداد':'نهر دجلة','نينوى':'نهر دجلة','صلاح الدين':'نهر دجلة','واسط':'نهر دجلة','ميسان':'نهر دجلة','الأنبار':'نهر الفرات','بابل':'شط الحلة','كربلاء':'نهر الحسينية','النجف':'نهر الكوفة','الديوانية':'شط الديوانية','المثنى':'نهر الفرات','ذي قار':'نهر الفرات','ديالى':'نهر ديالى','كركوك':'نهر الخاصة','أربيل':'نهر الزاب','السليمانية':'نهر تانجرو','دهوك':'نهر دهوك','حلبجة':'نهر سيروان','البصرة':'شط العرب'};
function cityCfg(l){const p=(l&&l.p)||'البصرة',a=(l&&l.a)||'';
if(p=='البصرة')return {p,E:'مركز البصرة',W:'القرنة',r:'شط العرب',sq:'سوق العشار',st:'s',stN:'تمثال بدر شاكر السيّاب',wl:'tree',wlN:'شجرة آدم',conf:1};
if(p=='بغداد')return {p,E:'مركز بغداد',W:'المدائن',r:'نهر دجلة',sq:'شارع المتنبي',st:'m',stN:'نصب الحرية',wl:'arch',wlN:'طاق كسرى'};
const D=(window.IQMAP&&IQMAP.d&&IQMAP.d[p])?Object.keys(IQMAP.d[p]):[],W=(a&&a.indexOf('مركز')<0)?a:(D.find(x=>x.indexOf('مركز')<0)||p);
return {p,E:'مركز '+p,W,r:RIV[p]||null,sq:'السوق الكبير',st:'f',stN:'ساحة '+p,wl:'park',wlN:'حديقة '+W}}
const EX0=270,EX1=760,WX0=-280,WX1=-760,CZ=-22,WATER=[],PLACES=[],MAPR=[];let townG=null,TOWNK='',WTX=null;
function waterM(){if(WTX)return WTX;const tx=ctex(256,256,(g,w,h)=>{g.fillStyle='#3d6b74';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){const x=rnd()*w,y=rnd()*h,l=6+rnd()*18;g.strokeStyle=`rgba(${rnd()<.5?'210,235,240':'20,50,60'},${.08+rnd()*.12})`;g.lineWidth=1+rnd()*1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y+rnd()*2);g.stroke()}},[1,1]);
WTX=new T.MeshStandardMaterial({map:tx,roughness:.12,metalness:.25,color:'#9fc3c9'});return WTX}
function waterR(x0,x1,z0,z1,n){const w=Math.abs(x1-x0),d=Math.abs(z1-z0),m=waterM().clone();m.map=m.map.clone();m.map.needsUpdate=true;m.map.repeat.set(w/40,d/40);const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,.06,(z0+z1)/2);o.receiveShadow=true;o.userData.water=1;townG.add(o);
const a=Math.min(x0,x1),b=Math.max(x0,x1),c=Math.min(z0,z1),e=Math.max(z0,z1);WATER.push([a,b,c,e]);MAPR.push({t:'w',r:[a,b,c,e],n});
const bk=mat('#b9ad93',{roughness:1});[[a,b,c-1,c],[a,b,e,e+1]].forEach(([p,q,s,u])=>{const k=bx(townG,q-p,.5,u-s,bk,(p+q)/2,.05,(s+u)/2);k.castShadow=false});return o}
function roadR(x0,x1,z0,z1,n){const a=Math.min(x0,x1),b=Math.max(x0,x1),c=Math.min(z0,z1),e=Math.max(z0,z1),w=b-a,d=e-c,L=Math.max(w,d),S=Math.min(w,d),m=new T.MeshStandardMaterial({map:rep(TX2.road,L/8,S/8),roughness:.9}),o=new T.Mesh(new T.PlaneGeometry(L,S),m);o.rotation.x=-Math.PI/2;if(d>w)o.rotation.z=Math.PI/2;o.position.set(a+w/2,.035,c+d/2);o.receiveShadow=true;townG.add(o);MAPR.push({t:'r',r:[a,b,c,e],n})}
function paveR(x0,x1,z0,z1,c){const w=Math.abs(x1-x0),d=Math.abs(z1-z0),m=new T.MeshStandardMaterial({map:rep(TX2.pave,w/3,d/3),color:c||'#ffffff',roughness:.85}),o=bx(townG,w,.12,d,m,(x0+x1)/2,.06,(z0+z1)/2);o.castShadow=false;return o}
function sign(x,z,ry,t,c){const g=grp(townG,x,0,z);g.rotation.y=ry;[-1.6,1.6].forEach(s=>cy(g,.07,.07,3.4,'#6d747a',s,1.7,0,8));const b=bx(g,3.9,1.2,.08,mat(c||'#1d6b3a',{roughness:.5}),0,3.2,0);const s=spr(t,{h:.62,bg:'rgba(0,0,0,0)'});s.position.set(0,3.2,.1);g.add(s);return g}
const BCL=[[10,8,2,'#efe5d2',0],[10,8,3,'#d9c79e',1],[12,9,4,'#e7dccb',0],[9,9,5,'#d6d2c8',0],[12,8,3,'#ecd6c8',0],[11,9,4,'#cfb88c',1]],TWLM=[];let TBT=null;
function tbTex(){if(TBT)return TBT;const SN=EN?['Building Supplies','Pharmacy','Bakery','Electrical Tools','Clothes','Mobiles','Sweets','Restaurant','Stationery','Perfumes','Shoes','Vegetables','Watches','Plumbing','Gold','Electronics']:['مواد إنشائية','صيدلية','مخبز','أدوات كهربائية','ملابس','موبايلات','حلويات','مطعم','قرطاسية','عطور','أحذية','خضروات','ساعات','صحيات','ذهب','كهربائيات'],CL=['#1d6b3a','#b8322a','#2f6fa5','#d9a521','#8a3a8a','#16697a','#c2541f','#3a3a3a'];
const AT=(f)=>{const x=ctex(128,64,f);x.wrapS=x.wrapT=T.RepeatWrapping;return x};TBT={rl:AT((g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#262626';g.fillRect(0,0,w,6);g.fillRect(0,h-4,w,4);for(let x=2;x<w;x+=11)g.fillRect(x,0,3,h);g.strokeStyle='#262626';g.lineWidth=2;for(let x=0;x<w;x+=22){g.beginPath();g.arc(x+11,h/2,7,0,Math.PI*2);g.stroke()}}),lt:AT((g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#8a5a2e';g.lineWidth=3;for(let x=-h;x<w+h;x+=10){g.beginPath();g.moveTo(x,0);g.lineTo(x+h,h);g.stroke();g.beginPath();g.moveTo(x+h,0);g.lineTo(x,h);g.stroke()}}),gr:AT((g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#222';for(let x=4;x<w;x+=16)g.fillRect(x,0,3,h);g.fillRect(0,h/3,w,3);g.fillRect(0,2*h/3,w,3);g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)}),sh:ctex(64,128,(g,w,h)=>{g.fillStyle='#9aa0a3';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=6){g.fillStyle='#7d8386';g.fillRect(0,y,w,2);g.fillStyle='#b8bdbf';g.fillRect(0,y+2,w,1)}for(let i=0;i<60;i++){g.fillStyle=`rgba(90,70,50,${Math.random()*.15})`;g.fillRect(Math.random()*w,Math.random()*h,2,3)}}),sg:[]};
for(let t=0;t<6;t++)TBT.sg.push(ctex(512,72,(g,w,h)=>{const n=BCL[t][0]>=11?3:BCL[t][0]>=10?3:2,bw=w/n;for(let i=0;i<n;i++){const c=CL[(t*3+i)%CL.length];g.fillStyle=c;g.fillRect(i*bw+3,4,bw-6,h-8);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2;g.strokeRect(i*bw+6,7,bw-12,h-14);g.fillStyle='#fff';g.font='bold 30px Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText(SN[(t*5+i*3)%SN.length],i*bw+bw/2,h/2+2)}}));return TBT}
function tBlock(t){const [W,D,fl,col,brk]=BCL[t],g=new T.Group();if(QL===0){const H0=3.8+(fl-1)*3.3,m=new T.MeshStandardMaterial({map:rep(TX2.res,W/3.2,H0/3.3),color:col,roughness:.9,emissive:'#ffcf8a',emissiveMap:rep(TX2.resL,W/3.2,H0/3.3),emissiveIntensity:(NFv||0)*1.5});TWLM.push(m);bx(g,W,H0,D,m,0,H0/2,0);return g}const X=tbTex(),gD=mat('#2b3640',{roughness:.12,metalness:.5}),gL=new T.MeshStandardMaterial({color:'#3a3428',roughness:.2,metalness:.3,emissive:'#ffcf8a',emissiveIntensity:(NFv||0)*1.5});TWLM.push(gL);
const AM=(tx,rx,ry)=>new T.MeshStandardMaterial({map:rep(tx,rx,ry),transparent:false,alphaTest:.5,side:T.DoubleSide,roughness:.6,metalness:.3}),pn=(w,h,m,x,y,z,ry)=>{const o=mesh(g,new T.PlaneGeometry(w,h),m,x,y,z);if(ry)o.rotation.y=ry;return o};
const pl=brk?new T.MeshStandardMaterial({map:rep(TX2.brickY,W/3,fl),color:col,roughness:.95}):plaster(col),fr=mat(['#f4f2ec','#6b4a2e','#e6e1d6','#3d4a3f','#f4f2ec','#5a3c24'][t],{roughness:.6}),M={ir:mat(['#262626','#2d4b3a','#3a2a22'][t%3],{roughness:.5,metalness:.5}),ac:mat('#eeeeea',{roughness:.5}),dk:mat('#2d2f31',{roughness:.7}),cap:mat('#e8e2d4',{roughness:.85}),st:mat('#9d9686',{roughness:.95})},grM=AM(X.gr,1,1);
const win=(x,y,z,ry,ww,hh,lit,grill)=>{const q=grp(g,x,y,z);q.rotation.y=ry;bx(q,ww+.18,hh+.18,.08,fr,0,0,-.02);bx(q,ww,hh,.06,lit?gL:gD,0,0,.01);bx(q,ww+.36,.07,.2,M.cap,0,-hh/2-.12,.06);if(grill){const o=mesh(q,new T.PlaneGeometry(ww+.06,hh+.06),grM,0,0,.12)}},ac=(x,y,z,ry)=>{const q=grp(g,x,y,z);q.rotation.y=ry;bx(q,.82,.56,.3,M.ac,0,0,.15);bx(q,.42,.42,.02,M.dk,-.12,0,.31)};
const G0=3.8,H=G0+(fl-1)*3.3,fz=D/2+.02;bx(g,W,H,D,pl,0,H/2,0);bx(g,W+.1,.45,D+.1,M.st,0,.22,0);bx(g,W+.2,.2,D+.2,M.cap,0,G0,0);for(let f=2;f<fl;f++)bx(g,W+.12,.12,D+.12,M.cap,0,G0+(f-1)*3.3,0);
const ph=.9,Y=H+ph/2;bx(g,W+.12,ph,D+.12,pl,0,Y,0);bx(g,W-.3,ph+.02,D-.3,M.st,0,Y+.01,0);bx(g,W+.2,.09,D+.2,M.cap,0,H+ph+.04,0);
const n=W>=10?3:2,bw=(W-.6)/n,shM=new T.MeshStandardMaterial({map:X.sh,color:'#ffffff',roughness:.55,metalness:.45}),sgM=new T.MeshStandardMaterial({map:X.sg[t],roughness:.5,emissive:'#ffffff',emissiveMap:X.sg[t],emissiveIntensity:(NFv||0)*.9});TWLM.push(sgM);sgM.userData.k=.6;
for(let i=0;i<n;i++){const x=-W/2+.3+bw*(i+.5),op=(t+i)%3==1;if(op){bx(g,bw-.4,2.5,.06,gL,x,1.5,fz-.05);bx(g,bw-.3,.4,.12,M.ir,x,.45,fz)}else{bx(g,bw-.36,2.6,.08,shM,x,1.55,fz);bx(g,bw-.2,.32,.36,shM,x,2.98,fz+.1)}}
for(let i=0;i<=n;i++)bx(g,.3,3.2,.22,M.st,-W/2+.3+bw*i,1.6,fz+.05);bx(g,W-.2,.72,.1,sgM,0,3.42,fz+.14);bx(g,W+.1,.08,.9,M.cap,0,3.86,fz+.3);
const nw=Math.max(2,Math.floor(W/2.6)),sx=(W-1.6)/(nw-1),rlM=AM(X.rl,(W-1.2)/1.4,1),wd=mat('#6b4423',{roughness:.7}),wd2=mat('#8a5a2e',{roughness:.7});
for(let f=2;f<=fl;f++){const y0=G0+(f-2)*3.3,y=y0+1.7,bal=(t==2||t==4||(t==5&&f%2==0)),shn=(t==1||t==4)&&f==2,sw=Math.min(4.2,W*.42);
if(shn){const sg=grp(g,0,y0+1.6,fz+.38);bx(sg,sw,2.5,.72,wd,0,0,0);bx(sg,sw+.3,.16,1.0,wd2,0,1.33,.08);bx(sg,sw+.2,.14,.9,wd2,0,-1.32,.05);const ltM=AM(X.lt,sw/1.6,1);for(let k=0;k<3;k++){const xx=-sw/3+k*sw/3;bx(sg,sw/3-.25,1.3,.04,(k+f)%2?gL:gD,xx,.15,.37);mesh(sg,new T.PlaneGeometry(sw/3-.25,1.3),ltM,xx,.15,.41);bx(sg,sw/3-.2,.5,.05,wd2,xx,-.85,.38)}for(const a of[-1,1])bx(sg,.12,2.6,.8,wd2,a*sw/2,0,.02);cy(sg,.05,.22,.5,wd2,0,-1.6,.15,6)}
let k=0;for(let j=0;j<nw;j++){const xx=-W/2+.8+j*sx;if(shn&&Math.abs(xx)<sw/2+.5)continue;win(xx,y,fz,0,1.15,1.45,(j+f+t)%3==0,f==2&&j%2==0);if((j+f+t)%3==1)ac(xx+.2,y-1.3,fz,0);k++}
if(bal&&!shn){const bw2=W-1.2;bx(g,bw2,.16,1.1,M.cap,0,y0+.08,fz+.55);pn(bw2,1.05,rlM,0,y0+.66,fz+1.07);for(const s of[-1,1])pn(1.05,1.05,AM(X.rl,.75,1),s*bw2/2,y0+.66,fz+.55,Math.PI/2)}
for(const s of[-1,1])if((f+t+(s>0?1:0))%2==0)win(s*(W/2+.02),y,-D/4,s*Math.PI/2,.9,1.2,(f+t)%2==1,false)}
const ty=H+.12;for(let k=0;k<(fl>2?3:2);k++){const tk=grp(g,W/2-1.4-k*1.5,ty,-D/2+1.4);bx(tk,1.2,.56,1.2,M.dk,0,.28,0);cy(tk,.55,.55,1.05,(t+k)%2?mat('#1e1f21',{roughness:.6}):mat('#eeeeea',{roughness:.5}),0,1.1,0,9)}
bx(g,2.2,2.3,2,pl,-W/2+1.8,ty+1.15,-D/2+1.6);bx(g,.9,2,.05,M.dk,-W/2+1.8,ty+1,-D/2+2.62);
if(t%2==0){const ds=grp(g,-W/2+1.4,ty,D/2-1.4);cy(ds,.03,.03,.9,M.ir,0,.45,0,5);const dish=new T.Mesh(new T.SphereGeometry(.42,10,4,0,Math.PI*2,0,Math.PI*.32),M.ac);dish.rotation.x=-1.0;dish.rotation.z=.3;dish.position.set(0,.95,0);ds.add(dish)}
for(let k=0;k<Math.min(fl-1,3);k++){win(-W/2+2+k*2.8,G0+1.7+k*3.3,-D/2-.02,Math.PI,1,1.2,k%2==0,false);ac(-W/2+3.2+k*2.8,G0+.5+k*3.3,-D/2-.02,Math.PI)}bake(g);return g}
function blocks(list){const by=BCL.map(()=>[]);list.forEach(b=>by[b[3]%BCL.length].push(b));by.forEach((L,i)=>{if(!L.length)return;const tg=tBlock(i),mx=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();tg.children.slice().forEach(c=>{if(!c.isMesh)return;const im=new T.InstancedMesh(c.geometry,c.material,L.length);L.forEach(([x,z,ry],k)=>{e.set(0,ry,0);q.setFromEuler(e);mx.compose(new T.Vector3(x,0,z),q,new T.Vector3(1,1,1));im.setMatrixAt(k,mx)});im.castShadow=CS;im.receiveShadow=true;townG.add(im)})})}
function rowB(x0,x1,z,ry,skip){const L=[];for(let x=x0;x<x1;x+=13+rnd()*3){if(skip&&skip.some(([a,b])=>x>a-8&&x<b+8))continue;L.push([x,z,ry,Math.floor(rnd()*6)])}return L}
function lampsL(x0,x1,z,st){const lm=mat('#d8d8d0',{emissive:'#fff2c8',emissiveIntensity:.25+(NFv||0)*2});LAMPM.push(lm);for(let x=x0;x<=x1;x+=st){const l=grp(townG,x,0,z);cy(l,.07,.1,6,'#5b6167',0,3,0,8);rb(l,.3,.1,.6,.04,lm,0,5.9,z<0?.35:-.35)}}
function boat(x,z,r,c){const g=grp(townG,x,0,z);g.rotation.y=r;g.userData.boat={x,z,p:rnd()*6};const hl=new T.Mesh(rbg(5.2,.7,1.4,.3),mat(c,{roughness:.6}));hl.position.y=.25;hl.scale.set(1,1,1);g.add(hl);bx(g,1.6,.9,1.1,'#f3f0e6',-.8,.9,0);bx(g,4.6,.08,1.2,'#6b4a2b',0,.62,0);g.traverse(o=>o.userData.nosol=1);g.userData.nosol=1;return g}
function statue(x,z,ry,k,n){const g=grp(townG,x,0,z);g.rotation.y=ry;const st=mat('#c9c2b2',{roughness:.7});bx(g,3.4,.5,3.4,st,0,.25,0);bx(g,2.2,2.2,2.2,st,0,1.6,0);
if(k=='s'){const br=mat('#6e5a3a',{metalness:.7,roughness:.42}),p=person({top:'#6e5a3a',low:'#6e5a3a',sleeve:1,suit:1,shirt:'#6e5a3a',must:1,hair:'#3a2e1e',skin:'#7a6440'});p.traverse(o=>{if(o.isMesh){if(o.material.visible===false){o.visible=false;return}o.material=br;o.castShadow=true}if(o.isSprite)o.visible=false});const j=p.userData.j;const ix=ALLJ.indexOf(j);if(ix>=0)ALLJ.splice(ix,1);p.position.y=2.7;p.scale.setScalar(1.5);
pose(j,[0,0],[0,0],[-.25,-.9],[-.2,-1.6]);j.head.rotation.x=.12;g.add(p);const bk=bx(g,.3,.4,.06,br,.32,4.85,.4);bk.rotation.x=-.6}
else if(k=='m'){const rl=mat('#3f3d38',{metalness:.5,roughness:.5});bx(g,14,2.6,.6,mat('#e9e4d6',{roughness:.8}),0,4,0);for(let i=0;i<14;i++)bx(g,.6,.9+rnd()*1.2,.3,rl,-6.5+i,3.9+rnd()*.5,.4);[-6.8,6.8].forEach(s=>bx(g,.4,3.4,.7,'#d8d2c2',s,3.6,0))}
else{cy(g,.06,.08,9,'#c9c9c9',0,6.2,0,8);const fl=new T.Mesh(new T.PlaneGeometry(1.8,1.2),new T.MeshStandardMaterial({map:FLAGT(),side:T.DoubleSide,roughness:.8}));fl.position.set(.95,9.9,0);g.add(fl)}
const s=spr(PNM(n),{h:.8});s.position.set(0,k=='m'?7:k=='s'?8:11.5,0);g.add(s);return g}
let _flt=null;function FLAGT(){if(_flt)return _flt;_flt=ctex(192,128,(g,w,h)=>{g.fillStyle='#c8102e';g.fillRect(0,0,w,h/3);g.fillStyle='#fff';g.fillRect(0,h/3,w,h/3);g.fillStyle='#111';g.fillRect(0,2*h/3,w,h/3);g.fillStyle='#007a3d';g.font='bold 30px Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText('الله أكبر',w/2,h/2+2)},[1,1]);return _flt}
function souq(x,z0,z1,n){roadR(x-5,x+5,30.5,z1,n);paveR(x-11,x-5,z0,z1);paveR(x+5,x+11,z0,z1);const cols=['#b8322a','#2f6fa5','#d9a521','#3a8a4a','#8a3a8a','#d0602a'],cl=cols.map(c=>mat(c,{roughness:.8,side:T.DoubleSide})),gd=[mat('#e8d9b0'),mat('#9c6a3a'),mat('#d9d0c0'),mat('#6a8a4a'),mat('#c94a3a')];
const SN=EN?['Fabrics','Perfume & Incense','Gold & Silver','Basra Dates','Spices','Shoes','Clothes','Housewares','Nuts','Watches']:['أقمشة','عطور وبخور','ذهب وفضة','تمور البصرة','بهارات','أحذية','ملابس','أدوات منزلية','مكسرات','ساعات'];let k=0;
for(let z=z0+3;z<z1-3;z+=6.5)[-1,1].forEach(s=>{const g=grp(townG,x+s*9.2,0,z);g.rotation.y=s>0?-Math.PI/2:Math.PI/2;bx(g,5.6,3.6,4,mat('#e3d7c0',{roughness:.9}),0,1.8,-1.2);const aw=bx(g,6,.06,2.4,cl[(k+ (s>0?1:0))%cl.length],0,3,1.2);aw.rotation.x=-.25;bx(g,5,.9,1,'#7a5a3a',0,.45,1.3);for(let i=0;i<5;i++)rb(g,.7,.35,.6,.1,gd[(i+k)%gd.length],-2+i,1.08,1.3);
const t=spr(SN[k%SN.length],{h:.5});t.position.set(0,3.6,1.2);g.add(t);k++});
const ar=grp(townG,x,0,z0-1);[-5.4,5.4].forEach(s=>bx(ar,1,6.4,1,'#c7b48a',s,3.2,0));bx(ar,11.8,1.4,1.2,'#c7b48a',0,6.4,0);const s=spr('🛍️ '+PNM(n),{h:1.1});s.position.set(0,6.4,.8);ar.add(s);
PLACES.push({n,i:'🛍️',x,z:(z0+z1)/2})}
function adamTree(x,z,n,sub){const g=grp(townG,x,0,z);const bm=mat('#5d4b3a',{roughness:1});paveR(x-7,x+7,z-7,z+7,'#e9dfc8');for(let i=0;i<16;i++){const a=i/16*Math.PI*2;cy(g,.05,.05,1.1,'#2b3238',Math.cos(a)*4.5,.6,Math.sin(a)*4.5,6)}const rl=new T.Mesh(new T.TorusGeometry(4.5,.04,6,48),mat('#2b3238'));rl.rotation.x=Math.PI/2;rl.position.y=1.1;g.add(rl);
const tr=cy(g,.35,.6,3.2,bm,0,1.6,0,9);tr.rotation.z=.12;const br=(px,py,pz,rx,rz,l,r)=>{const b=cy(g,r*.6,r,l,bm,px,py,pz,7);b.rotation.set(rx,0,rz);return b};br(.6,3.6,0,0,-.9,2.6,.22);br(-.5,3.7,.2,.3,.8,2.4,.2);br(.1,4,-.6,-.8,.1,2.2,.18);br(1.6,4.4,0,0,-1.4,1.6,.1);br(-1.4,4.5,.5,.4,1.3,1.5,.1);
const s=spr('🌳 '+PNM(n),{h:.95});s.position.set(0,6.6,0);g.add(s);const s2=spr(sub,{h:.6});s2.position.set(0,5.8,0);g.add(s2);PLACES.push({n,i:'🌳',x,z})}
function archK(x,z,n){const g=grp(townG,x,0,z);const bm=new T.MeshStandardMaterial({map:rep(TX2.brickY,4,4),color:'#c8b48c',roughness:.95});const sh2=new T.Shape();sh2.moveTo(-12,0);sh2.lineTo(12,0);sh2.lineTo(12,26);sh2.lineTo(-12,26);sh2.lineTo(-12,0);const ho=new T.Path();ho.moveTo(-6,0);ho.lineTo(-6,10);ho.absellipse(0,10,6,13,Math.PI,0,true);ho.lineTo(6,0);ho.lineTo(-6,0);sh2.holes.push(ho);
const ge=new T.ExtrudeGeometry(sh2,{depth:6,bevelEnabled:false});ge.translate(0,0,-3);mesh(g,ge,bm,0,0,0);bx(g,10,18,6,bm,-17,9,0);const s=spr('🏛️ '+PNM(n),{h:1.1});s.position.set(0,28,0);g.add(s);PLACES.push({n,i:'🏛️',x,z})}
/* v137 (owner: «أطلع بالليل منتزهات، أروح على الشط، ملتقى النهرين… بيهن قهاوي أقعد عليهن ونشرب قهوة»): riverside cafés + a park in town. A café = paved deck facing the water, kiosk with a samovar, string lights, tables with seated customers (frozen sitPose, no per-frame cost), one free chair for the boss (CAFES[i].seat in world coords). api.cafe(i) seats the walking boss there, a waiter brings tea/coffee, camera circles slowly; api.onCafe(n) tells game.js when he gets up. */
const CAFES=[];let LITEM=null;
function liteM(){if(LITEM&&LAMPM.indexOf(LITEM)>=0)return LITEM;LITEM=new T.MeshStandardMaterial({color:'#fff4d6',emissive:'#ffcf7a',emissiveIntensity:.25+(NFv||0)*2});LAMPM.push(LITEM);return LITEM}
const CLK=[{top:'#f3f1ea',low:'#f3f1ea',sleeve:1,dish:1,shem:1,beard:1,skin:'#b38563'},{top:'#e8e2d4',low:'#e8e2d4',sleeve:1,dish:1,skin:'#a87a58',must:1},{top:'#2d3a52',low:'#24262b',skin:'#c99a74',must:1},{top:'#cfd8e6',low:'#2b2f36',shirt:'#cfd8e6',sleeve:1,skin:'#c49b78'},{top:'#5a4632',low:'#2b2f36',skin:'#b98a66',beard:1},{top:'#f3f1ea',low:'#f3f1ea',sleeve:1,dish:1,skin:'#c49b78',must:1}];
function seatP(g,lk,x,z,ry){const p=person(lk);p.position.set(x,.47+SITL,z);p.rotation.y=ry;g.add(p);const j=p.userData.j;if(j){sitPose(j,false,0,false);j.head.rotation.x=.05;j.frozen=1}return p}
function cafe(x,z,ry,name,ne,py){const g=grp(townG,x,py||0,z);if(py){const pm=mat('#6b5a45',{roughness:.9});for(let a=-6.5;a<=6.5;a+=3.25)for(let b=-4;b<=4;b+=4)cy(g,.18,.18,py+1,pm,a,-py/2-.5+.07,b,8)}g.rotation.y=ry;const W=14,D=9,wood=mat('#7a5233',{roughness:.6}),dk=mat('#3a2a1c',{roughness:.6}),wt=mat('#f4f1ea',{roughness:.5}),gl=mat('#b5571f',{roughness:.2,transparent:true,opacity:.85}),cup=mat('#f8f6f0',{roughness:.3}),lm=liteM();
const dk2=bx(g,W,.14,D,new T.MeshStandardMaterial({map:rep(TX2.pave,W/3,D/3),color:'#e6d5b8',roughness:.85}),0,.07,0);dk2.castShadow=false;
/* kiosk at the back (local -z), counter + samovar + sign */
bx(g,4.2,2.6,1.8,mat('#e9dcc2',{roughness:.8}),0,1.3,-D/2+.9);bx(g,4.6,.18,2.3,wood,0,2.7,-D/2+1);bx(g,3.4,1.05,.5,wood,0,.53,-D/2+2.05);bx(g,3.6,.08,.7,mat('#c9b48a'),0,1.08,-D/2+2.05);
cy(g,.22,.26,.55,mat('#c9a24a',{metalness:.8,roughness:.3}),-.9,1.38,-D/2+2.05,14);cy(g,.08,.1,.2,mat('#c9a24a',{metalness:.8,roughness:.3}),-.9,1.75,-D/2+2.05,10);for(let i=0;i<5;i++)cy(g,.035,.03,.08,gl,.2+i*.16,1.16,-D/2+2.05,8);
const sg=spr('☕ '+TL(name,ne||name),{h:.55});sg.position.set(0,4.1,-D/2+1);g.add(sg);
/* string lights on 4 poles */
const P=[[-W/2+.3,-D/2+.3],[W/2-.3,-D/2+.3],[W/2-.3,D/2-.3],[-W/2+.3,D/2-.3]];P.forEach(([a,b])=>cy(g,.05,.06,3.2,dk,a,1.6,b,6));for(let k=0;k<4;k++){const [a,b]=P[k],[c,d]=P[(k+1)%4],n=Math.round(Math.hypot(c-a,d-b)/1.1);for(let i=0;i<=n;i++){const u=i/n,sag=Math.sin(u*Math.PI)*.35;mesh(g,new T.SphereGeometry(.07,6,5),lm,a+(c-a)*u,3.15-sag,b+(d-b)*u)}}
/* tables: round top + 2–4 chairs; seated customers face the water (+z) or each other */
const chair=(cx,cz,r)=>{const q=grp(g,cx,0,cz);q.rotation.y=r;bx(q,.46,.06,.46,wood,0,.46,0);[[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]].forEach(([a,b])=>cy(q,.025,.025,.46,dk,a,.23,b,5));bx(q,.46,.5,.05,wood,0,.73,-.21)};
const table=(tx,tz,ppl)=>{cy(g,.5,.5,.05,wt,tx,.74,tz,18);cy(g,.06,.08,.72,dk,tx,.36,tz,8);cy(g,.3,.3,.03,dk,tx,.02,tz,12);
const sp=[[0,-.85,0],[0,.85,Math.PI],[-.85,0,Math.PI/2],[.85,0,-Math.PI/2]];sp.forEach(([a,b,r],k)=>{chair(tx+a,tz+b,r);if(k<ppl.length&&ppl[k]!=null){seatP(g,CLK[ppl[k]],tx+a,tz+b,r);cy(g,.035,.03,.08,k%2?gl:cup,tx+a*.4,.81,tz+b*.4,8)}})};
table(-4.2,-.6,[0,1]);table(-4.4,2.6,[2,3,4]);table(4.4,2.6,[5,null,1]);table(4.6,-.8,[3]);table(0,3.0,[4,0]);
/* the boss's free table at the front middle, chair facing the water */
cy(g,.5,.5,.05,wt,0,.74,.2,18);cy(g,.06,.08,.72,dk,0,.36,.2,8);cy(g,.3,.3,.03,dk,0,.02,.2,12);chair(0,-.65,0);
/* low railing + plants at the water side */
bx(g,W,.06,.06,mat('#e2e2dc',{metalness:.5,roughness:.35}),0,.95,D/2-.05);for(let a=-W/2;a<=W/2;a+=1.4)cy(g,.03,.03,.95,mat('#e2e2dc',{metalness:.5,roughness:.35}),a,.48,D/2-.05,5);
[-W/2+.6,W/2-.6].forEach(a=>{cy(g,.35,.28,.6,mat('#a0522d'),a,.3,-D/2+.6,10);const b=mesh(g,new T.SphereGeometry(.5,10,8),mat('#3f7d34'),a,1,-D/2+.6);b.scale.y=1.2});
/* waiter standing by the kiosk (moves when serving) */
const w=person({top:'#f4f4f2',low:'#1f2229',shirt:'#f4f4f2',sleeve:1,skin:'#b98a66',must:1});w.position.set(1.3,0,-D/2+2.7);g.add(w);
g.updateMatrixWorld(true);const s=g.localToWorld(new T.Vector3(0,0,-.65)),t0=g.localToWorld(new T.Vector3(0,0,.2)),k=g.localToWorld(new T.Vector3(1.3,0,-D/2+2.7));
CAFES.push({n:name,g,w,seat:{x:s.x,z:s.z,y:(py||0)+.47,ry},tab:{x:t0.x,z:t0.z},kio:{x:k.x,z:k.z},cup:null});const fr=g.localToWorld(new T.Vector3(0,0,-D/2-2.5));PLACES.push({n:name,ne,i:'☕',x:fr.x,z:fr.z,cf:CAFES.length-1})}
/* a park: lawn, paths, fountain, benches with families, lamps, swings */
function parkT(x0,x1,z0,z1,name,ne){const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,g=grp(townG,cx,0,cz),lm=liteM(),wt=mat('#f2ede2',{roughness:.6}),wood=mat('#7a5233',{roughness:.6}),dk=mat('#3a3f44',{roughness:.6});
const l=bx(g,w,.05,d,lawnM(w,d),0,.03,0);l.castShadow=false;const p1=bx(g,3,.07,d,mat('#d8ccb3',{roughness:.9}),0,.05,0);p1.castShadow=false;const p2=bx(g,w,.07,3,mat('#d8ccb3',{roughness:.9}),0,.05,0);p2.castShadow=false;
cy(g,2.6,2.8,.6,wt,0,.3,0,28);cy(g,2.5,2.5,.06,mat('#4f9bb3',{roughness:.05,metalness:.3}),0,.6,0,28);cy(g,.2,.3,1.6,wt,0,1.3,0,12);cy(g,.9,.5,.25,wt,0,2.1,0,18);
const bench=(bxp,bz,r)=>{const q=grp(g,bxp,0,bz);q.rotation.y=r;bx(q,1.8,.08,.5,wood,0,.46,0);bx(q,1.8,.4,.06,wood,0,.72,-.24);[-.75,.75].forEach(a=>bx(q,.08,.46,.5,dk,a,.23,0));return q};
const B=[[-6,-3.2,0],[6,-3.2,0],[-6,3.2,Math.PI],[6,3.2,Math.PI],[-3.2,-8,Math.PI/2],[3.2,8,-Math.PI/2]];B.forEach(([a,b,r],k)=>{const q=bench(a,b,r);if(k%2==0){seatP(q,CLK[k%CLK.length],-.4,.05,0)}if(k==2)seatP(q,{fem:1,top:'#2b2b33',low:'#2b2b33',hij:'#2b2b33',sleeve:1,skin:'#d4a988'},.45,.05,0)});
for(let a=-w/2+3;a<=w/2-3;a+=7)[-d/2+2,d/2-2].forEach(b=>{cy(g,.06,.08,3.4,dk,a,1.7,b,8);mesh(g,new T.SphereGeometry(.22,12,8),lm,a,3.5,b)});[-w/2+2,w/2-2].forEach(a=>{for(let b=-d/2+6;b<=d/2-6;b+=9){cy(g,.06,.08,3.4,dk,a,1.7,b,8);mesh(g,new T.SphereGeometry(.22,12,8),lm,a,3.5,b)}});
/* swings */{const s=grp(g,w/2-5,0,-d/2+6);[-1.3,1.3].forEach(a=>{const L=cy(s,.06,.06,2.6,mat('#b8322a'),a,1.3,0,8)});bx(s,2.8,.1,.1,mat('#b8322a'),0,2.6,0);[-.6,.6].forEach(a=>{bx(s,.02,1.8,.02,dk,a-.2,1.7,0);bx(s,.02,1.8,.02,dk,a+.2,1.7,0);bx(s,.5,.05,.3,mat('#f2c21b'),a,.8,0)})}
const n0=scene.children.length;palms([[cx-w/2+1.5,cz-d/2+1.5,7],[cx+w/2-1.5,cz-d/2+1.5,8],[cx-w/2+1.5,cz+d/2-1.5,7.5],[cx+w/2-1.5,cz+d/2-1.5,7],[cx-w/4,cz+d/2-1.5,8],[cx+w/4,cz-d/2+1.5,7]]);scene.children.splice(n0).forEach(o=>townG.add(o));
const s=spr('🌳 '+TL(name,ne||name),{h:.9});s.position.set(0,5,0);g.add(s);PLACES.push({n:name,ne,i:'🌳',x:cx,z:z0-2})}
function town(l){const C2=cityCfg(l),key=[C2.p,C2.W].join('|');if(key===TOWNK)return;TOWNK=key;for(let i=TREES.length-1;i>=0;i--)if(!TREES[i].parent)TREES.splice(i,1);treeSet(l);if(townG){scene.remove(townG);clear(townG)}townG=grp(scene);WATER.length=0;PLACES.length=0;MAPR.length=0;TWLM.length=0;CAFES.length=0;
MAPR.push({t:'r',r:[WX1,EX1+20,22,30],n:TL('الطريق العام','Main road')});
/* ---- town E: governorate centre ---- */
sign(EX0-30,19.3,0,TL(`${C2.E} ←`,`← ${PNM(C2.E)}`),'#1d6b3a');sign(EX0-25,32.7,Math.PI,TL(`أهلاً بكم في ${C2.p}`,`Welcome to ${PNM(C2.p)}`),'#1d6b3a');sign(WX0+30,32.7,Math.PI,TL(`→ ${C2.W}`,`${PNM(C2.W)} →`),'#1d6b3a');sign(-140,19.3,0,TL(`${C2.E} ${EX0} م ←`,`← ${PNM(C2.E)} ${EX0} m`),'#245a8a');sign(140,32.7,Math.PI,TL(`→ ${C2.W} ${-WX0} م`,`${PNM(C2.W)} ${-WX0} m →`),'#245a8a');
const sx=520;souq(sx,40,108,C2.sq);
roadR(288,296,CZ-4,22,'');roadR(732,740,CZ-4,22,'');roadR(EX0+10,EX1,CZ-4,CZ+4,TL('الكورنيش','Corniche'));
const skip=[[288,296],[732,740],[sx-11,sx+11]];blocks(rowB(EX0+12,EX1-6,38.5,Math.PI,skip).concat(rowB(EX0+12,EX1-6,13,0,skip)).concat(rowB(EX0+60,EX1-6,70,Math.PI,[[sx-14,sx+14]])).concat(rowB(EX0+60,EX1-6,92,0,[[sx-14,sx+14]])));
const rv=C2.r;if(rv){paveR(EX0+10,EX1,CZ-11,CZ-4,'#e9e0cc');const rl=mat('#e2e2dc',{metalness:.5,roughness:.35});const rln=bx(townG,EX1-EX0-10,.06,.06,rl,(EX0+10+EX1)/2,1,CZ-10.8);rln.castShadow=false;for(let x=EX0+12;x<EX1;x+=2.5)cy(townG,.03,.03,1,rl,x,.5,CZ-10.8,5);
waterR(EX0-10,EX1+20,CZ-11,CZ-170,rv);const ws=spr('🌊 '+PNM(rv),{h:1.4});ws.position.set(520,3,CZ-40);townG.add(ws);PLACES.push({n:rv,i:'🌊',x:520,z:CZ-60});
['#2f6fa5','#b8322a','#e6e2d6','#3a8a4a','#d9a521'].forEach((c,i)=>boat(330+i*90,CZ-28-(i%2)*30,i*1.3,c));lampsL(EX0+15,EX1,CZ-9,22);cafe(410,CZ-15.6,Math.PI,C2.conf?'مقهى شط العرب':'مقهى الكورنيش',C2.conf?'Shatt al-Arab Café':'Corniche Café',.45);
/* v155 (owner: «النخل بالعراق بالبساتين مو بالشارع»): no palm rows along the roads */}
statue(470,CZ-7.5,0,C2.st,C2.stN);parkT(299,327,50,96,'منتزه '+C2.E,PNM(C2.E)+' Park');PLACES.push({n:C2.stN,i:'🗿',x:470,z:CZ-7});lampsL(EX0+10,EX1,33.4,30);PLACES.push({n:C2.E,i:'🏙️',x:(EX0+EX1)/2,z:26,big:1});
/* ---- town W ---- */
if(C2.conf){waterR(-532,-508,-48,-220,'نهر دجلة');waterR(WX1-10,-532,-48,-72,'نهر الفرات');waterR(-508,WX0-10,-48,-72,'شط العرب');
const l1=spr(TL('نهر دجلة','Tigris River'),{h:1});l1.position.set(-520,3,-120);townG.add(l1);const l2=spr(TL('نهر الفرات','Euphrates River'),{h:1});l2.position.set(-650,3,-60);townG.add(l2);const l3=spr(TL('شط العرب','Shatt al-Arab'),{h:1});l3.position.set(-400,3,-60);townG.add(l3);
roadR(-474,-466,-36,22,'');paveR(-520,-440,-47,-36,'#e9e0cc');adamTree(-500,-41,C2.wlN,TL('ملتقى دجلة والفرات','Where the Tigris meets the Euphrates'));palms2([...Array(14)].map((_,i)=>[-700+i*30,-44,6+rnd()*3]).filter(p=>Math.abs(p[0]+500)>12&&Math.abs(p[0]+455)>9));cafe(-455,-41.6,Math.PI,'مقهى ملتقى النهرين','Two Rivers Café');parkT(-530,-482,-32,3,'منتزه '+C2.W,PNM(C2.W)+' Park')}
else if(C2.wl=='arch'){roadR(-474,-466,-10,22,'');paveR(-540,-460,-40,-10,'#e3d6b8');archK(-500,-28,C2.wlN);cafe(-482,-20,-Math.PI/2,'مقهى '+C2.wlN,PNM(C2.wlN)+' Café')}
else{roadR(-474,-466,-10,22,'');paveR(-520,-440,-30,-10,'#9bbf7a');palms2([...Array(10)].map((_,i)=>[-515+(i%5)*18,-14-Math.floor(i/5)*12,6+rnd()*2]));PLACES.push({n:C2.wlN,i:'🌴',x:-480,z:-20})}
blocks(rowB(WX1+10,WX0-10,38.5,Math.PI,[[-474,-466]]).concat(rowB(WX1+10,WX0-10,13,0,[[-474,-466]])).concat(rowB(WX1+40,WX0-40,62,Math.PI,[])));lampsL(WX1+10,WX0,33.4,30);
PLACES.push({n:C2.W,i:'🏘️',x:(WX0+WX1)/2,z:26,big:1});
/* roadside palms on the open road */

townG.traverse(o=>{if(o.isMesh)o.receiveShadow=true});GRD=null;SOL=null}
/* v137 (owner: «بيت المدير شي حلو فاخر، وكل ما يزداد المستوى يتحدث ويصير كبير»): 5 tiers by level. Local frame: front +z, house front at z=4, front yard wall z 6.5 with the gate gap x 1.9…5.1 (boss stands at 3.4,5.1; car parks outside at -2.6,9.7 — keep). Window glass glows at night (HWM). Long walls are cut in ≤5 m pieces so they stay solid. */
const HWM=[],HTN=[['بيت جميل','A nice house'],['بيت كبير','A big house'],['فيلا فاخرة','A luxury villa'],['قصر صغير','A small palace'],['قصر المدير','The boss palace']];
function hTier(S){const l=(S&&S.lvl)||1;return l>=16?4:l>=11?3:l>=7?2:l>=4?1:0}
function luxHome(g,t){const W=[10,12,14,16,18][t],D=[8,9,10,11,12][t],FL=[2,2,2,3,3][t],FH=3.4,H=FL*FH,z0=4-D/2,gold=t>=3,
col=['#efe3cc','#f1e6d0','#f6f1e6','#f7f3ec','#fbf8f2'][t],wall=t<2?plaster(col):new T.MeshStandardMaterial({color:col,roughness:.5,metalness:.02}),
trim=mat(gold?'#c9a24a':'#e6dfcf',gold?{metalness:.75,roughness:.3}:{roughness:.7}),stone=mat('#b5a88c',{roughness:.95}),white=mat('#f8f6f0',{roughness:.45}),dark=mat('#2a2f33',{roughness:.6}),
glass=new T.MeshStandardMaterial({color:'#24323c',roughness:.08,metalness:.6,emissive:'#ffcf8a',emissiveIntensity:(NFv||0)*1.4}),rail=new T.MeshStandardMaterial({color:'#bfe0e8',roughness:.05,metalness:.3,transparent:true,opacity:.35,depthWrite:false}),wood=mat('#6b4426',{roughness:.6}),lamp=new T.MeshStandardMaterial({color:'#fff2d0',emissive:'#ffd68a',emissiveIntensity:.25+(NFv||0)*2});HWM.length=0;HWM.push(glass);if(luxHome.lm){const i=LAMPM.indexOf(luxHome.lm);if(i>=0)LAMPM.splice(i,1)}luxHome.lm=lamp;LAMPM.push(lamp);
const XL=-(W/2+(t>=2?6:2.6)),XR=W/2+(t>=2?3:2.2),ZB=z0-D/2-(t>=2?2.5:1.6),ZF=6.5;
/* ground: lawn + paths */
const lawn=bx(g,XR-XL,.05,ZF-ZB,lawnM(XR-XL,ZF-ZB),(XL+XR)/2,.03,(ZF+ZB)/2);lawn.castShadow=false;
const pv=bx(g,3.2,.07,ZF-4,mat('#d8ccb3',{roughness:.9}),3.5,.05,(ZF+4)/2);pv.castShadow=false;
/* body */
bx(g,W,H,D,wall,0,H/2,z0);bx(g,W+.12,.55,D+.12,stone,0,.27,z0);for(let f=1;f<=FL;f++){const y=f*FH;bx(g,W+.22,.2,.3,trim,0,y,z0+D/2);bx(g,W+.22,.2,.3,trim,0,y,z0-D/2);bx(g,.3,.2,D+.22,trim,W/2,y,z0);bx(g,.3,.2,D+.22,trim,-W/2,y,z0)}
/* roof parapet with balusters (tier≥2) or plain */
const ph=.9;if(t>=2){bx(g,W+.2,.14,.3,trim,0,H+ph,z0+D/2);bx(g,W+.2,.14,.3,trim,0,H+ph,z0-D/2);bx(g,.3,.14,D+.2,trim,W/2,H+ph,z0);bx(g,.3,.14,D+.2,trim,-W/2,H+ph,z0);bx(g,W-.2,.06,D-.2,mat('#d9d2c2',{roughness:.9}),0,H+.03,z0);for(let x=-W/2+.3;x<=W/2-.3;x+=.42){cy(g,.06,.07,ph-.1,white,x,H+ph/2,z0+D/2-.05,8);cy(g,.06,.07,ph-.1,white,x,H+ph/2,z0-D/2+.05,8)}for(let z=z0-D/2+.4;z<=z0+D/2-.4;z+=.42){cy(g,.06,.07,ph-.1,white,W/2-.05,H+ph/2,z,8);cy(g,.06,.07,ph-.1,white,-W/2+.05,H+ph/2,z,8)}}
else{bx(g,W,ph,.2,wall,0,H+ph/2,z0+D/2-.1);bx(g,W,ph,.2,wall,0,H+ph/2,z0-D/2+.1);bx(g,.2,ph,D,wall,W/2-.1,H+ph/2,z0);bx(g,.2,ph,D,wall,-W/2+.1,H+ph/2,z0);bx(g,W+.12,.1,.32,trim,0,H+ph+.05,z0+D/2-.1)}
/* rooftop pergola (tier≥3) */
if(t>=3){const px=-W/4;[[-1.8,-1.4],[1.8,-1.4],[-1.8,1.4],[1.8,1.4]].forEach(([a,b])=>cy(g,.09,.09,2.4,white,px+a,H+1.2,z0+b,10));for(let k=-1.8;k<=1.8;k+=.45)bx(g,.12,.12,3.2,wood,px+k,H+2.45,z0);bx(g,4,.16,.16,wood,px,H+2.38,z0-1.4);bx(g,4,.16,.16,wood,px,H+2.38,z0+1.4)}
/* small palace dome on a drum (top tier) */
if(t>=4){const dx=W/4;cy(g,1.7,1.8,1.4,white,dx,H+.7,z0,24);const dm=mesh(g,new T.SphereGeometry(1.75,28,14,0,Math.PI*2,0,Math.PI/2),mat('#d4af37',{metalness:.8,roughness:.28}),dx,H+1.4,z0);cy(g,.05,.08,.9,mat('#d4af37',{metalness:.8,roughness:.28}),dx,H+3.55,z0,8)}
/* windows: tall, framed, glow at night; front and sides */
const fz=4.02,win=(x,y,z,ry,w,h)=>{const q=grp(g,x,y,z);q.rotation.y=ry;bx(q,w+.26,h+.26,.1,trim,0,0,0);bx(q,w,h,.08,glass,0,0,.03);bx(q,.07,h,.1,white,0,0,.06);bx(q,w+.5,.1,.3,white,0,-h/2-.15,.1);if(t>=2){const a=mesh(q,new T.CylinderGeometry(w/2+.13,w/2+.13,.1,16,1,false,0,Math.PI),trim,0,h/2+.13,0);a.rotation.x=Math.PI/2;a.rotation.z=Math.PI/2}};
for(let f=0;f<FL;f++){const y=f*FH+1.85,n=Math.max(2,Math.round(W/3.2));for(let i=0;i<n;i++){const x=-W/2+W*(i+.5)/n;if(f==0&&x>1.6&&x<5.4)continue;win(x,y,fz,0,1.1,1.7)}[-1,1].forEach(s=>{for(let k=0;k<Math.max(1,Math.round(D/4));k++){const z=z0-D/2+D*(k+.5)/Math.max(1,Math.round(D/4));win(s*(W/2+.02),y,z,s*Math.PI/2,1,1.6)}})}
/* entrance: door at x 3.5 (in line with the gate), portico */
const dq=grp(g,3.5,0,4);bx(dq,2.2,2.9,.12,trim,0,1.45,.02);bx(dq,.95,2.6,.1,wood,-.5,1.3,.08);bx(dq,.95,2.6,.1,wood,.5,1.3,.08);[-.12,.12].forEach(x=>bx(dq,.05,.4,.05,mat('#d4af37',{metalness:.85,roughness:.25}),x,1.3,.16));bx(dq,2.8,.16,1.2,stone,0,.08,.6);
if(t>=1){const pw=t>=3?4.4:3.6,pd=1.35;bx(dq,pw+.4,.25,pd+.3,trim,0,3.15,pd/2);bx(dq,pw+.2,.12,pd+.2,white,0,3.0,pd/2);[-pw/2,pw/2].concat(t>=3?[-pw/2+.9,pw/2-.9]:[]).forEach(x=>{cy(dq,.14,.16,2.9,white,x,1.45,pd-.1,14);bx(dq,.42,.16,.42,trim,x,2.92,pd-.1);bx(dq,.42,.16,.42,stone,x,.08,pd-.1)});
mesh(dq,new T.SphereGeometry(.16,12,8),lamp,0,2.85,.5)}
/* front balconies with glass railing (tier≥1) */
if(t>=1)for(let f=1;f<FL;f++){const y=f*FH,bw=t>=2?W*.55:4,bxp=t>=2?-W/2+bw/2+.8:-W/4;bx(g,bw,.16,1.2,white,bxp,y+.08,4.6);bx(g,bw,.9,.04,rail,bxp,y+.6,5.18);bx(g,bw,.06,.08,trim,bxp,y+1.06,5.18)}
/* yard wall: front with gate gap 1.9…5.1, sides, back; pillars with lamps on top */
const wl=t<2?plaster('#e8dcc4'):mat('#f2ede2',{roughness:.6}),WH=t>=2?1.4:1.9,seg=(x0,z0_,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0_),n=Math.max(1,Math.ceil(L/4.5));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,xa=x0+(x1-x0)*a,za=z0_+(z1-z0_)*a,xb=x0+(x1-x0)*b,zb=z0_+(z1-z0_)*b,l=Math.hypot(xb-xa,zb-za),m=bx(g,l,WH,.28,wl,(xa+xb)/2,WH/2,(za+zb)/2);m.rotation.y=-Math.atan2(zb-za,xb-xa);const c=bx(g,l+.06,.1,.38,trim,(xa+xb)/2,WH+.05,(za+zb)/2);c.rotation.y=m.rotation.y;
if(t>=2){const r=bx(g,l,.7,.04,dark,(xa+xb)/2,WH+.45,(za+zb)/2);r.rotation.y=m.rotation.y}}};
seg(XL,ZF,1.9,ZF);seg(5.1,ZF,XR,ZF);seg(XL,ZB,XR,ZB);seg(XL,ZB,XL,ZF);seg(XR,ZB,XR,ZF);
const pil=(x,z)=>{bx(g,.55,WH+(t>=2?.95:.35),.55,t>=2?white:wl,x,(WH+(t>=2?.95:.35))/2,z);bx(g,.65,.12,.65,trim,x,WH+(t>=2?.95:.35)+.06,z);if(t>=1)mesh(g,new T.SphereGeometry(.2,12,8),lamp,x,WH+(t>=2?.95:.35)+.3,z)};
[[1.9,ZF],[5.1,ZF],[XL,ZF],[XR,ZF],[XL,ZB],[XR,ZB]].forEach(p=>pil(p[0],p[1]));if(t>=2)for(let x=XL+4;x<1.5;x+=4)pil(x,ZF);
/* gate arch (tier≥2) */
if(t>=2){bx(g,4,.3,.5,trim,3.5,3.3,ZF);[1.9,5.1].forEach(x=>bx(g,.3,1.5,.5,trim,x,2.55,ZF))}
/* fountain (tier≥1) */
if(t>=1){const fx=t>=2?XL+2.6:XL+1.5,fzz=t>=2?4.4:1,fw=mat('#4f9bb3',{roughness:.05,metalness:.3});cy(g,1.1,1.2,.45,white,fx,.22,fzz,24);cy(g,1,1,.05,fw,fx,.44,fzz,24);cy(g,.12,.16,1,white,fx,.9,fzz,10);cy(g,.45,.3,.16,white,fx,1.42,fzz,16);cy(g,.4,.4,.03,fw,fx,1.5,fzz,16);if(t>=3){cy(g,.06,.09,.55,white,fx,1.75,fzz,8);cy(g,.22,.14,.1,trim,fx,2.05,fzz,12)}}
/* pool (tier≥2) on the left side yard */
if(t>=2){const pw2=3.6,pl2=Math.min(D-1,8),px=XL+2.6,pz=z0-.3;bx(g,pw2+.6,.14,pl2+.6,mat('#e9e2d2',{roughness:.8}),px,.07,pz);const w=bx(g,pw2,.05,pl2,mat('#3fb6d6',{roughness:.03,metalness:.4,emissive:'#1a6f88',emissiveIntensity:.25}),px,.15,pz);w.castShadow=false;
[[-.7,0],[.7,0]].forEach(([a])=>{const ch=grp(g,px+pw2/2+1,0,pz+a*2.2);bx(ch,.7,.12,1.8,white,0,.3,0);bx(ch,.7,.5,.1,white,0,.55,-.85).rotation.x=-.5});
const um=grp(g,px+pw2/2+1.1,0,pz);cy(um,.04,.04,2.2,white,0,1.1,0,6);mesh(um,new T.ConeGeometry(1.2,.5,12),mat(t>=3?'#b8322a':'#2f6fa5',{roughness:.7}),0,2.3,0)}
/* flower beds + lamp posts along the path */
const fl=[mat('#c2185b'),mat('#f2c21b'),mat('#e9e6df'),mat('#7b3fa0')];[XL+.6,XR-.6].forEach((x,k)=>{for(let z=ZB+1;z<ZF-.6;z+=1.1){const b=mesh(g,new T.SphereGeometry(.26,8,6),mat('#3f7d34'),x,.25,z);b.scale.y=.75;mesh(g,new T.SphereGeometry(.09,6,4),fl[(k+Math.round(z))&3],x+.1,.44,z)}});
if(t>=1)[[2.1,5.6],[4.9,5.6]].forEach(([x,z])=>{cy(g,.05,.07,2.4,dark,x,1.2,z,8);mesh(g,new T.SphereGeometry(.17,12,8),lamp,x,2.5,z)});
/* water tank + dish on the roof for the small ones, AC units on the side */
if(t<2){cy(g,.55,.55,1,mat('#e8e8e3'),-W/2+1.3,H+1.4,z0-D/2+1.3,14);}
for(let f=0;f<FL;f++){const q=grp(g,-W/2-.17,f*FH+1.2,z0+D/2-1.2);q.rotation.y=-Math.PI/2;bx(q,.85,.58,.32,mat('#eeeeea',{roughness:.5}),0,0,.16)}
return {H:H+ph,XL,XR,ZB}}
/* v30 (owner: «أنا بالقرنة، من أروح بيتي يكون أكو معالم القرنة»): the boss's house in his own district (west town = his district / Qurna, else the governorate centre) */
let homeG=null,HOMEK='';
function homeB(l,S){const C2=cityCfg(l),a=(l&&l.a)||'',west=!!(a&&(a==C2.W||a.indexOf('مركز')<0)),HT=hTier(S),k=[C2.p,C2.W,west,S.boss,S.sex,HT].join('|');if(k===HOMEK&&homeG)return;HOMEK=k;if(homeG){scene.remove(homeG);clear(homeG)}
const x=west?(C2.conf?-448:-428):330,z=west?(C2.conf?-20:-22):-4,ry=west?-Math.PI/2:Math.PI;homeG=grp(scene,x,0,z);const g=grp(homeG,0,0,0);g.rotation.y=ry;homeG.userData.g=g;homeG.userData.ry=ry;BHM=null;const M=lm();
const LH=luxHome(g,HT);bake(g);const s=spr(TL(`🏠 ${HTN[HT][0]} — ${S.sex=='f'?'المديرة':'المدير'} ${S.boss||''}`,`🏠 ${HTN[HT][1]} — ${S.boss||''}`),{h:.85});s.position.set(0,LH.H+2.2,0);g.add(s);
{const c=Math.cos(ry),sn=Math.sin(ry),P=[[LH.XR+1.6,7.6],[LH.XL-1.6,7.6]].concat(HT>=2?[[LH.XL+1,LH.ZB+1.2],[LH.XR-1,LH.ZB+1.2]]:[]).map(([a,b],i)=>[a*c+b*sn,-a*sn+b*c,7+i%2]);const n0=scene.children.length;palms(P);scene.children.splice(n0).forEach(o=>homeG.add(o))}const pl=scene.children.slice(-0);
const fx=west?-8.5:0,fz=west?0:-8.5;for(let i=PLACES.length-1;i>=0;i--)if(PLACES[i].home)PLACES.splice(i,1);PLACES.push({n:'بيتك',i:'🏠',x:x+fx,z:z+fz,home:1});homeG.traverse(o=>{if(o.isMesh)o.receiveShadow=true});SOL=null;GRD=null}
function orchards(){const B=[[-120,-62,-52,-92],[-50,-8,-58,-96],[8,58,-52,-88],[70,128,-56,-100],[-104,-44,-108,-146],[-30,30,-106,-140],[48,112,-112,-150]],mud=mat('#a38a66',{roughness:1}),wt=waterM(),list=[];
for(const [x0,x1,z0,z1] of B){const zA=Math.min(z0,z1),zB=Math.max(z0,z1),sp=8;for(let x=x0+3;x<=x1-3;x+=sp)for(let z=zA+3;z<=zB-3;z+=sp){if(rnd()<.16)continue;list.push([x+(rnd()-.5)*1.6,z+(rnd()-.5)*1.6,6+rnd()*5.5])}
const cx=(x0+x1)/2,cz=(zA+zB)/2,W=x1-x0,Dd=zB-zA;bx(scene,W,.9,.5,mud,cx,.45,zA);bx(scene,.5,.9,Dd,mud,x0,.45,cz);bx(scene,.5,.9,Dd,mud,x1,.45,cz);bx(scene,W/2-2,.9,.5,mud,x0+(W/2-2)/2,.45,zB);bx(scene,W/2-2,.9,.5,mud,x1-(W/2-2)/2,.45,zB);
const ch=new T.Mesh(new T.PlaneGeometry(W-1.4,.7),wt);ch.rotation.x=-Math.PI/2;ch.position.set(cx,.06,zB-1.2);ch.userData.nosol=1;scene.add(ch)}
palms(list)}
function palms2(l){const before=scene.children.length;palms(l);const add=scene.children.splice(before);add.forEach(o=>townG.add(o))}
/* v26 garage by the road (repairs after an accident) */
const GAR={x:112,z:40};
function garage(){const g=grp(scene,GAR.x,0,GAR.z);const wm=mat('#d9d2c2',{roughness:.9}),dk=mat('#3a3f44',{roughness:.6});bx(g,.4,5,10,wm,-6,2.5,0);bx(g,.4,5,10,wm,6,2.5,0);bx(g,12.4,5,.4,wm,0,2.5,5);bx(g,12.8,.4,10.8,mat('#8a8f94',{metalness:.4,roughness:.5}),0,5.2,0);
paveR2(g);bx(g,2.6,.3,4.6,'#c9a11f',2.5,.15,0);[[-4.5,3],[-4.5,1.8]].forEach(([x,z])=>{for(let i=0;i<4;i++){const t=new T.Mesh(new T.TorusGeometry(.38,.16,8,16),mat('#161616',{roughness:.8}));t.rotation.x=Math.PI/2;t.position.set(x,.16+i*.3,z);g.add(t)}});
bx(g,1.8,1.6,.6,'#b8322a',-4,.8,4.4);bx(g,3,.9,.6,dk,1,.45,4.4);const s=spr(TL('🔧 كراج تصليح السيارات','🔧 Car Repair Garage'),{h:1});s.position.set(0,6.6,-5.6);g.add(s);const b=bx(g,7,1.3,.15,mat('#1d4f8a'),0,4.4,-5.2);b.castShadow=false}
function paveR2(g){const m=new T.MeshStandardMaterial({map:rep(TX2.conc||TX2.pave,4,4),roughness:.8}),o=bx(g,12,.1,10,m,0,.05,0);o.castShadow=false;const ap=bx(scene,8,.1,6,m,GAR.x,.05,34.5);ap.castShadow=false}
function world(){
const ground=new T.Mesh(new T.PlaneGeometry(2600,2600),gndMat(new T.MeshStandardMaterial({map:rep(TX2.ground,260,260),roughness:1})));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const lawnM=new T.MeshStandardMaterial({map:rep(TX2.lawn,12,8),color:'#c4bb96',roughness:1});const lawn=new T.Mesh(new T.PlaneGeometry(44,26),lawnM);lawn.rotation.x=-Math.PI/2;lawn.position.set(HQ.x,.02,HQ.z+2);lawn.receiveShadow=true;scene.add(lawn);
const road=new T.Mesh(new T.PlaneGeometry(2600,8),new T.MeshStandardMaterial({map:rep(TX2.road,325,1),roughness:.9}));road.rotation.x=-Math.PI/2;road.position.set(0,.03,26);road.receiveShadow=true;scene.add(road);
const PGATE=x=>(x>HQ.x-8&&x<HQ.x+8)||(x>-28&&x<-14)||(x>-2&&x<6);
/* v13 tidy street: raised tiled sidewalks, yellow/black painted curbs (Iraqi style), lamps both sides */
const swT=ctex(256,256,(g,w,h)=>{g.fillStyle='#8f8b84';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=64){const o=(y/32%2)*32,v=rnd()*8-4;g.fillStyle=((x/64+y/32)%3==0)?`hsl(8,28%,${48+v}%)`:`hsl(36,8%,${72+v}%)`;g.fillRect(x+o+1.5,y+1.5,61,29)}noise(g,w,h,1500,.08,'0,0,0','255,255,255')},[1,1]);
const pv=new T.MeshStandardMaterial({map:rep(swT,650,1.2),roughness:.85});[20.9,31.1].forEach(z=>{const m=bx(scene,2600,.2,3,pv,0,.1,z);m.castShadow=false});
{const cg=new T.BoxGeometry(1,.26,.24),cy2=new T.MeshStandardMaterial({color:'#f2c21b',roughness:.6}),ck=new T.MeshStandardMaterial({color:'#1d1f22',roughness:.6}),N=240;
[22.42,29.58].forEach(z=>[cy2,ck].forEach((m,k)=>{const im=new T.InstancedMesh(cg,m,N/2),M=new T.Matrix4();for(let i=0;i<N/2;i++){M.makeTranslation(-120+(i*2+k)+.5,.13,z);im.setMatrixAt(i,M)}im.receiveShadow=true;scene.add(im)}));
const rl=bx(scene,2600,.02,.12,mat('#f1efe8'),0,.04,22.15);rl.castShadow=false;const rl2=bx(scene,2600,.02,.12,mat('#f1efe8'),0,.04,29.85);rl2.castShadow=false}
for(let x=-70;x<=70;x+=16){const l=grp(scene,x,0,31.9);l.rotation.y=Math.PI;cy(l,.07,.11,7,'#5b6167',0,3.5,0,10);const arm=bx(l,.08,.08,2.2,'#5b6167',0,6.95,1.05);arm.rotation.x=-.08;rb(l,.32,.1,.7,.04,mat('#d8d8d0',{emissive:'#fff2c8',emissiveIntensity:.25}),0,6.88,2.05)}
{const pg=grp(scene);for(let x=-54;x<=54;x+=16)[20.1,31.9].forEach(z=>{if(z<26&&PGATE(x+8))return;const p=grp(pg,x+8,0,z);cy(p,.55,.5,.5,'#c9c2b4',0,.25,0,16);cy(p,.48,.48,.06,'#5a4632',0,.5,0,16)})}
for(let x=-70;x<=70;x+=16){const l=grp(scene,x,0,20.4);cy(l,.07,.11,7,'#5b6167',0,3.5,0,10);const arm=bx(l,.08,.08,2.2,'#5b6167',0,6.95,1.05);arm.rotation.x=-.08;rb(l,.32,.1,.7,.04,mat('#d8d8d0',{emissive:'#fff2c8',emissiveIntensity:.25}),0,6.88,2.05)}
cityG=grp(scene);people=grp(scene);hqG=grp(scene,HQ.x,0,HQ.z);
/* compound wall and gate (Iraqi style) */
const wm=mat('#d8cfbd',{roughness:.95});const WX0=-50,WX1=46,WZ0=-30,WZ1=19.6;
const wall=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),m=bx(scene,L,1.9,.25,wm,(x0+x1)/2,.95,(z0+z1)/2);m.rotation.y=-Math.atan2(z1-z0,x1-x0);bx(scene,L,.12,.35,'#cdc3ae',(x0+x1)/2,1.95,(z0+z1)/2).rotation.y=m.rotation.y};
wall(WX0,WZ0,WX1,WZ0);wall(WX0,WZ0,WX0,WZ1);wall(WX1,WZ0,WX1,WZ1);wall(WX0,WZ1,-26,WZ1);wall(-16,WZ1,HQ.x-6,WZ1);wall(HQ.x+6,WZ1,WX1,WZ1);
/* flag */
const fp=grp(scene,HQ.x-13,0,HQ.z+9);cy(fp,.05,.07,9,'#d6d9dc',0,4.5,0,10);mesh(fp,new T.SphereGeometry(.1,10,8),mat('#c9a227',{metalness:.8,roughness:.3}),0,9.05,0);
flag=new T.Mesh(new T.PlaneGeometry(2.4,1.6,14,5),new T.MeshStandardMaterial({map:TX2.flag,side:T.DoubleSide,roughness:.8}));flag.position.set(1.25,8.1,0);flag.castShadow=true;fp.add(flag);flag.userData.b=flag.geometry.attributes.position.array.slice();
/* warehouse */
whG=grp(scene,WH.x,0,WH.z);const met=new T.MeshStandardMaterial({map:rep(TX2.metal,8,1),roughness:.55,metalness:.4}),metS=new T.MeshStandardMaterial({map:rep(TX2.metal,6,1),roughness:.55,metalness:.4});
const yard=bx(whG,16,.12,22,new T.MeshStandardMaterial({map:rep(TX2.conc,5,7),roughness:.95}),0,.06,3);yard.castShadow=false;
bx(whG,14,6,.25,met,0,3,-7);bx(whG,.25,6,12,metS,-7,3,-1);bx(whG,.25,6,12,metS,7,3,-1);bx(whG,4.5,6,.25,met,-4.75,3,5);bx(whG,4.5,6,.25,met,4.75,3,5);bx(whG,5,1.6,.25,met,0,5.2,5);
const shut=bx(whG,4.9,1.4,.12,'#9aa1a6',0,3.9,5.02);shut.castShadow=false;
const rf=mat('#8b9298',{roughness:.5,metalness:.5});const r1=bx(whG,7.6,.12,12.6,rf,-3.55,6.55,-1);r1.rotation.z=.18;const r2=bx(whG,7.6,.12,12.6,rf,3.55,6.55,-1);r2.rotation.z=-.18;
const tri=new T.Shape();tri.moveTo(-7,0);tri.lineTo(7,0);tri.lineTo(0,1.3);tri.lineTo(-7,0);[5,-7].forEach(z=>{const gg=new T.ExtrudeGeometry(tri,{depth:.2,bevelEnabled:false});mesh(whG,gg,met,0,6,z-.1)});
for(const sx of[-4.5,4.5])for(let l=0;l<3;l++)bx(whG,3,.08,1.1,'#2f5d8a',sx,.9+l*1.3,-6.2);
const fk=grp(whG,4.5,0,10);fk.rotation.y=-.6;rb(fk,1.2,1,2.1,.08,mat('#d9a514',{roughness:.45}),0,.85,0);rb(fk,1.1,.9,.9,.05,mat('#2b2f33'),0,1.75,-.3);bx(fk,.08,2.6,.08,'#222',-.35,1.35,1.1);bx(fk,.08,2.6,.08,'#222',.35,1.35,1.1);bx(fk,.9,.05,1.1,'#333',0,.15,1.65);
[[.6,.7],[.6,-.7],[-.6,.7],[-.6,-.7]].forEach(([a,b])=>{const w=cy(fk,.28,.28,.22,'#18191a',a,.28,b,14);w.rotation.z=Math.PI/2});
/* v69 (owner: «المدير يدخل داخل المخزن»): racks, cement, tiles, pipes, a desk and lamps inside */
{const ig=grp(whG),rk=mat('#2f5d8a',{roughness:.5,metalness:.3}),rkO=mat('#e07b22',{roughness:.5}),cem=mat('#b9b6ae',{roughness:1}),box=mat('#c79a5c',{roughness:.85}),tile=mat('#d8d2c4',{roughness:.6}),pp=mat('#d9d9d4',{roughness:.5});
for(const sx of[-4.5,4.5]){for(const a of[-1.5,1.5])for(const b of[-6.7,-5.7])bx(ig,.08,4.4,.08,rkO,sx+a,2.2,b);for(let l=0;l<3;l++){const yy=.9+l*1.3;for(let q=0;q<4;q++){const h=.25+((q+l)%3)*.12;bx(ig,.6,h,.7,(q+l)%2?box:tile,sx-1.1+q*.72,yy+.04+h/2,-6.2)}}}
for(let r=0;r<3;r++){const z=-3.5+r*2.2;for(const a of[-.9,.9])for(const b of[-.4,.4])bx(ig,.07,2.8,.07,rkO,-6.15+b,1.4,z+a);for(let l=0;l<3;l++){bx(ig,.9,.06,2,rk,-6.15,.5+l*.95,z);for(let q=0;q<3;q++)rb(ig,.5,.18,.6,.05,cem,-6.15,.62+l*.95,z-.62+q*.62)}}
for(let i=0;i<6;i++){const c=cy(ig,.09,.09,4.6,pp,5.8-(i%3)*.2,.12+Math.floor(i/3)*.19,-2.5+(i%3)*.19,8);c.rotation.x=Math.PI/2}
for(let i=0;i<4;i++)bx(ig,1,.6,1,box,2.4+(i%2)*1.05,.3+Math.floor(i/2)*.6,-2.6);
const dk=grp(ig,4.8,0,2.3);bx(dk,1.6,.06,.8,mat('#7a5233',{roughness:.5}),0,.78,0);for(const a of[-.7,.7])bx(dk,.06,.76,.7,mat('#5a3a24'),a,.38,0);bx(dk,.5,.04,.36,mat('#f1ede2'),-.2,.83,0);bx(dk,.34,.25,.05,mat('#2a2d33'),.45,.95,-.25);
const lm=mat('#fffdf4',{emissive:'#fff6dc',emissiveIntensity:1});for(const z of[-4,0])bx(ig,4,.05,.3,lm,0,5.9,z);
const fl=new T.Mesh(new T.PlaneGeometry(13.6,11.6),mat('#a9a59c',{roughness:.95}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.13,-1.1);fl.receiveShadow=true;ig.add(fl);
whL=new T.PointLight('#fff2d6',0,16,1.4);whL.position.set(0,4.8,-1.2);whG.add(whL);}
/* v94 المخزن الواقعي: concrete base, rust streaks, corner flashing, gutters + downpipes, ridge cap, skylights, roof vents, ribbed roller shutter, door frame, lamps, bollards, sign */
{const W=whG,cb=new T.MeshStandardMaterial({map:rep(TX2.conc,6,1),color:'#bdb8ad',roughness:.95}),rs=ctex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<22;i++){const x=Math.random()*w,l=20+Math.random()*90,q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(140,70,30,.45)');q.addColorStop(1,'rgba(140,70,30,0)');g.fillStyle=q;g.fillRect(x,0,2+Math.random()*4,l)}const q=g.createLinearGradient(0,h,0,h*.7);q.addColorStop(0,'rgba(90,70,45,.45)');q.addColorStop(1,'rgba(90,70,45,0)');g.fillStyle=q;g.fillRect(0,h*.7,w,h*.3)}),
rsm=new T.MeshStandardMaterial({map:rs,transparent:true,depthWrite:false,roughness:1}),fl=mat('#d9dcde',{metalness:.6,roughness:.35}),gt=mat('#c9ccce',{metalness:.6,roughness:.4}),bl=mat('#e8b80f',{roughness:.5}),bk=mat('#1c1c1c');
bx(W,14.3,.8,.35,cb,0,.4,-7.08);bx(W,.35,.8,12.3,cb,-7.08,.4,-1);bx(W,.35,.8,12.3,cb,7.08,.4,-1);bx(W,4.6,.8,.35,cb,-4.7,.4,5.08);bx(W,4.6,.8,.35,cb,4.7,.4,5.08);
const st=(w,h,x,y,z,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),rsm);m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=2;W.add(m)};st(13.8,5.1,0,3.35,-7.14,Math.PI);st(11.8,5.1,-7.14,3.35,-1,-Math.PI/2);st(11.8,5.1,7.14,3.35,-1,Math.PI/2);st(4.4,5.1,-4.75,3.35,5.14,0);st(4.4,5.1,4.75,3.35,5.14,0);
for(const x of[-7.13,7.13])for(const z of[-7.13,5.13])bx(W,.12,6,.12,fl,x,3,z);for(const z of[-7.13,5.13])bx(W,14.3,.14,.14,fl,0,6.02,z);
for(const s2 of[-1,1]){const g2=cy(W,.12,.12,12.8,gt,s2*7.45,5.95,-1,10);g2.rotation.x=Math.PI/2;for(const z of[-6.8,4.8]){cy(W,.06,.06,5.6,gt,s2*7.45,3.1,z,8);const sh2=cy(W,.06,.06,.4,gt,s2*7.4,.35,z+.15,8);sh2.rotation.x=Math.PI/2}}
bx(W,.5,.12,12.8,fl,0,7.33,-1);const sky=mat('#cfe0e6',{roughness:.2,transparent:true,opacity:.65});for(const s2 of[-1,1])for(const z of[-4.5,-.5,3])bx(W,1.6,.05,1.6,sky,s2*3.4,6.66,z).rotation.z=-s2*.18;
for(const z of[-4,1.5]){const v=grp(W,0,7.4,z);cy(v,.2,.2,.3,fl,0,.15,0,10);const t2=new T.Mesh(new T.SphereGeometry(.36,12,8),fl);t2.scale.y=.8;t2.position.y=.48;v.add(t2);cy(v,.03,.03,.15,fl,0,.88,0,6)}
for(let i=0;i<20;i++)bx(W,4.9,.03,.02,mat('#7f8589',{metalness:.5,roughness:.4}),0,3.25+i*.07,5.09);bx(W,5,.3,.3,mat('#7f8589',{metalness:.5,roughness:.4}),0,4.7,5.15);for(const x of[-2.5,2.5])bx(W,.16,4.4,.2,mat('#3a3f44',{metalness:.4,roughness:.5}),x,2.2,5.12);
for(const x of[-2.9,2.9]){cy(W,.1,.1,1.0,bl,x,.5,5.7,10);for(const y of[.3,.7])cy(W,.105,.105,.08,bk,x,y,5.7,10)}
for(const x of[-3.2,3.2]){const lp=grp(W,x,5.4,5.2);bx(lp,.08,.08,.5,bk,0,0,.2);const hd=rb(lp,.4,.1,.25,.03,bk,0,-.03,.45);const ln=bx(lp,.34,.02,.2,mat('#fff8e0',{emissive:'#fff1c0',emissiveIntensity:.7}),0,-.09,.45);ln.castShadow=false}
const sgt=signTex(TL('المخزن','WAREHOUSE'),'#2b3f57','#ffffff');const sg=new T.Mesh(new T.PlaneGeometry(4.2,.74),new T.MeshStandardMaterial({map:sgt,roughness:.5}));sg.position.set(0,5.55,5.2);W.add(sg)}
crG=grp(whG);whS=spr('',{h:.9});whS.position.set(0,9,0);whG.add(whS);noSto=spr(TL('المخزن بلا أمين مخزن','Warehouse has no storekeeper'),{h:.8,bg:'rgba(160,30,30,.9)'});noSto.position.set(0,3.2,13);whG.add(noSto);setPick(whG,{t:'wh'});
/* construction site */
const dirtM=new T.MeshStandardMaterial({map:rep(TX2.ground,6,6),color:'#c7b089',roughness:1});const dirt=new T.Mesh(new T.PlaneGeometry(26,28),dirtM);dirt.rotation.x=-Math.PI/2;dirt.position.set(SITE.x,.03,SITE.z);dirt.receiveShadow=true;dirt.userData.pick={t:'site'};scene.add(dirt);PICK.push(dirt);
const fm=new T.MeshStandardMaterial({map:rep(TX2.fence,13,1),transparent:true,alphaTest:.3,side:T.DoubleSide,roughness:.6,metalness:.4}),fpm=mat('#6b7278',{metalness:.6,roughness:.4});
const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),p=new T.Mesh(new T.PlaneGeometry(L,2),fm.clone());p.material.map=rep(TX2.fence,L/2,1);p.position.set(SITE.x+(x0+x1)/2,1,SITE.z+(z0+z1)/2);p.rotation.y=-Math.atan2(z1-z0,x1-x0);scene.add(p);for(let i=0;i<=L;i+=2.5){const k=i/L;cy(scene,.03,.03,2.1,fpm,SITE.x+x0+(x1-x0)*k,1.05,SITE.z+z0+(z1-z0)*k,6)}};
fence(-13,-14,13,-14);fence(-13,-14,-13,14);fence(13,-14,13,14);fence(-13,14,-4,14);fence(4,14,13,14);
const pile=grp(scene,SITE.x+9,0,SITE.z+9);const bm=new T.MeshStandardMaterial({map:rep(TX2.brickY,1,.5),roughness:.9});for(let i=0;i<6;i++){bx(pile,1.1,.12,1.1,'#8a6a45',(i%3)*1.3-1.3,.06,Math.floor(i/3)*1.3);bx(pile,1,.8,1,bm,(i%3)*1.3-1.3,.52,Math.floor(i/3)*1.3)}
for(let i=0;i<6;i++){const s=cy(pile,.025,.025,6,'#5a3b2a',-4,.1+i*.06,-2+i*.05,6);s.rotation.z=Math.PI/2}
mixer=mkMt(scene,SITE.x-8,SITE.z+9,.4);
const wc=grp(scene,SITE.x+11,0,SITE.z-11);rb(wc,1.2,2.3,1.2,.05,mat('#2f5d8a',{roughness:.5}),0,1.15,0);
const sof=grp(scene,SITE.x-9,0,SITE.z-10);bx(sof,6,2.6,2.4,new T.MeshStandardMaterial({map:rep(TX2.f0,2,1),roughness:.6}),0,1.5,0);bx(sof,6.1,.1,2.5,'#9aa0a4',0,2.85,0);for(const x of[-2.6,2.6])bx(sof,.4,.3,2.2,'#888',x,.15,0);
siteG=grp(scene,SITE.x,0,SITE.z);siteS=spr('',{h:1});scene.add(siteS);
/* tower crane */
crane=grp(scene,SITE.x+8,0,SITE.z-8);const cm=mat('#e3b21c',{roughness:.45,metalness:.35}),dk=mat('#24282c');
bx(crane,3,.9,3,new T.MeshStandardMaterial({map:TX2.conc,roughness:.95}),0,.45,0);
for(let y=0;y<34;y+=2.2){for(const [a,b] of[[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]])bx(crane,.09,2.2,.09,cm,a,2+y,b);for(const [a,b,rx,rz] of[[0,.7,0,.56],[.7,0,.56,0],[0,-.7,0,-.56],[-.7,0,-.56,0]]){const d=bx(crane,.05,2.5,.05,cm,a,2+y,b);d.rotation.set(rx,0,rz)}bx(crane,1.5,.06,1.5,cm,0,.9+y,0)}
const jib=grp(crane,0,35.5,0);rb(jib,1.8,2,1.8,.08,cm,0,.4,0);rb(jib,1.3,1.4,1.4,.1,mat('#f1f1ee',{roughness:.3}),1.2,-.3,.9);
for(const z of[-.45,.45])bx(jib,26,.08,.08,cm,-10,1.3,z);bx(jib,26,.08,.08,cm,-10,2.1,0);for(let x=-22;x<3;x+=1.2){const d=bx(jib,.05,1,.05,cm,x,1.7,.22);d.rotation.set(.5,0,.6);const d2=bx(jib,.05,1,.05,cm,x,1.7,-.22);d2.rotation.set(-.5,0,-.6)}
bx(jib,9,.5,1,cm,6,1.3,0);for(let i=0;i<3;i++)bx(jib,1.1,1.2,1.1,new T.MeshStandardMaterial({map:TX2.conc}),8+i*1.2,.4,0);bx(jib,.3,5,.3,cm,0,4,0);
const trol=grp(jib,-12,1.1,0);bx(trol,1,.3,1,dk,0,0,0);const cable=bx(trol,.03,1,.03,dk,0,-.5,0);const hook=bx(trol,.4,.5,.3,'#c8372d',0,-1,0);const load=grp(trol);bx(load,1.6,.6,1,new T.MeshStandardMaterial({map:rep(TX2.brickY,1,.5)}),0,-1.7,0);
jib.name='jib';trol.name='trol';cable.name='cable';hook.name='hook';load.name='load';crane.userData={jib,trol,cable,hook,load};setPick(crane,{t:'site'});
/* trees, palms */
seed=11;const pl=[[-46.5,-26,7.5],[43.5,-26,8]];
/* v155 (owner: «قلل النخيل… خلي خلف الشركة بالصحراء يصير بساتين»): no palms on the street or scattered in the sand — date-palm ORCHARDS (بساتين) behind the company, each block in rows with a low mud wall (طوف), a gate gap and an irrigation channel (ساقية) */
orchards();
pl.push([HQ.x-9,HQ.z+9,6.5],[HQ.x+9,HQ.z+9,7]);palms(pl);
const bs=[];for(let x=HQ.x-12;x<=HQ.x+12;x+=3)if(Math.abs(x-HQ.x)>5)bs.push([x,HQ.z+12.2,.9]);for(let i=0;i<40;i++)bs.push([rnd()*90-45,-28+rnd()*2,.8+rnd()*.5]);bushes(bs);
/* distant city skyline */
const sk=[],bg=new T.BoxGeometry(1,1,1);bg.translate(0,.5,0);for(let i=0;i<130;i++){const a=rnd()*Math.PI*2,r=850+rnd()*200,w=10+rnd()*22,h=6+Math.pow(rnd(),2)*45;sk.push(place(bg,Math.cos(a)*r,0,Math.sin(a)*r,0,rnd()*3,0,[w,h,w*(.6+rnd()*.8)]))}
const skm=new T.Mesh(merge(sk),new T.MeshStandardMaterial({map:rep(TX2.res,4,6),color:'#d6cfc2',roughness:.9,emissive:'#ffcf8a',emissiveMap:rep(TX2.resL,4,6),emissiveIntensity:0}));SKYM=skm.material;scene.add(skm);
lunchG=grp(scene,SITE.x+7.4,0,SITE.z+10.8);bx(lunchG,4.4,.04,1.8,mat('#b5302a',{roughness:.9}),0,.03,0);for(let i=0;i<3;i++)cy(lunchG,.28,.3,.08,'#d9d4c8',-1.2+i*1.2,.08,0,16);lunchG.visible=false;
/* parked and moving cars */
STC.length=0;[[HQ.x+20,HQ.z-4,'#e8e8e6','car'],[HQ.x+20,HQ.z,'#2c2f33','car'],[HQ.x+20,HQ.z+4,'#f2f2f0','pick'],[HQ.x+20,HQ.z+8,'#8b1d1d','car']].forEach(([x,z,c,ty])=>STC.push(car(c,x,z,0,ty)));
cars=[{g:taxi(-100,24.1,0),v:10,x:-100},{g:kia(70,27.9,Math.PI),v:-8,x:70},{g:car('#f2f2f0',-60,24.1,0,'pick'),v:11,x:-60},{g:car('#c9c9c4',30,27.9,Math.PI),v:-9,x:30},{g:car('#1f2a35',120,27.9,Math.PI),v:-13,x:120},{g:car('#e9e2c9',-150,24.1,0),v:12,x:-150}];cars.forEach((c,i)=>{const v=c.g.userData.veh;if(v&&!c.g.userData.dr)c.g.userData.dr=driver(c.g,v.P.dsx-.1,v.P.seatY,-.42,i)});
[[-420,24.1,0,'#d8d8d4',12],[520,27.9,Math.PI,'#7d1f22',-11],[-260,24.1,0,'#2c3e5a',13],[330,27.9,Math.PI,'#e9e9e6',-12],[620,24.1,0,'#3b3b3b',11],[-600,27.9,Math.PI,'#c8c2b0',-10]].forEach(([x,z,r,c,v])=>cars.push({g:car(c,x,z,r),v,x}));cars.push({g:taxi(250,24.1,0),v:11,x:250},{g:kia(-330,27.9,Math.PI),v:-9,x:-330});
cars.forEach(c=>{c.g.userData.nosol=1;c.cv=c.v;c.wt=0;c.hold=0});
/* pedestrians on the sidewalks */
PEDS=[];[['#2b2f3a',1],['#f3f1ea',0],['#6b2f4a',1],['#3d4f63',0],['#f3f1ea',0]].forEach(([c,f],i)=>{const o=f?{fem:1,low:c,top:c,hij:['#2b2f3a','#5a3d6b'][i%2]}:{dish:1,top:'#f3f1ea',low:'#f3f1ea',sleeve:1,shem:i%2?0:1,must:1};const g=person(Object.assign({skin:SKIN[i%5],hair:'#1d1712'},o));scene.add(g);const z=i%2?30.7:21.3,v=(i%2?-1:1)*(1+i*.12);PEDS.push({g,j:g.userData.j,x:-60+i*28,z,v,ph:i*1.3})});
/* materials truck */
truck=grp(scene,-90,0,24.1);truck.userData.nosol=1;rb(truck,2.1,2.5,2.4,.12,mat('#e9e9e6',{roughness:.4}),3.1,1.85,0);rb(truck,.1,1,2.1,.03,mat('#1d262d',{roughness:.08,metalness:.9}),4.16,2.3,0);bx(truck,7,.35,2.4,'#2b2e31',-.4,.95,0);bx(truck,5,.12,2.4,'#6b4a2a',-1.5,1.2,0);
const bed=grp(truck);for(let i=0;i<4;i++){bx(bed,1.05,.1,1.05,'#7a5a3a',-3.4+i*1.25,1.31,0);bx(bed,1,.75,1,new T.MeshStandardMaterial({map:rep(TX2.brickY,1,.5)}),-3.4+i*1.25,1.74,0)}
[[3.1,1.1],[3.1,-1.1],[-2.4,1.1],[-2.4,-1.1],[-3.4,1.1],[-3.4,-1.1]].forEach(([x,z])=>{const w=cy(truck,.48,.48,.32,'#18191a',x,.48,z,16);w.rotation.x=Math.PI/2});truck.userData={bed,st:0,x:-90,wait:0,nosol:1};truck.visible=false;
/* rain */
const n=2200,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=rnd()*120-60;pos[i*3+1]=rnd()*45;pos[i*3+2]=rnd()*80-40}
{const n2=3000,ps=new Float32Array(n2*6);for(let i=0;i<n2;i++){const x=rnd()*120-60,y=rnd()*45,z=rnd()*120-60;ps.set([x,y,z,x+.06,y+.75,z+.03],i*6)}const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(ps,3));rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:'#eef4fa',transparent:true,opacity:.7,depthWrite:false}));rain.frustumCulled=false;rain.userData.nosol=1;rain.visible=false;scene.add(rain)}
/* v99 weather: dust storm particles + soft dust puffs, puddles, lightning */
{const n3=2600,ps=new Float32Array(n3*3);for(let i=0;i<n3;i++)ps.set([rnd()*140-70,rnd()*22,rnd()*140-70],i*3);const g2=new T.BufferGeometry();g2.setAttribute('position',new T.BufferAttribute(ps,3));
const dt2=ctex(64,64,(g,w,h)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)});
WXO.dust=new T.Points(g2,new T.PointsMaterial({color:'#b98a52',size:.35,map:dt2,transparent:true,opacity:.75,depthWrite:false}));WXO.dust.frustumCulled=false;WXO.dust.visible=false;scene.add(WXO.dust);
const n4=160,p4=new Float32Array(n4*3);for(let i=0;i<n4;i++)p4.set([rnd()*160-80,1+rnd()*14,rnd()*160-80],i*3);const g4=new T.BufferGeometry();g4.setAttribute('position',new T.BufferAttribute(p4,3));
WXO.puff=new T.Points(g4,new T.PointsMaterial({color:'#c79b62',size:16,map:dt2,transparent:true,opacity:.28,depthWrite:false}));WXO.puff.frustumCulled=false;WXO.puff.visible=false;scene.add(WXO.puff);
const pm=new T.MeshStandardMaterial({color:'#3c4146',roughness:.04,metalness:.85,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});WXO.pm=pm;const pg=new T.CircleGeometry(1,20);
WXO.pud=grp(scene);for(let i=0;i<46;i++){const m=new T.Mesh(pg,pm);m.rotation.x=-Math.PI/2;const s=.6+rnd()*1.6;m.scale.set(s,s*(.5+rnd()*.5),1);if(rnd()<.55)m.position.set(rnd()*150-75,.045,23+rnd()*6);else m.position.set(HQ.x+rnd()*40-20,.17,HQ.z+rnd()*20-6);m.userData.nosol=1;WXO.pud.add(m)}WXO.pud.visible=false}
for(let i=0;i<4;i++){const p=person({top:'#c8641f',low:'#c8641f',sleeve:1,helm:'#f2c21b',skin:SKIN[i%5]});p.scale.set(1.14,1.02,1.18);p.visible=false;scene.add(p);crew.push(p)}
const lab=(t,x,z)=>{const s=spr(t,{h:1.1});s.position.set(x,3.2,z);scene.add(s)};lab(TL('موقع العمل','Work site'),SITE.x-6,SITE.z+15.5);lab(TL('المخزن','Warehouse'),WH.x,16)}

/* ---- the company building ---- */
function signTex(name,bg,fg){return ctex(1024,180,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=4;g.strokeRect(10,10,w-20,h-20);
let s=100;g.font=`800 ${s}px Cairo, Tahoma`;while(g.measureText(name).width>w-80&&s>36){s-=6;g.font=`800 ${s}px Cairo, Tahoma`}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.direction=DIR;g.fillText(name,w/2,h/2+6)})}

/* v17: the manager's office, more real (owner: «مكتبي أريد تجسيم») */
const BRT={};
function bossRoom(Wd,D,y,wh,bxp,dz,tr){const fy=y+.41,bz=-D/2+.31,wood=mat('#5a3a24',{roughness:.5}),wood2=mat('#7a5233',{roughness:.45}),lea=mat('#3b2418',{roughness:.42,metalness:.05}),gold=mat('#c9a23a',{roughness:.3,metalness:.85});CS=false;
/* wood wall behind the manager with vertical grooves */
const pw=Math.min(3.6,4.4),ph=Math.min(wh-.5,2.6);bx(hqG,pw,ph,.05,wood,bxp,fy+ph/2,bz+.02);for(let i=1;i<6;i++)bx(hqG,.02,ph,.06,mat('#3d2716'),bxp-pw/2+i*pw/6,fy+ph/2,bz+.03);
bx(hqG,pw+.1,.06,.12,gold,bxp,fy+ph+.03,bz+.05);
/* painting: palms by the river at sunset */
if(!BRT.pic)BRT.pic=ctex(256,160,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f6b35a');gr.addColorStop(.55,'#f9dc9a');gr.addColorStop(.56,'#5d8fa8');gr.addColorStop(1,'#2f5a70');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fff3c0';g.beginPath();g.arc(170,82,18,0,7);g.fill();
g.fillStyle='#2b2418';for(const [x,hh] of[[40,70],[70,55],[215,62]]){g.fillRect(x-2,88-hh,4,hh);for(let k=0;k<7;k++){g.save();g.translate(x,88-hh);g.rotate(-1.4+k*.47);g.beginPath();g.ellipse(14,0,15,3.5,0,0,7);g.fill();g.restore()}}g.fillRect(0,86,w,4)});
bx(hqG,1.36,.86,.05,gold,bxp-.2,fy+1.75,bz+.06);const pic=new T.Mesh(new T.PlaneGeometry(1.22,.74),new T.MeshStandardMaterial({map:BRT.pic,roughness:.6}));pic.position.set(bxp-.2,fy+1.75,bz+.09);hqG.add(pic);
/* Iraqi flag on a stand */
if(!BRT.flag)BRT.flag=ctex(240,160,(g,w,h)=>{g.fillStyle='#ce1126';g.fillRect(0,0,w,h/3);g.fillStyle='#fff';g.fillRect(0,h/3,w,h/3);g.fillStyle='#000';g.fillRect(0,2*h/3,w,h/3);g.fillStyle='#007a3d';g.font='700 34px Amiri, Tahoma';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText('الله أكبر',w/2,h/2+2)});
const fx=bxp+1.55,fz=bz+.55;cy(hqG,.18,.22,.06,gold,fx,fy+.03,fz,14);cy(hqG,.02,.02,2.3,gold,fx,fy+1.15,fz,8);const bl=new T.Mesh(new T.SphereGeometry(.05,10,8),gold);bl.position.set(fx,fy+2.32,fz);hqG.add(bl);
const fl=new T.Mesh(new T.PlaneGeometry(.75,.5,8,1),new T.MeshStandardMaterial({map:BRT.flag,side:T.DoubleSide,roughness:.7}));const fp=fl.geometry.attributes.position;for(let i=0;i<fp.count;i++){const xx=fp.getX(i);fp.setZ(i,Math.sin((xx+.375)*5)*.05)}fl.geometry.computeVertexNormals();fl.position.set(fx-.39,fy+1.98,fz);hqG.add(fl);
/* high-back leather chair behind the manager */
const ch=grp(hqG,bxp,fy,dz-1.25);rb(ch,.72,.95,.16,.07,lea,0,1.0,-.12);rb(ch,.68,.14,.62,.06,lea,0,.47,.12);for(const s2 of[-1,1]){rb(ch,.1,.08,.5,.03,lea,s2*.38,.68,.1);bx(ch,.04,.2,.04,'#2a2c2e',s2*.38,.56,.1)}cy(ch,.04,.04,.36,'#2a2c2e',0,.22,.1,8);for(let k=0;k<5;k++){const lg=bx(ch,.04,.03,.34,'#2a2c2e',Math.sin(k*1.256)*.16,.04,.1+Math.cos(k*1.256)*.16);lg.rotation.y=k*1.256}
/* two guest chairs facing the desk */
for(const s2 of[-1,1]){const g=grp(hqG,bxp+s2*.6,fy,dz+.75);g.rotation.y=Math.PI+s2*.2;rb(g,.5,.08,.5,.04,lea,0,.45,0);rb(g,.5,.55,.08,.04,lea,0,.74,-.23);for(const a of[-.2,.2])for(const b of[-.2,.2])cy(g,.02,.02,.42,gold,a,.21,b,6)}
/* bookshelf on the side wall */
const sx=Wd/2-.52,sz=Math.min(dz+.2,D/2-1);const sg=grp(hqG,sx,fy,sz);sg.rotation.y=-Math.PI/2;bx(sg,1.3,2.0,.05,wood,0,1.0,-.19);for(const a of[-.63,.63])bx(sg,.05,2.0,.4,wood2,a,1.0,0);
const BC=['#7a1f1f','#1f3d6b','#2f5d3a','#8a6a2a','#4a2f5c','#2b2b2b','#a04a1f'];for(let r=0;r<4;r++){bx(sg,1.26,.04,.4,wood2,0,.06+r*.5,0);let x=-.58;let k=r*3;while(x<.52){const bw=.05+((k*37)%5)*.012,bh=.3+((k*53)%4)*.03;bx(sg,bw,bh,.26,mat(BC[k%7],{roughness:.7}),x+bw/2,.08+r*.5+bh/2,.02);x+=bw+.008;k++}}bx(sg,1.26,.04,.4,wood2,0,2.0,0);
/* low cabinet with a vase and Quran stand */
const cz=-D/2+.62;if(Wd/2-.6>bxp+2.1){rb(hqG,.8,.6,.45,.03,wood2,Wd/2-.62,fy+.3,cz);cy(hqG,.08,.12,.35,mat('#e9e2d2',{roughness:.3}),Wd/2-.62,fy+.78,cz,14)}
/* chandelier */
const cg=grp(hqG,bxp,y+FH-.05,dz-.2);cy(cg,.01,.01,.5,gold,0,-.25,0,6);const ring=new T.Mesh(new T.TorusGeometry(.32,.025,8,24),gold);ring.rotation.x=Math.PI/2;ring.position.y=-.5;cg.add(ring);for(let k=0;k<6;k++){const b=new T.Mesh(new T.SphereGeometry(.05,8,6),mat('#fff6dc',{emissive:'#ffe7a8',emissiveIntensity:1}));b.position.set(Math.cos(k*1.047)*.32,-.44,Math.sin(k*1.047)*.32);cg.add(b)}
/* nameplate on the desk */
CS=true}
function hq(S){clear(hqG);DESKS=[];BOSSP=null;const tr=S.bld||0,F=FL[tr],Wd=BW[tr],D=DP[tr],base=tr?.3:.6;
const pz=bx(hqG,Wd+8,.16,D+9,new T.MeshStandardMaterial({map:rep(TX2.pave,(Wd+8)/3,(D+9)/3),roughness:.9}),0,.08,2.4);pz.castShadow=false;
for(let i=-2;i<=2;i++)if(i)cy(hqG,.1,.1,.8,'#3a3d40',i*2.2,.4,D/2+6.2,10);
if(!tr)for(const x of[-5,-1.7,1.7,5])for(const z of[-1.5,1.5])bx(hqG,.5,.45,.5,new T.MeshStandardMaterial({map:TX2.conc}),x,.38,z);
const fm=TX2['f'+tr],glassy=tr>=3,fo={roughness:glassy?.12:.85,metalness:glassy?.6:0},fac=new T.MeshStandardMaterial(Object.assign({map:rep(fm,Wd/3,1)},fo)),facS=new T.MeshStandardMaterial(Object.assign({map:rep(fm,D/3,1)},fo));
const inn=new T.MeshStandardMaterial({map:rep(TX2.conc,2,1),color:'#d8ccb3',roughness:.9}),trim=mat(TRIM[tr],{roughness:.7}),lamp=mat('#fffdf4',{emissive:'#fff8e6',emissiveIntensity:.8});
const floorM=new T.MeshStandardMaterial({map:rep(TX2.conc,Wd/3,D/3),color:tr>=3?'#cfcdc6':'#d8cdb8',roughness:tr>=3?.35:.7});
if(tr==5){floorM.map=rep(TX2.pave,Wd/2,D/2);floorM.color.set('#9b7a55')}
const glassM=new T.MeshStandardMaterial({color:tr>=3?'#9fc0cc':'#b9cdd6',transparent:true,opacity:tr>=3?.3:.22,roughness:.03,metalness:.85,envMapIntensity:1.4,depthWrite:false}),mull=mat(tr>=4?'#3a3128':'#3b4147',{metalness:.6,roughness:.4});
const scr=S.pcBroken?'#b23a3a':['','#7d8a93','#9cc6e0','#8fd6c2','#b9a7e6'][S.pc||1];
const dz=Math.max(0,D/2-3.4);
for(let f=0;f<F;f++){const y=base+f*FH,top=f==F-1,wh=FH-.4,wy=y+.4+wh/2;
bx(hqG,Wd+.3,.4,D+.3,trim,0,y+.2,0);const fl=new T.Mesh(new T.PlaneGeometry(Wd-.5,D-.5),floorM);fl.rotation.x=-Math.PI/2;fl.position.set(0,y+.41,0);fl.receiveShadow=true;hqG.add(fl);
const back=sh(new T.Mesh(new T.BoxGeometry(Wd,wh,.3),[inn,inn,inn,inn,inn,fac]));back.position.set(0,wy,-D/2+.15);hqG.add(back);
if(f==0){/* v160 tea room door: the ground-floor left wall has a doorway at z=zd */const zd=dz+1.25,g0=zd-.55,g1=zd+.55;for(const [z0,z1] of[[-D/2,g0],[g1,D/2]])if(z1-z0>.05){const q=sh(new T.Mesh(new T.BoxGeometry(.3,wh,z1-z0),[inn,facS,inn,inn,inn,inn]));q.position.set(-Wd/2+.15,wy,(z0+z1)/2);hqG.add(q)}const lt=sh(new T.Mesh(new T.BoxGeometry(.3,wh-2.25,1.1),[inn,facS,inn,inn,inn,inn]));lt.position.set(-Wd/2+.15,y+.4+2.25+(wh-2.25)/2,zd);hqG.add(lt)}
else{const sl=sh(new T.Mesh(new T.BoxGeometry(.3,wh,D),[inn,facS,inn,inn,inn,inn]));sl.position.set(-Wd/2+.15,wy,0);hqG.add(sl)}
const sr=sh(new T.Mesh(new T.BoxGeometry(.3,wh,D),[facS,inn,inn,inn,inn,inn]));sr.position.set(Wd/2-.15,wy,0);hqG.add(sr);
const gl=new T.Mesh(new T.PlaneGeometry(Wd-.3,wh),glassM);gl.position.set(0,wy,D/2+.01);hqG.add(gl);
CS=false;for(let x=-Wd/2+.15;x<=Wd/2;x+=1.5)bx(hqG,.06,wh,.08,mull,Math.min(x,Wd/2-.15),wy,D/2+.02);bx(hqG,Wd,.06,.08,mull,0,y+.43,D/2+.02);
for(let x=-Wd/2+2;x<Wd/2-1;x+=3)bx(hqG,1.2,.04,.6,lamp,x,y+FH-.02,dz-.5);if(tr>=1&&f>0)bx(hqG,Wd+.06,.45,.1,mat(tr>=3?'#2c3e48':'#4a5560',{roughness:.2,metalness:.7}),0,y+.62,D/2+.05);
const wb=new T.Mesh(new T.PlaneGeometry(1.8,.9),new T.MeshStandardMaterial({map:TX2.board,roughness:.4}));wb.position.set(-Wd/2+2.2,y+2,-D/2+.31);hqG.add(wb);
if(tr){bx(hqG,2.4,1.1,.45,mat('#d9d4c9'),Wd/2-2,y+.96,-D/2+.55);const sh2=new T.Mesh(new T.PlaneGeometry(2.2,.5),new T.MeshStandardMaterial({map:TX2.books}));sh2.position.set(Wd/2-2,y+1.2,-D/2+.79);hqG.add(sh2)}
CS=true;pot(hqG,-Wd/2+.7,y+.41,f==0?-D/2+.7:dz+1.2,.9);
const boss=top,n=tr==0?3:(top?2:4),a=-Wd/2+1.8,b=boss?Wd/2-5.6:Wd/2-1.2;
for(let k=0;k<n;k++){const x=n==1?(a+b)/2:a+k*(b-a)/(n-1);const seat=desk(hqG,x,y+.41,dz,Math.PI/2,{scr,papers:k%2==1});DESKS.push({x:HQ.x+x-.72,y:y+.41,z:HQ.z+dz,ry:Math.PI/2,seat})}
if(boss){const bxp=Wd/2-2.4;desk(hqG,bxp,y+.41,dz-.2,0,{big:1,scr});BOSSP={x:HQ.x+bxp,y:y+.41,z:HQ.z+dz-1.05};
if(tr>=1){const gp=new T.Mesh(new T.PlaneGeometry(D-.6,wh),new T.MeshStandardMaterial({color:'#d8e6ec',transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide}));gp.rotation.y=Math.PI/2;gp.position.set(Wd/2-4.7,wy,0);hqG.add(gp);bx(hqG,.06,wh,.06,mull,Wd/2-4.7,wy,D/2-.3)}
const rug=new T.Mesh(new T.PlaneGeometry(2.8,2),mat('#6b2f34',{roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(bxp,y+.42,dz-.6);hqG.add(rug);bossRoom(Wd,D,y,wh,bxp,dz,tr);pot(hqG,Wd/2-.8,y+.41,dz+1,1.1)}}
const ry=base+F*FH;bx(hqG,Wd+.4,.45,D+.4,trim,0,ry+.22,0);for(const [w,d,x,z] of[[Wd+.4,.25,0,D/2+.08],[Wd+.4,.25,0,-D/2-.08],[.25,D+.4,Wd/2+.08,0],[.25,D+.4,-Wd/2-.08,0]])bx(hqG,w,.9,d,trim,x,ry+.9,z);
if(tr){for(let i=0;i<Math.min(4,1+tr);i++){const tg=grp(hqG,-Wd/2+1.5+i*1.5,ry+.45,-D/2+1.4);bx(tg,1.1,.5,1.1,'#7d8288',0,.25,0);cy(tg,.5,.5,1.1,mat('#eeeeea',{roughness:.5}),0,1.05,0,18)}
for(let i=0;i<3;i++)rb(hqG,.9,.6,.4,.03,'#d9dbdc',Wd/2-1.2-i*1.2,ry+.75,-D/2+1);const dish=mesh(hqG,new T.SphereGeometry(.45,16,8,0,Math.PI*2,0,Math.PI/3),mat('#e6e6e2',{side:T.DoubleSide}),Wd/2-1.5,ry+1.2,0);dish.rotation.x=-1.1}
const sw=tr?Wd*.8:7,sgT=signTex((S.ttl&&S.ttl===Math.floor((Date.now()/864e5+5)/7)-1?'👑 ':'')+(S.name||TL('شركة المقاولات','Contracting Company')),tr>=4?'#1b1f23':'#243c55',tr>=4?'#e3c475':'#ffffff');
const sg=new T.Mesh(new T.PlaneGeometry(sw,sw*.176),new T.MeshStandardMaterial({map:sgT,emissive:'#ffffff',emissiveMap:sgT,emissiveIntensity:.25,roughness:.5}));sg.position.set(0,ry+1.5+sw*.088,D/2-.1);hqG.add(sg);bx(hqG,sw,sw*.176,.12,'#1c1f22',0,ry+1.5+sw*.088,D/2-.18);for(const x of[-sw/3,sw/3])bx(hqG,.08,1.2,.08,'#4a4f55',x,ry+1,D/2-.25);
/* v163: the caravan (tier 0) had no door at all → glass double door with frame + handles at x 0 and two steps up to its raised floor (steps nosol so the boss can walk up) */if(tr==0){const dm=mat('#2d3237',{metalness:.6,roughness:.35}),dg=new T.MeshStandardMaterial({color:'#9fb4bf',transparent:true,opacity:.35,metalness:.6,roughness:.15,depthWrite:false}),dr=grp(hqG,0,base,0);for(const x of[-.75,.75])bx(dr,.08,2.2,.1,dm,x,1.1,D/2+.06);bx(dr,1.58,.1,.1,dm,0,2.2,D/2+.06);bx(dr,.06,2.15,.08,dm,0,1.08,D/2+.06);for(const x of[-.37,.37]){const gl=new T.Mesh(new T.BoxGeometry(.66,2.05,.02),dg);gl.position.set(x,1.08,D/2+.07);dr.add(gl)}for(const x of[-.12,.12])bx(dr,.03,.45,.04,mat('#c9ccce',{metalness:1,roughness:.2}),x,1.05,D/2+.14);const st=grp(hqG,0,0,0);st.userData.nosol=1;bx(st,1.9,.4,.45,mat('#cfcac0',{roughness:.9}),0,.2,D/2+.3);bx(st,1.9,.2,.45,mat('#cfcac0',{roughness:.9}),0,.1,D/2+.75)}
if(tr>=1){const cw=Math.min(6,Wd*.4),cz=D/2+1.2,ent=grp(hqG,0,base,0);bx(ent,cw,.22,2.4,trim,0,3.1,cz);for(const x of[-cw/2+.25,cw/2-.25])cy(ent,.14,.16,3.0,mat('#e8e4da',{roughness:.6}),x,1.55,cz+.9,14);
bx(ent,cw-.4,.06,2.2,mat('#fffdf4',{emissive:'#fff6dc',emissiveIntensity:.5}),0,2.97,cz);bx(ent,cw+.6,.15,1.6,mat('#cfcac0',{roughness:.9}),0,-.08,D/2+.8);bx(ent,cw+1.2,.15,1.2,mat('#cfcac0',{roughness:.9}),0,-.22,D/2+1.9);
for(const x of[-.75,.75])bx(ent,.06,2.5,.08,mat('#2d3237',{metalness:.6,roughness:.35}),x,1.25,D/2+.06);bx(ent,1.6,.08,.08,mat('#2d3237',{metalness:.6,roughness:.35}),0,2.5,D/2+.06);for(const x of[-.35,.35])bx(ent,.03,.5,.04,mat('#c9ccce',{metalness:1,roughness:.2}),x,1.15,D/2+.12)}
if(tr>=4){cy(hqG,.05,.07,7,'#c0c6cb',-Wd/2+2,ry+3.9,0,8);const rl=mesh(hqG,new T.SphereGeometry(.15,10,8),mat('#ff2a2a',{emissive:'#ff0000',emissiveIntensity:1}),-Wd/2+2,ry+7.4,0);rl.userData.blink=1}
if(tr==5){cy(hqG,3.4,3.4,.12,'#3a3f44',2,ry+.5,-.8,32);const Hm=new T.Mesh(new T.PlaneGeometry(2.6,2.6),new T.MeshStandardMaterial({map:ctex(128,128,g=>{g.strokeStyle='#e8e4d6';g.lineWidth=7;g.beginPath();g.arc(64,64,56,0,7);g.stroke();g.fillStyle='#e8e4d6';g.font='900 78px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('H',64,68)}),transparent:true}));Hm.rotation.x=-Math.PI/2;Hm.position.set(2,ry+.57,-.8);hqG.add(Hm)}
teaRoom(Wd,D,base,dz,inn,trim,lamp);HQM.inn=inn;HQM.lamp=lamp;HQM.floor=floorM;HQD={Wd,D,ry,F,tr};K.lx=null;hqAC(Wd,D,F,base,tr);if(NMK.size)relief(hqG);
if(S.bb)bbScaf(S);setPick(hqG,{t:'hq'});
const Ht=ry+2.5,narrow=R.domElement.clientWidth<700;PRESET.hq={t:[HQ.x,F>1?Ht*.47:1.8,HQ.z+dz*.5],r:Math.max(13,Ht*1.25+Wd*.55)*(narrow?1.2:1),th:narrow?.06:.14,ph:1.42}}

/* v40 building under construction: scaffolding of the NEW building's size rises around the old one */
/* v144: scaffold net = woven green mesh texture (the plain see-through green looked like glass to the owner) */
let SNT=null;function SNET(){if(!SNT){SNT=ctex(64,64,g=>{g.clearRect(0,0,64,64);g.fillStyle='rgba(30,110,55,.38)';g.fillRect(0,0,64,64);g.strokeStyle='rgba(18,80,38,.95)';g.lineWidth=2.2;for(let i=0;i<=64;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(64,i);g.stroke()}});SNT.wrapS=SNT.wrapT=T.RepeatWrapping;SNT.repeat.set(1,1)}return SNT}
function bbScaf(S){const B=S.bb,n=B.n,W0=BW[n]+1.4,xL=Math.min(-W0/2,-BW[S.bld||0]/2-3.5),Wt=W0/2-xL,ox=(W0/2+xL)/2,Dt=DP[n]+1.4,Hf=(n?.3:.6)+FL[n]*FH+1.2,pr=Math.min(1,(S.day-B.d0+.5)/B.days),h=Math.max(2.6,Hf*pr),G=new T.Group();G.userData.nosol=1;G.position.x=ox;/* v164: the left side reaches past the tea room */hqG.add(G);
const pm=mat('#c9cdd1',{metalness:.7,roughness:.35}),lm=mat('#d9822b',{roughness:.6}),pk=mat('#8a6a43',{roughness:.9}),nm=new T.MeshStandardMaterial({map:SNET(),color:'#ffffff',transparent:true,side:T.DoubleSide,depthWrite:false,roughness:.95});
const nx=Math.max(2,Math.round(Wt/2.2)),nz=Math.max(2,Math.round(Dt/2.2)),pts=[];for(let i=0;i<=nx;i++){const x=-Wt/2+i*Wt/nx;pts.push([x,Dt/2],[x,-Dt/2])}for(let k=1;k<nz;k++){const z=-Dt/2+k*Dt/nz;pts.push([Wt/2,z],[-Wt/2,z])}
/* v144 (owner: car parked INSIDE the scaffolding, «جام ما معرف شنو»): poles are solid (own group, not nosol) so the car cannot drive in between them, thicker, with base plates and diagonal braces so it reads as scaffolding */
const PG=new T.Group();PG.position.x=ox;hqG.add(PG);pts.forEach(([x,z])=>{if(z>0&&Math.abs(x+ox)<1.2)return;/* v163: no regular pole in or right beside the door walkway */const c=new T.Mesh(new T.CylinderGeometry(.07,.07,h,8),pm);c.position.set(x,h/2,z);PG.add(c);const bp=new T.Mesh(new T.BoxGeometry(.3,.04,.3),lm);bp.position.set(x,.02,z);G.add(bp)});
/* v163 (owner screenshot: «مكتب بدون باب… المدير يخترق… ليش حاطي»): the front braces closed the whole front, the office door too, and were nosol (the boss walked through them). Now the bottom lift leaves a 1.7 m walkway at the door (x 0) with two extra poles and guard rails, the bottom braces/rails and the side/back nets are SOLID (PG group); the car still can't fit through the walkway */
{const bm=mat('#d9822b',{roughness:.6}),GX=.85;for(let i=0;i<nx;i++){const x0=-Wt/2+i*Wt/nx,x1=x0+Wt/nx,len=Math.hypot(x1-x0,2);for(let y=0;y+2<=h+.01;y+=2){const gap=y==0&&x1+ox>-GX&&x0+ox<GX;if(gap){for(const [a,c] of [[x0,Math.min(x1,-GX-ox)],[Math.max(x0,GX-ox),x1]])if(c-a>.12){const r=new T.Mesh(new T.BoxGeometry(c-a,.06,.06),bm);r.position.set((a+c)/2,1.05,Dt/2+.03);PG.add(r)}continue}const b=new T.Mesh(new T.BoxGeometry(len,.05,.05),bm);b.position.set((x0+x1)/2,y+1,Dt/2+.03);b.rotation.z=(i+y/2)%2?Math.atan2(2,x1-x0):-Math.atan2(2,x1-x0);(y==0?PG:G).add(b)}}
for(const x of[-GX-ox,GX-ox]){const c=new T.Mesh(new T.CylinderGeometry(.07,.07,h,8),pm);c.position.set(x,h/2,Dt/2);PG.add(c)}}
for(let y=2;y<h;y+=2){[[Wt,.07,.07,0,Dt/2],[Wt,.07,.07,0,-Dt/2],[.07,.07,Dt,Wt/2,0],[.07,.07,Dt,-Wt/2,0]].forEach(([w,hh,d,x,z])=>{const m=new T.Mesh(new T.BoxGeometry(w,hh,d),lm);m.position.set(x,y,z);G.add(m)});
const pl=new T.Mesh(new T.BoxGeometry(Wt,.06,.7),pk);pl.position.set(0,y-.05,Dt/2-.38);G.add(pl)}
[[Wt,0,-Dt/2,0],[Dt,Wt/2,0,Math.PI/2],[Dt,-Wt/2,0,Math.PI/2]].forEach(([w,x,z,r])=>{const mm=nm.clone();mm.map=nm.map.clone();mm.map.needsUpdate=true;mm.map.repeat.set(w/.9,h/.9);const m=new T.Mesh(new T.BoxGeometry(w,h,.05),mm);m.position.set(x,h/2,z);m.rotation.y=r;PG.add(m)});
const lb=spr(TL(`🏗️ قيد البناء: ${['','مكتب صغير','بناية الشركة','عمارة زجاجية','برج الشركة','المقر العملاق'][n]} · ${Math.round(pr*100)}%`,`🏗️ Under construction: ${['','Small office','Company building','Glass building','Company tower','Giant HQ'][n]} · ${Math.round(pr*100)}%`),{h:.7});lb.position.set(-ox,h+1.4,Dt/2);G.add(lb);
for(let i=0;i<3;i++){const b=new T.Mesh(new T.BoxGeometry(.9,.35,.6),mat(i%2?'#b5532e':'#9e9a92',{roughness:.95}));b.position.set(-Wt/2+1+i*1.1,.3,Dt/2+1.6);G.add(b)}}
/* v145 (owner: «ليش موظف الچاي يبقى يفتر على الموظفين… خلي أمر واقعي»): the tea man stays at his tea corner; he goes round the desks only at tea times (9:30 morning, 1 pm after lunch, hour = tod·24+6) and when the manager orders tea (api.teaOrder) he takes a glass to the manager's desk and comes back */
let TEAQ=null;api.teaOrder=()=>{if(!api.ok)return false;TEAQ={t0:t,ph:0};return true};
/* v160 (owner: «موظف الشاي واقف بالشارع وداخل بالحائط… خلّي له غرفة شاي»): a small tea room built onto the left side of the HQ ground floor, with a doorway into the office; the tea man waits behind his counter there and walks through the doorway (TEAR = home, inside-room door point, office door point, world coords) */
let TEAR=null;
function teaRoom(Wd,D,base,dz,inn,trim,lamp){const zd=dz+1.25,X1=-Wd/2,W=3,X0=X1-W,z0=zd-2.2,z1=zd+1,Dd=z1-z0,H=FH-.4,y=base,cx=(X0+X1)/2,cz=(z0+z1)/2,g=grp(hqG,0,0,0);
const wall=mat('#f0dfbf',{roughness:.9}),tile=mat('#8a6a4a',{roughness:.8}),wood=mat('#6e4a2c',{roughness:.6}),steel=mat('#c9cdd0',{metalness:.9,roughness:.25}),brass=mat('#c89b3c',{metalness:.9,roughness:.3});
bx(g,W+.3,.4,Dd+.3,trim,cx,y+.2,cz);const fl=new T.Mesh(new T.PlaneGeometry(W-.2,Dd-.2),mat('#c8b79a',{roughness:.7}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,y+.41,cz);fl.receiveShadow=true;g.add(fl);
sh(bx(g,.25,H,Dd,wall,X0+.125,y+.4+H/2,cz));sh(bx(g,W,H,.25,wall,cx,y+.4+H/2,z0+.125));
/* front wall with a window */const fw=.25,wz=z1-.125;sh(bx(g,W,1,fw,wall,cx,y+.9,wz));sh(bx(g,W,H-2.2,fw,wall,cx,y+.4+2.2+(H-2.2)/2,wz));sh(bx(g,.7,1.2,fw,wall,X0+.35,y+1.4+.6,wz));sh(bx(g,.7,1.2,fw,wall,X1-.35,y+1.4+.6,wz));
const gl=new T.Mesh(new T.PlaneGeometry(W-1.4,1.2),mat('#a9c6d2',{transparent:true,opacity:.35,roughness:.05,metalness:.6,depthWrite:false}));gl.position.set(cx,y+2,z1+.01);g.add(gl);bx(g,W-1.3,.06,.1,trim,cx,y+1.42,z1+.02);
bx(g,W+.4,.3,Dd+.4,trim,cx,y+.4+H+.15,cz);/* outside: brown base band, window frame, painted sign board */bx(g,W+.04,.45,.04,wood,cx,y+.62,z1+.02);bx(g,.04,.45,Dd,wood,X0-.02,y+.62,cz);
for(const xx of[X0+.7,X1-.7])bx(g,.08,1.3,.1,wood,xx,y+2,z1+.03);bx(g,W-1.3,.08,.1,wood,cx,y+2.62,z1+.03);
{const sw=W-.4,st0=signTex(TL('☕ غرفة الشاي','☕ Tea room'),'#6e4a2c','#ffe9b8');const sb=new T.Mesh(new T.PlaneGeometry(sw,sw*.176),new T.MeshStandardMaterial({map:st0,emissive:'#ffffff',emissiveMap:st0,emissiveIntensity:.2,roughness:.6}));sb.position.set(cx,y+.4+H-.38,z1+.06);g.add(sb)}bx(g,1.1,.04,.5,lamp,cx,y+.4+H-.02,cz);
/* counter along the outer wall with samovar, kettle, glasses */const kx=X0+.55,cu=grp(g,kx,y+.41,cz-.1);bx(cu,.7,.9,Dd-.9,wood,0,.45,0);bx(cu,.78,.05,Dd-.8,mat('#e8e2d6',{roughness:.4}),0,.92,0);
cy(cu,.18,.2,.5,steel,0,1.2,-.55,16);cy(cu,.08,.08,.14,brass,0,1.52,-.55,10);cy(cu,.13,.15,.2,mat('#2f6d8e',{roughness:.4}),0,1.05,-.55,12);
cy(cu,.12,.1,.22,mat('#b3302a',{roughness:.4}),0,1.06,.05,14);for(let i=0;i<6;i++){const gg=cy(cu,.035,.03,.09,mat('#f3e3c2',{transparent:true,opacity:.75,roughness:.1}),-.12+(i%2)*.12,1.0,.35+Math.floor(i/2)*.13,8)}
bx(cu,.5,.04,.5,mat('#d8c28a',{metalness:.7,roughness:.3}),0,.96,.65);
/* shelf with tea boxes and sugar jars on the back wall */const sv=grp(g,cx,y+1.9,z0+.3);bx(sv,W-.6,.05,.3,wood,0,0,0);['#2a7a43','#b3302a','#d9a23a','#e9e6df'].forEach((c,i)=>bx(sv,.24,.3,.2,mat(c,{roughness:.6}),-W/2+.6+i*.5,.18,0));
/* sign over the doorway inside the office */const st=spr(TL('☕ غرفة الشاي','☕ Tea room'),{h:.34});st.position.set(X1+.35,y+2.95,zd);g.add(st);

/* small AC on the outer wall */const ac=grp(g,X0-.2,y+1.8,cz);rb(ac,.36,.6,.85,.04,mat('#ecece8',{roughness:.6}),0,0,0);
TEAR={g,top:y+.4+H,home:{x:HQ.x+kx+.75,y:y+.41,z:HQ.z+cz-.2},di:{x:HQ.x+X1-.55,z:HQ.z+zd},dp:{x:HQ.x+X1+.75,z:HQ.z+zd},y0:y+.41}}
function teaHome(nd){if(TEAR)return TEAR.home;let lo=null;for(let i=0;i<nd;i++){const d=DESKS[i];if(!lo||d.y<lo.y-.05||(Math.abs(d.y-lo.y)<.05&&d.x<lo.x))lo=d}return {x:lo.x-1.25,y:lo.y,z:lo.z+1.25}}
function teaStep(o,g,j,nd){const H=teaHome(nd),hr=tod*24+6,tr=g.userData.tray;let x=H.x,z=H.z,y=H.y,mv=false,face=TEAR?-Math.PI/2:Math.PI,carry=false;
const isH=(px,pz)=>TEAR&&Math.hypot(px-H.x,pz-H.z)<.1,rte=(ax,az,bx,bz)=>{const P=[[ax,az]];if(TEAR&&isH(ax,az)&&!isH(bx,bz))P.push([TEAR.di.x,TEAR.di.z],[TEAR.dp.x,TEAR.dp.z]);if(TEAR&&isH(bx,bz)&&!isH(ax,az))P.push([TEAR.dp.x,TEAR.dp.z],[TEAR.di.x,TEAR.di.z]);P.push([bx,bz]);return P},
plen=P=>{let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L},
walk=(ax,az,bx,bz,k)=>{const P=rte(ax,az,bx,bz),L=plen(P),e=k*k*(3-2*k);let d=e*L;mv=k>0&&k<1;for(let i=1;i<P.length;i++){const sl=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d<=sl||i==P.length-1){const u=sl?Math.min(1,d/sl):1;x=P[i-1][0]+(P[i][0]-P[i-1][0])*u;z=P[i-1][1]+(P[i][1]-P[i-1][1])*u;face=Math.atan2(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return}d-=sl}};
const RS=[9.5,13];let rk=null;for(const r of RS)if(hr>=r&&hr<r+1.5)rk=r;
if(rk!=null&&o.trk!==rk){o.trk=rk;o.rt0=t}if(rk==null)o.trk=null;
const P=d=>[d.x-.1,d.z+1.05],per=6;
if(TEAQ&&BOSSP){/* order for the manager */const q=TEAQ,el=t-q.t0,B=[BOSSP.x-.9,BOSSP.z+1.1],fl=Math.abs(BOSSP.y-H.y)>.1,S0=fl?[H.x,H.z]:[H.x,H.z],go=fl?3:Math.max(2,plen(rte(S0[0],S0[1],B[0],B[1]))/1.1);
 if(fl)y=BOSSP.y;carry=true;
 if(el<4){x=H.x;z=H.z;y=H.y;face=TEAR?-Math.PI/2:Math.PI}/* pours the tea */
 else if(el<4+go){walk(S0[0],S0[1],B[0],B[1],(el-4)/go)}
 else if(el<8+go){x=B[0];z=B[1];face=Math.atan2(BOSSP.x-x,BOSSP.z-z)}
 else if(el<8+2*go){walk(B[0],B[1],S0[0],S0[1],(el-8-go)/go);carry=false}
 else TEAQ=null}
else if(rk!=null&&o.rt0!=null&&t-o.rt0<nd*per+per){/* tea round desk to desk */const el=t-o.rt0,i=Math.floor(el/per),u=el/per-i;carry=true;
 const A=i==0?[H.x,H.z]:P(DESKS[Math.min(nd-1,i-1)]),Bp=i>=nd?[H.x,H.z]:P(DESKS[i]),ya=i==0?H.y:DESKS[Math.min(nd-1,i-1)].y,yb=i>=nd?H.y:DESKS[i].y;
 if(Math.abs(ya-yb)>.1){x=Bp[0];z=Bp[1];y=yb;face=Math.PI}else if(u<.55)walk(A[0],A[1],Bp[0],Bp[1],u/.55);else{x=Bp[0];z=Bp[1];face=Math.PI}y=Math.abs(ya-yb)>.1?yb:ya;if(i>=nd)carry=false}
if(tr)tr.visible=carry;g.position.set(x,y-.41,z);g.rotation.y=face;const w=t*7,sn=Math.sin(w),c=Math.cos(w),A=mv?.8:0;
if(carry)pose(j,[sn*.4*A,-sn*.4*A],[Math.max(0,-c)*.6*A,Math.max(0,c)*.6*A],[-.75,-.75],[-.95,-.95]);
else pose(j,[sn*.4*A,-sn*.4*A],[Math.max(0,-c)*.6*A,Math.max(0,c)*.6*A],[sn*-.3*A,sn*.3*A],[-.15,-.15]);
j.head.rotation.x=mv?0:carry?.25:.05;if(!mv&&!carry){j.head.rotation.y=Math.sin(t*.3+o.ph)*.4}else j.head.rotation.y=0}
/* ---- people sync ---- */
const PP=new Map();
const LOOK={eng:p=>({top:['#e9eef2','#cfdbe6','#f2efe8'][p.id%3],low:'#33373d',tie:['#1f3550','#4a2228','#2d3a2f'][p.id%3]}),acc:()=>({top:'#4b5058',low:'#4b5058',shirt:'#f1f1ef',tie:'#2a2d33',sleeve:1,suit:1}),sto:()=>({top:'#6a5b45',low:'#3a352e',sleeve:1,cap:'#3d4a3a'}),tea:()=>({top:'#f2efe8',low:'#3a2e24',sleeve:1}),wrk:p=>({top:'#2b3f57',low:'#2b3f57',sleeve:p.id%2,vest:p.id%2?'#d8e23a':'#f07a1a',helm:p.id%3?'#f1f1ee':'#f2c21b'})};
function look(p){const L=LOOK[p.role](p);L.skin=SKIN[p.id%5];L.hair=p.h;const q=(p.id*7919)%97;L.must=q%3!=0;L.beard=q%4==1;L.eye=q%4;L.gl=(p.role=='eng'||p.role=='acc')&&q%3==2;if(p.f){L.fem=1;L.suit=0;L.hij=['#141820','#3a2448','#5c1f30','#1d3550','#4a3326','#1d3a2e','#20222a'][p.id%7];L.low=['#1f2430','#3a2f2a','#24302c'][p.id%3];L.tie=0;L.shirt=0;L.sleeve=1}return L}
function mkP(p){const g=person(look(p));{const id=+p.id||0,sy=.95+((id*37)%11)/100,sw=.95+((id*53)%10)/100,wk=p.role=='wrk'?1.14:1;g.scale.set(sw*wk,sy*(p.role=='wrk'?1.02:1),(sw*.98+.02)*wk*1.04)}if(p.role=='tea'){const tr=new T.Group(),sm=mat('#c9cdd2',{metalness:.85,roughness:.25});const pl=new T.Mesh(new T.CylinderGeometry(.26,.25,.02,24),sm);tr.add(pl);const gm=mat('#b5571f',{roughness:.2,transparent:true,opacity:.85});for(let i=0;i<4;i++){const c=new T.Mesh(new T.CylinderGeometry(.028,.022,.07,10),gm);c.position.set(Math.cos(i*1.57+.5)*.1,.045,Math.sin(i*1.57+.5)*.1);tr.add(c)}const tp=new T.Mesh(new T.SphereGeometry(.06,12,8),mat('#e8e2d4',{roughness:.3}));tp.scale.y=.9;tp.position.set(0,.06,0);tr.add(tp);tr.position.set(0,1.385,.5);g.add(tr);g.userData.tray=tr/* v144 (owner: «الصينية صايرة جوّه إيده»): tray rests ON the palms (hands top y 1.34, z .43–.58), wider plate */}g.traverse(o=>{if(o.isMesh)o.userData.pick={t:'p',id:p.id}});people.add(g);PICK.push(g);return {g,j:g.userData.j,ph:(p.id*1.7)%7,k:p.role+p.lv+p.h+p.f}}
function bubble(o,p,S){const b=p.sick?[TL('مريض','Sick'),'rgba(30,70,120,.9)']:p.fl>=S.day?[TL('خطأ في العمل','Mistake at work'),'rgba(160,30,30,.9)']:p.mood<30?[TL('حزين','Sad'),'rgba(160,30,30,.9)']:null;setSpr(o.j.bub,b?b[0]:'',b?{bg:b[1]}:{});o.sad=!!(p.sick||p.mood<30)}

/* ---- construction site (concrete frame, brick infill) ---- */
let topY=2;
/* v42 equipment at the work site: owned machines are parked there, rented ones show while a contract uses them */
let eqG=null;
function eqYard(S){const MS=S.projects.filter(q=>!q.out),own=S.eq||{},use={};MS.forEach(q=>(q.eqR||[]).forEach(k=>use[k]=1));const show=k=>(own[k]||0)>0?'o':use[k]?'r':'';const key=['dz','rl','tk','mx','cr','pm'].map(show).join(',');if(eqG&&eqG.userData.k===key)return;
if(!eqG){eqG=grp(scene,SITE.x,0,SITE.z);eqG.userData.nosol=0}clear(eqG);eqG.userData.k=key;const Y=mat('#e0a419',{roughness:.45}),BK=mat('#2b2b2b',{roughness:.8}),GL=mat('#1d262d',{roughness:.1,metalness:.8}),ST=mat('#8a8f94',{metalness:.7,roughness:.35});
const tag=(g,y,r)=>{if(r=='r'){const t=spr(TL('🔑 مستأجرة','🔑 Rented'),{h:.45});t.position.set(0,y,0);g.add(t)}};
if(show('dz'))tag(mkDz(eqG,8,6.2,-.7),3.2,show('dz'));if(show('rl'))tag(mkRl(eqG,8.8,-2.4,Math.PI/2),3.3,show('rl'));if(show('tk'))tag(mkTk(eqG,1.2,8.6,Math.PI),3.4,show('tk'));if(show('mx'))tag(mkMx(eqG,-10.4,4.2,.5),2.6,show('mx'));if(show('cr'))tag(mkCr(eqG,-10.6,-3.2,Math.PI/2),4.4,show('cr'));if(show('pm'))tag(mkPm(eqG,1.5,-11.2,0),4.4,show('pm'))}
/* v91 معدات العمل الواقعية (owner: «ننتقل للسيارات وأدوات العمل»): grimy paint, real tyres with tread, tracks with shoes, hydraulic cylinders, cabs with glass */
let EQMC=null;function eqM(){if(EQMC)return EQMC;
const grime=ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<1400;i++){g.fillStyle=`rgba(70,55,35,${Math.random()*.1})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3)}
for(let i=0;i<10;i++){const x=Math.random()*w,l=15+Math.random()*40,q=g.createLinearGradient(0,h*.15,0,h*.15+l);q.addColorStop(0,'rgba(60,45,30,.08)');q.addColorStop(1,'rgba(60,45,30,0)');g.fillStyle=q;g.fillRect(x,h*.15,1.5+Math.random()*2,l)}
const q=g.createLinearGradient(0,h,0,h*.55);q.addColorStop(0,'rgba(95,75,50,.55)');q.addColorStop(1,'rgba(95,75,50,0)');g.fillStyle=q;g.fillRect(0,h*.55,w,h*.45)});
grime.wrapS=grime.wrapT=T.RepeatWrapping;
const shoe=ctex(128,64,(g,w,h)=>{g.fillStyle='#2a2a2a';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle='#4a4846';g.fillRect(x,0,11,h);g.fillStyle='#1a1a1a';g.fillRect(x+11,0,5,h);g.fillStyle='rgba(120,95,60,.35)';g.fillRect(x,h*.6,11,h*.4)}});shoe.wrapS=shoe.wrapT=T.RepeatWrapping;shoe.repeat.set(5,1.6);
const pm=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,map:grime,roughness:.42,metalness:.15},o||{}));
return EQMC={Y:pm('#e3a51a'),OR:pm('#d9661f'),BK:mat('#262626',{roughness:.82}),GL:new T.MeshStandardMaterial({color:'#2a3d48',roughness:.04,metalness:.5,transparent:true,opacity:.42,depthWrite:false}),ST:mat('#8a8f94',{metalness:.75,roughness:.35}),CH:mat('#e8ecef',{metalness:1,roughness:.12}),DK:pm('#3a3b3d',{metalness:.4,roughness:.5}),TR:new T.MeshStandardMaterial({color:'#fff',map:shoe,normalMap:nmapOf(shoe,4),roughness:.9,metalness:.2}),RUB:mat('#151515',{roughness:.9}),LT:mat('#fff4cf',{emissive:'#ffe9a8',emissiveIntensity:.5}),RL:mat('#ff8a00',{emissive:'#ff6a00',emissiveIntensity:.8,roughness:.3})}}
const EQG={};
/* tyre with tread blocks (axis = z) */
function tyreG(r,w,n=22,dd=.022){const k='ty'+r+w+n+dd;if(EQG[k])return EQG[k];const ri=r*.6,rr=Math.min(.08,w*.2),pts=[[ri,-w/2],[r-rr,-w/2],[r,-w/2+rr],[r,w/2-rr],[r-rr,w/2],[ri,w/2]].map(([x,y])=>new T.Vector2(x,y));
const g=new T.LatheGeometry(pts,72);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),rad=Math.hypot(x,z);if(rad>r*.985){const th=Math.atan2(z,x),on=Math.sin(th*n+(y>0?.8:0))>0;const d=on?dd:-dd*.27;p.setX(i,x*(1+d/rad));p.setZ(i,z*(1+d/rad))}}g.rotateX(Math.PI/2);g.computeVertexNormals();g.shared=true;return EQG[k]=g}
function wheel(p,x,y,z,r,w,s,M,rimM){const g=grp(p,x,y,z);mesh(g,tyreG(r,w),M.RUB,0,0,0);const rm=cy(g,r*.6,r*.6,w*.9,rimM||M.ST,0,0,0,20);rm.rotation.x=Math.PI/2;const hb=cy(g,r*.22,r*.26,w*.96,M.DK,0,0,0,12);hb.rotation.x=Math.PI/2;for(let i=0;i<8;i++){const b=cy(g,.025,.025,w*.98,M.CH,Math.cos(i*.785)*r*.36,Math.sin(i*.785)*r*.36,0,6);b.rotation.x=Math.PI/2}return g}
/* cylinder between two points (parent space) */
function seg(p,A,B,r,m){const d=new T.Vector3().subVectors(B,A),L=d.length(),c=sh(new T.Mesh(new T.CylinderGeometry(r,r,L,10),m));c.position.copy(A).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());p.add(c);return c}
function hyd(p,A,B,r,M){const m=new T.Vector3().lerpVectors(A,B,.58);seg(p,A,m,r,M.DK);seg(p,m,B,r*.55,M.CH)}
/* track: stadium side-profile extruded, shoes texture, idler/sprocket wheels + rollers */
function track(p,L,H,W,z,M){const g=grp(p,0,0,z),rr=H/2,s=new T.Shape();s.moveTo(-L/2+rr,0);s.lineTo(L/2-rr,0);s.absarc(L/2-rr,rr,rr,-Math.PI/2,Math.PI/2,false);s.lineTo(-L/2+rr,H);s.absarc(-L/2+rr,rr,rr,Math.PI/2,Math.PI*1.5,false);
const k='tr'+L+H+W;const geo=EQG[k]||(EQG[k]=(()=>{const e=new T.ExtrudeGeometry(s,{depth:W,bevelEnabled:false,curveSegments:14});e.translate(0,0,-W/2);e.computeVertexNormals();e.shared=true;return e})());mesh(g,geo,M.TR,0,0,0);
for(const sd of[-1,1]){const side=grp(g,0,0,sd*(W/2+.012));for(const x of[-L/2+rr,L/2-rr]){const c=cy(side,rr*.82,rr*.82,.03,M.DK,x,rr,0,18);c.rotation.x=Math.PI/2;const h=cy(side,rr*.3,rr*.3,.05,M.ST,x,rr,0,10);h.rotation.x=Math.PI/2}for(let i=1;i<4;i++){const c=cy(side,rr*.32,rr*.32,.035,M.DK,-L/2+rr+i*(L-2*rr)/4,rr*.42,0,12);c.rotation.x=Math.PI/2}bx(side,L-2*rr,H*.28,.03,M.Y,0,H*.62,0)}return g}
/* excavator (حفّار) */
/* v135: hollow cab (lower body, roof, back wall, pillars, side walls) so the driver shows through the glass */
function hcab(c,w,h,d,yc,m,gh,sb,ge,GL){const y0=yc-h/2,y1=yc+h/2,lh=h-gh-.1,gy=y1-.1-gh/2;rb(c,w,lh,d,.06,m,0,y0+lh/2,0);rb(c,w,.1,d,.04,m,0,y1-.05,0);bx(c,.07,h,d,m,-w/2+.035,yc,0);
for(const sx of[1,-1])for(const sz of[1,-1])bx(c,.08,gh,.08,m,sx*(w/2-.04),gy,sz*(d/2-.04));for(const sz of[1,-1]){bx(c,sb+w/2,gh,.05,m,(sb-w/2)/2,gy,sz*(d/2-.025));if(ge<w/2)bx(c,w/2-ge,gh,.05,m,(ge+w/2)/2,gy,sz*(d/2-.025));if(GL)bx(c,ge-sb,gh-.06,.03,GL,(ge+sb)/2,gy,sz*(d/2-.02))}}
function mkDz(P,x,z,ry){const M=eqM(),g=grp(P,x,0,z);g.rotation.y=ry;
for(const zz of[-.85,.85])track(g,3.5,.78,.6,zz,M);rb(g,2.2,.4,1.2,.08,M.DK,0,.6,0);cy(g,.75,.8,.18,M.DK,0,.86,0,24);
const u=grp(g,0,.95,0);u.rotation.y=.12;
rb(u,2.9,.28,2.25,.05,M.DK,-.15,.12,0);rb(u,.95,.82,2.25,.28,M.Y,-1.35,.66,0);bx(u,.04,.12,1.9,M.BK,-1.83,.55,0);
rb(u,1.45,.78,1.15,.1,M.Y,-.55,.66,.5);for(let i=0;i<6;i++)bx(u,.9,.025,.02,M.BK,-.55,.92-i*.06,1.085);
cy(u,.07,.07,.65,M.DK,-.25,1.3,.75,10);cy(u,.09,.09,.04,M.DK,-.25,1.63,.75,10);
for(const zz of[.12,1.02])seg(u,new T.Vector3(-1.2,1.15,zz),new T.Vector3(.1,1.15,zz),.022,M.Y);
const cab=grp(u,.55,.28,-.55);hcab(cab,1.15,1.5,1.0,.75,M.Y,1.05,-.43,.47);bx(cab,.04,1.05,.82,M.GL,.58,.92,0);bx(cab,.9,.9,.04,M.GL,.02,.95,-.505);bx(cab,.9,.9,.04,M.GL,.02,.95,.505);rb(cab,1.25,.08,1.1,.03,M.DK,.02,1.53,0);
bx(cab,.04,.55,.12,M.DK,.6,1.0,0);rb(cab,.3,.3,.32,.04,M.BK,-.1,.55,0);driver(cab,-.14,.72,0,1,{helm:1,vest:1});
/* boom + stick + bucket (fixed digging pose) */
const A0=new T.Vector3(.75,.55,.35),a1=.62,L1=2.9,a2=-1.98,L2=2.0;
const bm=grp(u,A0.x,A0.y,A0.z);bm.rotation.z=a1;const bs=new T.Shape();bs.moveTo(0,-.2);bs.quadraticCurveTo(L1*.55,-.32,L1,-.14);bs.lineTo(L1,.14);bs.quadraticCurveTo(L1*.5,.38,0,.2);bs.lineTo(0,-.2);
const bge=EQG.boom||(EQG.boom=(()=>{const e=new T.ExtrudeGeometry(bs,{depth:.36,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2,curveSegments:10});e.translate(0,0,-.18);e.computeVertexNormals();e.shared=true;return e})());mesh(bm,bge,M.Y,0,0,0);
const st=grp(bm,L1,0,0);st.rotation.z=a2;rb(st,L2,.3,.3,.06,M.Y,L2/2,0,0);
const bk=grp(st,L2,0,0);bk.rotation.z=.55;const cs=new T.Shape();cs.moveTo(0,.12);cs.lineTo(.55,.05);cs.quadraticCurveTo(.72,-.28,.5,-.52);cs.lineTo(.42,-.47);cs.quadraticCurveTo(.56,-.26,.45,0);cs.lineTo(0,.0);cs.lineTo(0,.12);
const cge=EQG.bkt||(EQG.bkt=(()=>{const e=new T.ExtrudeGeometry(cs,{depth:.78,bevelEnabled:false,curveSegments:10});e.translate(0,0,-.39);e.computeVertexNormals();e.shared=true;return e})());mesh(bk,cge,M.DK,0,0,0);for(let i=0;i<5;i++){const t=bx(bk,.12,.05,.08,M.ST,.5,-.55,-.3+i*.15);t.rotation.z=-1.1}
/* hydraulic cylinders: boom (from upper body) + stick (on top of boom) + bucket (on stick) */
const pt=(gp,v)=>u.worldToLocal(gp.localToWorld(v.clone()));g.updateMatrixWorld(true);
hyd(u,new T.Vector3(1.05,.35,.35),pt(bm,new T.Vector3(1.25,-.2,0)),.075,M);hyd(u,pt(bm,new T.Vector3(.9,.3,0)),pt(st,new T.Vector3(-.35,.2,0)),.07,M);hyd(u,pt(st,new T.Vector3(.3,.22,0)),pt(st,new T.Vector3(L2-.15,.25,0)),.055,M);
cy(cab,.06,.06,.1,M.RL,-.2,1.6,.3,10);g.userData.up=u;return g}
/* road roller (حادلة) */
function mkRl(P,x,z,ry){const M=eqM(),g=grp(P,x,0,z);g.rotation.y=ry;
const dr=cy(g,.75,.75,1.95,M.ST,1.45,.75,0,40);dr.rotation.x=Math.PI/2;for(const zz of[-.99,.99]){const c=cy(g,.55,.55,.04,M.DK,1.45,.75,zz,24);c.rotation.x=Math.PI/2}
for(const zz of[-1.08,1.08])rb(g,1.3,.95,.1,.06,M.Y,1.45,.95,zz);rb(g,1.05,.22,2.26,.06,M.Y,1.45,1.55,0);rb(g,.4,.5,.9,.06,M.DK,.55,1.05,0);
rb(g,2.3,1.0,1.75,.14,M.Y,-.75,1.15,0);for(let i=0;i<7;i++)bx(g,.03,.5,1.2,M.BK,-1.6+i*.14,1.45,0);bx(g,.06,.35,1.3,M.BK,-1.93,1.1,0);
for(const zz of[-.88,.88])wheel(g,-1.15,.64,zz,.64,.55,0,M);for(const zz of[-.88,.88])rb(g,1.4,.08,.62,.03,M.Y,-1.15,1.33,zz);
rb(g,.8,.18,1.2,.05,M.DK,-.25,1.72,0);rb(g,.45,.12,.45,.04,M.BK,-.4,1.88,0);rb(g,.08,.45,.45,.04,M.BK,-.62,2.1,0);
seg(g,new T.Vector3(.05,1.7,0),new T.Vector3(.12,2.15,0),.025,M.DK);const sw=new T.Mesh(new T.TorusGeometry(.16,.02,6,20),M.BK);sw.position.set(.12,2.17,0);sw.rotation.x=Math.PI/2;g.add(sw);
driver(g,-.44,1.94,0,2,{helm:1,vest:1});for(const xx of[-.8,.35])for(const zz of[-.6,.6])cy(g,.035,.035,1.25,M.BK,xx,2.35,zz,8);rb(g,1.35,.08,1.4,.03,M.Y,-.22,3.0,0);cy(g,.07,.07,.12,M.RL,-.22,3.1,0,10);return g}
/* dump truck (قلّاب) */
function mkTk(P,x,z,ry){const M=eqM(),g=grp(P,x,0,z);g.rotation.y=ry;
for(const zz of[-.5,.5])bx(g,6.3,.25,.14,M.BK,-.1,.82,zz);
const c=grp(g,2.45,0,0);hcab(c,1.55,1.55,2.25,1.85,M.OR,.8,-.2,.5);driver(c,0,1.45,-.5,3);bx(c,.04,.75,1.9,M.GL,.79,2.2,0);for(const zz of[-1.13,1.13])bx(c,.7,.6,.03,M.GL,.15,2.2,zz);rb(c,.25,.12,2.3,.04,M.OR,.65,2.68,0);
rb(c,.12,.55,1.5,.04,M.BK,.82,1.35,0);for(let i=0;i<5;i++)bx(c,.02,.03,1.4,M.CH,.89,1.18+i*.09,0);for(const zz of[-.85,.85]){rb(c,.06,.18,.32,.03,M.LT,.84,1.35,zz)}rb(c,.25,.3,2.35,.06,M.ST,.85,.88,0);
for(const zz of[-1,1]){seg(c,new T.Vector3(.55,2.3,zz*1.12),new T.Vector3(.75,2.3,zz*1.4),.02,M.BK);rb(c,.06,.35,.18,.02,M.BK,.75,2.2,zz*1.42);for(let i=0;i<2;i++)bx(c,.3,.04,.22,M.ST,-.15,.75+i*.32,zz*1.08)}
cy(g,.28,.28,.8,M.ST,1.25,1.0,-1.0,16).rotation.z=Math.PI/2;cy(g,.07,.07,1.5,M.DK,1.55,2.4,.95,10);
const bd=grp(g,-.85,1.05,0);bd.rotation.z=.12;rb(bd,3.7,1.15,2.35,.06,M.OR,0,.6,0);for(let i=0;i<5;i++)for(const zz of[-1.19,1.19])bx(bd,.08,1.05,.05,M.OR,-1.5+i*.75,.6,zz);rb(bd,.1,1.2,2.45,.04,M.OR,1.88,.7,0);
const sand=new T.PlaneGeometry(3.5,2.2,14,8);{const p=sand.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i);p.setZ(i,.25*Math.exp(-(a*a)/2.5-(b*b)/1.2)+Math.random()*.03)}sand.rotateX(-Math.PI/2);sand.computeVertexNormals()}mesh(bd,sand,mat('#9a7a50',{roughness:1}),0,1.1,0);
for(const xx of[2.35])for(const zz of[-1.02,1.02])wheel(g,xx,.5,zz,.5,.36,0,M);for(const xx of[-.55,-1.85])for(const zz of[-.98,-.6,.6,.98])wheel(g,xx,.5,zz,.5,.34,0,M);
for(const xx of[-1.2])for(const zz of[-1.15,1.15])rb(g,2.0,.06,.5,.02,M.BK,xx,1.08,zz);return g}
/* v138 (owner: «الخباطة البيضاء مو مجسمة ومو حلوة… خليها مثل سيارات العمل، بيها سايق ومرايتها»): concrete mixer truck — cab with driver, glass, mirrors, grille, lights; egg-shaped striped drum with spiral fins that turns (userData.d = spinner, axis x); chute, ladder, water tank, 3 axles */
function mkMt(P,x,z,ry){const M=eqM(),g=grp(P,x,0,z);g.rotation.y=ry;/* v142 (owner: «ماكو خباطة ملونة أحمر وأبيض… جسمها أكثر»): white cab with a thin blue band, light-grey drum stained with real concrete, heavier chassis */
const WH=new T.MeshStandardMaterial({color:'#eeeeea',map:M.Y.map,roughness:.38,metalness:.15}),BL=new T.MeshStandardMaterial({color:'#1f4e8c',map:M.Y.map,roughness:.45,metalness:.15}),DG=new T.MeshStandardMaterial({color:'#4a4d50',map:M.Y.map,roughness:.55,metalness:.35});
for(const zz of[-.5,.5])bx(g,7.2,.3,.18,M.BK,-.35,.84,zz);for(let i=0;i<5;i++)bx(g,.14,.2,1.02,M.BK,1.6-i*1.15,.84,0);
const c=grp(g,2.85,0,0);hcab(c,1.7,1.7,2.36,1.93,WH,.84,-.2,.5);driver(c,0,1.5,-.5,1);bx(c,.04,.8,2,M.GL,.86,2.3,0);for(const zz of[-1.19,1.19])bx(c,.76,.64,.03,M.GL,.15,2.3,zz);rb(c,.42,.1,2.4,.04,WH,.75,2.82,0);rb(c,.3,.08,2.3,.03,M.BK,.92,2.72,0);for(const zz of[-.7,-.25,.25,.7])rb(c,.08,.05,.12,.02,M.RL,.6,2.9,zz);
bx(c,1.72,.12,2.38,BL,.0,1.52,0);bx(c,1.72,.04,2.38,BL,.0,1.68,0);
rb(c,.14,.64,1.6,.04,M.BK,.88,1.38,0);for(let i=0;i<6;i++)bx(c,.02,.03,1.5,M.CH,.96,1.15+i*.09,0);for(const zz of[-.92,.92])rb(c,.07,.22,.36,.03,M.LT,.9,1.38,zz);rb(c,.3,.34,2.46,.07,M.ST,.92,.86,0);
for(const zz of[-1,1]){seg(c,new T.Vector3(.55,2.4,zz*1.19),new T.Vector3(.82,2.4,zz*1.5),.025,M.BK);rb(c,.07,.42,.22,.02,M.BK,.82,2.28,zz*1.51);bx(c,.34,.05,.26,M.ST,-.15,.72,zz*1.14);bx(c,.34,.05,.26,M.ST,-.15,1.02,zz*1.14)}
cy(g,.07,.07,1.8,M.DK,1.72,2.55,.98,10);rb(g,.06,.07,.32,.02,M.RL,3.7,2.95,0);
/* drum: egg lathe, painted light grey with concrete splashes near the opening, spiral fins, thick rollers */
const dz=grp(g,-.95,2.15,0);dz.rotation.z=-.2;const sp=grp(dz,0,0,0);g.userData.d=sp;sp.scale.setScalar(1.08);
if(!EQG.mt2){const pr=[[.02,-2.05],[.55,-1.95],[1.0,-1.45],[1.2,-.6],[1.22,.1],[1.08,.9],[.78,1.6],[.5,2.0],[.48,2.12]].map(([r,y])=>new T.Vector2(r,y)),lg=new T.LatheGeometry(pr,56);lg.rotateZ(Math.PI/2);lg.computeVertexNormals();
const tx=ctex(512,256,(q,w,h)=>{q.fillStyle='#dedcd5';q.fillRect(0,0,w,h);for(let i=0;i<2600;i++){q.fillStyle=`rgba(${90+Math.random()*40|0},${88+Math.random()*35|0},${80+Math.random()*30|0},${Math.random()*.07})`;q.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*4,1+Math.random()*4)}
for(let i=0;i<55;i++){const v=Math.pow(Math.random(),.4),cx=Math.random()*w,cy2=h*v;for(let k=0;k<7;k++){const r=1+Math.random()*6*v;q.fillStyle=`rgba(158,155,146,${.12+Math.random()*.25})`;q.beginPath();q.ellipse(cx+(Math.random()-.5)*26*v,cy2+(Math.random()-.5)*14*v,r*1.5,r,Math.random()*3,0,7);q.fill()}}
for(let i=0;i<45;i++){const x=Math.random()*w,y0=h*(.55+Math.random()*.4),l=20+Math.random()*70,gr=q.createLinearGradient(0,y0,0,y0-l);gr.addColorStop(0,'rgba(140,137,128,.55)');gr.addColorStop(1,'rgba(140,137,128,0)');q.fillStyle=gr;q.fillRect(x,y0-l,2+Math.random()*3,l)}
const gb=q.createLinearGradient(0,h*.82,0,h);gb.addColorStop(0,'rgba(125,122,114,0)');gb.addColorStop(1,'rgba(125,122,114,.85)');q.fillStyle=gb;q.fillRect(0,h*.82,w,h*.18);
q.fillStyle='rgba(31,78,140,.9)';q.fillRect(0,h*.36,w,7);q.fillRect(0,h*.36+11,w,3)});EQG.mt2={lg,m:new T.MeshStandardMaterial({map:tx,roughness:.55,metalness:.22})}}
mesh(sp,EQG.mt2.lg,EQG.mt2.m,0,0,0);
{const pts=[];for(let i=0;i<=70;i++){const u=i/70,xx=-1.8+u*3.5,a=u*Math.PI*6,r=1.2-Math.pow(Math.abs(xx-.1)/2,2.2)*.75+.035;pts.push(new T.Vector3(xx,Math.cos(a)*r,Math.sin(a)*r))}mesh(sp,new T.TubeGeometry(new T.CatmullRomCurve3(pts),140,.045,6),DG,0,0,0)}
for(const xx of[-1.3,.42]){const ro=cy(dz,1.36,1.36,.16,DG,xx,0,0,32);ro.rotation.z=Math.PI/2}
/* drum supports: front pedestal (gearbox) + rear A-frame on the chassis */
rb(g,.55,1.35,.8,.05,DG,1.05,1.55,0);cy(g,.32,.32,.4,M.DK,.86,2.05,0,16).rotation.z=Math.PI/2;
for(const zz of[-.75,.75]){seg(g,new T.Vector3(-2.3,1.0,zz*.7),new T.Vector3(-2.55,2.75,zz*.95),.09,DG);seg(g,new T.Vector3(-2.95,1.0,zz*.7),new T.Vector3(-2.6,2.75,zz*.95),.09,DG)}for(const zz of[-.95,.95])cy(g,.17,.17,.22,M.DK,-2.58,2.78,zz,12).rotation.x=Math.PI/2;
/* rear: hopper, chute, ladder + platform */
const hp=mesh(g,new T.CylinderGeometry(.62,.24,.7,16,1,true),WH,-3.25,3.2,0);hp.rotation.z=.5;hp.material.side=T.DoubleSide;
const ch=grp(g,-3.45,2.4,0);ch.rotation.y=.6;const cu=mesh(ch,new T.CylinderGeometry(.26,.26,1.8,14,1,true,0,Math.PI),M.ST,-.9,0,0);cu.rotation.z=Math.PI/2+.35;cu.rotation.x=Math.PI;cu.material.side=T.DoubleSide;
for(const zz of[-.38,.38])seg(g,new T.Vector3(-3.65,.9,zz),new T.Vector3(-3.35,3.35,zz),.035,M.ST);for(let i=0;i<8;i++){const y=1.1+i*.3;seg(g,new T.Vector3(-3.62+i*.037,y,-.38),new T.Vector3(-3.62+i*.037,y,.38),.022,M.ST)}bx(g,.6,.05,.9,M.ST,-3.1,2.65,-.9);
/* tanks, toolbox, side guards, mudguards */
cy(g,.34,.34,1.2,M.CH,1.6,1.32,-1.0,18).rotation.z=Math.PI/2;cy(g,.22,.22,.9,M.ST,1.6,1.2,1.0,14).rotation.z=Math.PI/2;rb(g,.8,.5,.4,.04,DG,.45,1.25,1.0);
for(const zz of[-1.05,1.05]){bx(g,2.2,.07,.05,M.ST,.7,.72,zz*1.0);bx(g,2.2,.07,.05,M.ST,.7,1.02,zz*1.0)}
for(const zz of[-1.02,1.02])wheel(g,2.65,.52,zz,.52,.38,0,M);for(const xx of[-.95,-2.3])for(const zz of[-.98,-.6,.6,.98])wheel(g,xx,.52,zz,.52,.36,0,M);
for(const zz of[-1.18,1.18]){rb(g,2.35,.08,.56,.03,M.BK,-1.62,1.12,zz);for(const xx of[-.5,-2.75])bx(g,.06,.5,.56,M.BK,xx,.88,zz);rb(g,.9,.08,.56,.03,M.BK,2.65,1.12,zz)}return g}
/* v95 خبّاطة كونكريت محمولة */
function mkMx(P,x,z,ry){const M=eqM(),g=grp(P,x,0,z);g.rotation.y=ry;const OR=M.OR;
seg(g,new T.Vector3(-1,.55,0),new T.Vector3(1.3,.55,0),.05,M.DK);for(const zz of[-.55,.55])seg(g,new T.Vector3(-.6,.55,zz),new T.Vector3(.6,.55,zz),.05,M.DK);for(const zz of[-.65,.65])wheel(g,0,.38,zz,.38,.18,0,M);
seg(g,new T.Vector3(1.3,.55,0),new T.Vector3(1.6,.3,0),.04,M.DK);cy(g,.06,.06,.3,M.DK,1.6,.15,0,8);rb(g,.7,.5,.6,.06,OR,-.75,.85,0);for(let i=0;i<4;i++)bx(g,.02,.04,.5,M.BK,-1.11,.7+i*.09,0);
for(const zz of[-.5,.5])seg(g,new T.Vector3(.2,.6,zz),new T.Vector3(.2,1.4,zz),.045,M.Y);const dg=grp(g,.2,1.45,0);dg.rotation.z=.55;
const dr=new T.Mesh(new T.LatheGeometry([[.0,-.62],[.32,-.6],[.55,-.35],[.6,0],[.52,.3],[.3,.55],[.28,.62]].map(([a,b])=>new T.Vector2(a,b)),24),OR);dr.rotation.z=Math.PI/2;dr.castShadow=CS;dg.add(dr);for(let i=0;i<2;i++){const t2=new T.Mesh(new T.TorusGeometry(.58,.03,6,24),M.DK);t2.rotation.y=Math.PI/2;t2.position.x=-.1+i*.25;dg.add(t2)}
const hw=new T.Mesh(new T.TorusGeometry(.22,.025,6,18),M.DK);hw.position.set(.55,1.25,.62);g.add(hw);seg(g,new T.Vector3(.55,1.25,.55),new T.Vector3(.4,1.25,.0),.025,M.DK);return g}
/* v95 كرين متحرك (رافعة على شاحنة) */
function mkCr(P,x,z,ry){const M=eqM(),g=grp(P,x,0,z);g.rotation.y=ry;const Y=M.Y,RD=new T.MeshStandardMaterial({color:'#c23b22',map:M.Y.map,roughness:.45});
rb(g,7,.55,2.4,.08,Y,0,1.0,0);for(const xx of[2.4,.9,-1.9,-3])for(const zz of[-1.05,1.05])wheel(g,xx,.55,zz,.55,.42,0,M);
const c=grp(g,3.05,0,-.55);hcab(c,1.2,1.35,1.2,1.8,Y,.6,-.3,.4,M.GL);driver(c,-.08,1.4,0,4);bx(c,.04,.6,1.0,M.GL,.61,2.05,0);bx(c,.7,.55,.03,M.GL,.05,2.05,-.61);for(const zz of[.3])rb(c,.06,.14,.3,.03,M.LT,.62,1.4,zz);
for(const xx of[2.2,-2.7])for(const sd of[-1,1]){bx(g,.3,.25,1.4,Y,xx,.95,sd*1.85);bx(g,.18,.9,.18,M.DK,xx,.5,sd*2.45);cy(g,.3,.3,.08,M.DK,xx,.04,sd*2.45,14)}
const u=grp(g,-1.2,1.3,0);u.rotation.y=.9;cy(u,.9,.9,.25,M.DK,0,.1,0,24);rb(u,3.0,.7,2.1,.1,Y,-.3,.55,0);rb(u,.9,1.0,2.0,.12,M.DK,-1.45,.75,0);const oc=grp(u,.4,.2,-.75);hcab(oc,1.0,1.05,.7,.75,Y,.6,-.3,.4,M.GL);driver(oc,-.12,.4,0,5,{helm:1});bx(oc,.04,.6,.55,M.GL,.5,.95,0);
const bm=grp(u,.6,.95,.15);bm.rotation.z=.95;rb(bm,6.2,.6,.6,.06,Y,3.1,0,0);rb(bm,4.2,.48,.48,.05,Y,6.6,0,0);rb(bm,3.2,.38,.38,.04,Y,9.5,0,0);bx(bm,.2,.36,.36,M.DK,11.1,0,0);
hyd(u,new T.Vector3(.9,.7,.15),new T.Vector3(.6+Math.cos(.95)*2.6,.95+Math.sin(.95)*2.6-.3,.15),.12,M);g.updateMatrixWorld(true);
const tip=u.worldToLocal(bm.localToWorld(new T.Vector3(11.2,0,0)));seg(u,tip,new T.Vector3(tip.x,2.2,tip.z),.012,M.DK);const hk=grp(u,tip.x,2.2,tip.z);rb(hk,.3,.45,.25,.04,M.Y,0,-.2,0);const hook=new T.Mesh(new T.TorusGeometry(.12,.03,6,16,Math.PI*1.4),M.ST);hook.position.y=-.55;hk.add(hook);
cy(c,.07,.07,.12,M.RL,0,2.55,0,10);return g}
/* v95 مضخة كونكريت (شاحنة بذراع) */
function mkPm(P,x,z,ry){const M=eqM(),g=grp(P,x,0,z);g.rotation.y=ry;const W2=new T.MeshStandardMaterial({color:'#e9e9e4',map:M.Y.map,roughness:.45}),pp=mat('#8b8f93',{metalness:.6,roughness:.4});
rb(g,7.6,.5,2.3,.08,M.DK,0,.95,0);for(const xx of[3.0,1.7,-1.6,-2.9])for(const zz of[-1.02,1.02])wheel(g,xx,.52,zz,.52,.38,0,M);
const c=grp(g,3.4,0,0);hcab(c,1.4,1.5,2.3,1.9,W2,.7,-.2,.4);driver(c,0,1.45,-.5,0);bx(c,.04,.7,1.95,M.GL,.71,2.2,0);for(const zz of[-1.16,1.16])bx(c,.6,.55,.03,M.GL,.1,2.2,zz);rb(c,.12,.5,1.6,.04,M.BK,.72,1.35,0);for(const zz of[-.8,.8])rb(c,.06,.15,.3,.03,M.LT,.74,1.35,zz);
rb(g,3.2,.9,2.1,.1,W2,-1.2,1.65,0);for(let i=0;i<5;i++)bx(g,.03,.6,2.12,M.Y,-2.5+i*.6,1.65,0);rb(g,1,.7,1.6,.1,M.DK,-3.5,1.3,0);
for(const xx of[2.5,-3.2])for(const sd of[-1,1]){bx(g,.25,.22,1.3,W2,xx,1.0,sd*1.75);bx(g,.16,.9,.16,M.DK,xx,.5,sd*2.35);cy(g,.28,.28,.07,M.DK,xx,.04,sd*2.35,14)}
const t=grp(g,1.9,2.2,0);t.rotation.y=-.4;cy(t,.6,.7,.5,M.DK,0,.25,0,20);const a1=grp(t,0,.6,0);a1.rotation.z=1.05;rb(a1,5.5,.42,.42,.05,W2,2.75,0,0);seg(a1,new T.Vector3(0,.32,0),new T.Vector3(5.4,.32,0),.09,pp);
const a2=grp(a1,5.5,0,0);a2.rotation.z=-1.65;rb(a2,4.8,.34,.34,.04,W2,2.4,0,0);seg(a2,new T.Vector3(0,.27,0),new T.Vector3(4.7,.27,0),.08,pp);const a3=grp(a2,4.8,0,0);a3.rotation.z=-.55;rb(a3,3.6,.28,.28,.04,W2,1.8,0,0);seg(a3,new T.Vector3(0,.22,0),new T.Vector3(3.5,.22,0),.07,pp);
const hs=grp(a3,3.6,0,0);hs.rotation.z=-(1.05-1.65-.55);cy(hs,.09,.09,1.6,mat('#1c1c1c',{roughness:.8}),0,-.8,0,8);
g.updateMatrixWorld(true);hyd(t,new T.Vector3(.4,.5,0),t.worldToLocal(a1.localToWorld(new T.Vector3(1.8,-.25,0))),.1,M);cy(c,.07,.07,.12,M.RL,0,2.7,0,10);return g}
/* v43 named areas of the district (owner: «عندك مشروع بالشرش، ببني منصور، بالنصير… يلقى أرض ويبني، يأجر حادلة ودوزر»): 3 villages north of the main road, each with an empty plot = OUTL lots 8..10 */
let areaG=null,AREAK='';const VSG=[];/* v167 (owner: «كل مرة نفس المشوار ونفس الأرض… لازم شي يتغيّر»): every village has 4 slots; the job plot takes one slot (chosen per project) and the 3 houses fill the others, so the plot, its neighbours and the drive to it change from job to job */const VSL=[[0,0],[-15,0],[15,0],[0,16]],VH=[];const AX=[-125,-185,-245,-152,-212],AZ=45,AZS=[45,45,45,92,92],VLOT=[8,9,10,15,16];
const areaNames=l=>window.NWH?NWH.all(l).slice(0,5):['الحي الشمالي','الحي الجديد','الحي الزراعي','حي الزهراء','حي العسكري'];
function areas(l){const N=areaNames(l),k=N.join('|');if(k===AREAK&&areaG){if(!PLACES.some(q=>q.ar!=null))N.forEach((n,i)=>PLACES.push({n,i:'📍',x:AX[i],z:AZS[i]-9,ar:i}));return}AREAK=k;if(areaG){scene.remove(areaG);clear(areaG)}areaG=grp(scene);VSG.length=0;OUTL.length=Math.min(OUTL.length,8);for(let i=PLACES.length-1;i>=0;i--)if(PLACES[i].ar!=null)PLACES.splice(i,1);
const dirt=mat('#a58b62',{roughness:1});const ROW2=[];N.forEach((n,i)=>{const x=AX[i],AZ=AZS[i],TL0=AZ-26+5;const tr=new T.Mesh(new T.PlaneGeometry(5,AZ-33),dirt);tr.rotation.x=-Math.PI/2;tr.position.set(x-3.5,.03,(AZ-7+26)/2);tr.receiveShadow=true;areaG.add(tr);
/* v160 (owner: «القطعة تسدّهم وهم يسولفون، خلّيها على جهة»): the village sign stands farther left of the dirt track, near its mouth, so the trip group is never behind it */const sg=grp(areaG,x-10.2,0,AZ-13.4);sg.rotation.y=Math.PI;sg.userData.vsign=1;VSG.push(sg);[-1.6,1.6].forEach(q=>cy(sg,.07,.07,3.4,'#6d747a',q,1.7,0,8));bx(sg,3.9,1.2,.08,mat('#245a8a',{roughness:.5}),0,3.2,0);const st=spr('📍 '+PNM(n),{h:.62,bg:'rgba(0,0,0,0)'});st.position.set(0,3.2,.1);sg.add(st);
VH[i]=[];[[-15,0,'#dcc8a4'],[15,0,'#e6d4b2'],[0,16,'#cdb895']].forEach(([dx,dz,c],j)=>{const h=grp(areaG,x+dx,0,AZ+dz);h.rotation.y=Math.PI;iqDecor(h,10,8,(i+j)%3==1?2:1,c,i+j);yardWall(h);bake(h);VH[i].push(h)});
{const b0=scene.children.length;palms([[x-24,AZ-4,6],[x+24,AZ+6,7],[x+8,AZ+12,6]]);scene.children.splice(b0).forEach(o=>areaG.add(o))}const lab=spr('🏘️ '+PNM(n),{h:.9});lab.position.set(x,7,AZ+8);areaG.add(lab);
const g=grp(areaG,x,0,AZ);g.rotation.y=Math.PI;const LO={x,z:AZ,f:-1,g,key:'',ar:i,sl:0};if(i<3)OUTL.push(LO);else ROW2.push(LO);PLACES.push({n,i:'📍',x,z:AZ-9,ar:i})});SEGS.forEach(s=>{s.key='';OUTL.push(s)});ROW2.forEach(L=>OUTL.push(L));
areaG.traverse(o=>{if(o.isMesh)o.receiveShadow=true});SOL=null;GRD=null}
function site(S){eqYard(S);const MS=S.projects.filter(q=>!q.out),p=MS[0],key=p?[p.id,Math.floor(p.d/p.w*40),MS.length,pNo(S,p)].join('|'):'none';
const stg=q=>EN?(q<.06?'Digging foundations':q<.35?'Casting the frame':q<.85?'Building':'Finishing & painting'):(q<.06?'حفر الأساس':q<.35?'صبّ الهيكل':q<.85?'البناء':'التشطيب والطلاء');if(p)setSpr(siteS,TL(`مشروع رقم ${pNo(S,p)}: `,`Project ${pNo(S,p)}: `)+`${p.nm} · ${stg(p.d/p.w)} · ${Math.floor(p.d/p.w*100)}%`+(S.projects.length>1?TL(` · و${S.projects.length-1} غيره`,` · +${S.projects.length-1} more`):''),{});
if(K.site===key)return;K.site=key;clear(siteG);
const cM=new T.MeshStandardMaterial({map:TX2.conc,roughness:.95}),slabM=new T.MeshStandardMaterial({map:rep(TX2.conc,3,2),roughness:.95});
if(!p){topY=2;setSpr(siteS,TL('لا يوجد مشروع — اقبل عقدًا من «المشاريع»','No project — accept a contract in "Projects"'),{});siteS.position.set(SITE.x,3.5,SITE.z);bx(siteG,12,.25,9,slabM,0,.12,0);return}
if(p.d/p.w<.06){const dm=mat('#6e5232',{roughness:1});bx(siteG,12,.06,9,dm,0,.03,0);for(let i=0;i<6;i++)bx(siteG,1.6,.5+i%2*.3,1.4,mat('#8a6a45',{roughness:1}),-7.5+(i%3)*.9,.3,-5.5+Math.floor(i/3)*1.6);mkDz(siteG,1.5,1.5,-.7);siteS.position.set(SITE.x,4,SITE.z);return}
const fl=Math.min(10,Math.max(3,Math.ceil(p.w/50))),pr=p.d/p.w*fl,bf=Math.floor(pr+1e-9),part=pr-bf,H=3.2,W2=12,D2=9;
const fin=p.d/p.w>=.85,wallM=fin?mat('#e9dcc3',{roughness:.85}):new T.MeshStandardMaterial({map:rep(TX2.siteB,4,1),roughness:.9}),wallS=fin?mat('#e2d2b6',{roughness:.85}):new T.MeshStandardMaterial({map:rep(TX2.siteB,3,1),roughness:.9});
bx(siteG,W2+.6,.5,D2+.6,cM,0,.25,0);const cols=[];for(const x of[-W2/2+.2,0,W2/2-.2])for(const z of[-D2/2+.2,0,D2/2-.2])cols.push([x,z]);
for(let i=0;i<bf;i++){const y=.5+i*H;for(const [x,z] of cols)bx(siteG,.35,H-.25,.35,cM,x,y+(H-.25)/2,z);bx(siteG,W2+.2,.25,D2+.2,slabM,0,y+H-.12,0);
if(i<bf-1||part>.3){bx(siteG,W2-.3,H-.3,.2,wallM,0,y+(H-.3)/2,-D2/2+.2);bx(siteG,.2,H-.3,D2-.3,wallS,-W2/2+.2,y+(H-.3)/2,0);bx(siteG,.2,H-.3,D2-.3,wallS,W2/2-.2,y+(H-.3)/2,0)}}
const base=.5+bf*H;topY=base;
if(bf<fl){const ch=Math.max(.25,part*H);for(const [x,z] of cols){bx(siteG,.35,ch,.35,cM,x,base+ch/2,z);CS=false;for(const dx of[-.1,.1])cy(siteG,.012,.012,1.2,'#5a3b2a',x+dx,base+ch+.6,z,4);CS=true}
if(part>.6)bx(siteG,W2,.06,D2,mat('#9a7b52',{roughness:.9}),0,base+H-.4,0);
const sm=mat('#8d9499',{metalness:.6,roughness:.4}),pk=mat('#8a6a45',{roughness:.9});CS=false;const sh2=base+H;
for(const x of[-W2/2-1,-W2/4,0,W2/4,W2/2+1])for(const z of[D2/2+.8,D2/2+1.8])cy(siteG,.03,.03,sh2,sm,x,sh2/2,z,6);
for(let y=2;y<sh2;y+=2){bx(siteG,W2+2.2,.05,.05,sm,0,y,D2/2+.8);bx(siteG,W2+2.2,.05,.05,sm,0,y,D2/2+1.8);bx(siteG,W2+2,.05,1,pk,0,y+.03,D2/2+1.3)}CS=true}
siteS.position.set(SITE.x,.5+fl*H+2,SITE.z)}

/* ---- warehouse yard stock ---- */
function crates(S){const cap=S.whLv*100,n=Math.round(Math.min(1,S.mats/cap)*36);setSpr(whS,TL(`المخزن: ${Math.floor(S.mats)} من ${cap} وحدة`,`Warehouse: ${Math.floor(S.mats)} / ${cap} units`),{});
noSto.visible=!S.staff.some(p=>p.role=='sto');if(K.cr===n)return;K.cr=n;clear(crG);CS=false;
const bm=new T.MeshStandardMaterial({map:rep(TX2.brickY,1,.6),roughness:.9}),cem=mat('#b9b6ae',{roughness:1}),pal=mat('#8a6a45');
for(let i=0;i<n;i++){const pl=Math.floor(i/12),k=i%12,l=Math.floor(k/4),c=k%4,x=-4.5+pl*4.5+(c%2?.6:-.6),z=8+(c>1?.65:-.65),y=.12+l*.78;
if(l==0)bx(crG,1.15,.12,1.2,pal,x,y+.06,z);if(pl==1){for(let s=0;s<3;s++)rb(crG,.55,.2,1.05,.06,cem,x+(s%2?.14:-.14),y+.22+s*.2,z)}else bx(crG,1.05,.66,1.05,bm,x,y+.45,z)}CS=true}

/* ---- city of finished projects ---- */
function city(S){const b=S.built||[];if(K.city===b.length)return;K.city=b.length;clear(cityG);CITYM.length=0;let x=-48,z=-40;
/* v15: every project type has its own look (owner: «كل واحد شكله يختلف بالمدينة») */
const W8=[7,8,9,12,12,14,22,24];
b.slice(-36).forEach((ji,i)=>{ji=Math.max(0,Math.min(7,ji|0));const w=W8[ji];if(x+w>48){x=-48;z-=15}if(z<-95)return;const cx=x+w/2;
const fac=(h,ww,c)=>{const m=new T.MeshStandardMaterial({map:rep(TX2.res,ww/3,h/3.2),color:c,roughness:.85,emissive:'#ffcf8a',emissiveMap:rep(TX2.resL,ww/3,h/3.2),emissiveIntensity:0});CITYM.push(m);return m};
const g=grp(cityG,cx,0,z);
if(ji<=1){const h=ji?6.4:3.2;bx(g,w,h,8,fac(h,w,['#efe6d6','#e8ddd0'][i%2]),0,h/2,0);bx(g,w+.3,.6,8.3,'#cfc6b4',0,h+.3,0);cy(g,.4,.4,.9,'#eeeeea',w/2-1.2,h+1.05,-2,12);bx(g,1.2,2.1,.1,'#6b4a2a',0,1.05,4.02)}
else if(ji==2){const h=4;bx(g,w,h,8,fac(h,w,'#f3ece0'),0,h/2,0);const aw=bx(g,w,.12,1.6,mat(['#c8372d','#1d5fa8','#1f8a5b'][i%3]),0,3.1,4.6);aw.rotation.x=.25;bx(g,w-1,1.8,.1,mat('#1b2730',{roughness:.06,metalness:.8}),0,1.4,4.03);bx(g,w*.7,.7,.12,mat('#f2c21b'),0,3.6,4.1)}
else if(ji==3){const h=6.6;bx(g,w,h,8,fac(h,w,'#f1e3c4'),0,h/2,-1);bx(g,w,.6,8.3,'#cfc6b4',0,h+.3,-1);bx(g,w,1.4,.25,'#d8cfbd',0,.7,4.5);cy(g,.05,.06,7,'#d6d9dc',w/2-1,3.5,3.5,8);bx(g,1.3,.85,.04,mat('#1f8a5b'),w/2-.35,6.4,3.5)}
else if(ji==4){const h=JOBH[4]*3.2;bx(g,w,h,10,fac(h,w,['#ffffff','#efe6d6'][i%2]),0,h/2,0);for(let k=0;k<4;k++)bx(g,w+.4,.15,1,'#cfc6b4',0,3.2*(k+1),5.3);bx(g,w+.3,.7,10.3,'#cfc6b4',0,h+.35,0)}
else if(ji==5){const h=JOBH[5]*3.2;bx(g,w,h,10,fac(h,w,'#f7f6f2'),0,h/2,0);bx(g,w+.3,.7,10.3,'#c8d3d8',0,h+.35,0);const cr=grp(g,0,h+2.2,5.1);bx(cr,2.4,2.4,.2,'#ffffff',0,0,0);bx(cr,1.6,.5,.25,'#d12a2a',0,0,.02);bx(cr,.5,1.6,.25,'#d12a2a',0,0,.02);bx(g,4,3,2,mat('#d9e8ee'),0,1.5,6)}
else if(ji==6){const dm=mat('#bdb9b0',{roughness:.8});bx(g,w,.6,5,dm,0,5,0);for(const k of[-1,0,1])bx(g,1.2,5,4,dm,k*w/3,2.5,0);bx(g,w,.6,.2,'#8d9499',0,5.6,2.4);bx(g,w,.6,.2,'#8d9499',0,5.6,-2.4);const wt=new T.Mesh(new T.PlaneGeometry(w+6,7),mat('#5b8fae',{roughness:.2,metalness:.2}));wt.rotation.x=-Math.PI/2;wt.position.y=.05;g.add(wt)}
else{for(const k of[-1,0,1]){const h=(5+(k+1)%2*2)*3.2;bx(g,6.5,h,8,fac(h,6.5,['#efe6d6','#ffffff','#e8ddd0'][k+1]),k*8,h/2,0);bx(g,6.8,.7,8.3,'#cfc6b4',k*8,h+.35,0)}}
x+=w+3})}

/* ---- camera ---- */
const C={t:new T.Vector3(-6,3,-4),r:105,th:.34,ph:1.08},goal={t:new T.Vector3(),r:105,th:.34,ph:1.08,on:false};
function camSet(){if(BIN){binCam();return}if(DRV&&DRV.cin&&DRV.m=='car'&&!DRV.an&&BCG&&BCG.userData.veh){if(t-LOOKT>2.5){CL.y*=.94;CL.p*=.94}const V=BCG.userData.veh,E=BCG.localToWorld(V.seat.clone().add(new T.Vector3(-.12,.66,0))),L=BCG.localToWorld(V.seat.clone().add(new T.Vector3(12*Math.cos(CL.y),-.2+12*CL.p,-12*Math.sin(CL.y)-(DRV.st||0)*1.5)));if(cam.near!==.05||cam.fov!==62){cam.near=.05;cam.fov=62;cam.updateProjectionMatrix()}cam.position.copy(E);cam.lookAt(L);return}
if(INC){const v=INC.v[INC.i];if(t-LOOKT>3){INC.y*=.97;INC.p*=.97}const sw=Math.sin(t*.25)*.18+INC.y,dx=v.L[0]-v.E[0],dz=v.L[2]-v.E[2],a=Math.atan2(dx,dz)+sw,dd=Math.hypot(dx,dz);if(cam.near!==.05||cam.fov!==INC.f){cam.near=.05;cam.fov=INC.f;cam.updateProjectionMatrix()}cam.position.set(v.E[0],v.E[1],v.E[2]);cam.lookAt(v.E[0]+Math.sin(a)*dd,v.L[1]+INC.p*dd,v.E[2]+Math.cos(a)*dd);return}
if(cam.fov!==35){cam.fov=35;cam.updateProjectionMatrix()}const {t:tg,r,th,ph}=C;const nr=Math.min(.3,Math.max(.04,r*.03));if(Math.abs(cam.near-nr)>.005){cam.near=nr;cam.updateProjectionMatrix()}cam.position.set(tg.x+r*Math.sin(ph)*Math.sin(th),Math.max(1.2,tg.y+r*Math.cos(ph)),tg.z+r*Math.sin(ph)*Math.cos(th));if(DRV&&DRV.m=='walk'&&inWH(DRV.x,DRV.z)){cam.position.x=Math.max(WH.x-6.5,Math.min(WH.x+6.5,cam.position.x));cam.position.z=Math.max(WH.z-6.5,Math.min(WH.z+4.6,cam.position.z));cam.position.y=Math.min(5.3,cam.position.y)}cam.lookAt(tg)}
/* v103 (owner: «المدير ما يقدر من مكانه يباوع ويقرّب المدينة»): 🔭 الناظور — the camera stays where it is (or at the boss's eyes when he is out), one finger looks around, pinch / ＋－ / wheel = lens zoom up to ~9× */
function binEye(){if(DRV&&DRV.m=='car'&&BCG&&BCG.userData.veh)return BCG.localToWorld(BCG.userData.veh.seat.clone().add(new T.Vector3(-.12,.66,0)));if(DRV&&DRV.m=='walk')return new T.Vector3(DRV.x,(DRV.gyb||0)+1.75,DRV.z);return null}
function binCam(){const E=binEye()||BIN.E;if(cam.near!==.05||cam.fov!==BIN.f){cam.near=.05;cam.fov=BIN.f;cam.updateProjectionMatrix()}cam.position.copy(E);const cp=Math.cos(BIN.p);cam.lookAt(E.x+Math.sin(BIN.y)*cp*10,E.y+Math.sin(BIN.p)*10,E.z+Math.cos(BIN.y)*cp*10)}
function binOn(on){if(!on){BIN=null;cam.fov=35;cam.updateProjectionMatrix();return false}INC=null;const d=new T.Vector3();cam.getWorldDirection(d);const E=cam.position.clone();if(!binEye())E.y=Math.max(E.y,2);BIN={E,y:Math.atan2(d.x,d.z),p:Math.max(-.6,Math.min(.5,Math.asin(Math.max(-1,Math.min(1,d.y)))*.5)),f:35};return true}
function binZ(k){BIN.f=Math.max(4,Math.min(40,BIN.f*k))}
function focus(n){INC=null;BIN=null;const p=PRESET[n]||PRESET.all;goal.t.set(...p.t);goal.r=p.r;goal.th=p.th;goal.ph=p.ph;goal.on=true;Object.assign(SM,{th:0,ph:0,r:1,x:0,z:0})}
function controls(el){const pts=new Map();let moved=0,pd=0,mid=null,btn=0;const P=e=>({x:e.clientX,y:e.clientY});let pa=null;
el.addEventListener('contextmenu',e=>e.preventDefault());
el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}pts.set(e.pointerId,P(e));moved=0;btn=e.button;goal.on=false;if(pts.size==2){const [a,b]=[...pts.values()];pd=Math.hypot(a.x-b.x,a.y-b.y);pa=Math.atan2(b.y-a.y,b.x-a.x);mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2}}});
el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId),n=P(e),dx=n.x-o.x,dy=n.y-o.y;pts.set(e.pointerId,n);moved+=Math.abs(dx)+Math.abs(dy);
LOOKT=t;if(BIN){const s=BIN.f/35;if(pts.size==1){BIN.y-=dx*.005*s;BIN.p=Math.max(-.9,Math.min(.8,BIN.p+dy*.004*s))}else if(pts.size==2){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pd)binZ(pd/d);pd=d}return}if(INC){if(pts.size==1){INC.y=Math.max(-1.2,Math.min(1.2,INC.y-dx*.005));INC.p=Math.max(-.5,Math.min(.4,INC.p+dy*.004))}else if(pts.size==2){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pd)INC.f=Math.max(32,Math.min(75,INC.f*pd/d));pd=d}return}if(pts.size==1){if(DRV&&DRV.cin&&DRV.m=='car'){CL.y=Math.max(-1.6,Math.min(1.6,CL.y-dx*.006));CL.p=Math.max(-.35,Math.min(.45,CL.p-dy*.004))}else if(btn==2||e.shiftKey)pan(dx,dy);else{SM.th-=dx*.006;SM.ph-=dy*.005}}
else if(pts.size==2){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};if(pd)zoom(pd/d);pan(m.x-mid.x,m.y-mid.y);const an=Math.atan2(b.y-a.y,b.x-a.x);if(pa!=null){let da=an-pa;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;SM.th+=da}pa=an;pd=d;mid=m}});
const up=e=>{if(pts.size==1&&moved<8&&pts.has(e.pointerId))tap(e);pts.delete(e.pointerId);if(pts.size<2)pd=0};
el.addEventListener('pointerup',up);el.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
el.addEventListener('wheel',e=>{e.preventDefault();if(BIN){binZ(e.deltaY>0?1.12:.9);return}if(INC){INC.f=Math.max(32,Math.min(75,INC.f*(e.deltaY>0?1.08:.93)));return}goal.on=false;zoom(e.deltaY>0?1.1:.9)},{passive:false})}
function zoom(f){SM.r*=f}
function pan(dx,dy){const k=C.r*.0016,s=Math.sin(C.th),c=Math.cos(C.th);SM.x+=(-dx*c-dy*s)*k;SM.z+=(dx*s-dy*c)*k}
const SM={th:0,ph:0,r:1,x:0,z:0};
function smooth(dt){const f=1-Math.pow(.0004,dt);if(Math.abs(SM.th)+Math.abs(SM.ph)+Math.abs(SM.x)+Math.abs(SM.z)+Math.abs(SM.r-1)<1e-5)return;C.th+=SM.th*f;SM.th*=1-f;const p=C.ph+SM.ph*f;C.ph=Math.min(DRV?1.55:1.5,Math.max(.3,p));SM.ph*=1-f;if(p!==C.ph)SM.ph=0;const zr=Math.pow(SM.r,f);C.r=Math.min(170,Math.max(1,C.r*zr));SM.r/=zr;if(DRV||TRIP){C.t.x+=SM.x*f;C.t.z+=SM.z*f}else{C.t.x=Math.max(-60,Math.min(60,C.t.x+SM.x*f));C.t.z=Math.max(-60,Math.min(40,C.t.z+SM.z*f))}SM.x*=1-f;SM.z*=1-f}
const ray=(function(){const r=new T.Raycaster();r.layers.enableAll();return r})(),v2=new T.Vector2();
function tap(e){const r=R.domElement.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);
const hit=ray.intersectObjects(PICK,true).find(h=>h.object.visible&&h.object.userData.pick);if(hit){const k=hit.object.userData.pick;if(k.t=='p'||k.t=='boss')lookFace(hit.object);if(api.onPick)api.onPick(k)}}
const _hv=new T.Vector3(),_hq=new T.Quaternion();function lookFace(m){INC=null;BIN=null;let g=m;while(g.parent&&g.parent!==people)g=g.parent;const j=g.userData.j;if(!j)return;j.head.getWorldPosition(_hv);j.head.getWorldQuaternion(_hq);const f=new T.Vector3(0,0,1).applyQuaternion(_hq);goal.t.copy(_hv);goal.r=1.25;goal.th=Math.atan2(f.x,f.z)+.45;goal.ph=1.38;goal.on=true;Object.assign(SM,{th:0,ph:0,r:1,x:0,z:0})}


/* ---- v17: the player IS the manager: walk out, drive the car, visit the site (owner: «خليني أتحكم بالمدير») ---- */
function obst(){const T_=.25,sx=SITE.x,sz=SITE.z,o=[[-50-T_,46+T_,-30-T_,-30+T_],[-50-T_,-50+T_,-30,19.6],[46-T_,46+T_,-30,19.6],[-50,-26,19.6-T_,19.6+T_],[-16,HQ.x-6,19.6-T_,19.6+T_],[HQ.x+6,46,19.6-T_,19.6+T_],[sx-13,sx+13,sz-14-T_,sz-14+T_],[sx-13-T_,sx-13+T_,sz-14,sz+14],[sx+13-T_,sx+13+T_,sz-14,sz+14],[sx-13,sx-4,sz+14-T_,sz+14+T_],[sx+4,sx+13,sz+14-T_,sz+14+T_],[HQ.x-HQD.Wd/2-.3,HQ.x+HQD.Wd/2+.3,HQ.z-HQD.D/2-.3,HQ.z+HQD.D/2+.3],[WH.x-7.3,WH.x+7.3,WH.z-7.4,WH.z-6.8],[WH.x-7.3,WH.x-6.8,WH.z-7.4,WH.z+5.3],[WH.x+6.8,WH.x+7.3,WH.z-7.4,WH.z+5.3],[WH.x-7.3,WH.x-2.45,WH.z+4.8,WH.z+5.3],[WH.x+2.45,WH.x+7.3,WH.z+4.8,WH.z+5.3]];if(lxG&&(G&&(G.lvl||1)>=2))o.push([22.5,45.5,-27.5,-14.5]);for(const r of RVOB)o.push(r);return o}
function blocked(x,z,r){if(x<-1012||x>1012||z<-185||z>112)return true;for(const w of WATER)if(x>w[0]-r&&x<w[1]+r&&z>w[2]-r&&z<w[3]+r)return true;for(const [a,b,c,d] of obst())if(x>a-r&&x<b+r&&z>c-r&&z<d+r)return true;return false}
/* v23 (owner: «المدير يخترق السيارة وأدوات العمل»): every solid thing on the ground (cars, piles, tools, trees, lamps, houses…) blocks the boss and his car */
let SOL=null,SOLt=-99;const SG=new Map(),_sb=new T.Box3(),_sm=new T.Matrix4(),_sb2=new T.Box3();
/* v150 (owner screenshot: boss walked INTO a neighbourhood building wall, «يخترق كلشي»): meshes bigger than 12 m (merged rows of houses, company buildings, long walls) used to be skipped. Now their real outline is traced: every triangle is cut at heights .5/1/1.5 m and the cut lines are marked in a .25 m grid (WG), cached per mesh */
const WG=new Set(),WGC=new WeakMap(),WGs=.25,_wv=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
function wgKey(i,k){return i*20000+k}
function wgMesh(o,h2){const me=o.matrixWorld.elements.join(',')+'|'+(h2||0);let c=WGC.get(o);if(c&&c.me===me)return c.k;const g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count,ks=new Set();
const seg=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),st=Math.max(1,Math.ceil(L/.12));for(let q=0;q<=st;q++){const f=q/st;ks.add(wgKey(Math.floor((ax+(bx-ax)*f)/WGs),Math.floor((az+(bz-az)*f)/WGs)))}};
for(let i=0;i+2<n;i+=3){for(let q=0;q<3;q++){_wv[q].fromBufferAttribute(P,I?I.getX(i+q):i+q).applyMatrix4(o.matrixWorld)}const y0=Math.min(_wv[0].y,_wv[1].y,_wv[2].y),y1=Math.max(_wv[0].y,_wv[1].y,_wv[2].y);if(y1<.4||y0>1.8)continue;
for(const h of (h2?[.5,1,1.5,h2]:[.5,1,1.5])){if(h<y0||h>y1)continue;const pts=[];for(let q=0;q<3;q++){const a=_wv[q],b=_wv[(q+1)%3];if((a.y-h)*(b.y-h)<0||(a.y==h&&b.y!=h)){const f=(h-a.y)/(b.y-a.y);pts.push(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f)}}if(pts.length>=4)seg(pts[0],pts[1],pts[2],pts[3])}}
const k=[...ks];WGC.set(o,{me,k});return k}
function wgHit(x,z,r){if(!WG.size)return 0;let m=0;for(let i=Math.floor((x-r)/WGs);i<=Math.floor((x+r)/WGs);i++)for(let k=Math.floor((z-r)/WGs);k<=Math.floor((z+r)/WGs);k++)if(WG.has(wgKey(i,k)))m=Math.max(m,bxD(x,z,r,i*WGs,i*WGs+WGs,k*WGs,k*WGs+WGs)||1e-3);return m}
function solAdd(b,v,o){/* v157 (owner video: walked through the round iron railing of Adam's tree; car under a gate arm): things hanging at body height (rails, arms, bars 0.7–1.75 m) are traced by their real outline */if(b.min.y>.7&&b.min.y<1.75&&b.max.y>.75&&o&&!v&&!o.isInstancedMesh){const w0=b.max.x-b.min.x,d0=b.max.z-b.min.z;if(w0<2500&&d0<2500&&(w0>.04||d0>.04))for(const k of wgMesh(o,Math.min(1.7,(b.min.y+b.max.y)/2)))WG.add(k);return}
if(b.max.y<.35||b.min.y>.7||b.max.y-b.min.y<.2)return;const w=b.max.x-b.min.x,d=b.max.z-b.min.z;if(w<.04||d<.04)return;if(w>12||d>12){if(o&&!v&&w<2500&&d<2500)for(const k of wgMesh(o))WG.add(k);return}const e=[b.min.x,b.max.x,b.min.z,b.max.z,v];
for(let i=Math.floor(e[0]/4);i<=Math.floor(e[1]/4);i++)for(let k=Math.floor(e[2]/4);k<=Math.floor(e[3]/4);k++){const key=i*1000+k;let c=SG.get(key);if(!c)SG.set(key,c=[]);c.push(e)}}
function solids(){SG.clear();WG.clear();SOLt=t;scene.updateMatrixWorld();scene.traverse(o=>{if(!o.isMesh||o.isSprite||!o.geometry||!o.material||o.material.visible===false||o===sky)return;let p=o,v=null;
while(p){if(!p.visible||(p.userData&&(p.userData.j||p.userData.nosol)))return;if(p.userData&&(p.userData.veh||p.userData.veh0))v=p;p=p.parent}
const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();if(o.isInstancedMesh){if(o.count>400)return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,_sm);_sm.premultiply(o.matrixWorld);_sb.copy(g.boundingBox).applyMatrix4(_sm);solAdd(_sb,v)}return}
_sb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);solAdd(_sb,v,o)});SOL=1}
function hitS(x,z,r,ign){if(blocked(x,z,r))return true;if(!SOL||t-SOLt>3)solids();for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)for(let k=Math.floor((z-r)/4);k<=Math.floor((z+r)/4);k++){const c=SG.get(i*1000+k);if(c)for(const e of c)if((ign==null||e[4]!==ign)&&x>e[0]-r&&x<e[1]+r&&z>e[2]-r&&z<e[3]+r)return true}return wgHit(x,z,r)>0}
/* v119 (owner: «يخترق العمود، الناس يدخلون بسيارته، وهو يخترق سيارته… ما أريد أي اختراقات»): the whole car outline is checked (12 points), a car already touching something may only move OUT of it, pedestrians block the car and the walking boss, and pedestrians wait for the boss car */
/* v149 (owner video: «تدخل بالعمود، تدخل داخل السيارات، تسحق البشر»): denser car outline — sides every ~.58 m and three points across the nose and the tail, so a pole can no longer slip between the points */const CPT=[];[-2.3,-1.72,-1.15,-.58,0,.58,1.15,1.72,2.3].forEach(a=>[-.85,.85].forEach(b=>CPT.push([a,b])));[-.5,0,.5].forEach(b=>CPT.push([2.42,b],[-2.42,b]));
function carIn(x,z,m){if(!BCG)return false;const dx=x-BCG.position.x,dz=z-BCG.position.z,ry=BCG.rotation.y,c=Math.cos(ry),s=Math.sin(ry),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<2.45+m&&Math.abs(lz)<1.02+m}
/* v149: every visible person near the boss car (workers, staff, customers, café people…) is an obstacle for the car, not only street walkers; refreshed 5× a second, only while driving */
const PPL=[];let PPLt=-9;const _pw=new T.Vector3();
function pplUp(){PPLt=t;PPL.length=0;if(!DRV||DRV.m!='car'||!BCG)return;const cp=G&&G.cmp!=null?PP.get(G.cmp):null,cj=cp&&cp.j,bj=bossP&&bossP.j,cx=BCG.position.x,cz=BCG.position.z;
for(const j of ALLJ){const g=j&&j.g;if(!g||!g.parent||j===cj||j===bj)continue;let p=g,ok=true;while(p){if(!p.visible||p===BCG){ok=false;break}p=p.parent}if(!ok)continue;g.getWorldPosition(_pw);if(Math.abs(_pw.x-cx)>22||Math.abs(_pw.z-cz)>22||_pw.y>1.3)continue;PPL.push(_pw.x,_pw.z)}}
/* v150 (owner screenshot: boss standing INSIDE a street car): traffic cars block the walking boss */
function tcW(x,z,r){for(const q of cars){if(!q.g.visible)continue;if(Math.abs(q.x-x)<2.35+r&&Math.abs(q.g.position.z-z)<.98+r)return true}return false}
function pedAt(x,z,r){for(const q of PEDS)if(Math.abs(q.x-x)<r+.3&&Math.abs(q.z-z)<r+.3)return true;for(let i=0;i<PPL.length;i+=2)if(Math.abs(PPL[i]-x)<r+.28&&Math.abs(PPL[i+1]-z)<r+.28)return true;return false}
/* v143 (owner screenshot: car went under the entrance canopy and the boss could not move): a stuck car/boss was allowed to move only if FEWER outline points touched — a small step back keeps the same count, so it stayed stuck both ways. Now the PENETRATION DEPTH is measured: any move that brings it out (less depth) is allowed, any move deeper is refused */
function bxD(x,z,r,a,b,c,d){if(x>a-r&&x<b+r&&z>c-r&&z<d+r)return Math.min(x-(a-r),b+r-x,z-(c-r),d+r-z);return 0}
function hitD(x,z,r,ign){if(x<-1012||x>1012||z<-185||z>112)return 9;let m=0;for(const w of WATER)m=Math.max(m,bxD(x,z,r,w[0],w[1],w[2],w[3]));for(const [a,b,c,d] of obst())m=Math.max(m,bxD(x,z,r,a,b,c,d));if(!SOL||t-SOLt>3)solids();for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)for(let k=Math.floor((z-r)/4);k<=Math.floor((z+r)/4);k++){const c=SG.get(i*1000+k);if(c)for(const e of c)if(ign==null||e[4]!==ign)m=Math.max(m,bxD(x,z,r,e[0],e[1],e[2],e[3]))}return Math.max(m,wgHit(x,z,r))}
function fpD(x,z,ry){const c=Math.cos(ry),s=Math.sin(ry);let n=0;for(const p of CPT){const px=x+p[0]*c+p[1]*s,pz=z-p[0]*s+p[1]*c;n+=hitD(px,pz,.2,BCG);if(pedAt(px,pz,.2))n+=.5}return n}
function fpN(x,z,ry){const c=Math.cos(ry),s=Math.sin(ry);let n=0;for(const p of CPT){const px=x+p[0]*c+p[1]*s,pz=z-p[0]*s+p[1]*c;if(hitS(px,pz,.2,BCG)||pedAt(px,pz,.2))n++}return n}
const inWH=(x,z)=>x>WH.x-6.8&&x<WH.x+6.8&&z>WH.z-6.8&&z<WH.z+4.9;
const angW=a=>Math.atan2(Math.sin(a),Math.cos(a));
function drvNear(){if(!DRV)return null;const d=(x,z)=>Math.hypot(DRV.x-x,DRV.z-z);const n={};
if(DRV.m=='walk'&&BCG&&d(BCG.position.x,BCG.position.z)<3.4)n.car=1;
if(Math.abs(DRV.x-SITE.x)<17&&Math.abs(DRV.z-SITE.z)<15)n.site=1;
if((Math.abs(DRV.x-WH.x)<9&&DRV.z>WH.z+4&&DRV.z<WH.z+12)||(DRV.m=='walk'&&inWH(DRV.x,DRV.z)))n.wh=1;
if(DRV.m=='walk'&&d(HQ.x,HQ.z+HQD.D/2+1.2)<3.2)n.hq=1;
if(G)for(const p of G.projects)if(p.out&&p.lot!=null&&OUTL[p.lot]){const L=OUTL[p.lot],[wx,wz]=lw(L,3.5,7.5);if(d(wx,wz)<8){n.out=p.id;break}}
if(Math.abs(DRV.x-GAR.x)<7&&DRV.z>31&&DRV.z<46)n.gar=1;
if(Math.abs(DRV.x-HQ.x)>34||DRV.z>22)n.away=1;{let bd=1e9;for(const P of PLACES){if(P.big)continue;const q=d(P.x,P.z);if(q<24&&q<bd){bd=q;n.pl=P.n;n.pi=P.i;n.cfi=P.cf}}}return n}
let CRT=-99;const SMK=[];
function crash(sp,c){if(t-CRT<2.5)return;CRT=t;c.hold=6;c.cv=0;SND_HIT=1;const sev=Math.min(1,sp/16);if(api.onCrash)api.onCrash(sev)}
function smoke(dt){const d=(G&&G.carD)||0;if(!BCG)return;if(!SMK.length){const tx=ctex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'rgba(55,55,55,.95)');r.addColorStop(.6,'rgba(70,70,70,.5)');r.addColorStop(1,'rgba(80,80,80,0)');g.fillStyle=r;g.fillRect(0,0,w,h)},[1,1]);for(let i=0;i<8;i++){const m=new T.Sprite(new T.SpriteMaterial({map:tx,depthWrite:false,transparent:true}));m.userData.p=i/8;scene.add(m);SMK.push(m)}}
const on=d>=35;SMK.forEach(m=>{m.visible=on;if(!on)return;const u=m.userData;u.p=(u.p+dt*.45)%1;const P=BCG.localToWorld(new T.Vector3(1.75,1.1,0));m.position.set(P.x+u.p*.6,P.y+u.p*2.2,P.z+Math.sin(u.p*9+u.p)*.2);const k=.9+u.p*2.6;m.scale.set(k,k,1);m.material.opacity=(1-u.p*.85)*(d>=100?1:.8)})}
/* v37 mechanic on call: walks to the damaged car, repairs it beside the hood, walks away */
let MECH=null;
function mechStep(dt){const M=MECH;if(!M)return;const g=M.g,j=g.userData.j;M.t+=dt;
const walk=(tx,tz,sp)=>{const dx=tx-M.x,dz=tz-M.z,dd=Math.hypot(dx,dz);if(dd>.05){const st=Math.min(dd,sp*dt);M.x+=dx/dd*st;M.z+=dz/dd*st;M.ry+=angW(Math.atan2(dx,dz)-M.ry)*Math.min(1,dt*8)}const w=t*7.5,sn=Math.sin(w),c=Math.cos(w);pose(j,[sn*.45,-sn*.45],[Math.max(0,-c)*.75,Math.max(0,c)*.75],[-sn*.3,.25],[-.25,-1.1]);return dd<.12};
if(M.ph==0){if(walk(M.tx,M.tz,2.4)){M.ph=1;M.t=0}}
else if(M.ph==1){const c=BCG?BCG.position:{x:M.tx,z:M.tz};M.ry+=angW(Math.atan2(c.x-M.x,c.z-M.z)-M.ry)*Math.min(1,dt*6);const hm=Math.sin(t*9);pose(j,[-1.2,-1.2],[1.6,1.6],[-1.3+hm*.35,-.9],[-.6,-.7]);j.head.rotation.x=.35;if(M.t-M.st>.62){M.st=M.t;if(api.onMech)api.onMech('h')}if(M.t>7){M.ph=2;M.t=0;j.head.rotation.x=0;if(api.onMech)api.onMech('done')}}
else{if(walk(M.ox,M.oz,2.4)||M.t>14){scene.remove(g);MECH=null;return}}
g.position.set(M.x,gY(M.x,M.z),M.z);g.rotation.y=M.ry}
api.mech=()=>{if(!BCG||MECH)return false;const V=BCG.userData.veh,P=(lx,lz)=>BCG.localToWorld(new T.Vector3(lx,0,lz));let tg=null;for(const [lx,lz] of [[2.75,0],[1.6,1.55],[1.6,-1.55],[2.6,1.2],[2.6,-1.2]]){const q=P(lx,lz);if(!hitS(q.x,q.z,.3,BCG)){tg=q;break}}if(!tg)tg=P(1.6,1.55);
let st=null;for(let i=0;i<16&&!st;i++){const a=BCG.rotation.y+i*Math.PI/8,x=tg.x+Math.cos(a)*14,z=tg.z-Math.sin(a)*14;if(!hitS(x,z,.3,null))st={x,z}}if(!st)st={x:tg.x+12,z:tg.z};
const g=person({top:'#1d4f8f',low:'#1d4f8f',sleeve:1,cap:'#1d4f8f',vest:0,skin:SKIN[2],must:1});g.userData.nosol=1;g.traverse(o=>{if(o.isMesh)o.castShadow=true});
const j=g.userData.j,bx=new T.Mesh(new T.BoxGeometry(.42,.22,.2),mat('#c0392b',{roughness:.5}));bx.position.set(0,-.62,.06);(j.e&&j.e[1]?j.e[1]:g).add(bx);const wr=new T.Mesh(new T.CylinderGeometry(.018,.018,.34,6),mat('#b9c0c6',{metalness:.8,roughness:.3}));wr.position.set(0,-.55,.06);wr.rotation.x=1.2;if(j.e&&j.e[0])j.e[0].add(wr);
scene.add(g);MECH={g,x:st.x,z:st.z,ry:0,tx:tg.x,tz:tg.z,ox:st.x,oz:st.z,ph:0,t:0,st:0};SOL=null;return true};
api.mechOn=()=>!!MECH&&MECH.ph<2;api._mstep=mechStep;api._mech=()=>MECH&&{ph:MECH.ph,t:+MECH.t.toFixed(1),x:+MECH.x.toFixed(1),z:+MECH.z.toFixed(1),tx:+MECH.tx.toFixed(1),tz:+MECH.tz.toFixed(1)};
function drvStep(dt){smoke(dt);rivTick(dt);mechStep(dt);if(!DRV)return;const D=DRV;if(D.an){anStep(D,dt);return}if(D.cf){cafeStep(D,dt);return}
if(D.m=='walk'){const fx=-Math.sin(C.th),fz=-Math.cos(C.th),rx=Math.cos(C.th),rz=-Math.sin(C.th);let vx=fx*JY+rx*JX,vz=fz*JY+rz*JX;const m=Math.hypot(vx,vz);D.sp=0;
if(m>.08){const k=Math.min(1,m)*(m>.85?4.2:2.6)/m;vx*=k;vz*=k;D.sp=Math.hypot(vx,vz);const nx=D.x+vx*dt,nz=D.z+vz*dt,bh=(x,z)=>hitS(x,z,.3,null)||carIn(x,z,.25)||pedAt(x,z,.3)||tcW(x,z,.3),stuck=bh(D.x,D.z),d0=stuck?hitD(D.x,D.z,.3,null):0,okM=(x,z)=>!bh(x,z)||(stuck&&(!hitS(x,z,.12,null)||hitD(x,z,.3,null)<d0-1e-4)&&!carIn(x,z,0)&&!pedAt(x,z,.05)&&!tcW(x,z,0));if(okM(nx,D.z))D.x=nx;if(okM(D.x,nz))D.z=nz;D.ry+=angW(Math.atan2(vx,vz)-D.ry)*Math.min(1,dt*10)}
const k=1-Math.pow(.003,dt),iw=inWH(D.x,D.z);C.t.x+=(D.x-C.t.x)*k;C.t.z+=(D.z-C.t.z)*k;C.t.y+=(1.1-C.t.y)*k;C.r+=((iw?Math.min(5.2,D.cr):D.cr)-C.r)*k*(iw?1.4:.6);if(iw&&C.ph>1.25)C.ph+=(1.25-C.ph)*k}
else if(BCG){/* v28 (owner: «بانزين تبقى تمشي… بريك تخفّف، الضغط المطوّل يوقف، لمسة خفيفة تخفيف») */
/* v29 (owner: «ما بيها رجوع للخلف»): holding the brake while stopped (or already going back) = reverse; gas while going back brakes then goes forward */
/* v66 (owner: «البريك واحد والرجوع واحد، خفّف السرعة»): gear button D/R; brake only slows/stops */
const RV=GEAR<0,gas=PGs||(!RV&&JY>.1),brk=PB||JY<-.1;if(brk)PBt+=dt;else PBt=0;
if(gas&&!brk){if(RV){if(D.v>.2)D.v-=Math.min(D.v,8*dt);else D.v=Math.max(-4,D.v-2.4*dt)}else{if(D.v<-.2)D.v+=Math.min(-D.v,8*dt);else D.v+=3.8*(1-Math.max(0,D.v)/D.fast*.6)*dt}}
if(brk){const dec=2.4+Math.min(1,PBt/1.1)*11;D.v-=Math.sign(D.v)*Math.min(Math.abs(D.v),dec*dt)}
else if(!gas)D.v-=Math.sign(D.v)*Math.min(Math.abs(D.v),(.3+Math.abs(D.v)*.025)*dt);
D.v=Math.max(-4,Math.min(D.fast,D.v));
/* v66 (owner: «لمسة وحدة تفتر السيارة هواي»): the wheel turns slowly while the arrow is held and comes back by itself */
{const tg=Math.max(-1,Math.min(1,JX)),st=D.st||0;D.st=Math.abs(tg)>.05?st+Math.max(-1.15*dt,Math.min(1.15*dt,tg-st)):st-Math.sign(st)*Math.min(Math.abs(st),2.4*dt);
if(Math.abs(D.v)>.2){const av=Math.abs(D.v);D.ry-=D.st*Math.min(.85,av*.18)*(1-.4*Math.min(1,av/D.fast))*Math.sign(D.v)*dt}}
if(t-PPLt>.2)pplUp();/* v149: traffic cars are checked against the whole car outline (sideways hits too), not only three points along the middle */const tcAt=(x,z)=>{const c=Math.cos(D.ry),s=Math.sin(D.ry);for(const q of cars){const qx=q.x,qz=q.g.position.z;if(Math.abs(qx-x)>6||Math.abs(qz-z)>6)continue;for(const p of CPT){const px=x+p[0]*c+p[1]*s,pz=z-p[0]*s+p[1]*c;if(Math.abs(px-qx)<2.35&&Math.abs(pz-qz)<.98)return q}}return null};
{const c=tcAt(D.x,D.z);if(c){const sp=Math.abs(c.cv)+Math.abs(D.v);if(sp>2.5)crash(sp,c);else c.hold=Math.max(c.hold,1);/* v144: a traffic car stuck against the boss car for 3 s drives off (respawns far away) instead of blocking him forever */c.bt=(c.bt||0)+dt;if(c.bt>3){c.bt=0;c.hold=0;c.x=-Math.sign(c.v||1)*780;c.cv=c.v;c.g.position.x=c.x}D.x-=Math.cos(D.ry)*Math.sign(D.v||1)*.15;D.z+=Math.sin(D.ry)*Math.sign(D.v||1)*.15;D.v=0}}
const dmg=(G&&G.carD)||0,vmax=MECH&&MECH.ph<2?0:dmg>=100?4:D.fast*(1-Math.min(.6,dmg/170));D.v=Math.max(MECH&&MECH.ph<2?0:-4,Math.min(vmax,D.v));
const nx=D.x+Math.cos(D.ry)*D.v*dt,nz=D.z-Math.sin(D.ry)*D.v*dt,hx=Math.cos(D.ry)*1.9*Math.sign(D.v||1),hz=-Math.sin(D.ry)*1.9*Math.sign(D.v||1);
let hitT=0;{const c=tcAt(nx,nz);if(c){const sp=Math.abs(c.cv)+Math.abs(D.v);if(sp>2.5)crash(sp,c);else c.hold=Math.max(c.hold,1);c.bt=(c.bt||0)+dt;if(c.bt>3){c.bt=0;c.hold=0;c.x=-Math.sign(c.v||1)*780;c.cv=c.v;c.g.position.x=c.x}D.v=-D.v*.25;hitT=1}}if(hitT||Math.abs(D.v)<1e-3){}else{/* v144 (owner: «تحشر كل ساعة»): a light touch (≤4 cm) never stops the car, and a blocked car SLIDES along the wall/pole (x or z alone) instead of stopping dead; only a head-on hit bounces */
const n0=fpD(D.x,D.z,D.ry),ok=n=>n<=.04||n<n0-1e-4,n1=fpD(nx,nz,D.ry),full=Math.hypot(nx-D.x,nz-D.z);if(ok(n1)){D.x=nx;D.z=nz}else{const a1=fpD(nx,D.z,D.ry),a2=fpD(D.x,nz,D.ry),ma=Math.abs(nx-D.x),mb=Math.abs(nz-D.z);let sl=0;
if(ok(a1)&&(ma>=mb||!ok(a2))){D.x=nx;sl=ma}else if(ok(a2)){D.z=nz;sl=mb}if(sl>.35*full){D.v*=.94}else{if(Math.abs(D.v)>3)SND_HIT=1;D.v*=-.15}}}
/* steering must not swing the car's side or back into a pole either */if(D.ry0!=null&&D.ry0!==D.ry&&fpD(D.x,D.z,D.ry)>fpD(D.x,D.z,D.ry0)+1e-4)D.ry=D.ry0;D.ry0=D.ry;
/* v147 (owner: «خلّي الطريق مفتوح… ليش نسد الطريق؟»): the main road never ends — past one end it continues from the other end (a ring road), so the driver can drive on and on */if(Math.abs(D.x)>1000){const sh=-Math.sign(D.x)*2000;D.x+=sh;C.t.x+=sh;cam.position.x+=sh;BGD.tr.length=0;D.ry0=D.ry}
D.gy=D.gy==null?gY(D.x,D.z):D.gy+(gY(D.x,D.z)-D.gy)*Math.min(1,dt*8);BCG.position.set(D.x,D.gy,D.z);BCG.rotation.y=D.ry;{const ck=BCG.userData.ck;if(ck){const inV=!!D.cin;if(ck.userData.arms)ck.userData.arms.visible=inV;if(ck.userData.swh)ck.userData.swh.rotation.x=(D.st||0)*2.2;if(inV&&ck.userData.draw)ck.userData.draw(Math.abs(D.v)*3.6,D.v<-.1)}}BCG.traverse(o=>{if(o.userData.wh===1)o.rotation.z-=D.v*dt/.4});
const k=1-Math.pow(.004,dt),th=Math.atan2(-Math.cos(D.ry),Math.sin(D.ry));C.t.x+=(D.x-C.t.x)*k;C.t.z+=(D.z-C.t.z)*k;C.t.y+=(1.3-C.t.y)*k;const fr=t-LOOKT>2.5;if(fr&&Math.abs(D.v)>.5)C.th+=angW(th-C.th)*k*.5;C.r+=((D.ccr||12)-C.r)*k*.6;if(fr)C.ph+=(1.02-C.ph)*k*.4}
goal.on=false}
/* v21 (owner screenshot: car sunk into the paving): real ground height under a point (paving .16, grass .02 …) */
let GRD=null,GRDt=-99;const _gr=(function(){const r=new T.Raycaster();r.layers.enableAll();return r})(),_gd=new T.Vector3(0,-1,0),_go=new T.Vector3(),_gb=new T.Box3();
function grdList(){GRD=[];scene.updateMatrixWorld();scene.traverse(o=>{if(!o.isMesh||!o.visible||o.isSprite||o.isInstancedMesh)return;let p=o;while(p){if(p===BCG||p===people||(p.userData&&(p.userData.veh||p.userData.veh0)))return;p=p.parent}const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();_gb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(_gb.max.y<.42&&_gb.max.y-_gb.min.y<.42&&_gb.max.x-_gb.min.x>.6&&_gb.max.z-_gb.min.z>.6)GRD.push(o)});GRDt=t}
function gY(x,z){if(!GRD||t-GRDt>6)grdList();_go.set(x,1.5,z);_gr.set(_go,_gd);_gr.far=2;const h=_gr.intersectObjects(GRD,false);return h.length?Math.max(0,Math.min(.42,h[0].point.y)):0}
/* v20: boss walks to the driver door, opens it, sits in, closes it (and the reverse) */
const eo=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3),sm3=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function vDoor(v){if(BCG&&BCG.userData.veh)BCG.userData.veh.door.rotation.y=-1.12*eo(v)}
function anStep(D,dt){if(!BCG||!BCG.userData.veh){D.an=null;return}const A=D.an,V=BCG.userData.veh,cy=BCG.rotation.y,fw=Math.atan2(Math.cos(cy),-Math.sin(cy)),P=BCG.localToWorld(V.out.clone()),S=BCG.localToWorld(V.seat.clone()),sy=S.y-.93;A.t+=dt;const gp=gY(P.x,P.z);
const lerpA=(a,b,u)=>a+angW(b-a)*u,stand={x:P.x,z:P.z,y:gp,ry:cy,mode:'stand'},seat={x:S.x,z:S.z,y:sy,ry:fw,mode:'sit'},mid=u=>({x:P.x+(S.x-P.x)*sm3(u),z:P.z+(S.z-P.z)*sm3(u),y:u<.3?gp:gp+(sy-gp)*sm3((u-.3)/.5),ry:lerpA(cy,fw,sm3(u)),mode:u<.3?'walk':'sit',sp:1.2});
if(A.k=='in'){if(A.ph==0){const dx=P.x-D.bs.x,dz=P.z-D.bs.z,d=Math.hypot(dx,dz),st=2.6*dt;if(d<=st||A.t>4){A.ph=1;A.t=0;D.bs=stand}else{D.bs={x:D.bs.x+dx/d*st,z:D.bs.z+dz/d*st,y:gY(D.bs.x,D.bs.z),ry:lerpA(D.bs.ry,Math.atan2(dx,dz),Math.min(1,dt*10)),mode:'walk',sp:2.6}}}
 else if(A.ph==1){vDoor(A.t/.5);D.bs=stand;if(A.t>=.55){A.ph=2;A.t=0}}
 else if(A.ph==2){D.bs=mid(A.t/.9);if(A.t>=.9){A.ph=3;A.t=0;D.bs=seat}}
 else{vDoor(1-A.t/.45);D.bs=seat;if(A.t>=.5){vDoor(0);D.an=null;D.m='car';D.x=BCG.position.x;D.z=BCG.position.z;D.ry=BCG.rotation.y;D.v=0}}}
else{if(A.ph==0){vDoor(A.t/.5);D.bs=seat;if(A.t>=.55){A.ph=1;A.t=0}}
 else if(A.ph==1){D.bs=mid(1-A.t/.9);if(A.t>=.9){A.ph=2;A.t=0}}
 else{vDoor(1-A.t/.45);D.bs={x:P.x,z:P.z,y:gp,ry:cy+Math.PI,mode:'stand'};if(A.t>=.5){vDoor(0);D.an=null;D.m='walk';D.x=P.x;D.z=P.z;D.ry=cy+Math.PI;D.cr=8}}}
const b=D.bs,k=1-Math.pow(.004,dt);C.t.x+=(b.x-C.t.x)*k;C.t.z+=(b.z-C.t.z)*k;C.t.y+=(1.1-C.t.y)*k;C.r+=(7-C.r)*k*.5;goal.on=false}
/* v30 (owner: «المدير ياخذ المهندس يشوفون العمل»): the engineer (G.cmp = staff id) rides in the passenger seat and walks behind the boss */
function cmpStep(dt){const o=G&&G.cmp!=null?PP.get(G.cmp):null;if(!o)return;const g=o.g,j=o.j,D=DRV,V=BCG&&BCG.userData.veh;g.visible=true;if(j.dress)j.dress.visible=true;
if((D.m=='car'||D.an)&&V){const S=BCG.localToWorld(V.seat.clone().setZ(-V.seat.z)),cy=BCG.rotation.y;g.position.set(S.x,S.y-.93,S.z);g.rotation.y=Math.atan2(Math.cos(cy),-Math.sin(cy));sitPose(j,false,0,false);o.cx=null;return}
const fx=Math.sin(D.ry),fz=Math.cos(D.ry),cand=[[-1.5,.9],[-1.5,-.9],[-2.3,0],[0,1.3],[0,-1.3],[1.3,1],[1.3,-1],[1.6,0],[-.6,1.8],[-.6,-1.8]];let bx_=null,bz=null;for(const [f,sd] of cand){const x=D.x+fx*f+fz*sd,z=D.z+fz*f-fx*sd;if(!hitS(x,z,.3,null)){bx_=x;bz=z;break}}if(bx_==null){bx_=o.cx!=null?o.cx:D.x;bz=o.cz!=null?o.cz:D.z}
if(o.cx==null){if(V){const P=BCG.localToWorld(V.out.clone().setZ(-V.out.z));o.cx=P.x;o.cz=P.z}else{o.cx=bx_;o.cz=bz}}const dx=bx_-o.cx,dz=bz-o.cz,dd=Math.hypot(dx,dz);const sp=dd>.25?Math.min(dd*3,4.5):0;if(dd>.01){const st=Math.min(dd,sp*dt);o.cx+=dx/dd*st;o.cz+=dz/dd*st}
g.position.set(o.cx,gY(o.cx,o.cz),o.cz);g.rotation.y=sp>.1?Math.atan2(dx,dz):D.ry;j.head.rotation.x=0;if(sp>.1){const w=t*7.5,sn=Math.sin(w),c=Math.cos(w),a=Math.min(1,sp/2);pose(j,[sn*.45*a,-sn*.45*a],[Math.max(0,-c)*.75*a,Math.max(0,c)*.75*a],[-sn*.38*a,sn*.38*a],[-.25,-.25])}else pose(j,[0,0],[0,0],[.05,.05],[-.15,-.15])}
function drvBoss(dt){const g=bossP.g,D=DRV,j=bossP.j,V=BCG&&BCG.userData.veh;let b;
if(D.cf){const c=CAFES[D.cf.i];b={x:c.seat.x,z:c.seat.z,y:c.seat.y+SITL,ry:c.seat.ry,mode:'sit'}}else if(D.an)b=D.bs;else if(D.m=='car'){if(!V){g.visible=false;return}const S=BCG.localToWorld(V.seat.clone()),cy=BCG.rotation.y;b={x:S.x,z:S.z,y:S.y-.93,ry:Math.atan2(Math.cos(cy),-Math.sin(cy)),mode:'drive'}}
else{D.gyb=D.gyb==null?gY(D.x,D.z):D.gyb+(gY(D.x,D.z)-D.gyb)*Math.min(1,dt*12);b={x:D.x,z:D.z,y:D.gyb,ry:D.ry,mode:D.sp>.1?'walk':'stand',sp:D.sp}}
g.visible=!(D.cin&&D.m=='car'&&!D.an);g.position.set(b.x,b.y,b.z);g.rotation.y=b.ry;if(j.dress)j.dress.visible=true;j.head.rotation.x=0;j.head.rotation.y=0;
if(b.mode=='walk'){const w=t*(b.sp>3?11:7.5),s=Math.sin(w),c=Math.cos(w),a=Math.min(1,b.sp/2);pose(j,[s*.45*a,-s*.45*a],[Math.max(0,-c)*.75*a,Math.max(0,c)*.75*a],[-s*.38*a,s*.38*a],[-.25,-.25]);g.position.y+=Math.abs(c)*.03*a}
else if(b.mode=='sit'||b.mode=='drive'){sitPose(j,false,0,false);if(b.mode=='drive'){j.s[0].rotation.x=j.s[1].rotation.x=-1.05;j.e[0].rotation.x=j.e[1].rotation.x=-.55;j.head.rotation.y=-JX*.25}if(D.cf){const u=(t-D.cf.t0)%6;if(D.cf.cup&&u>4.4){j.s[0].rotation.x=-.9;j.e[0].rotation.x=-1.9;j.head.rotation.x=-.12}j.head.rotation.y=Math.sin(t*.4)*.35}}
else pose(j,[0,0],[0,0],[.05,.05],[-.15,-.15])}

/* v139 (owner: «بالمستويات المتقدمة المدير يصير شخصية كبيرة: عنده حماية 2، بعدين سيارة حماية ورا تمشي، بعدين سيارتين»): level 20+ = two bodyguards walk with the boss (black suits, dark glasses); 25+ = a black guard jeep follows his car along his own path; 30+ = two jeeps. Hidden in the office. No collisions (nosol). */
const BGD={p:[],c:[],tr:[],lv:0};
function grdLv(){return (G&&G.lvl)||1}
function grdMake(){if(BGD.p.length)return;for(let i=0;i<2;i++){const p=person({top:'#121316',low:'#121316',shirt:'#f4f4f2',tie:'#121316',sleeve:1,suit:1,gl:1,must:i==0,beard:i==1,skin:i?'#b98a66':'#c49b78'});p.visible=false;p.userData.nosol=1;scene.add(p);const tg=spr(TL('🛡️ حماية','🛡️ Guard'),{h:.26});tg.position.y=2.15;p.add(tg);BGD.p.push(p)}
for(let i=0;i<2;i++){const c=suv(scene,'#0c0d0f',0,0,0,{s:1.08,chr:1,drv:1});c.visible=false;c.userData.nosol=1;BGD.c.push(c)}}
function trAt(d){const T0=BGD.tr;let acc=0;for(let i=T0.length-1;i>0;i--){const a=T0[i],b=T0[i-1],l=Math.hypot(a.x-b.x,a.z-b.z);if(acc+l>=d){const u=(d-acc)/l;return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,ry:Math.atan2(a.x-b.x,a.z-b.z)}}acc+=l}return null}
function grdStep(dt){const L=grdLv(),on=!!DRV&&!TRIP&&L>=20;if(!on){BGD.p.forEach(p=>p.visible=false);BGD.c.forEach(c=>c.visible=false);BGD.tr.length=0;return}grdMake();const D=DRV,car=D.m=='car'&&!D.an&&BCG;
/* trail of where the boss (or his car) went */{const x=car?BCG.position.x:D.x,z=car?BCG.position.z:D.z,T0=BGD.tr,l=T0[T0.length-1];if(!l||Math.hypot(x-l.x,z-l.z)>.35){T0.push({x,z});if(T0.length>500)T0.shift()}}
const nc=L>=30?2:L>=25?1:0;BGD.c.forEach((c,i)=>{if(i>=nc){c.visible=false;return}if(car){const fy=BCG.rotation.y,q=trAt(9.5+i*9)||{x:BCG.position.x-Math.cos(fy)*(9.5+i*9),z:BCG.position.z+Math.sin(fy)*(9.5+i*9),ry:fy+Math.PI/2};c.visible=true;const ty=q.ry-Math.PI/2;if(Math.hypot(c.position.x-q.x,c.position.z-q.z)>25){c.position.set(q.x,gY(q.x,q.z),q.z);c.rotation.y=ty}else{const k=Math.min(1,dt*6);c.position.x+=(q.x-c.position.x)*k;c.position.z+=(q.z-c.position.z)*k;c.position.y=gY(c.position.x,c.position.z);c.rotation.y+=angW(ty-c.rotation.y)*k}}
else if(!c.visible){const fy=BCG?BCG.rotation.y:0,x=(BCG?BCG.position.x:D.x)-Math.cos(fy)*(8+i*7),z=(BCG?BCG.position.z:D.z)+Math.sin(fy)*(8+i*7);c.position.set(x,gY(x,z),z);c.rotation.y=fy;c.visible=true}});
/* guards: on foot beside/behind the boss; inside the jeeps while he drives */
const walkB=!car&&!D.an;BGD.p.forEach((p,i)=>{if(!walkB){p.visible=false;return}const j=p.userData.j,ry=D.cf?CAFES[D.cf.i].seat.ry:D.ry,s=i?1:-1,tx=D.x-Math.sin(ry)*1.7+Math.cos(ry)*s*1.05,tz=D.z-Math.cos(ry)*1.7-Math.sin(ry)*s*1.05;
if(!p.visible||Math.hypot(p.position.x-tx,p.position.z-tz)>30){p.position.set(tx,gY(tx,tz),tz);p.rotation.y=ry;p.visible=true}const dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz);
if(d>.25){const m=Math.min(d,Math.min(5,1.2+d*1.6)*dt);p.position.x+=dx/d*m;p.position.z+=dz/d*m;p.position.y=gY(p.position.x,p.position.z);p.rotation.y+=angW(Math.atan2(dx,dz)-p.rotation.y)*Math.min(1,dt*8);p.userData.ph=(p.userData.ph||0)+dt*(m/dt)*2.6;const w=Math.sin(p.userData.ph),a=Math.min(1,d);if(j)pose(j,[w*.45*a,-w*.45*a],[Math.max(0,-w)*.6*a,Math.max(0,w)*.6*a],[-w*.3*a,w*.3*a],[-.25,-.25])}
else{p.rotation.y+=angW(ry+Math.sin(t*.3+i*2)*.5-p.rotation.y)*Math.min(1,dt*2);if(j){pose(j,[0,0],[0,0],[-.35,-.35],[-1.25,-1.25]);j.head.rotation.y=Math.sin(t*.7+i*1.7)*.5}}})}
/* v137 café: sit, waiter serves, slow camera circle; get up by button or after 40 s */
api.cafe=i=>{const c=CAFES[i];if(!DRV||DRV.an||DRV.cf||!c)return false;if(DRV.m=='car'&&Math.abs(DRV.v||0)>1)return false;BIN=null;INC=null;vDoor(0);DRV.m='walk';DRV.v=0;DRV.cin=false;DRV.cf={i,t0:t,cup:null,sv:{r:C.r,ph:C.ph}};DRV.x=c.seat.x;DRV.z=c.seat.z;JX=JY=0;goal.on=false;return true};
api.cafeEnd=()=>{const D=DRV;if(!D||!D.cf)return;const c=CAFES[D.cf.i];if(D.cf.cup){D.cf.cup.parent&&D.cf.cup.parent.remove(D.cf.cup)}c.w.position.set(1.3,0,-9/2+2.7);c.w.rotation.y=0;const p=c.g.localToWorld(new T.Vector3(0,0,-1.6));D.x=p.x;D.z=p.z;D.ry=c.seat.ry+Math.PI;D.gyb=null;C.r=D.sv?D.sv.r:8;D.cf=null;api.onCafe&&api.onCafe(c.n)};
function cafeStep(D,dt){const c=CAFES[D.cf.i],el=t-D.cf.t0,w=c.w,j=w.userData.j,K=new T.Vector3(1.3,0,-4.5+2.7),B=new T.Vector3(.75,0,.2);let ph=0,tg=null;
if(el>2&&el<6){ph=(el-2)/4;tg=K.clone().lerp(B,ph)}else if(el>=6&&el<8){tg=B;if(!D.cf.cup){const q=grp(c.g,.05,.79,.0);cy(q,.06,.045,.1,mat('#f8f6f0',{roughness:.3}),0,.05,0,12);cy(q,.1,.1,.012,mat('#f8f6f0',{roughness:.3}),0,0,0,14);const tea=cy(q,.04,.04,.07,mat('#b5571f',{roughness:.2,transparent:true,opacity:.85}),.18,.04,.05,8);D.cf.cup=q}}else if(el>=8&&el<12){tg=B.clone().lerp(K,(el-8)/4)}
if(tg&&j){const mv=(el>2&&el<6)||(el>=8&&el<12),dx=tg.x-w.position.x,dz=tg.z-w.position.z;w.position.x=tg.x;w.position.z=tg.z;if(mv&&Math.hypot(dx,dz)>1e-4)w.rotation.y=Math.atan2(dx,dz);if(mv){const s2=Math.sin(t*7.5);pose(j,[s2*.4,-s2*.4],[Math.max(0,-s2)*.6,Math.max(0,s2)*.6],[-s2*.3,-.9],[-.25,-1.4])}else{w.rotation.y=-Math.PI/2;pose(j,[0,0],[0,0],[.05,-.9],[-.15,-1.4])}}else if(j){w.rotation.y=0;pose(j,[0,0],[0,0],[.05,.05],[-.15,-.15])}
const k=1-Math.pow(.02,dt);C.t.x+=(c.seat.x-C.t.x)*k;C.t.z+=(c.seat.z-C.t.z)*k;C.t.y+=(c.seat.y+.5-C.t.y)*k;C.r+=(5.2-C.r)*k*.5;C.ph+=(1.12-C.ph)*k*.5;if(t-LOOKT>2.5){const th=c.seat.ry+Math.PI*.58+Math.sin(el*.12)*.22;C.th+=angW(th-C.th)*k*.4}
if(el>40)api.cafeEnd()}
api.drive=on=>{if(!api.ok)return;INC=null;BIN=null;if(!on)BHM=null;if(on&&!DRV){const atH=BHM&&homeG&&homeG.userData.g;/* v163: the boss comes out AT the door (x 0 of the building), in line with the scaffold walkway */DRV={m:'walk',x:HQ.x,z:HQ.z+HQD.D/2+1.4,ry:0,sp:0,v:0,cr:Math.min(9,C.r),fast:12};if(atH){const p=homeG.userData.g.localToWorld(new T.Vector3(3.4,0,8.4));DRV.x=p.x;DRV.z=p.z;DRV.ry=homeG.userData.ry}C.ph=Math.min(C.ph,1.15);
SOL=null;for(let i=0;i<8&&hitS(DRV.x,DRV.z,.35,null);i++)DRV.z+=.6;goal.on=false}
else if(!on&&DRV){vDoor(0);if(BCG&&BCG.userData.home){const [x,z]=BCG.userData.home;BCG.position.set(x,gY(x,z),z);BCG.rotation.y=0}DRV=null;JX=JY=0;focus('hq')}};
/* v69 (owner: «الكاميرا تدخل داخل مكتب المدير ويشوف موظفينه»): views from inside the company, cycled by the 🎥 button */
api.inCam=()=>{if(!api.ok||DRV||TRIP||!HQD)return null;BIN=null;const Wd=HQD.Wd,D=HQD.D,dz=Math.max(0,D/2-3.4),V=[],fy=new Map();DESKS.forEach(d=>{if(!fy.has(d.y))fy.set(d.y,0);fy.set(d.y,fy.get(d.y)+1)});
const floors=[...fy.keys()].sort((a,b)=>a-b);if(BOSSP){const y=BOSSP.y;V.push({n:TL(G&&G.sex=='f'?'مكتب المديرة':'مكتب المدير',"Boss's office"),E:D<6?[BOSSP.x+.55,y+2.35,Math.max(HQ.z-D/2+.55,BOSSP.z-1.15)]:[HQ.x+Wd/2-.55,y+2.35,HQ.z+Math.max(-D/2+.55,dz-1.6)],L:[HQ.x-Wd/2*.3,y+.75,HQ.z+dz+.6]})}
floors.forEach((y,i)=>{if(BOSSP&&Math.abs(y-BOSSP.y)<.1)return;V.push({n:i?TL(`الطابق ${i+1}`,`Floor ${i+1}`):TL('الطابق الأرضي','Ground floor'),E:[HQ.x-Wd/2+.55,y+2.45,HQ.z+D/2-.45],L:[HQ.x+Wd*.12,y+.7,HQ.z+dz-.3]})});
if(!V.length)return null;const i=INC?(INC.i+1)%V.length:0;INC={v:V,i,y:0,p:0,f:R.domElement.clientWidth<R.domElement.clientHeight?72:56};goal.on=false;return {n:V[i].n,i,c:V.length}};
api.inOn=()=>!!INC;api.bin=on=>binOn(on);api.binOn=()=>!!BIN;api.binX=()=>BIN?Math.round(35/BIN.f*10)/10:1;
api.joy=(x,y)=>{JX=x;JY=y};
api.ped=(g,b)=>{PGs=g?1:0;PB=b?1:0};
api.gearNow=()=>GEAR;api.gear=()=>{if(!DRV||DRV.m!='car')return null;if(Math.abs(DRV.v)>1)return 0;GEAR=-GEAR;return GEAR};
api.camIn=on=>{if(!DRV)return;DRV.cin=!!on};
api.zoom=f=>{if(BIN){binZ(f<1?.75:1.33);return}if(DRV){if(DRV.m=='car'){DRV.cin=false;DRV.ccr=Math.max(5,Math.min(40,(DRV.ccr||12)*f))}else DRV.cr=Math.max(2.5,Math.min(40,(DRV.cr||8)*f))}else{goal.on=false;C.r=Math.max(8,Math.min(170,C.r*f))}};
/* v28 (owner: «أوصل بالتقريب للمكان سهلة على المستخدم»): jump to a place from the map list */
api.goTo=(x,z,k)=>{if(!DRV||DRV.an)return false;const car=DRV.m=='car'&&BCG;SOL=null;let px=null,pz=null,ry=null;
if(k=='hq'){if(car&&BCG.userData.home){[px,pz]=BCG.userData.home;ry=0}else{px=HQ.x+HQD.Wd/2-2.4;pz=HQ.z+HQD.D/2+1.4}}
else{const r0=car?1.6:.4;for(let R=k=='n'?(car?2.5:1.5):(car?9:4);R<=48&&px==null;R+=3)for(let a=0;a<20;a++){const an=a/20*Math.PI*2+R*.37,cx=x+Math.cos(an)*R,cz=z+Math.sin(an)*R;if(!blocked(cx,cz,r0+.4)&&!hitS(cx,cz,r0+.4,car?BCG:null)){px=cx;pz=cz;break}}if(px==null)return false}
if(ry==null)ry=car?Math.atan2(-(z-pz),x-px):Math.atan2(x-px,z-pz);
if(car){DRV.v=0;DRV.x=px;DRV.z=pz;DRV.ry=ry;DRV.gy=gY(px,pz);BCG.position.set(px,DRV.gy,pz);BCG.rotation.y=ry;C.th=Math.atan2(-Math.cos(ry),Math.sin(ry))}else{DRV.x=px;DRV.z=pz;DRV.ry=ry;DRV.gyb=null}
C.t.set(px,1.2,pz);goal.on=false;return true};
api.carIn=()=>{if(!DRV||!BCG||DRV.an)return;GEAR=1;if(BCG.userData.veh){if(DRV.m=='walk'){DRV.an={k:'in',t:0,ph:0};DRV.gy=BCG.position.y;DRV.bs={x:DRV.x,z:DRV.z,y:gY(DRV.x,DRV.z),ry:DRV.ry,mode:'stand'};DRV.sp=0}else{if(Math.abs(DRV.v)>1.2)return;DRV.v=0;DRV.an={k:'out',t:0,ph:0}}return}if(DRV.m=='walk'){DRV.m='car';DRV.x=BCG.position.x;DRV.z=BCG.position.z;DRV.ry=BCG.rotation.y;DRV.v=0;C.th=Math.atan2(-Math.cos(DRV.ry),Math.sin(DRV.ry));C.r=12;C.ph=1.02}
else{DRV.v=0;const ox=Math.sin(DRV.ry)*-1.7,oz=Math.cos(DRV.ry)*-1.7;let x=DRV.x+ox,z=DRV.z+oz;if(hitS(x,z,.3,BCG)){x=DRV.x-ox;z=DRV.z-oz}DRV.m='walk';DRV.x=x;DRV.z=z;DRV.cr=8}};
api.mapInfo=()=>{PLACES.forEach(p=>{if(p.ne==null)p.ne=PNM(p.n)});const P=DRV?(DRV.m=='car'&&BCG?{x:BCG.position.x,z:BCG.position.z,ry:BCG.rotation.y}:{x:DRV.x,z:DRV.z,ry:DRV.ry-Math.PI/2}):null;return {P,MAPR,PLACES,HQ,SITE,WH,GAR,OUTL:OUTL.map(l=>({x:l.x,z:l.z,f:l.f}))}};
api.camT=()=>({x:C.t.x,z:C.t.z,r:C.r,n:NFv,wk:WXK,wet,dust,drv:!!DRV});api.dState=()=>DRV?Object.assign({cf:DRV.cf?CAFES[DRV.cf.i].n:null,m:DRV.an?'busy':DRV.m,v:Math.abs(DRV.v||0),rv:(DRV.v||0)<-.3},DRV.an?{}:drvNear()):null;
/* v65 رحلة الفريق للمعاينة (owner: «يطلعون بالسيارة بس ما يتحكم بهم اللاعب، ينزلون، يشوفون المشروع، يسولفون قدام الناس، ويرجعون») */
let TRIP=null;
function tripPath(L){const sx=HQ.x+3,sz=HQ.z+HQD.D/2+5,P=[[sx,sz],[sx,24]];if(L.ar!=null){const x0=AX[L.ar],z0=AZS[L.ar],x=x0-3.5;P.push([x,24],[x,z0-9]);if(L.sl==1||L.sl==2)P.push([L.x-3.5,z0-9]);else if(L.sl==3)P.push([x0-28,z0-9],[x0-28,z0+7],[L.x-3.5,z0+7])}else if(L.z>=50&&L.z<=80&&!L.st){P.push([-2,24],[-2,64],[L.x,64],[L.x,L.f>0?60:68])}else{P.push([-2,24],[-2,64],[L.x+4,64])}return P}
api.trip=o=>{if(!api.ok||DRV||TRIP||!OUTL[o.lot]){o.done&&o.done();return false}INC=null;BIN=null;const L=OUTL[o.lot],P=tripPath(L),g=new T.Group();g.userData.nosol=1;const v=vehicle('#f2f3f1','u');g.add(v);scene.add(g);g.position.set(P[0][0],gY(P[0][0],P[0][1]),P[0][1]);
const sv={t:C.t.clone(),r:C.r,th:C.th,ph:C.ph};const ban=document.createElement('div');ban.className='trban';ban.innerHTML=`<b>${esc(o.ban||'')}</b>`;const sk=document.createElement('button');sk.className='trsk';sk.textContent=TL('⏭ تخطَّ','⏭ Skip');const st=document.querySelector('.stage')||document.body;st.append(ban,sk);
TRIP={o,L,P,i:1,g,sv,ban,sk,ph:'drive',t:0,ppl:[],li:0,lt:0,bs:false};sk.onclick=()=>tripEnd();goal.on=false;return true};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function tripPeople(){const T0=TRIP,g=T0.g,o=T0.o,c=g.position,ry=g.rotation.y,fx=Math.cos(ry),fz=-Math.sin(ry);const lx=-fz,lz=fx;const LK=[o.boss||{top:'#1f2229',low:'#1f2229',shirt:'#f4f4f2',tie:'#6e1f2a',sleeve:1,suit:1,must:1,beard:1,skin:'#c99a74'},{top:'#e9e6df',low:'#2e3238',vest:1,helm:1,must:1,skin:'#b98a66'},{top:'#cfd8e6',low:'#2b2f36',shirt:'#cfd8e6',sleeve:1,gl:1,must:1,skin:'#c49b78'},{top:'#f3f1ea',low:'#f3f1ea',sleeve:1,dish:1,shem:1,beard:1,skin:'#b38563'},{top:'#e8e2d4',low:'#e8e2d4',sleeve:1,dish:1,skin:'#a87a58'},{top:'#2d3a52',low:'#24262b',skin:'#c99a74'}];
/* v108 (owner: «واقفين قبال حائط… خلي الناس تطلع لهم، يوقفون بالشارع يسولفون ويتحركون بلا صوت»): the group stands in a circle on a free spot in the street beside the car; the team gets out of the car, the customer + 2 locals walk in from around, then they keep shifting a little while talking */
const free=(x,z,r)=>!hitS(x,z,r)&&Math.hypot(x-c.x,z-c.z)>2.4;let cx=c.x+lx*3.6,cz=c.z+lz*3.6;
/* v109 (owner: «لا تخليهم بنص الشارع… واقفين يم مكان»): walk from the car toward the job lot and stand at the last free spot before its wall/gate (the kerb side), not in the road */
{const L0=T0.L,dx=L0.x-c.x,dz=L0.z-c.z,D=Math.hypot(dx,dz)||1,ux=dx/D,uz=dz/D,px=-uz,pz=ux;let best=null;
for(const sd of [2.9,-2.9,4.6,-4.6,6.4,-6.4]){const bx=c.x+px*sd,bz=c.z+pz*sd;for(let q=0;q<=10;q+=.3){const x=bx+ux*q,z=bz+uz*q;if(hitS(x,z,.35)){const Q=q-1.75;if(Q>-1.2){const X=bx+ux*Q,Z=bz+uz*Q;if(free(X,Z,1.25)){best=[X,Z]}}break}}if(best)break}
if(best){cx=best[0];cz=best[1]}else for(const [a,b] of [[0,3.6],[0,-3.6],[4,3.2],[-4,3.2]]){const x=c.x+fx*a+lx*b,z=c.z+fz*a+lz*b;if(free(x,z,1.9)){cx=x;cz=z;break}}}
T0.cen={x:cx,z:cz};T0.hid=[];VSG.forEach(q=>{const w=q.getWorldPosition(new T.Vector3());if(q.visible&&Math.hypot(w.x-cx,w.z-cz)<11){q.visible=false;T0.hid.push(q)}});const N=LK.length,a0=Math.atan2(c.x-cx,c.z-cz);
NAVC=g;LK.forEach((lk,k)=>{const p=person(lk);let an=a0+(k<3?(k-1)*.75:Math.PI+(k-4)*.75),R=1.45,tx=cx+Math.sin(an)*R,tz=cz+Math.cos(an)*R;let x,z;
/* v167: a circle spot inside a wall/plot edge is moved to the nearest free spot around the circle */if(navHit(tx,tz,.32)){let ok=0;for(const dR of [0,.35,-.3,.7])for(const da of [.2,-.2,.4,-.4,.6,-.6,.85,-.85]){const A=an+da,RR=R+dR,X=cx+Math.sin(A)*RR,Z=cz+Math.cos(A)*RR;if(!ok&&!navHit(X,Z,.32)&&!T0.ppl.some(q=>Math.hypot(q.userData.tw.x-X,q.userData.tw.z-Z)<.6)){tx=X;tz=Z;an=A;ok=1}}}
if(k<3){x=c.x+lx*(Math.sign((cx-c.x)*lx+(cz-c.z)*lz)||1)*1.65+fx*(k-1)*1.1;z=c.z+lz*(Math.sign((cx-c.x)*lx+(cz-c.z)*lz)||1)*1.65+fz*(k-1)*1.1}
else{x=tx;z=tz;for(let d=9;d>=3;d-=1.5){let ok=false;for(let q=0;q<6;q++){const aa=an+(q%2?1:-1)*q*.35,X=cx+Math.sin(aa)*d,Z=cz+Math.cos(aa)*d;if(!navHit(X,Z,.4)&&navPath(X,Z,tx,tz,.3)){x=X;z=Z;ok=true;break}}if(ok)break}}
if(k<3&&navHit(x,z,.3)){let ok=0;for(const sd of [1.65,-1.65,2.2,-2.2])for(const a of [0,.6,-.6,1.2,-1.2,1.8,-1.8,2.6,-2.6]){const X=c.x+lx*sd+fx*a,Z=c.z+lz*sd+fz*a;if(!ok&&!navHit(X,Z,.3)&&!T0.ppl.some(q=>Math.hypot(q.position.x-X,q.position.z-Z)<.6)){x=X;z=Z;ok=1}}}let pth=navPath(x,z,tx,tz,.3);if(!pth){x=tx;z=tz;pth=null}p.position.set(x,gY(x,z),z);scene.add(p);T0.ppl.push(p);p.userData.tw={x:tx,z:tz,an,sp:k<3?1.3:1.5,ph:k*1.7,path:pth};const tg=(o.tags||[])[k];if(tg){const s=spr(tg,{h:.3});s.position.y=2.12;p.add(s)}});
T0.lt=99;T0.mv=t+7;NAVC=null}
/* v167 (owner: «الناس الي يروح الهم يخترقون الجدار»): people never walk straight through walls any more — `navPath` finds a way around solids (A* on a 0.5 m grid with hitS, then shortened by line-of-sight); `losOK` = the straight line is free */
let NAVC=null;const navHit=(x,z,r)=>{if(hitS(x,z,r))return true;if(NAVC){const g=NAVC,dx=x-g.position.x,dz=z-g.position.z,c=Math.cos(g.rotation.y),s2=Math.sin(g.rotation.y),lx=dx*c-dz*s2,lz=dx*s2+dz*c;if(Math.abs(lx)<2.5+r&&Math.abs(lz)<1+r)return true}return false};
function losOK(x0,z0,x1,z1,r){const d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(d/.2));for(let i=1;i<=n;i++){const f=i/n;if(navHit(x0+(x1-x0)*f,z0+(z1-z0)*f,r))return false}return true}
function navPath(x0,z0,x1,z1,r){r=r||.3;if(losOK(x0,z0,x1,z1,r))return [[x1,z1]];const G=.5,M=12,ax=Math.min(x0,x1)-M,az=Math.min(z0,z1)-M,W=Math.ceil((Math.abs(x1-x0)+2*M)/G)+1,H=Math.ceil((Math.abs(z1-z0)+2*M)/G)+1;if(W*H>40000)return null;
const BL=new Int8Array(W*H).fill(-1),blk=(i,k)=>{const q=k*W+i;if(BL[q]<0)BL[q]=navHit(ax+i*G,az+k*G,r)?1:0;return BL[q]===1};const si=Math.round((x0-ax)/G),sk=Math.round((z0-az)/G);let gi=Math.round((x1-ax)/G),gk=Math.round((z1-az)/G);
if(blk(gi,gk)){let b=null,bd=1e9;for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const i=gi+a,k=gk+c;if(i<0||k<0||i>=W||k>=H||blk(i,k))continue;const d=a*a+c*c;if(d<bd){bd=d;b=[i,k]}}if(!b)return null;gi=b[0];gk=b[1]}
const gS=new Float32Array(W*H).fill(1e9),par=new Int32Array(W*H).fill(-1),open=[],cl=new Uint8Array(W*H);const h=(i,k)=>Math.hypot(i-gi,k-gk);const s0=sk*W+si;gS[s0]=0;open.push([h(si,sk),s0]);let found=-1,it=0;
while(open.length&&it++<30000){let bi=0;for(let q=1;q<open.length;q++)if(open[q][0]<open[bi][0])bi=q;const cur=open[bi][1];open[bi]=open[open.length-1];open.pop();if(cl[cur])continue;cl[cur]=1;const ci=cur%W,ck=(cur-ci)/W;if(ci===gi&&ck===gk){found=cur;break}
for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){if(!a&&!c)continue;const i=ci+a,k=ck+c;if(i<0||k<0||i>=W||k>=H)continue;const q=k*W+i;if(cl[q]||blk(i,k))continue;if(a&&c&&(blk(ci+a,ck)||blk(ci,ck+c)))continue;const g2=gS[cur]+(a&&c?1.414:1);if(g2<gS[q]){gS[q]=g2;par[q]=cur;open.push([g2+h(i,k),q])}}}
if(found<0)return null;const pts=[];for(let q=found;q>=0&&q!==s0;q=par[q]){const i=q%W,k=(q-i)/W;pts.unshift([ax+i*G,az+k*G])}if(pts.length)pts[pts.length-1]=blk(Math.round((x1-ax)/G),Math.round((z1-az)/G))?pts[pts.length-1]:[x1,z1];
const out=[];let cx=x0,cz=z0,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!losOK(cx,cz,pts[j][0],pts[j][1],r*.9))j--;out.push(pts[j]);cx=pts[j][0];cz=pts[j][1];i=j+1}return out}
/* walk each trip person toward its spot; when there, face the circle centre */
function tripMove(dt){const T0=TRIP,C0=T0.cen;let all=true;T0.ppl.forEach((p,k)=>{const u=p.userData.tw,j=p.userData.j;if(!u)return;if(u.path&&u.path.length&&Math.hypot(u.path[0][0]-p.position.x,u.path[0][1]-p.position.z)<.12)u.path.shift();const tg=u.path&&u.path.length?u.path[0]:[u.x,u.z],dx=tg[0]-p.position.x,dz=tg[1]-p.position.z,d=Math.hypot(dx,dz);
if(d>.08){all=false;const m=Math.min(d,u.sp*dt);p.position.x+=dx/d*m;p.position.z+=dz/d*m;p.position.y=gY(p.position.x,p.position.z);let ty=Math.atan2(dx,dz),dr=ty-p.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));p.rotation.y+=dr*Math.min(1,dt*8);u.ph+=dt*u.sp*5.5;const w=Math.sin(u.ph);if(j)pose(j,[w*.5,-w*.5],[Math.max(0,-w)*.6,Math.max(0,w)*.6],[-w*.4,w*.4],[-.25,-.25]);u.w=1}
else{let ty=Math.atan2(C0.x-p.position.x,C0.z-p.position.z),dr=ty-p.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));p.rotation.y+=dr*Math.min(1,dt*4);u.w=0}});return all}
function tripSay(k,t){const T0=TRIP;if(T0.bub){T0.bub.parent&&T0.bub.parent.remove(T0.bub)}const p=T0.ppl[k];if(!p)return;const b=spr(t,{h:.46,bg:'rgba(255,255,255,.95)',fg:'#16222b'});b.position.y=2.62;p.add(b);T0.bub=b;T0.spk=k}
function tripEnd(){const T0=TRIP;if(!T0)return;TRIP=null;(T0.hid||[]).forEach(q=>q.visible=true);scene.remove(T0.g);T0.ppl.forEach(p=>scene.remove(p));T0.ban.remove();T0.sk.remove();C.t.copy(T0.sv.t);C.r=T0.sv.r;C.th=T0.sv.th;C.ph=T0.sv.ph;SOL=null;const f=document.createElement('div');f.className='trfade';f.textContent=TL('🚙 عادوا إلى الشركة','🚙 Back at the company');document.body.append(f);setTimeout(()=>f.remove(),1600);setTimeout(()=>{T0.o.done&&T0.o.done()},700)}
function tripStep(dt){const T0=TRIP;if(!T0)return;T0.t+=dt;const g=T0.g;
if(T0.ph=='drive'){const [tx,tz]=T0.P[T0.i],dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz),sp=(T0.i==1||T0.i==T0.P.length-1)?7:20,m=Math.min(d,sp*dt);const ty=Math.atan2(-dz,dx);let dr=ty-g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));g.rotation.y+=dr*Math.min(1,dt*6);if(d>.05){g.position.x+=dx/d*m;g.position.z+=dz/d*m;g.position.y=gY(g.position.x,g.position.z)}if(d<.4){T0.i++;if(T0.i>=T0.P.length){T0.ph='talk';T0.t=0;tripPeople();T0.ban.classList.remove('on')}}
if(!T0.bs&&T0.i>=T0.P.length-2&&T0.i>1&&T0.o.ban){T0.bs=true;T0.ban.classList.add('on');setTimeout(()=>T0.ban&&T0.ban.classList.remove('on'),3600)}
const fx=Math.cos(g.rotation.y),fz=-Math.sin(g.rotation.y),k=1-Math.pow(.05,dt);C.t.lerp(new T.Vector3(g.position.x+fx*3,1.4,g.position.z+fz*3),k);C.r+=(26-C.r)*k;C.ph+=(1.0-C.ph)*k;let th=Math.atan2(-fx,-fz),dth=th-C.th;dth=Math.atan2(Math.sin(dth),Math.cos(dth));C.th+=dth*k*.8;return}
if(T0.ph=='talk'){const k=1-Math.pow(.05,dt),c=T0.cen;C.t.lerp(new T.Vector3(c.x,1.5,c.z),k);C.r+=(14-C.r)*k;C.ph+=(1.1-C.ph)*k;const arr=tripMove(dt);if(T0.lt===99&&(arr||T0.t>7))T0.lt=T0.t+.4;if(T0.lt!==99&&t>T0.mv){T0.mv=t+4+Math.random()*4;const q=T0.ppl[1+((Math.random()*5)|0)];if(q&&T0.ppl.indexOf(q)!==T0.spk){const u=q.userData.tw,an=u.an+(Math.random()-.5)*.5,R=1.35+Math.random()*.35,X=c.x+Math.sin(an)*R,Z=c.z+Math.cos(an)*R;if(!hitS(X,Z,.3)&&losOK(q.position.x,q.position.z,X,Z,.25)){u.x=X;u.z=Z;u.sp=.7;u.path=null}}}const L=T0.o.lines||[];if(T0.t>T0.lt){if(T0.li<L.length){tripSay(L[T0.li][0],L[T0.li][1]);T0.li++;T0.lt=T0.t+2.6}else{tripEnd();return}}
T0.ppl.forEach((p,k)=>{const j=p.userData.j;if(!j||(p.userData.tw&&p.userData.tw.w))return;const tk=k===T0.spk;const w=T0.t*5+k;pose(j,[0,0],[0,0],[tk?-.5-Math.sin(w)*.3:-.05,tk?-.2+Math.cos(w*.8)*.2:0],[tk?-.85:-.15,tk?-.55:-.15]);if(j.head){j.head.rotation.x=tk?Math.sin(T0.t*3.1)*.07:.1+Math.max(0,Math.sin(T0.t*2+k))*.12;j.head.rotation.y=Math.sin(T0.t*1.2+k)*.15}})}}
api.tripOn=()=>!!TRIP;
/* v67 (owner: «مدير المشروع ومدير المخزن يطلعون يسولفون، بس بلا صوت، شكلهم يحچون ويتداولون الموضوع») */
let TALK=null;const off0=p=>false;
function talkPose(j,g,me){const k=TALK,sp=((t-k.t0)/1.6|0)%2===me,w=t*5+me;g.rotation.y=me?-Math.PI/2:Math.PI/2;pose(j,[0,0],[0,0],[sp?-.55-Math.sin(w)*.3:-.05,sp?-.25+Math.cos(w*.8)*.2:0],[sp?-.9:-.15,sp?-.6:-.15]);if(j.head){j.head.rotation.x=sp?Math.sin(t*3.1)*.07:.12+Math.max(0,Math.sin(t*2.2))*.12;j.head.rotation.y=Math.sin(t*1.3+me)*.12}}
api.talk=(sec,who)=>{if(!api.ok)return;INC=null;BIN=null;if(TALK&&TALK.g){scene.remove(TALK.g);if(TALK.g2)scene.remove(TALK.g2)}const g=person(who=='f'?{fem:1,eye:1,top:'#e9e6df',low:'#2e3238',vest:1,hij:'#3d5a80',sleeve:1,skin:'#d4a988'}:who=='acc'?{top:'#cfd8e6',low:'#2b2f36',shirt:'#cfd8e6',sleeve:1,gl:1,must:1,skin:'#c49b78'}:{top:'#e9e6df',low:'#2e3238',vest:1,helm:1,must:1,skin:'#b98a66'});g.position.set(WH.x-3.75,.12,WH.z+13);scene.add(g);TALK={t0:t,until:t+(sec||8),g};if(!DRV&&!TRIP){goal.t.set(WH.x-3.1,1.2,WH.z+13);goal.r=11;goal.th=1.25;goal.ph=1.15;goal.on=true}};
function talkStep(){if(!TALK)return;if(t>TALK.until){scene.remove(TALK.g);if(TALK.g2)scene.remove(TALK.g2);TALK=null;return}const j=TALK.g.userData.j;if(j)talkPose(j,TALK.g,0);if(!TALK.seen&&!TALK.g2&&t-TALK.t0>.25){const g2=person({top:'#8a6d4b',low:'#3a3328',shirt:'#8a6d4b',sleeve:1,must:1,skin:'#c49b78'});g2.position.set(WH.x-2.4,.12,WH.z+13);scene.add(g2);TALK.g2=g2}if(TALK.g2&&TALK.g2.userData.j)talkPose(TALK.g2.userData.j,TALK.g2,1);TALK.seen=0}
/* ---- animation ---- */
function animate(now){requestAnimationFrame(animate);if(document.hidden)return;if(window.HUBON){last=now;return}const raw=(now-last)/1000||0,dt=Math.min(.05,raw);last=now;if(api._studio){api._studio(dt);return}step(dt);adapt(raw)}
/* phones: if frames are slow, lower the resolution step by step (never below 1) */
function adapt(raw){if(raw<=0||raw>.5)return;FT.push(raw);if(FT.length<90)return;FT.sort((a,b)=>a-b);const med=FT[45];FT=[];const pr=R.getPixelRatio();if(MOBAO&&FXS&&FXS.enabled&&med>1/28){aoOff();return}
if(QSET==='a'&&med>1/20&&pr<=1.25&&QL>0){QL--;try{localStorage.setItem('muq-qa',String(QL))}catch(e){}if(QL==0){R.shadowMap.enabled=false;sun.castShadow=false;FXC=null;scene.traverse(o=>{if(o.material&&o.material.needsUpdate!==undefined){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}})}else if(sun.shadow.map){sun.shadow.mapSize.set(1024,1024);sun.shadow.map.dispose();sun.shadow.map=null}R.setPixelRatio(1);const el=R.domElement.parentElement;if(el){R.setSize(el.clientWidth,el.clientHeight,false);if(FXC)fxSize(el.clientWidth,el.clientHeight)}return}if(QSET==='a'&&med>1/28&&pr>1.25&&PRL<3){PRL++;R.setPixelRatio(Math.max(1.25,pr-.25));const el=R.domElement.parentElement;if(el){R.setSize(el.clientWidth,el.clientHeight,false);fxSize(el.clientWidth,el.clientHeight)}return}/* v158: sharpness comes back by itself once the phone is fast again (it used to stay lowered for the whole session) */if(QSET==='a'&&med<1/45&&PRL>0){PRL--;const mx=QL==2?Math.min(3,devicePixelRatio||1):QL==1?Math.min(2,devicePixelRatio||1):1;R.setPixelRatio(Math.min(mx,pr+.25));const el=R.domElement.parentElement;if(el){R.setSize(el.clientWidth,el.clientHeight,false);fxSize(el.clientWidth,el.clientHeight)}}}
function step(dt){t+=dt;
smooth(dt);if(goal.on){const k=1-Math.pow(.02,dt);C.t.lerp(goal.t,k);C.r+=(goal.r-C.r)*k;C.th+=(goal.th-C.th)*k;C.ph+=(goal.ph-C.ph)*k;if(Math.abs(goal.r-C.r)<.05&&C.t.distanceTo(goal.t)<.05)goal.on=false}
drvStep(dt);grdStep(dt);tripStep(dt);talkStep();if(bossP&&bossP.tag)bossP.tag.visible=!INC&&!(DRV&&DRV.m=='walk'&&inWH(DRV.x,DRV.z));if(whL)whL.intensity=DRV&&DRV.m=='walk'&&inWH(DRV.x,DRV.z)?1.3:0;camSet();
if(G){const S=G,act=S.projects.length>0,wk=(S.wx&&S.wx.e>=S.day)?S.wx.k:(S.rain>0?'r':''),rainy=wk=='r',night=tod>.52&&tod<.98,lunch=tod>.22&&tod<.27;lunchG.visible=lunch&&act;if(TLG.sand)TLG.sand.visible=act&&!night;if(TLG.props)TLG.props.visible=act&&!night;let wi=0,si=0,oi=0;
const OJ=S.projects.filter(p=>p.out&&!p.xw&&p.lot!=null&&OUTL[p.lot]&&(p.ph==null||p.ph>=2)).slice(0,Math.floor(S.staff.filter(p=>p.role=='wrk').length/2)),MP=S.projects.filter(p=>!p.out),MSL=MP.length>0&&MP.every(p=>slk(S,p));
const nd=DESKS.length,occ=S.staff.filter(p=>p.role=='eng'||p.role=='acc').map(p=>!(p.sick>0)&&!(p.f?(tod>.4167||tod<.0833):p.ns?false:(tod>.75||tod<.0833)));S.staff.forEach(p=>{const o=PP.get(p.id);if(!o)return;const g=o.g,j=o.j,sick=p.sick>0;j.load.visible=false;if(j.dress)j.dress.visible=true;g.position.y=0;
const off=p.f?(tod>.4167||tod<.0833):p.ns?false:(tod>.75||tod<.0833);
if(p.role=='tea'){g.visible=!off&&!sick&&nd>0;if(!g.visible)return;teaStep(o,g,j,nd);return}
if(p.role=='eng'||p.role=='acc'){const s=DESKS[oi++];g.visible=!off;if(off)return;
if(s){g.position.set(s.x,s.y+SITO,s.z);g.rotation.y=s.ry;sitPose(j,!sick&&!S.lazy,o.ph,o.sad);{const di=oi-1,mt=DESKS[di^1];if(!sick&&!S.lazy&&mt&&mt.y===s.y&&occ[di^1]&&(t*.1+(di>>1)*1.7)%3<.9){const fr=di&1,sp=((t/1.6|0)+fr)%2===0,w=t*5+fr;if(fr){g.rotation.y+=1.3;j.head.rotation.y=.7}else j.head.rotation.x=-.04;if(sp){j.s[1].rotation.x=-.75-Math.sin(w)*.3;j.e[1].rotation.x=-.8+Math.cos(w*.8)*.25;j.head.rotation.x=Math.sin(t*3.1)*.06}else j.head.rotation.x+=Math.max(0,Math.sin(t*2.2))*.1}}if(S.lazy&&!sick){const w=Math.sin(t*.7+o.ph);if((p.id%2)==0){j.s[1].rotation.x=-1.25;j.e[1].rotation.x=-1.9;j.head.rotation.x=.38;j.head.rotation.y=.15}else{j.s[0].rotation.x=j.s[1].rotation.x=-.15;j.e[0].rotation.x=j.e[1].rotation.x=-.2;g.rotation.y+=.9+w*.15;j.head.rotation.x=-.1;j.head.rotation.y=-.6+w*.3}}}
else{/* v151 audit: a staff member with no desk stood INSIDE the parked boss car — now he takes the first free spot in the yard row */let wx=HQ.x-9+(oi%8)*1.1;const wz=HQ.z+DP[S.bld||0]/2+4;for(let q=0;q<16&&(hitS(wx,wz,.3,null)||carIn(wx,wz,.35));q++)wx-=1.1;g.position.set(wx,.16,wz);g.rotation.y=0;pose(j,[0,0],[0,0],[.05,.05],[-.15,-.15]);j.head.rotation.x=o.sad?.35:0}}
else if(p.role=='sto'){const x=WH.x-2.4+si++*4.8;g.position.set(x,.12,WH.z+13);g.rotation.y=Math.sin(t*.4+o.ph)*.9;if(TALK&&si==1&&!off0(p)&&!TALK.g2){TALK.seen=1;talkPose(j,g,1);return}pose(j,[0,0],[0,0],[-.2,.05],[-1.2,-.1]);j.head.rotation.x=o.sad?.35:.1}
else{const k=wi++;g.visible=!night||act;const oj=OJ[Math.floor(k/2)];if(oj&&!sick){const L=OUTL[oj.lot],sl=slk(S,oj),[px,pz]=lw(L,4.4,5.1),[bx2,bz2]=lw(L,k%2?-1.6:.4,4.55),[ix,iz]=lw(L,2.6+(k%2)*.9,5.6),dx=lotDx(L,[px,bx2,ix],[pz,bz2,iz]);walker(o,k,!sl||k%2==0,rainy,px+dx,pz,bx2+dx,bz2,sick,ix+dx,iz,L.f>0?Math.PI:0);return}
const mk=k-OJ.length*2;if(MSL&&mk%2==1&&!sick){walker(o,mk,false,rainy,0,0,0,0,false);return}if(lunch&&act&&!sick){toolShow(j,'');g.rotation.x=0;g.position.set(SITE.x+6+(k%4)*.9,0,SITE.z+11.3-Math.floor(k/4)*1.1);g.rotation.y=Math.PI;pose(j,[-1.5,-1.5],[1.5,1.5],[-.6,-.5],[-1.6+Math.sin(t*2+o.ph)*.3,-.4]);g.position.y=-.45;j.head.rotation.x=.1;j.load.visible=false}else if(act&&!sick&&k%4==1)siteJob(o,k,'b',rainy);else if(act&&!sick&&k%4==3)siteJob(o,k,(k>>2)%2?'h':'s',rainy);else{if(act&&!night)siteProps();walker(o,k,act&&!sick,rainy,SITE.x+[9,6.4,7.7][k%3],SITE.z+7.6,SITE.x-4+(k%6)*1.6,SITE.z+5.85,sick)}}});
if(bossP&&GREET){greetStep(dt)}else if(bossP&&DRV){drvBoss(dt);cmpStep(dt);hsMine(dt)}else if(bossP&&BOSSP&&G.bin===0){const hg=homeG&&homeG.userData.g;if(hg){const p=hg.localToWorld(new T.Vector3(3.4,0,5.1));bossP.g.visible=true;bossP.g.position.set(p.x,gY(p.x,p.z),p.z);bossP.g.rotation.y=homeG.userData.ry+Math.sin(t*.2)*.4;pose(bossP.j,[0,0],[0,0],[0,0],[0,0]);bossP.j.head.rotation.y=Math.sin(t*.35)*.6}else bossP.g.visible=false}else if(bossP&&BOSSP){bossP.g.visible=true;bossP.g.position.set(BOSSP.x,BOSSP.y+SITO,BOSSP.z);bossP.g.rotation.y=0;sitPose(bossP.j,false,0,false);bossP.j.s[1].rotation.x=-.6+Math.sin(t*1.1)*.25;bossP.j.e[1].rotation.x=-1.2;bossP.j.head.rotation.y=Math.sin(t*.3)*.5}
carsTick(dt);const cr=S.projects.some(p=>p.crew>0);crew.forEach((g,i)=>{g.visible=cr;if(cr)walker({g,j:g.userData.j,ph:i*1.9},i,true,rainy,SITE.x-10,SITE.z+6,SITE.x-6.5,SITE.z-1+i*1.3)});
const cu=crane.userData;cu.jib.rotation.y=Math.sin(t*.1)*1.1+.6;cu.trol.position.x=-6-((Math.sin(t*.22)+1)*6);const hy=Math.max(2,36.6-topY-3+Math.sin(t*.35)*1.5);cu.cable.scale.y=hy;cu.cable.position.y=-hy/2;cu.hook.position.y=-hy;cu.load.position.y=-hy+1;cu.load.visible=act;
mixer.userData.d.rotation.x=t*1.2;
WXK=wk;rain.visible=wet>.05;if(rain.visible){rain.material.opacity=.7*wet;rain.position.set(C.t.x,0,C.t.z);const a=rain.geometry.attributes.position;for(let i=0;i<a.count;i+=2){let y=a.getY(i)-30*dt;if(y<0)y+=45;a.setY(i,y);a.setY(i+1,y+.75)}a.needsUpdate=true}
WXO.dust.visible=WXO.puff.visible=dust>.03;if(dust>.03){WXO.dust.material.opacity=.75*dust;WXO.puff.material.opacity=.3*dust;for(const o of[WXO.dust,WXO.puff]){o.position.set(Math.round(C.t.x),0,Math.round(C.t.z));const a=o.geometry.attributes.position,sp=o===WXO.dust?14:6;for(let i=0;i<a.count;i++){let x=a.getX(i)+sp*dt*(1+(i%5)*.15);if(x>70)x-=140;a.setX(i,x);if(o===WXO.dust){let y=a.getY(i)+Math.sin(t*2+i)*dt*1.5;a.setY(i,(y+22)%22)}}a.needsUpdate=true}}
WXO.pud.visible=wet>.08;WXO.pm.opacity=Math.min(.75,wet*.8);
}
env(dt,WXK);LXA.forEach(f=>f(dt));
const fa=flag.geometry.attributes.position,fb=flag.userData.b;for(let i=0;i<fa.count;i++){const x=fb[i*3];fa.setZ(i,Math.sin(x*2.6-t*5)*.12*(x+1.2)/2.4)}fa.needsUpdate=true;flag.geometry.computeVertexNormals();
PEDS.forEach(q=>{const nx=q.x+q.v*dt*3;if(carIn(nx,q.z,.35)||(DRV&&DRV.m=='walk'&&Math.hypot(DRV.x-nx,DRV.z-q.z)<.9)){q.wt=(q.wt||0)+dt;if(q.wt>5){q.v=-q.v;q.wt=0}q.g.position.set(q.x,.2,q.z);return}q.wt=0;q.x+=q.v*dt;if(q.x>75)q.x=-75;if(q.x<-75)q.x=75;q.g.position.set(q.x,.2,q.z);q.g.rotation.y=q.v>0?Math.PI/2:-Math.PI/2;const s1=Math.sin(t*6+q.ph),c1=Math.cos(t*6+q.ph);pose(q.j,[s1*.4,-s1*.4],[Math.max(0,-c1)*.6,Math.max(0,c1)*.6],[-s1*.3,s1*.3],[-.2,-.2])});
fwStep(dt);
cars.forEach(c=>{const s=Math.sign(c.v),cz=c.g.position.z,ob=(x,z,len)=>{const d=(x-c.x)*s;return Math.abs(z-cz)<2.3&&d>0&&d<len};let tg=c.v,by=0;
if(c.hold>0){c.hold-=dt;tg=0}else{if(DRV&&BCG&&ob(BCG.position.x,BCG.position.z,8.5)){tg=0;by=1}else if(DRV&&DRV.m=='walk'&&(ob(DRV.x,DRV.z,7)||(Math.abs(DRV.z-cz)<1.5&&Math.abs(DRV.x-c.x)<2.9))){tg=0;by=1}else for(const o of cars)if(o!==c&&Math.sign(o.v)==s&&ob(o.x,o.g.position.z,7.5)){tg=0;break}}
c.wt=by&&Math.abs(c.cv)<.3?c.wt+dt:0;if(c.wt>9){c.x=-s*780;c.wt=0;c.cv=c.v}
c.cv+=(tg-c.cv)*Math.min(1,dt*(tg?1.2:4.5));c.x+=c.cv*dt;if(c.x>1000)c.x=-1000;if(c.x<-1000)c.x=1000;c.g.position.x=c.x});
const tk=truck.userData;if(tk.st){truck.visible=true;if(tk.st==1){tk.x+=dt*14;if(tk.x>=WH.x-2){tk.x=WH.x-2;tk.st=2;tk.wait=2.6}}else if(tk.st==2){tk.wait-=dt;if(tk.wait<1.3)tk.bed.visible=false;if(tk.wait<=0)tk.st=3}else{tk.x+=dt*18;if(tk.x>90){tk.st=0;truck.visible=false}}truck.position.x=tk.x}
hqG.traverse(o=>{if(o.userData.blink)o.visible=Math.sin(t*3)>0});
aliveAll();fxRender()}
function slk(S,p){const v=p.vis!=null?p.vis:(p.st!=null?p.st:S.day);return S.day-v>3}
function ldShow(j,ty,carry,walking){if(!j.ld){j.load.visible=carry;return}j.ld.b.visible=carry&&ty==0;j.ld.c.visible=carry&&ty==1;j.ld.w.visible=ty==2&&walking!==null;j.ld.wb.visible=carry&&ty==2}
/* v100 site jobs: b = bricklayer at the wall (trowel + brick placed), s = shoveller at the sand/cement pile, h = kneeling hammerer; tools in the right hand */
const TLG={};function tlGeo(){if(TLG.ok)return TLG;TLG.ok=1;const wd=mat('#8a5a30',{roughness:.7}),st=mat('#9aa1a7',{metalness:.85,roughness:.35}),dk=mat('#2b2d30',{roughness:.6}),br=mat('#b8643a',{roughness:.95});
const mk=(f)=>{const g=new T.Group();f(g);g.traverse(m=>{if(m.isMesh)m.castShadow=CS});return g};
TLG.b=()=>mk(g=>{const h=cy(g,.012,.014,.12,wd,0,0,.05,6);h.rotation.x=Math.PI/2;const sh=new T.Shape();sh.moveTo(-.055,0);sh.lineTo(.055,0);sh.lineTo(0,.16);sh.lineTo(-.055,0);const bl=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:'#b9c0c6',metalness:.85,roughness:.3,side:T.DoubleSide}));bl.rotation.x=-Math.PI/2+.25;bl.position.set(0,-.03,.1);g.add(bl)});
TLG.s=()=>mk(g=>{const h=cy(g,.014,.014,1.05,wd,0,0,0,6);h.rotation.x=Math.PI/2;h.position.z=.1;bx(g,.16,.012,.2,st,0,-.02,.68).rotation.x=.25;bx(g,.12,.03,.03,dk,0,0,-.43)});
TLG.h=()=>mk(g=>{const h=cy(g,.012,.014,.3,wd,0,0,.1,6);h.rotation.x=Math.PI/2;bx(g,.05,.12,.04,dk,0,0,.26)});
TLG.br=br;return TLG}
function toolShow(j,k){if(!j.tl){if(!k)return;j.tl={};}for(const n in j.tl)j.tl[n].visible=n===k;if(k&&!j.tl[k]){const T2=tlGeo(),g=T2[k]();g.position.set(0,-.33,.02);j.e[0].add(g);j.tl[k]=g}
if(k=='b'&&!j.tl.brk){const b=bx(j.e[1],.2,.065,.1,tlGeo().br,0,-.36,.05);j.tl.brk=b}if(j.tl.brk)j.tl.brk.visible=k=='b'}
function siteProps(){if(TLG.props)return;const g=grp(scene,SITE.x,0,SITE.z);g.userData.nosol=1;TLG.props=g;const pal=mat('#8a6a45',{roughness:.9}),bag=mat('#e2ddcf',{roughness:.95}),bs=mat('#2c5a8a'),bm=new T.MeshStandardMaterial({map:rep(TX2.brickY,.5,.3),roughness:.9});
bx(g,1.2,.12,1.0,pal,6.4,.06,9);for(let r=0;r<5;r++)for(let c=0;c<2;c++){const b=rb(g,.55,.15,.38,.05,bag,6.4+(c-.5)*.58,.2+r*.15,9+(r%2?.18:-.18));b.rotation.y=r%2?.05:-.04;bx(g,.22,.06,.005,bs,6.4+(c-.5)*.58,.2+r*.15,9+(r%2?.18:-.18)-.2)}
for(let i=0;i<6;i++){const x=-4+i*1.6,h=.18+(i%3)*.08;bx(g,.55,h,.32,bm,x,h/2,5.3);if(i%2)rb(g,.5,.14,.34,.05,bag,x,h+.08,5.3)}}
function siteJob(o,k,kind,rainy){const g=o.g,j=o.j;ldShow(j,0,false,false);toolShow(j,kind);const sp=rainy?.5:1;g.rotation.x=0;j.s[0].rotation.z=j.s[1].rotation.z=0;
if(kind=='b'){const x=SITE.x-3.2+((k>>2)%4)*1.7,z=SITE.z+4.85;g.position.set(x,0,z);g.rotation.y=Math.PI;const c=((t*sp+o.ph)%2.6)/2.6;g.rotation.x=.12;
const sw=Math.sin(c*Math.PI*4)*.35;pose(j,[.1,.1],[.18,.18],[-1.05+Math.max(0,Math.sin(c*Math.PI*2))*.25,c<.5?-.9:-1.25+(c-.5)*.5],[-.55,c<.5?-.95:-.35]);j.s[0].rotation.z=sw*.5;j.head.rotation.x=.45;j.head.rotation.y=sw*.15;if(j.tl.brk)j.tl.brk.visible=c<.72;return}
if(kind=='s'){if(!TLG.sand){const sg=grp(scene,SITE.x+2,0,SITE.z+9.8);const sm=new T.Mesh(new T.ConeGeometry(1.1,.85,28,3,true),mat('#b98d55',{roughness:1}));sm.position.y=.42;sm.scale.z=.8;sg.add(sm);const cm=new T.Mesh(new T.ConeGeometry(.6,.5,12,1,true),mat('#a9a9a4',{roughness:1}));cm.position.set(-1.5,.25,.2);sg.add(cm);sg.userData.nosol=1;TLG.sand=sg}TLG.sand.visible=true;const x=SITE.x+3.25,z=SITE.z+9.6+((k>>3)%2)*.8;g.position.set(x,0,z);const c=((t*sp*.9+o.ph)%2.2)/2.2;let lean,sh,el,ry=-.6;
if(c<.4){const e=c/.4;lean=.15+.45*e;sh=-.55-.25*e;el=-.25}else if(c<.6){lean=.6-.4*((c-.4)/.2);sh=-.8-.5*((c-.4)/.2);el=-.4}else if(c<.75){const e=(c-.6)/.15;lean=.2;sh=-1.3-.3*e;el=-.4+.2*e;ry=-.6+.9*e}else{lean=.2-.05*((c-.75)/.25);sh=-1.6+1.05*((c-.75)/.25);el=-.2;ry=.3-.9*((c-.75)/.25)}
g.rotation.y=-Math.PI/2+ry*.6;g.rotation.x=lean;pose(j,[-lean*.6,-lean*.4],[lean*.9,lean*.6],[sh,sh+.25],[el,el-.5]);j.s[1].rotation.z=-.35;j.head.rotation.x=.2;return}
const x=SITE.x-3.6+((k>>3)%3)*2.4,z=SITE.z+4.7;g.position.set(x,-.34,z);g.rotation.y=Math.PI;const hm=Math.max(0,Math.sin((t*sp+o.ph)*7));pose(j,[-1.15,-1.3],[1.9,2.05],[-1.5+hm*.9,-.7],[-1.2+hm*.6,-.6]);j.head.rotation.x=.55}
/* v151 (owner: «افحص اللعبة كاملة… الاختراقات»; audit found workers standing INSIDE the bulldozer on the municipal street job): the machines/pipes/piles of an outside job are measured once per redraw (L.obw, world boxes) and the workers' three spots (pile, work, rest) slide sideways together until neither the spots nor the walk between them touch a machine */
function lotDx(L,xs,zs){if(!L.g)return 0;if(L.obk!==L.key){L.obk=L.key;L.obw=[];L.g.updateMatrixWorld(true);const B=new T.Box3();for(const c of L.g.children){if(c.isSprite)continue;B.setFromObject(c);if(B.isEmpty()||B.max.y<.45)continue;const w=B.max.x-B.min.x,d=B.max.z-B.min.z;if(w>6||d>6)continue;L.obw.push([B.min.x-.4,B.max.x+.4,B.min.z-.4,B.max.z+.4])}}
let dx=0;const hit=b=>{for(let i=0;i<xs.length;i++){const x=xs[i]+dx,z=zs[i];if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return true}for(let n=1;n<10;n++){const f=n/10,x=xs[0]+(xs[1]-xs[0])*f+dx,z=zs[0]+(zs[1]-zs[0])*f;if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return true}return false};
for(let it=0;it<6;it++){let moved=false;for(const b of L.obw)if(hit(b)){const l=b[0]-.05-(Math.max(...xs)+dx),r=b[1]+.05-(Math.min(...xs)+dx);dx+=Math.abs(l)<Math.abs(r)?l:r;moved=true}if(!moved)break}return dx}
function walker(o,i,on,rainy,px,pz,bx_,bz,sick,ix,iz,ify){o.g.rotation.x=0;o.g.rotation.z=0;o.j.head.rotation.z=0;toolShow(o.j,'');const g=o.g,j=o.j;if(j.dress)j.dress.visible=true;
if(!on){if(ix!=null)g.position.set(ix,gY(ix,iz),iz);else g.position.set(SITE.x-7+(i%6)*1.1,0,SITE.z+11.5-Math.floor(i/6)*1.2);g.rotation.y=ify||0;const w=Math.sin(t*1.3+o.ph);pose(j,[0,0],[0,0],[sick?.05:w*.05,sick?.05:-.6],[-.1,sick?-.1:-1.7]);j.head.rotation.x=sick?.4:.05;j.head.rotation.y=sick?0:w*.4;ldShow(j,0,false,false);return}
/* v142 (owner: «شلون يشيلون طابوق وإسمنت… واقعي أكثر»): pick at the pile (bend, load comes up), carry (slower, leaning, bag on the shoulder), put the load down on the stack by the building, stand, walk back */
const sp=rainy?.4:1,cyc=10,u=((t*sp+o.ph*1.3)%cyc+cyc)%cyc,ty=i%3,L=j.ld;let x,z,face,carry=false,mode='walk',f=0;
if(u<3.4){const k=u/3.4;x=px+(bx_-px)*k;z=pz+(bz-pz)*k;face=Math.atan2(bx_-px,bz-pz);carry=true}
else if(u<5.6){x=bx_;z=bz;face=Math.PI;mode='lay';f=(u-3.4)/2.2}
else if(u<8){const k=(u-5.6)/2.4;x=bx_+(px-bx_)*k;z=bz+(pz-bz)*k;face=Math.atan2(px-bx_,pz-bz)}
else{x=px;z=pz;face=0;mode='pick';f=(u-8)/2}
const sm=v=>v*v*(3-2*v),ben=mode=='lay'?(f<.35?sm(f/.35):f<.5?1:f<.75?1-sm((f-.5)/.25):0):mode=='pick'?(f<.4?sm(f/.4):f<.5?1:f<.8?1-sm((f-.5)/.3):0):0;
const has=mode=='walk'?carry:mode=='lay'?f<(ty==1?.38:.45):mode=='pick'?f>.45:false;
if(mode=='pick'&&f>.8)face=Math.atan2(bx_-px,bz-pz)*sm((f-.8)/.2);
g.position.set(x,ix!=null?gY(x,z):0,z);g.rotation.y=face;ldShow(j,ty,has,ty==2?1:mode=='walk'?1:null);j.head.rotation.x=0;j.head.rotation.y=0;if(L){L.b.position.y=L.b.userData.y0||1.02;L.w.rotation.x=0;L.wb.visible=ty==2&&has}
if(mode=='walk'){const fr=carry?6:7,s=Math.sin(t*fr*sp+o.ph),c=Math.cos(t*fr*sp+o.ph),y0=g.position.y;
if(ty==2&&L){pose(j,[s*.32,-s*.32],[Math.max(0,-c)*.55,Math.max(0,c)*.55],[-.45,-.45],[-.12,-.12]);g.rotation.x=carry?.12:.04}
else if(carry&&ty==1&&L){pose(j,[s*.34,-s*.34],[.08+Math.max(0,-c)*.6,.08+Math.max(0,c)*.6],[-s*.3,-2.75],[-.25,-1.35]);g.rotation.x=.08;g.rotation.z=.05;j.head.rotation.z=-.15}
else if(carry){pose(j,[s*.34,-s*.34],[.08+Math.max(0,-c)*.6,.08+Math.max(0,c)*.6],[-.8,-.8],[-1.0,-1.0]);g.rotation.x=-.06;j.head.rotation.x=.12}
else{pose(j,[s*.42,-s*.42],[Math.max(0,-c)*.7,Math.max(0,c)*.7],[-s*.35,s*.35],[-.25,-.25]);j.head.rotation.y=Math.sin(t*.6+o.ph)*.25}
g.position.y=y0+Math.abs(c)*(carry?.035:.025)}
else{/* bend at the knees and hips: lay = put it down, pick = lift it up */
const kn=ben*1.25,hp=-ben*.95;g.rotation.x=ben*.38;g.position.y+=-ben*.2;j.head.rotation.x=.25+ben*.2;
if(ty==2&&L){pose(j,[hp*.5,hp*.5],[kn*.4,kn*.4],[-.45-ben*.2,-.45-ben*.2],[-.12,-.12]);if(mode=='lay'){const tip=f<.2?0:f<.45?sm((f-.2)/.25):f<.7?1-sm((f-.45)/.25):0;L.w.rotation.x=tip*.7;g.rotation.x=.1+tip*.12;L.wb.visible=f<.4}else{g.rotation.x=.05;j.head.rotation.x=.3}}
else if(ty==1&&L&&has){const up=mode=='lay'?1-ben:1-ben*.4;pose(j,[hp,hp],[kn,kn],[-ben*.8,-2.75*up-1.1*(1-up)],[-.3,-1.35*up-.4*(1-up)])}
else{pose(j,[hp,hp],[kn,kn],[-.8-ben*.55,-.8-ben*.55],[-1.0+ben*.75,-1.0+ben*.75]);if(L&&has)L.b.position.y=(L.b.userData.y0||1.02)-ben*.42}
if(ben<.02){if(mode=='lay'&&!has){const w=Math.sin(t*2+o.ph);pose(j,[0,0],[.05,.05],[-.15,w>.6?-2.4:-.2],[-.3,w>.6?-1.9:-.3]);j.head.rotation.x=w>.6?-.15:.2;g.rotation.x=0}else if(mode=='pick'&&has&&ty!=2){g.rotation.x=0}}}}

/* ---- day / sunset / night cycle ---- */
const HQM={},CITYM=[],NF=[],LXN=[],LXA=[];let HQD={Wd:12,D:4.2,ry:4,F:1,tr:0},SKYM=null,stars,clouds=[],hqL,tod=.12,wet=0,NFv=0;
const sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const CC={dust:new T.Color('#b88a55'),dustH:new T.Color('#c9a06a'),heat:new T.Color('#f3ead6'),heatT:new T.Color('#9cbcd8'),mist:new T.Color('#d7dce1'),nTop:new T.Color('#122140'),nHor:new T.Color('#2a3a5a'),dusk:new T.Color('#eea46a'),sunD:new T.Color('#fff0d8'),sunS:new T.Color('#ff9a52'),moon:new T.Color('#9fb4d8'),hD:new T.Color('#dfe9f2'),hN:new T.Color('#465a82'),cW:new T.Color('#ffffff'),cN:new T.Color('#2b3346'),cS:new T.Color('#ffc59a')};
const _c=new T.Color(),_v=new T.Vector3(),MOONP=new T.Vector3(-40,95,45);
function glowTex(r,g,b){return ctex(128,128,(x,w,h)=>{const gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,`rgba(${r},${g},${b},1)`);gr.addColorStop(.4,`rgba(${r},${g},${b},.45)`);gr.addColorStop(1,`rgba(${r},${g},${b},0)`);x.fillStyle=gr;x.fillRect(0,0,w,h)})}
function nightInit(){
/* stars */const n=900,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,e=.08+rnd()*1.4;p[i*3]=Math.cos(a)*Math.cos(e)*800;p[i*3+1]=Math.sin(e)*800;p[i*3+2]=Math.sin(a)*Math.cos(e)*800}
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(p,3));stars=new T.Points(sg,new T.PointsMaterial({color:'#ffffff',size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));scene.add(stars);
/* clouds */const ct=ctex(256,128,(g,w,h)=>{for(let i=0;i<14;i++){const x=40+rnd()*176,y=50+rnd()*40,r=20+rnd()*34,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}});
for(let i=0;i<16;i++){const s=new T.Sprite(new T.SpriteMaterial({map:ct,transparent:true,opacity:.85,fog:false,depthWrite:false}));const a=rnd()*Math.PI*2,r=320+rnd()*320;s.position.set(Math.cos(a)*r,110+rnd()*90,Math.sin(a)*r);s.scale.set(150+rnd()*120,60+rnd()*40,1);s.userData.v=2+rnd()*3;scene.add(s);clouds.push(s)}
/* street-lamp light pools */const pt=glowTex(255,214,150),pm=new T.MeshBasicMaterial({map:pt,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
for(let x=-70;x<=70;x+=16){const m=new T.Mesh(new T.PlaneGeometry(11,11),pm);m.rotation.x=-Math.PI/2;m.position.set(x,.07,22.4);scene.add(m)}
const lh=mat('#d8d8d0',{emissive:'#fff2c8',emissiveIntensity:.25}),hl=mat('#fff8e0',{emissive:'#fff1c0',emissiveIntensity:.4}),tl=mat('#8a1010',{emissive:'#600',emissiveIntensity:.4});
const beam=glowTex(255,240,200),bm=new T.SpriteMaterial({map:beam,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
cars.forEach(c=>{const s=new T.Sprite(bm);s.scale.set(3,3,1);s.position.set(2.8,.75,0);c.g.add(s)});
hqL=new T.PointLight('#ffd9a0',0,45,1.5);scene.add(hqL);
NF.push(f=>{LAMPM.forEach(m=>m.emissiveIntensity=.25+f*2);HWM.forEach(m=>m.emissiveIntensity=f*1.4);lh.emissiveIntensity=.15+f*2;pm.opacity=f*.9;hl.emissiveIntensity=.4+f*1.6;tl.emissiveIntensity=.4+f*1.5;bm.opacity=f*.8;
if(HQM.lamp)HQM.lamp.emissiveIntensity=.6+f*.8;if(HQM.inn){HQM.inn.emissive.set('#ffe2b0');HQM.inn.emissiveIntensity=f*.1}if(HQM.floor){HQM.floor.emissive.set('#ffd9a0');HQM.floor.emissiveIntensity=f*.07}
CITYM.forEach(m=>m.emissiveIntensity=f*1.5);TWLM.forEach(m=>m.emissiveIntensity=f*(m.userData.k||1.5));if(SKYM)SKYM.emissiveIntensity=f*1.4;hqL.intensity=f*.55;hqL.position.set(HQ.x,HQD.ry*.5+2,HQ.z+HQD.D/2+9);stars.material.opacity=f})}
function env(dt,wk){const rainy=wk=='r';tod=api.T!=null?api.T:(tod+dt/360)%1;const tv=VMODE=='d'?.2:VMODE=='n'?.75:tod;let el,az;if(tv<.5){const a=tv/.5*Math.PI;el=Math.sin(a);az=Math.cos(a)}else{const a=(tv-.5)/.5*Math.PI;el=-Math.sin(a)*.5;az=-Math.cos(a)}
wet+=((rainy?1:0)-wet)*Math.min(1,dt*1.5);const day=sst(-.06,.22,el),nf=1-day,dusk=tv<.5?Math.max(0,1-Math.abs(el-.05)/.2):0;NFv=nf;
const u=sky.material.uniforms;u.top.value.copy(CC.nTop).lerp(SKY.top,day).lerp(SKY.rtop,wet*day);u.hor.value.copy(CC.nHor).lerp(SKY.hor,day).lerp(CC.dusk,dusk*.7*(1-wet)).lerp(SKY.rhor,wet*day*.9);
_v.set(az*.85,Math.max(el,.03),.5).normalize();u.sun.value.copy(_v);u.sk.value=day*(1-wet);scene.fog.color.copy(u.hor.value);scene.fog.near=140+C.r*.6;scene.fog.far=scene.fog.near+780;
const sunI=1.9*sst(0,.18,el)*(1-.7*wet),moonI=.42*nf*(1-.5*wet);_v.multiplyScalar(110);sun.position.copy(_v).lerp(MOONP,nf);{/* v159: the shadow box shrinks with the camera distance (sharper shadows close up) and follows the view */const hs=Math.max(26,Math.min(75,Math.ceil(C.r/8)*8)),fx=hs<75||Math.abs(C.t.x)>60||C.t.z<-70||C.t.z>80?Math.round(C.t.x/4)*4:0,fz=fx||hs<75?Math.round(C.t.z/4)*4:0;sun.position.x+=fx;sun.position.z+=fz;sun.target.position.set(fx,0,fz);sun.target.updateMatrixWorld();const sc=sun.shadow.camera;if(sc.right!==hs){sc.left=-hs;sc.right=hs;sc.top=hs*.94;sc.bottom=-hs*.94;sc.updateProjectionMatrix()}}
sun.color.copy(CC.sunD).lerp(CC.sunS,dusk).lerp(CC.moon,nf);sun.intensity=sunI+moonI;
hemi.intensity=.17+.26*day+.17*nf-wet*.15*day;hemi.color.copy(CC.hN).lerp(CC.hD,day);R.toneMappingExposure=.74+nf*.13;
_c.copy(CC.cN).lerp(CC.cW,day).lerp(CC.cS,dusk*.8);clouds.forEach(s=>{s.material.color.copy(_c);s.material.opacity=.85*(1-.4*nf)+wet*.15;s.position.x+=s.userData.v*dt;if(s.position.x>700)s.position.x=-700});
const kq=Math.min(1,dt*.6);dust+=((wk=='d'?1:0)-dust)*kq;heat+=((wk=='h'?1:0)-heat)*kq;frost+=((wk=='f'?sst(.3,.08,tod):0)-frost)*kq;
if(dust>.01){const dc=CC.dust;u.top.value.lerp(dc,.85*dust);u.hor.value.lerp(CC.dustH,.9*dust);u.sk.value*=1-.9*dust;scene.fog.color.copy(u.hor.value).multiplyScalar(1-.55*nf);scene.fog.near=scene.fog.near*(1-dust)+5*dust;scene.fog.far=scene.fog.far*(1-dust)+85*dust;sun.intensity*=1-.65*dust;hemi.color.lerp(CC.dustH,.6*dust);clouds.forEach(s=>s.material.opacity*=1-dust)}
if(heat>.01){u.hor.value.lerp(CC.heat,.55*heat*day);u.top.value.lerp(CC.heatT,.35*heat*day);scene.fog.color.copy(u.hor.value);scene.fog.far=scene.fog.far*(1-.45*heat*day);sun.intensity*=1+.15*heat;R.toneMappingExposure+=.08*heat*day}
if(frost>.01){u.hor.value.lerp(CC.mist,.7*frost);scene.fog.color.copy(u.hor.value);scene.fog.near=scene.fog.near*(1-frost)+12*frost;scene.fog.far=scene.fog.far*(1-frost)+170*frost;sun.intensity*=1-.35*frost}
if(rainy&&wet>.7&&FLASH===0&&Math.random()<dt*.07){FLASH=1;if(api.onThunder)setTimeout(api.onThunder,600+Math.random()*1500)}if(FLASH>0){hemi.intensity+=FLASH*2.2;FLASH=Math.max(0,FLASH-dt*5);if(FLASH>0&&FLASH<.5&&Math.random()<.04)FLASH=.9}
NF.forEach(f=>f(nf));LXN.forEach(f=>f(nf))}



/* ---- v8: Iraqi street details: power poles with sagging wires, neighbourhood generator, AC units ---- */
function sagWire(p,a,b,s,m){const c=new T.QuadraticBezierCurve3(a,new T.Vector3((a.x+b.x)/2,Math.min(a.y,b.y)-s,(a.z+b.z)/2),b);mesh(p,new T.TubeGeometry(c,14,.018,4),m,0,0,0).castShadow=false}
function iraqX(){const G2=grp(scene),pm=mat('#6d6a63',{roughness:.95}),wm=mat('#151515',{roughness:.6});const P=[];
for(let x=-104;x<=104;x+=26){const z=32.6,g=grp(G2,x,0,z);cy(g,.13,.2,9.5,pm,0,4.75,0,8);bx(g,2.6,.14,.14,pm,0,8.9,0);bx(g,1.8,.12,.12,pm,0,7.9,0);
for(const dx of[-1.15,-.4,.4,1.15])cy(g,.05,.05,.18,mat('#e8e6dc'),dx,9.05,0,6);if((x/26|0)%2==0){const tf=grp(g,0,6.6,-.35);cy(tf,.32,.32,1,'#8c9096',0,0,0,12);bx(tf,.7,.1,.7,'#5a5e63',0,.55,0)}
if((x/26|0)%3==0)for(let i=0;i<3;i++){const b=bx(g,.12,.2+i*.05,.05,mat(['#d8c9a3','#c4a95a','#9a9fa5'][i]),-.25+i*.18,3.2-i*.4,.2)}P.push({x,z})}
for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];for(const [dx,y,s] of[[-1.15,9.05,.7],[-.4,9.05,.8],[.4,9.05,.75],[1.15,9.05,.9],[-.8,7.95,1.2],[.8,7.95,1.05]])sagWire(G2,new T.Vector3(a.x+dx,y,a.z),new T.Vector3(b.x+dx,y,b.z),s,wm)}
for(let i=0;i<P.length;i+=2){const a=P[i];for(const k of[0,1])sagWire(G2,new T.Vector3(a.x+(k?.6:-.6),7.9,a.z),new T.Vector3(a.x+(k?3:-4),2.6,19.6),.6+k*.4,wm)}
/* neighbourhood generator (مولدة) outside the wall */
const gn=grp(G2,52,0,8);gn.rotation.y=-Math.PI/2;const gm=mat('#e1b13a',{roughness:.5,metalness:.3});bx(gn,6,.25,2.6,mat('#8b8a85'),0,.12,0);rb(gn,5.2,2.3,2.2,.08,gm,0,1.4,0);
for(let i=0;i<9;i++)bx(gn,.06,1.2,2.24,mat('#2a2a2a'),-2.2+i*.3,1.6,0);bx(gn,1.2,.08,2.26,mat('#1f3e6e'),1.8,2.2,0);cy(gn,.14,.14,1.4,mat('#3b3b3b',{metalness:.7,roughness:.4}),-1.9,3.2,.5,10);
bx(gn,.9,1.6,.5,mat('#c9c9c4'),3.2,.95,1.2);for(let i=0;i<6;i++)sagWire(G2,new T.Vector3(52-1.2+i*.05,1.8,8-3.3),new T.Vector3(52+(i-3)*2,8,32.6),1.2+i*.2,wm);
const fuel=grp(gn,-3.6,0,1);for(let i=0;i<3;i++)cy(fuel,.3,.3,.9,mat(['#2c5a8a','#3d6e3a','#2c5a8a'][i],{roughness:.6}),i*.65,.45,0,14);
setPick(gn,{t:'gen'});scene.userData.gen=gn}
function hqAC(Wd,D,F,base,tr){const am=mat('#ecece8',{roughness:.6}),dm=mat('#55595e');for(let f=0;f<F;f++){const y=base+f*FH+1.4;for(const s of[-1,1]){if(s<0&&f==0)continue;const g=grp(hqG,s*(Wd/2+.32),y,-D/2+1.6+((f%2)?1.2:0));rb(g,.36,.6,.85,.04,am,0,0,0);cy(g,.24,.24,.04,dm,s*.18,.02,0,16).rotation.z=Math.PI/2;bx(g,.3,.05,.5,dm,-s*.2,-.34,0)}}}
/* ---- the manager's car at the company door: grows with the level ---- */
const BCAR=[{l:1,n:TL('سيارة صالون قديمة','Old sedan')},{l:3,n:TL('سيارة صالون حديثة','Modern sedan')},{l:6,n:TL('سيارة دفع رباعي','4x4 SUV')},{l:10,n:TL('سيارة صالون فخمة سوداء','Black luxury sedan')},{l:15,n:TL('جيب كبير فخم','Big luxury jeep')},{l:20,n:TL('موكب المدير: سيارتا جيب سوداوان',"Boss's convoy: two black jeeps")}];
const bcTier=L=>BCAR.reduce((a,c,i)=>L>=c.l?i:a,0);
function suv(p,c,x,z,ry,o={}){const g=vehicle(c,'u',o);g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(o.s||1);p.add(g);return g}
/* v135: staff cars leave with their owners after work; boss car goes home with the boss at night */
function offP(p){return p.f?(tod>.4167||tod<.0833):p.ns?false:(tod>.75||tod<.0833)}
function carsTick(dt){CTK-=dt;if(CTK>0)return;CTK=1;const S=G;if(!S||!S.staff)return;let ch=0;
const off=S.staff.filter(p=>p.role!='wrk'),pres=p=>!(p.sick>0)&&!offP(p);
const set=(g,v)=>{if(g&&g.visible!==v){g.visible=v;ch=1}};
STC.forEach((g,i)=>{const o=off[i];set(g,o?pres(o):i==STC.length-1)});
let free=0;LOTC.forEach((g,i)=>{const o=off[STC.length+i];if(o)set(g,pres(o));else set(g,free++<2)});
if(BCG&&homeG&&homeG.userData.g&&!DRV&&!(BCG.userData.an)){const h=S.bin===0&&!S.job;if(h!==BHM){BHM=h;if(h){const p=homeG.userData.g.localToWorld(new T.Vector3(-2.6,0,9.7));BCG.position.set(p.x,gY(p.x,p.z),p.z);BCG.rotation.y=homeG.userData.ry}else{const q=BCG.userData.home;BCG.position.set(q[0],gY(q[0],q[1]),q[1]);BCG.rotation.y=q[2]}ch=1}}
if(ch){SOL=null;GRD=null}}
function bossCar(S){if(S.job)return;const i=bcTier(S.lvl||1),x=HQ.x-HQD.Wd/4,z=HQ.z+Math.max(HQD.D/2,S.bb?(DP[S.bb.n]+1.4)/2+.4:0)+3.4;let g;
if(i==0){g=car('#a9a294',x,z,0,'car',{pm:{roughness:.42,metalness:.35}});g.scale.set(.95,.97,.97)}
else if(i==1){g=car('#c4c9ce',x,z,0)}
else if(i==2)g=suv(scene,'#7c8288',x,z,0);
else if(i==3){g=car('#0e1012',x,z,0,'car',{pm:{roughness:.12,metalness:.75},chr:1});g.scale.set(1.06,1,1.04)}
else if(i==4)g=suv(scene,'#eeeee9',x,z,0,{s:1.08,chr:1,rail:1});
else{g=suv(scene,'#0c0d0f',x,z,0,{s:1.1,chr:1,rail:1});const e=suv(scene,'#0c0d0f',x-6.2,z,0,{s:1.1,chr:1});lxG.add(e);e.position.y=gY(x-6.2,z);setPick(e,{t:'car'})}
try{cockpit(g)}catch(e){console.warn('cockpit',e)}lxG.add(g);setPick(g,{t:'car'});BCG=g;BHM=null;BCG.userData.home=[x,z,0];GRD=null;g.position.y=gY(x,z);if(DRV&&DRV.m=='car'){g.position.set(DRV.x,0,DRV.z);g.rotation.y=DRV.ry}}
/* ---- scenery that grows with the company level ---- */
const SCN=EN?{2:'Company car park (grows every level)',4:'An excavator working at the site',6:'A dump truck moving soil',8:'Guard booth and gate',10:'A fountain in front of the company',12:'A second crane at the site',14:'A billboard with your company name',16:'Solar panels and night lights on the building',18:'A company helicopter',20:'Searchlights at night'}:{2:'ساحة سيارات الشركة (تكبر كل مستوى)',4:'حفّارة تعمل في الموقع',6:'قلّابة تنقل التراب',8:'كشك حراسة وبوابة',10:'نافورة أمام الشركة',12:'رافعة ثانية في الموقع',14:'لوحة إعلانات باسم شركتك',16:'ألواح شمسية وإضاءة ليلية للبناية',18:'طائرة مروحية للشركة',20:'أضواء كاشفة في الليل'};
let lxG=null;
function animCrane(c,ph,topY_){const j=c.getObjectByName('jib'),tr=c.getObjectByName('trol'),ca=c.getObjectByName('cable'),hk=c.getObjectByName('hook'),ld=c.getObjectByName('load');
const hy=Math.max(2,36.6-topY_-3+Math.sin(t*.35+ph)*1.5);j.rotation.y=Math.sin(t*.1+ph)*1.1+.6+ph;tr.position.x=-6-((Math.sin(t*.22+ph)+1)*6);ca.scale.y=hy;ca.position.y=-hy/2;hk.position.y=-hy;ld.position.y=-hy+1}
function lvlX(S){const L=S.job?1:(S.lvl||1),U=S.job?{}:(S.up||{}),key=[L,S.bld||0,S.name,JSON.stringify(U),!!S.job].join('|');if(K.lx===key)return;K.lx=key;if(!lxG)lxG=grp(scene);clear(lxG);BCG=null;LXN.length=0;LXA.length=0;
const y=mat('#e0a21a',{roughness:.45}),dk=mat('#232628',{roughness:.7}),gls=mat('#1d262d',{roughness:.08,metalness:.9}),wh=mat('#ecebe6',{roughness:.5});
if(L>=2||U.fl){const pad=bx(lxG,22,.1,13,new T.MeshStandardMaterial({map:rep(TX2.conc,7,4),roughness:.95}),34,.05,-21);pad.castShadow=false;
const n=Math.min(10,Math.max(Math.floor(L/2)+1,(U.fl||0)*2)),C=['#f2f2f0','#e8e8e6','#2c2f33','#f2f2f0','#c9c9c4'];GRD=null;LOTC.length=0;for(let i=0;i<n;i++){const g=car(C[i%5],25.5+(i%5)*3.6,-24+Math.floor(i/5)*6,Math.PI/2,i%3==2?'car':'pick');lxG.add(g);LOTC.push(g);g.position.y=gY(g.position.x,g.position.z)}}
if(L>=4||U.eq>=1){const g=mkDz(lxG,SITE.x+2,SITE.z+11.2,Math.PI/2);LXA.push(()=>{g.userData.up.rotation.y=.12+Math.sin(t*.35)*.7})}
if(L>=6||U.fl>=2){const g=mkTk(lxG,-30,15.6,0);const st={x:-30,v:5,w:0};LXA.push(dt=>{if(st.w>0){st.w-=dt;if(st.w<=0)st.v=-st.v;return}st.x+=st.v*dt;if(st.x>-3&&st.v>0){st.x=-3;st.w=2}if(st.x<-38&&st.v<0){st.x=-38;st.w=4}g.position.x=st.x;g.rotation.y=st.v>0?0:Math.PI})}
if(L>=8||U.sc>=1){const b=grp(lxG,HQ.x+8,0,17.6);rb(b,2.3,2.7,2.3,.06,wh,0,1.35,0);bx(b,2.34,.8,2.34,gls,0,1.9,0);bx(b,2.8,.18,2.8,dk,0,2.8,0);
const st=ctex(128,16,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#c9302c':'#f4f4f2';g.fillRect(i*16,0,16,16)}});const arm=grp(lxG,HQ.x+5.6,1,19.6);cy(lxG,.15,.18,1.1,dk,HQ.x+5.6,.55,19.6,12);bx(arm,10.8,.13,.13,new T.MeshStandardMaterial({map:st,roughness:.5}),-5.4,0,0);
arm.userData.nosol=1;arm.userData.o=0;/* v157 (owner: «العمود ما ينفتح للسيارة… والسيارة تخترق»): the arm opens when the boss (on foot or in his car) or the company pickup comes near, and closes only when nobody is near */
LXA.push(()=>{let near=false;if(DRV){const bx2=DRV.m=='car'&&BCG?BCG.position.x:DRV.x,bz2=DRV.m=='car'&&BCG?BCG.position.z:DRV.z;near=Math.hypot(bx2-(HQ.x+5.6),bz2-19.6)<16}if(TRIP)near=true;const o2=arm.userData;o2.o+=((near?1:0)-o2.o)*Math.min(1,.06);arm.rotation.z=-1.35*o2.o})}
if(L>=10){const g=grp(lxG,HQ.x,0,15),stn=mat('#d4cbb8',{roughness:.8});cy(g,3,3.1,.55,stn,0,.27,0,40);mesh(g,new T.CylinderGeometry(2.75,2.75,.05,40),mat('#4f88a3',{roughness:.05,metalness:.3}),0,.5,0);cy(g,.35,.45,1.5,stn,0,.9,0,20);cy(g,1.1,.55,.3,stn,0,1.7,0,24);
const n=220,P=new Float32Array(n*3),ph=[];for(let i=0;i<n;i++)ph.push([rnd(),rnd()*Math.PI*2]);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(P,3));
g.add(new T.Points(pg,new T.PointsMaterial({color:'#e8f4ff',size:.11,transparent:true,opacity:.85})));LXA.push(()=>{for(let i=0;i<n;i++){const u=(t*.7+ph[i][0])%1,r=.25+u*2.2;P[i*3]=Math.cos(ph[i][1])*r;P[i*3+1]=1.85+u*2.6-u*u*3.9;P[i*3+2]=Math.sin(ph[i][1])*r}pg.attributes.position.needsUpdate=true})}
if(L>=12||U.eq>=3){const c2=crane.clone();c2.position.set(SITE.x-10,0,SITE.z+1);c2.traverse(o=>o.userData={...o.userData});lxG.add(c2);LXA.push(()=>{animCrane(c2,2.1,topY);const ld=c2.getObjectByName('load');ld.visible=G&&G.projects.length>0})}
if(L>=14){const g=grp(lxG,-2,0,17.4);for(const x of[-3.6,3.6])cy(g,.14,.18,6.6,dk,x,3.3,-.2,12);bx(g,10.4,3.6,.25,dk,0,6.3,-.25);
const bt=ctex(1024,360,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#1b2a3a');gr.addColorStop(1,'#0e1720');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle='#e3c475';x.fillRect(0,h-26,w,26);x.direction=DIR;x.textAlign='center';x.fillStyle='#fff';
let s=110;x.font=`800 ${s}px Cairo, Tahoma`;const nm=S.name||TL('شركة المقاولات','Contracting Company');while(x.measureText(nm).width>w-60&&s>40){s-=6;x.font=`800 ${s}px Cairo, Tahoma`}x.fillText(nm,w/2,135);x.font='600 54px Cairo, Tahoma';x.fillStyle='#e3c475';x.fillText(TL('مقاولات عامة · بناء · طرق · جسور','General Contracting · Building · Roads · Bridges'),w/2,250)});
const bm=new T.MeshStandardMaterial({map:bt,emissive:'#ffffff',emissiveMap:bt,emissiveIntensity:.2,roughness:.5});const p=new T.Mesh(new T.PlaneGeometry(10,3.4),bm);p.position.set(0,6.3,-.1);g.add(p);LXN.push(f=>bm.emissiveIntensity=.2+f*.45)}
if(L>=16){const pm=mat('#1f3354',{roughness:.2,metalness:.6});for(const sgn of[-1,1])for(let z=-6;z<=4;z+=1.4)for(let i=0;i<2;i++){const x=sgn*(1.6+i*2.3),yy=6.66+(3.55-Math.abs(x))*Math.tan(.18);const pn=bx(lxG,2,.06,1.2,pm,WH.x+x,yy+.06,WH.z+z);pn.rotation.z=-sgn*.18}
const led=mat('#9fe8ff',{emissive:'#9fe8ff',emissiveIntensity:.2});const {Wd,D,ry}=HQD,bH=ry+1.3;CS=false;for(const sx of[-1,1])for(const sz of[-1,1])bx(lxG,.12,bH,.12,led,HQ.x+sx*(Wd/2+.22),bH/2,HQ.z+sz*(D/2+.22));
for(const sz of[-1,1])bx(lxG,Wd+.5,.12,.12,led,HQ.x,bH,HQ.z+sz*(D/2+.22));for(const sx of[-1,1])bx(lxG,.12,.12,D+.5,led,HQ.x+sx*(Wd/2+.22),bH,HQ.z);CS=true;LXN.push(f=>led.emissiveIntensity=.2+f*1.2)}
if(L>=18){const h=grp(lxG),bd=mat('#1e2328',{roughness:.3,metalness:.45});rb(h,3.3,1.6,1.6,.55,bd,0,0,0);rb(h,1.2,1.1,1.45,.4,gls,1.3,.15,0);bx(h,4.2,.28,.28,bd,-3.5,.25,0);bx(h,.8,1.1,.1,bd,-5.4,.7,0);
for(const z of[-.7,.7]){bx(h,3.4,.07,.07,dk,0,-1.05,z);for(const x of[-.8,.8])bx(h,.06,.5,.06,dk,x,-.8,z)}const ro=grp(h,0,1,0);cy(h,.12,.12,.25,dk,0,.88,0,8);bx(ro,10,.04,.32,dk,0,0,0);bx(ro,.32,.04,10,dk,0,0,0);
const tr=grp(h,-5.4,.9,.12);bx(tr,.05,1.6,.12,dk,0,0,0);let a=0;LXA.push(dt=>{a+=dt*.22;const r=30,yy=HQD.ry+20+Math.sin(t*.5)*1.5;h.position.set(HQ.x+Math.cos(a)*r,yy,HQ.z+Math.sin(a)*r);h.rotation.y=-(a+Math.PI/2);h.rotation.x=.08;ro.rotation.y+=dt*28;tr.rotation.z+=dt*40})}
if(L>=20){const {Wd,D,ry}=HQD,cg=new T.ConeGeometry(5,80,24,1,true);cg.rotateX(Math.PI);cg.translate(0,40,0);const cm=new T.MeshBasicMaterial({color:'#fff3cf',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
const bs=[-1,1].map(s=>{const g=grp(lxG,HQ.x+s*(Wd/2-1),ry+1,HQ.z-D/2+1);const m=new T.Mesh(cg,cm);m.castShadow=false;g.add(m);cy(g,.45,.55,.6,dk,0,0,0,14);return g});
LXA.push(()=>bs.forEach((g,i)=>{g.rotation.z=Math.sin(t*.4+i*2)*.45;g.rotation.x=Math.cos(t*.33+i)*.3}));LXN.push(f=>cm.opacity=f*.13)}
bossCar(S);LXN.forEach(f=>f(NFv))}

/* ---- environment light for reflections ---- */
function envMap(){const es=new T.Scene();es.add(mkSky());const gnd=new T.Mesh(new T.PlaneGeometry(2000,2000),new T.MeshBasicMaterial({color:'#9c8f72'}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-5;es.add(gnd);
const pm=new T.PMREMGenerator(R);const tx=pm.fromScene(es,.03).texture;pm.dispose();return tx}


/* ---- v8: post-processing (ambient occlusion, bloom, film grade) + relief maps ---- */
let HLM=null,LAMPM=[],SMALL=false,FT=[],PRL=0,FXC=null,FXS=null,FXB=null,FXO=null,FXA=null;
let MOBAO=false,FXRP=null;function aoOff(){if(FXS&&FXS.enabled){FXS.enabled=false;if(FXRP)FXRP.enabled=true}}
function fxInit(small){if(!T.EffectComposer||!T.UnrealBloomPass||!R.capabilities.isWebGL2)return;try{
const sz=R.getDrawingBufferSize(new T.Vector2());const rt=new T.WebGLRenderTarget(sz.x,sz.y,{type:(R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float'))?T.HalfFloatType:T.UnsignedByteType,samples:4});
FXC=new T.EffectComposer(R,rt);const mob=small||matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);/* v160 (owner: «الصور تعرضهن اجمل من الحقيقة» → «إي، جرّبها»): the depth shading (SSAO) now also runs on phones at «عالي», cheaper there (16 samples, AO at half resolution), and switches itself off if the phone gets slow (before any sharpness drop) *//* v164 (owner phone screenshots: «كل فترة ترجع الشاشة هيج», screen-aligned stripes over everything): phone GPUs run SSAO with low precision → stripes; it came and went because adapt() switched it off when slow. SSAO is desktop-only again. */const useAO=!!T.SSAOPass&&!mob;MOBAO=useAO&&mob;FXRP=new T.RenderPass(scene,cam);FXRP.enabled=!useAO;FXC.addPass(FXRP);
if(useAO){FXS=new T.SSAOPass(scene,cam,sz.x,sz.y);FXS.beautyRenderTarget.dispose();FXS.beautyRenderTarget=new T.WebGLRenderTarget(sz.x,sz.y,{type:T.HalfFloatType,samples:4});FXS.kernelRadius=2.6;FXS.minDistance=.00005;FXS.maxDistance=.004;FXS.output=0;if(MOBAO){const m=FXS.ssaoMaterial;FXS.kernelSize=16;FXS.generateSampleKernel();m.defines.KERNEL_SIZE=16;m.uniforms.kernel.value=FXS.kernel;const ss=FXS.setSize.bind(FXS);FXS.setSize=function(w,h){ss(w,h);const hw=Math.max(1,Math.round(w/2)),hh=Math.max(1,Math.round(h/2));this.normalRenderTarget.setSize(hw,hh);this.ssaoRenderTarget.setSize(hw,hh);this.blurRenderTarget.setSize(hw,hh);this.ssaoMaterial.uniforms.resolution.value.set(hw,hh);this.blurMaterial.uniforms.resolution.value.set(hw,hh)};FXS.setSize(sz.x,sz.y)}{const m=FXS.ssaoMaterial;m.fragmentShader=m.fragmentShader.replace('vec3( 1.0 - occlusion )','vec3( pow( 1.0 - occlusion, 3.0 ) )');m.needsUpdate=true}
FXS.overrideVisibility=function(){const s=this.scene,c=this._visibilityCache;s.traverse(o=>{c.set(o,o.visible);if(o.isPoints||o.isLine||o.isSprite||(o.material&&(o.material.transparent||o.material.isShaderMaterial)))o.visible=false})};FXC.addPass(FXS)}
FXB=new T.UnrealBloomPass(new T.Vector2(sz.x/2,sz.y/2),.32,.55,.9);FXC.addPass(FXB);
FXO=new T.ShaderPass({uniforms:{tDiffuse:{value:null},exp:{value:1},vig:{value:.34},sat:{value:.9},px:{value:new T.Vector2(1/sz.x,1/sz.y)},shp:{value:.9}},
vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D tDiffuse;uniform float exp,vig,sat,shp;uniform vec2 px;varying vec2 vUv;
vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=exp/.6;return clamp(O*fit(I*c),0.,1.);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
void main(){/* v161 (owner: «حلوة دقة بس… بيها لمعة»): the v159 sharpen worked on HDR light before tone mapping → glossy bright halos. Now it sharpens the final brightness only (luma), after tone mapping, and the change per pixel is capped → crisp without shine */vec3 c0=texture2D(tDiffuse,vUv).rgb;const vec3 LW=vec3(.2126,.7152,.0722);float lb=dot(aces(texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb),LW)+dot(aces(texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb),LW)+dot(aces(texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb),LW)+dot(aces(texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb),LW);vec3 c=aces(c0);float shd=clamp((dot(c,LW)-lb*.25)*shp,-.035,.025);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=srgb(c);
/* v154 (owner: «ألوان اللعبة مو واقعية أبد»): natural Iraqi daylight — less saturation and contrast, a warm dusty air tint and lifted shadows (dust haze), instead of the punchy game look */c=(c-.5)*1.02+.5;c=mix(c,c*vec3(1.03,1.0,.94)+vec3(.035,.03,.02),.5);c+=vec3(shd);vec2 d=vUv-.5;c*=1.-vig*dot(d,d)*1.6;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`});FXC.addPass(FXO);
if(false){FXA=new T.ShaderPass(T.FXAAShader);FXC.addPass(FXA)}
}catch(e){console.warn('fx off',e);FXC=null}}
function fxSize(w,h){if(!FXC)return;const pr=R.getPixelRatio();if(FXC.setPixelRatio)FXC.setPixelRatio(pr);FXC.setSize(w,h);if(FXO)FXO.uniforms.px.value.set(1/(w*pr),1/(h*pr));if(FXA)FXA.material.uniforms.resolution.value.set(1/(w*pr),1/(h*pr))}
/* v158 (owner: «بيها تعليقة والدقة محلوى»): every person carried the 16k-triangle scanned head (+hair) even 300 m away, and the shadow map was redrawn every frame (≈16k draw calls, 4.9M triangles a frame). Far heads switch to a clustered low version (same texture/UVs, ~10× fewer triangles; invisible at that distance) and the shadow map is redrawn every 2nd frame. Sharpness is untouched. */
function lowGeo(g,cell){const p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal,ix=g.index?g.index.array:null;const key=new Map(),rep=new Int32Array(p.count),keep=[];for(let v=0;v<p.count;v++){const k=Math.round(p.getX(v)/cell)+'_'+Math.round(p.getY(v)/cell)+'_'+Math.round(p.getZ(v)/cell);let r=key.get(k);if(r===undefined){r=keep.length;key.set(k,r);keep.push(v)}rep[v]=r}
const P=new Float32Array(keep.length*3),U=new Float32Array(keep.length*2),Nn=new Float32Array(keep.length*3);keep.forEach((v,i)=>{P[i*3]=p.getX(v);P[i*3+1]=p.getY(v);P[i*3+2]=p.getZ(v);if(uv){U[i*2]=uv.getX(v);U[i*2+1]=uv.getY(v)}if(n){Nn[i*3]=n.getX(v);Nn[i*3+1]=n.getY(v);Nn[i*3+2]=n.getZ(v)}});
const I=[],src=ix||[...Array(p.count).keys()],seen=new Set();for(let i=0;i<src.length;i+=3){const a=rep[src[i]],b=rep[src[i+1]],c=rep[src[i+2]];if(a===b||b===c||a===c)continue;const t=a<b?(b<c?a+','+b+','+c:a<c?a+','+c+','+b:c+','+a+','+b):(a<c?b+','+a+','+c:b<c?b+','+c+','+a:c+','+b+','+a);if(seen.has(t))continue;seen.add(t);I.push(a,b,c)}
const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));if(uv)o.setAttribute('uv',new T.BufferAttribute(U,2));if(n)o.setAttribute('normal',new T.BufferAttribute(Nn,3));o.setIndex(I);o.computeBoundingSphere();o.shared=true;return o}
const LOD={t:0,on:1,d:22,g:new Map()};const _lv=new T.Vector3();let FRN=0;
function lowOf(g){let l=LOD.g.get(g);if(l===undefined){l=null;try{g.computeBoundingBox();const b=g.boundingBox,sz=Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z);l=lowGeo(g,sz/38)}catch(e){}LOD.g.set(g,l)}return l}
function lodUp(){const now=performance.now();if(now-LOD.t<200)return;LOD.t=now;if(!HEAD.geo)return;const cp=cam.position,d2=LOD.d*LOD.d;for(let i=0;i<ALLJ.length;i++){const j=ALLJ[i];if(!j||!j.scan||!j.head)continue;j.head.getWorldPosition(_lv);const far=LOD.on&&_lv.distanceToSquared(cp)>d2;if(far===!!j.lodF)continue;j.lodF=far;const m=j.scan;if(!m.userData.hi)m.userData.hi=m.geometry;const lo=lowOf(m.userData.hi);m.geometry=far&&lo?lo:m.userData.hi;const h=j.scanH;if(h){if(!h.userData.hi)h.userData.hi=h.geometry;const lh=lowOf(h.userData.hi);h.geometry=far&&lh?lh:h.userData.hi}}}
/* v158: tiny parts (handles, mirrors, keyboards, cups, bolts…) far from the camera are a few pixels but each one is a draw call in every pass → they leave the render layer (layer 1) when farther than SMC.k × their radius. `visible` is NOT touched (game logic/collisions use it); people are never culled. */
const SMC={k:520,on:1,t:0,lt:0,L:[]};const _sv=new T.Vector3();
function smcList(){const L=[];(function w(o,pp){if(o.userData&&o.userData.j)pp=1;if(o.isMesh&&!pp&&!o.isInstancedMesh&&o.frustumCulled!==false&&o.geometry){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;if(bs&&bs.radius<.6)L.push(o)}else if(o.isMesh&&o.layers.mask===2)o.layers.set(0);const c=o.children;for(let i=0;i<c.length;i++)w(c[i],pp)})(scene,0);SMC.L=L}
function smcUp(){const now=performance.now();if(now-SMC.t<220)return;SMC.t=now;if(now-SMC.lt>1500){SMC.lt=now;smcList()}const cp=cam.position,L=SMC.L,k=SMC.on?SMC.k:1e9;for(let i=0;i<L.length;i++){const o=L[i],bs=o.geometry.boundingSphere;if(!bs)continue;_sv.copy(bs.center).applyMatrix4(o.matrixWorld);const e=o.matrixWorld.elements,sc=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10])),lim=bs.radius*sc*k;const d2=_sv.distanceToSquared(cp),far=d2>lim*lim;const m=far?2:1;if(o.layers.mask!==m)o.layers.mask=m;if(o.userData.cs0===undefined)o.userData.cs0=o.castShadow;if(o.userData.cs0){const cs=d2<lim*lim*.16;if(o.castShadow!==cs)o.castShadow=cs}}}
function fxRender(){lodUp();smcUp();if(R.shadowMap.enabled){R.shadowMap.autoUpdate=false;if((FRN++&1)===0)R.shadowMap.needsUpdate=true}if(!FXC){R.render(scene,cam);return}const nf=NFv||0;FXO.uniforms.exp.value=R.toneMappingExposure*.84;if(FXB){FXB.strength=.1+nf*.28;FXB.threshold=nf>.3?.8:.95}FXC.render()}
/* relief: a normal map made from each texture's own brightness, shared per image */
const NMC=new Map();
function nmapOf(tx,k){const img=tx.image;if(!img||!img.getContext)return null;let n=NMC.get(img);if(!n){const w=img.width,h=img.height,s=img.getContext('2d').getImageData(0,0,w,h).data,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),o=g.createImageData(w,h),d=o.data,L=(x,y)=>{x=(x+w)%w;y=(y+h)%h;const i=(y*w+x)*4;return(s[i]*.3+s[i+1]*.59+s[i+2]*.11)/255};
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(L(x+1,y)-L(x-1,y))*k,dy=(L(x,y+1)-L(x,y-1))*k,l=1/Math.hypot(dx,dy,1),i=(y*w+x)*4;d[i]=(-dx*l*.5+.5)*255;d[i+1]=(dy*l*.5+.5)*255;d[i+2]=(l*.5+.5)*255;d[i+3]=255}
g.putImageData(o,0,0);n=new T.CanvasTexture(c);n.wrapS=n.wrapT=T.RepeatWrapping;n.anisotropy=16;NMC.set(img,n)}const x=n.clone();x.needsUpdate=true;x.wrapS=tx.wrapS;x.wrapT=tx.wrapT;x.repeat.copy(tx.repeat);x.offset.copy(tx.offset);return x}
/* v141 (owner: «ألوان المدينة غير جميلة، اجعلها أكثر واقعية»): the big ground hides the 10 m texture grid (a 2nd sample at another scale + world-space noise) and gets natural patches: pale dusty earth, darker damp soil, dry grey-green scrub. Shader only, no extra draw calls. */
function gndMat(m){m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvGW=(modelMatrix*vec4(transformed,1.0)).xyz;');
sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGW;\nfloat gH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(gH(i),gH(i+vec2(1,0)),f.x),mix(gH(i+vec2(0,1)),gH(i+vec2(1,1)),f.x),f.y);}\nfloat gF(vec2 p){return gN(p)*.5+gN(p*2.03+5.1)*.3+gN(p*4.1+9.7)*.2;}').replace('#include <map_fragment>',`
vec2 wp=vGW.xz;vec3 c1=texture2D(map,vUv).rgb,c2=texture2D(map,wp*.0237+vec2(.31,.77)).rgb,c3=texture2D(map,vec2(wp.y,-wp.x)*.0071).rgb;
vec3 c=(c1*.45+c2*.35+c3*.2);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.78);
float n1=gF(wp*.006),n2=gF(wp*.021+3.3),n3=gF(wp*.09+7.7),n4=gN(wp*.55);
c*=mix(vec3(1.07,1.03,.96),vec3(.90,.89,.88),smoothstep(.35,.7,n1));
c=mix(c,c*vec3(.70,.66,.60),smoothstep(.52,.74,n2)*.85);
float sc=smoothstep(.56,.72,n3)*(.5+.5*n4);c=mix(c,vec3(.16,.17,.09),sc*.62);
c*=.93+.14*n4;diffuseColor.rgb*=c*1.12;`)};m.customProgramCacheKey=()=>'gnd141';return m}
const NMK=new Map();function relief(root){root.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||!m.isMeshStandardMaterial||!m.map||m.normalMap||m.transparent||m.emissiveMap||m.__nm)return;m.__nm=1;const k=NMK.get(m.map.image);if(k===undefined)return;const n=nmapOf(m.map,k);if(n){m.normalMap=n;m.normalScale.set(1,1);m.needsUpdate=true}})})}
/* ---- public ---- */
/* v47 الرسوم حسب قوة الموبايل (طلب الشيخ: «الأجهزة البسيطة والمتوسطة تلعب»): 0 خفيف، 1 متوسط، 2 عالي. اختيار اللاعب muq-q (a تلقائي)، ونزول تلقائي محفوظ muq-qa */
let QL=2,QSET='a',QAUTO=2;
function qAuto(R){let sc=0;const hc=navigator.hardwareConcurrency||4,dm=navigator.deviceMemory||4,mob=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
sc+=hc>=8?2:hc>=6?1:0;sc+=dm>=6?2:dm>=4?1:0;let g='';try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');g=x?String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)):''}catch(e){}
if(/Mali-(4|T[67])|Mali-G(31|51|52)|Adreno \(TM\) ?[3-5]\d\d|Adreno[^0-9]*[3-5]\d\d|PowerVR|SGX|Vivante|SwiftShader|llvmpipe/i.test(g))sc-=2;
if(/Adreno[^0-9]*(6[4-9]|7)\d\d|Apple|Mali-G(7[6-9]|7\d\d|9\d\d)|Immortalis|Xclipse|NVIDIA|GeForce|Radeon/i.test(g))sc+=1;
if(!mob)sc+=1;let t=sc>=4?2:sc>=2?1:0;return t}
api.qInfo=()=>({set:QSET,auto:QAUTO,cur:QL});
api.init=el=>{try{let lo=false;try{const q=localStorage.getItem('muq-q');lo=q==='0'||(!q||q==='a')&&((navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||4)<=4)}catch(e){}
R=new T.WebGLRenderer({antialias:!lo,powerPreference:'high-performance'});if(!R.getContext())throw 0}catch(e){return false}
try{QSET=localStorage.getItem('muq-q')||'a'}catch(e){}QAUTO=qAuto(R);QL=QSET==='a'?QAUTO:Math.max(0,Math.min(2,+QSET||0));
const small=(el.clientWidth||400)<700;/* v154 (owner: «الدقة ضعيفة حتى لو اخترنا أعلى دقة… موبايلاتنا حديثة»): «عالي» = the phone's FULL screen sharpness (up to 3×, was capped at 2×) and medium 2× (was 1.5×) */R.setPixelRatio(QL==2?Math.min(3,devicePixelRatio||1):QL==1?Math.min(2,devicePixelRatio||1):1);SMALL=small;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.shadowMap.enabled=QL>0;R.shadowMap.type=QL==2?T.PCFSoftShadowMap:T.PCFShadowMap;
el.appendChild(R.domElement);R.domElement.style.touchAction='none';
scene=new T.Scene();cam=new T.PerspectiveCamera(35,1,.3,2000);scene.fog=new T.Fog(SKY.hor.clone(),90,520);
hemi=new T.HemisphereLight('#dfe9f2','#8a7a5c',.6);scene.add(hemi);
sun=new T.DirectionalLight('#fff0d8',2.4);sun.position.set(45,70,55);scene.add(sun.target);sun.castShadow=true;sun.castShadow=QL>0;const ms=QL==2?4096:QL==1?2048:1024;sun.shadow.mapSize.set(ms,ms);const sc=sun.shadow.camera;sc.left=-75;sc.right=75;sc.top=70;sc.bottom=-70;sc.near=10;sc.far=220;sun.shadow.bias=-.0003;sun.shadow.normalBias=.02;scene.add(sun);
textures();sky=mkSky();scene.add(sky);try{scene.environment=envMap()}catch(e){}pGeo();world();nightInit();iraqX();hood();garage();town(null);headLoad();[TX2.ground,TX2.pave,TX2.conc,TX2.brickY,TX2.road,TX2.lawn].forEach((x,i)=>x&&NMK.set(x.image,[2.2,3,2.5,4.5,1.6,1.5][i]));Object.keys(TX2).forEach(k=>/^f\d/.test(k)&&NMK.set(TX2[k].image,2.6));relief(scene);if(QL>0)fxInit(small);controls(R.domElement);
const fit=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h,false);R.domElement.style.width='100%';R.domElement.style.height='100%';cam.aspect=w/h;cam.fov=w<h?48:35;cam.updateProjectionMatrix();fxSize(w,h)};
new ResizeObserver(fit).observe(el);fit();
if(small){Object.assign(PRESET.all,{t:[0,3,-4],r:125,th:.95,ph:1.08});PRESET.wh.th=.6;PRESET.site.th=.9;PRESET.site.r=56}
C.t.set(...PRESET.all.t);C.r=PRESET.all.r;C.th=PRESET.all.th;C.ph=PRESET.all.ph;
api.ok=true;requestAnimationFrame(animate);return true};
/* v109 (owner: «نفس الشارع بالمدينة من أجول أشوف شركاتهم… وحدة بعد عني 100 متر، وحدة ألكيها من أطلع أجول»): district companies are real buildings spread along the main road,
   nearest first (south side by the compound, then both sides further out, then the north row by the garage). Slot = [x, z, front: 1 faces +z (south side) / -1 faces -z (north side)] */
let rivG=null,RIVK='',RWM=null;const RVOB=[];const RVS=[[74,8,1],[-80,8,1],[102,8,1],[-108,8,1],[130,8,1],[-136,8,1],[160,8,1],[-166,8,1],[192,8,1],[-198,8,1],[226,8,1],[-232,8,1],[142,48,-1],[168,48,-1],[194,48,-1],[220,48,-1],[246,48,-1]],
RVC=['#c9b79c','#9fb3c8','#d4c6a8','#b8c9b0','#d8b4a0','#a9a9b8','#cfc19a','#b0c4c4'],RSG=[['#1d4f8a','#fff'],['#1d6b3a','#fff'],['#8a1d1d','#fff'],['#f1c40f','#1b1f22'],['#2b2f33','#f1d27a'],['#5a3d6b','#fff']];
function rivB(x,i){const [sx,sz,fr]=RVS[i],g=grp(rivG,sx,0,sz);g.userData.rvi=i;g.rotation.y=fr>0?0:Math.PI;const tr=Math.max(0,Math.min(5,x.bl|0)),j=!!x.j;
const F=Math.max(1,Math.min(FL[tr],1+Math.floor((x.l||1)/3))),Wd=Math.min(BW[tr],15),D=tr?8:5,FH2=3.4,base=.3,H=base+F*FH2;
const PW=Wd+7,PD=D+9,pz=-1;
/* yard + wall with a gate toward the road */
const pv=bx(g,PW,.16,PD,new T.MeshStandardMaterial({map:rep(TX2.pave,PW/3,PD/3),roughness:.9}),0,.08,pz);pv.castShadow=false;
const wl=new T.MeshStandardMaterial({map:rep(TX2.conc,2,1),color:'#e6dccb',roughness:.95}),wh=1.7;
const seg=(w,x0,z0,rot)=>{for(let k=0;k<Math.ceil(w/10);k++){const ww=Math.min(10,w-k*10),c=-w/2+k*10+ww/2;rot?bx(g,.25,wh,ww,wl,x0,wh/2,z0+c):bx(g,ww,wh,.25,wl,x0+c,wh/2,z0)}};
seg(PW,0,pz-PD/2,0);seg(PD,-PW/2,pz,1);seg(PD,PW/2,pz,1);const gw=5,sideW=(PW-gw)/2;seg(sideW,-PW/2+sideW/2,pz+PD/2,0);seg(sideW,PW/2-sideW/2,pz+PD/2,0);
[-gw/2,gw/2].forEach(q=>bx(g,.5,2.3,.5,mat('#cbbd9f',{roughness:.8}),q,1.15,pz+PD/2));
if(j){const gm=mat('#4a4f55',{metalness:.6,roughness:.5});bx(g,gw,1.9,.08,gm,0,1.05,pz+PD/2);bx(g,.5,.4,.2,mat('#c9a11f',{metalness:.8,roughness:.3}),0,1.1,pz+PD/2+.1)}
/* the building */
const fm=TX2['f'+tr],glassy=tr>=3,fo={roughness:glassy?.15:.85,metalness:glassy?.55:0,color:glassy?'#ffffff':RVC[i%8]},bz=pz-PD/2+D/2+1.2;
const fac=new T.MeshStandardMaterial(Object.assign({map:rep(fm,Wd/3,F)},fo)),facS=new T.MeshStandardMaterial(Object.assign({map:rep(fm,D/3,F)},fo)),roof=mat('#8d8a84',{roughness:.95});
{const cz=sz+fr*bz;RVOB.push([sx-Wd/2-.2,sx+Wd/2+.2,cz-D/2-.2,cz+D/2+.2])}const b=sh(new T.Mesh(new T.BoxGeometry(Wd,H-base,D),[facS,facS,roof,roof,fac,fac]));b.position.set(0,base+(H-base)/2,bz);g.add(b);
const trim=mat(TRIM[tr],{roughness:.7});for(let f=0;f<=F;f++)bx(g,Wd+.25,.22,D+.25,trim,0,base+f*FH2,bz);
bx(g,Wd+.3,.6,.25,trim,0,H+.3,bz+D/2);bx(g,Wd+.3,.6,.25,trim,0,H+.3,bz-D/2);bx(g,.25,.6,D,trim,-Wd/2,H+.3,bz);bx(g,.25,.6,D,trim,Wd/2,H+.3,bz);
if(!RWM){RWM=mat('#22303a',{roughness:.08,metalness:.85,emissive:'#5a4526',emissiveIntensity:.25});LAMPM.push(RWM)}
const dk=mat('#1a2026',{roughness:.1,metalness:.8}),mul=mat(tr>=4?'#3a3128':'#3b4147',{metalness:.6,roughness:.4});
for(let f=0;f<F;f++){const y=base+f*FH2+FH2/2+.15;if(glassy){const gl=bx(g,Wd-.6,FH2-.9,.06,j?dk:RWM,0,y,bz+D/2+.04);gl.castShadow=false;for(let q=-Wd/2+.3;q<=Wd/2;q+=1.6)bx(g,.06,FH2-.9,.1,mul,Math.min(q,Wd/2-.3),y,bz+D/2+.06)}
else for(let q=-Wd/2+1.4;q<Wd/2-1;q+=2.4){if(f==0&&Math.abs(q)<1.6)continue;const w=bx(g,1.3,1.5,.06,j?dk:RWM,q,y,bz+D/2+.04);w.castShadow=false;bx(g,1.5,.1,.2,trim,q,y-.8,bz+D/2+.1)}}
/* door, canopy, steps */
bx(g,2,2.4,.08,j?mat('#3a3d40'):mat(glassy?'#2d3e48':'#6b4a2e',{roughness:.5,metalness:glassy?.6:0}),0,base+1.2,bz+D/2+.05);
bx(g,3.4,.15,1.4,trim,0,base+2.75,bz+D/2+.7);bx(g,3,.46,.9,mat('#bfb6a6',{roughness:.9}),0,.23,bz+D/2+.45);
/* name sign on the front + rooftop */
const nm=((()=>{try{return JSON.parse(x.s||'{}').ttl===Math.floor((Date.now()/864e5+5)/7)-1}catch(e){return false}})()?'👑 ':'')+String(x.n||TL('شركة','Company')).slice(0,40),[sb,sf]=RSG[i%RSG.length],sm=new T.MeshStandardMaterial({map:signTex(nm,j?'#3a3d40':sb,j?'#d0d0d0':sf),roughness:.5,emissive:'#ffffff',emissiveIntensity:.08});
const sgn=new T.Mesh(new T.PlaneGeometry(Math.min(Wd-1,9),Math.min(Wd-1,9)*180/1024),sm);sgn.position.set(0,base+(F>1?FH2+.1:FH2-.25),bz+D/2+.14);g.add(sgn);
const rs=grp(g,0,H+.6,bz-D/2+1.2);[-2.6,2.6].forEach(q=>cy(rs,.06,.06,1.6,'#5b6167',q,.8,0,6));const rb2=new T.Mesh(new T.PlaneGeometry(6,6*180/1024),sm);rb2.position.set(0,1.9,0);rs.add(rb2);
/* Iraqi roof: water tanks + AC units */
for(let k=0;k<Math.min(3,1+(tr>>1));k++)cy(g,.55,.55,1.1,mat(k%2?'#e8e8e4':'#2f6fa5',{roughness:.6}),-Wd/2+1.2+k*1.4,H+.55,bz-D/2+1.1,14);
for(let q=-Wd/2+1.5;q<Wd/2-1;q+=3.5)bx(g,.9,.6,.35,mat('#e9e9e5',{roughness:.6}),q,base+FH2*.6,bz-D/2-.2);
/* manager's car in the yard (none if bankrupt) */
if(!j){const cc=['#f2f2f0','#1b1d22','#8a8f94','#6e1f2a'][i%4];const v=car(cc,0,0,0,tr>=2?'car':'pick');scene.remove(v);v.position.set(PW/2-3,0,pz+PD/2-3.2);v.rotation.y=Math.PI;g.add(v)}
palms2r(g,[[PW/2-1.4,pz-PD/2+1.4,6]]);
/* floating labels: seen from far while driving */
const s1=spr(`🏢 ${nm}`,{h:1.1});s1.position.set(0,H+3.4,bz);g.add(s1);
const s2=spr(j?TL('⛔ مغلقة — أفلست','⛔ Closed — bankrupt'):TL(`${x.sx=='f'?'المديرة':'المدير'} ${x.b||''} · مستوى ${x.l||1}`,`Boss ${x.b||''} · Level ${x.l||1}`),{h:.7});s2.position.set(0,H+2.3,bz);g.add(s2);
g.traverse(o=>{if(o.isMesh)o.receiveShadow=true})}
function palms2r(g,l){g.updateMatrixWorld(true);const before=scene.children.length;palms(l.map(([x,z,h])=>{const v=new T.Vector3(x,0,z).applyMatrix4(g.matrixWorld);return [v.x,v.z,h]}));scene.children.splice(before).forEach(o=>rivG.add(o))}
/* v147 (owner: «طلعت ما لقيت أي شركات»): real district companies come only when other players live in the same district; the street is never empty — free slots get local rival companies (computer-run, stable per district, levels around the player's) */
const AIN=[['شركة الرافدين للمقاولات','Al-Rafidain Contracting','حسين'],['شركة بابل الهندسية','Babylon Engineering','كاظم'],['مجموعة دجلة للإعمار','Tigris Building Group','عباس'],['شركة الفرات الذهبي','Golden Euphrates Co.','جاسم'],['شركة سومر للبناء','Sumer Construction','رعد'],['شركة أور الحديثة','Modern Ur Co.','ستار'],['شركة النخيل للمقاولات','Palm Contracting','فلاح'],['شركة الشط العامة','Shatt General Co.','صباح'],['مكتب الأمانة الهندسي','Al-Amana Engineering','مهدي']],AIO=[-2,1,3,-1,2,0,-3,4,1];
function aiRiv(L){const g=G||{},lv=g.lvl||1,dk=g.loc?[g.loc.p,g.loc.a].join('|'):'x';let h=0;for(const c of dk)h=(h*31+c.charCodeAt(0))>>>0;const used=new Set(L.map(x=>x.n).concat([g.name])),out=[];
for(let i=0;i<AIN.length&&L.length+out.length<9;i++){const a=AIN[(h+i)%AIN.length],nm=TL(a[0],a[1]);if(used.has(nm))continue;const l=Math.max(1,Math.min(50,lv+AIO[(h+i)%AIO.length]));out.push({u:'ai'+((h+i)%AIN.length),n:nm,b:a[2],l,bl:Math.min(5,Math.floor(l/3)),sx:'m',ai:1})}return out}
function rivals(){let L=(window.ON&&ON.dist?ON.dist():[]).slice().sort((a,b)=>String(a.u)<String(b.u)?-1:1).slice(0,RVS.length);if(L.length<9)L=L.concat(aiRiv(L));L=L.slice(0,RVS.length);const k=L.map(x=>[x.u,x.n,x.b,x.l,x.bl,x.sx,x.j?1:0].join(':')).join('|');window.RIVS=L;
const need=()=>{for(let i=PLACES.length-1;i>=0;i--)if(PLACES[i].co)PLACES.splice(i,1);L.forEach((x,i)=>{const [sx,sz,fr]=RVS[i];PLACES.push({n:x.n,i:'🏢',x:sx,z:sz+fr*16,co:1,u:x.u})})};
if(k===RIVK){if(L.length&&!PLACES.some(q=>q.co))need();return}RIVK=k;RVOB.length=0;rivDrop();if(rivG){scene.remove(rivG);clear(rivG)}rivG=grp(scene);need();
L.forEach((x,i)=>{try{rivG.updateMatrixWorld(true);rivB(x,i)}catch(e){console.warn('rivB',e)}});SOL=null;GRD=null}

/* v166 (owner: «هاي مو شركة أخوي… شكل شركتي يختلف، هاي كأنها مكتب»): when my boss (walking or driving) comes within 75 m of a district company, its simple far box is replaced by the REAL company built with the same hq() as mine from its published snapshot (building tier, floors, glass, entrance, sign, tea room, desks), its staff sit at their desks in their clothes, its boss sits at his desk in the clothes he chose, his car is parked in the yard and a wall with a gate surrounds it. Only the nearest company is detailed (no lag); it goes back to the box beyond 110 m. */
const RVF={u:null,g:null,box:null,i:-1,ppl:[],boss:null,snap:null,BP:null,DK:[],chk:0};
function rivSnap(x){let sn=null;const g=window.__G;try{if(x.s)sn=JSON.parse(x.s)}catch(e){}if(!sn&&g&&g.aiSnap)sn=g.aiSnap(x);if(sn&&g&&g.vClean)sn=g.vClean(sn);return sn}
function rivDrop(){if(!RVF.g)return;scene.remove(RVF.g);clear(RVF.g);RVF.ppl.forEach(p=>{const k=ALLJ.indexOf(p.userData.j);if(k>=0)ALLJ.splice(k,1)});if(RVF.box)RVF.box.visible=true;Object.assign(RVF,{u:null,g:null,box:null,i:-1,ppl:[],boss:null,snap:null,BP:null,DK:[]});SOL=null;GRD=null}
function rivFull(x,i){const sn=rivSnap(x);if(!sn)return;const [sx,sz,fr]=RVS[i],g=grp(scene,sx,0,sz);g.rotation.y=fr>0?0:Math.PI;
/* build with hq() into this group without touching my own company */
const sv={hqG,DESKS,BOSSP,HQD,TEAR,hx:HQ.x,hz:HQ.z,lx:K.lx,cs:CS,inn:HQM.inn,lamp:HQM.lamp,floor:HQM.floor};let DK=[],BP=null,hd=null;
try{hqG=grp(g,0,0,0);HQ.x=0;HQ.z=0;hq(Object.assign({},sn,{bb:null,pcBroken:0}));DK=DESKS;BP=BOSSP;hd=HQD}catch(e){console.warn('rivFull',e)}
finally{hqG=sv.hqG;DESKS=sv.DESKS;BOSSP=sv.BOSSP;HQD=sv.HQD;TEAR=sv.TEAR;HQ.x=sv.hx;HQ.z=sv.hz;K.lx=sv.lx;CS=sv.cs;HQM.inn=sv.inn;HQM.lamp=sv.lamp;HQM.floor=sv.floor}
if(!hd){scene.remove(g);return}
/* wall + gate around the yard (the paving of hq() is Wd+8 × D+9 centred at z 2.4) */
const PW=hd.Wd+8,PD=hd.D+9,pz=2.4,wl=new T.MeshStandardMaterial({map:rep(TX2.conc,2,1),color:'#e6dccb',roughness:.95}),wh=1.7,W2=grp(g,0,0,0);
const seg=(w,x0,z0,rot)=>{for(let k=0;k<Math.ceil(w/10);k++){const ww=Math.min(10,w-k*10),c=-w/2+k*10+ww/2;rot?bx(W2,.25,wh,ww,wl,x0,wh/2,z0+c):bx(W2,ww,wh,.25,wl,x0+c,wh/2,z0)}};
const gw=6,sideW=(PW-gw)/2;seg(PW,0,pz-PD/2,0);seg(PD,-PW/2,pz,1);seg(PD,PW/2,pz,1);seg(sideW,-PW/2+sideW/2,pz+PD/2,0);seg(sideW,PW/2-sideW/2,pz+PD/2,0);[-gw/2,gw/2].forEach(q=>bx(W2,.5,2.3,.5,mat('#cbbd9f',{roughness:.8}),q,1.15,pz+PD/2));
/* the boss's car in the yard */
try{const v=vehicle(['#1d1f24','#f1f1ee','#7a7f86','#2b3f63'][(x.l||1)%4],(x.l||1)>=10?'u':'s');v.rotation.y=Math.PI/2;v.position.set(hd.Wd/2+.5,.16,pz+PD/2-3.2);g.add(v)}catch(e){}
/* staff at their desks (engineers + accountants), in their own clothes */
const st=(sn.staff||[]).filter(p=>p.role=='eng'||p.role=='acc'),hr=tod*24+6;let di=0;const ppl=[];
st.forEach(p=>{const d=DK[di++];if(!d)return;const P=person(look(p));P.position.set(d.x,d.y+SITO,d.z);P.rotation.y=d.ry;sitPose(P.userData.j,true,(p.id*1.7)%7,false);P.userData.f=!!p.f;g.add(P);ppl.push(P)});
/* their boss at his desk, in his chosen clothes */
let boss=null;if(BP){const bo=window.bossOpt?bossOpt(sn.look||'s',sn.lk):{};boss=person(Object.assign(bo.fem||sn.sex=='f'?{eye:1,skin:'#d4a988'}:{must:1,beard:1,eye:1,hair:'#1a1410',skin:'#c99a74'},bo,sn.sex=='f'&&!bo.fem?{fem:1,hij:'#2a3242'}:{}));boss.position.set(BP.x,BP.y+SITO,BP.z);sitPose(boss.userData.j,false,0,false);const tg=spr(TL((sn.sex=='f'?'المديرة ':'المدير ')+(sn.boss||x.b||''),'Boss '+(sn.boss||x.b||'')),{h:.42,bg:'rgba(120,92,30,.9)'});tg.position.y=2.15;boss.add(tg);g.add(boss)}
const box=rivG&&rivG.children.find(c=>c.userData&&c.userData.rvi===i);if(box)box.visible=false;
Object.assign(RVF,{u:x.u,g,box,i,ppl,boss,snap:sn,BP,DK,hd,x});rivHours();SOL=null;GRD=null;
/* v167 (audit: the car/boss stood inside the new yard wall when the detailed company appeared around them): the map/go-to point of this company becomes the spot 3 m outside its gate, and a car or boss that is now inside a wall or the yard car is moved out to the nearest free spot */
{const gw=g.localToWorld(new T.Vector3(0,0,pz+PD/2+3));PLACES.forEach(q=>{if(q.co&&q.u===x.u){q.x=gw.x;q.z=gw.z}});unstick()}}
function unstick(){if(!DRV||DRV.an)return;SOL=null;if(DRV.m=='walk'){if(!hitS(DRV.x,DRV.z,.3))return;for(let r=.5;r<14;r+=.5)for(let a=0;a<6.28;a+=.3){const X=DRV.x+Math.cos(a)*r,Z=DRV.z+Math.sin(a)*r;if(!hitS(X,Z,.35)){DRV.x=X;DRV.z=Z;return}}}
else if(DRV.m=='car'&&BCG){const P=BCG.position,ry=BCG.rotation.y,dep=(x,z)=>{const c=Math.cos(ry),s2=Math.sin(ry);let n=0;for(const q of CPT){n+=hitD(x+q[0]*c+q[1]*s2,z-q[0]*s2+q[1]*c,.2,BCG)}return n};if(dep(P.x,P.z)<.05)return;for(let r=1;r<22;r+=1)for(let a=0;a<6.28;a+=.26){const X=P.x+Math.cos(a)*r,Z=P.z+Math.sin(a)*r;if(dep(X,Z)<.01){DRV.x=X;DRV.z=Z;DRV.v=0;P.x=X;P.z=Z;return}}}}
function rivHours(){const off=f=>f?(tod>.4167||tod<.0833):(tod>.75||tod<.0833);RVF.ppl.forEach(P=>P.visible=!off(P.userData.f));if(RVF.boss)RVF.boss.visible=!RVF.away&&!(tod>.708||tod<.0417)}
function rivNear(){if(!rivG)return;const L=window.RIVS||[];let px=null,pz=null;if(DRV){if(DRV.m=='car'&&BCG){px=BCG.position.x;pz=BCG.position.z}else{px=DRV.x;pz=DRV.z}}
if(px==null){if(RVF.g)rivDrop();return}
let bi=-1,bd=1e9;L.forEach((x,i)=>{if(x.j||!RVS[i])return;const d=Math.hypot(RVS[i][0]-px,RVS[i][1]-pz);if(d<bd){bd=d;bi=i}});
if(RVF.g&&(bd>110||RVF.i!==bi&&bd<75)){if(RVF.i!==bi||bd>110)rivDrop()}
if(!RVF.g&&bi>=0&&bd<75)rivFull(L[bi],bi);else if(RVF.g)rivHours()}

/* v166 «الحضور الحي» (owner: «أزور صاحبي وهو يزورني صدق… يشوفني وأشوفه»): players of the same district who are out of their office are shown live in each other's world. Positions inside a company area are sent relative to that company (co + local cx,cz,cr) because every player sees the companies at different street slots; my own compound region is never shown for others (it is THEIR compound there). When two bosses stand still face to face (< 1.7 m) both games play a handshake. */
const LIVE={},MYP={st:0};let LHS=null;
function slotOf(u){const L=window.RIVS||[];const i=L.findIndex(x=>x.u===u);return i>=0&&RVS[i]?{x:RVS[i][0],z:RVS[i][1],r:RVS[i][2]>0?0:Math.PI}:null}
const toLoc=(o,x,z)=>{const c=Math.cos(o.r),s2=Math.sin(o.r),dx=x-o.x,dz=z-o.z;return [dx*c-dz*s2,dx*s2+dz*c]},toW=(o,lx,lz)=>{const c=Math.cos(o.r),s2=Math.sin(o.r);return [o.x+lx*c+lz*s2,o.z-lx*s2+lz*c]};
const inCo=(lx,lz)=>Math.abs(lx)<19&&lz>-13&&lz<17,homeReg=(x,z)=>x>-66&&x<52&&z>-66&&z<24;
api.livePos=()=>{if(!DRV||TRIP)return null;let x,z,r,m;if(DRV.m=='car'&&BCG){x=BCG.position.x;z=BCG.position.z;r=BCG.rotation.y;m='c'}else{x=DRV.x;z=DRV.z;r=bossP?bossP.g.rotation.y:0;m='w'}
const o={x:+x.toFixed(2),z:+z.toFixed(2),r:+r.toFixed(2),m};const H={x:HQ.x,z:HQ.z,r:0};let [lx,lz]=toLoc(H,x,z);if(inCo(lx,lz)){o.co='me';o.cx=+lx.toFixed(2);o.cz=+lz.toFixed(2);o.cr=+r.toFixed(2);return o}
for(const R of (window.RIVS||[])){const q=slotOf(R.u);if(!q)continue;[lx,lz]=toLoc(q,x,z);if(inCo(lx,lz)){o.co=R.u;o.cx=+lx.toFixed(2);o.cz=+lz.toFixed(2);o.cr=+(r-q.r).toFixed(2);return o}}return o};
api.live=(map,me)=>{const seen={};for(const u in map){const e=map[u];if(!e||e.m=='o')continue;let x=e.x,z=e.z,r=e.r||0;if(e.co){const q=e.co===me?{x:HQ.x,z:HQ.z,r:0}:slotOf(e.co);if(!q)continue;[x,z]=toW(q,e.cx||0,e.cz||0);r=(e.cr||0)+q.r}else if(homeReg(x,z))continue;if(!isFinite(x)||!isFinite(z))continue;seen[u]=1;
 let L=LIVE[u];const lk=(e.look||'s')+JSON.stringify(e.lk||{})+(e.sx||'');if(L&&L.lk!==lk){liveRm(u);L=null}
 if(!L){const bo=window.bossOpt?bossOpt(e.look||'s',e.lk):{},fem=e.sx=='f';const P=person(Object.assign(fem?{eye:1,skin:'#d4a988'}:{must:1,beard:1,eye:1,hair:'#1a1410',skin:'#c99a74'},bo,fem&&!bo.fem?{fem:1,hij:'#2a3242'}:{}));P.userData.nosol=1;const tg=spr('🟢 '+TL(fem?'المديرة ':'المدير ','Boss ')+String(e.b||'').slice(0,20)+(e.n?' · '+String(e.n).slice(0,24):''),{h:.36,bg:'rgba(20,110,60,.92)'});tg.position.y=2.2;P.add(tg);scene.add(P);
  let Cr=null;try{Cr=vehicle('#3a3f46',(e.l||1)>=10?'u':'s',{drv:0});Cr.userData.nosol=1;const t2=spr('🟢 '+String(e.b||'').slice(0,20),{h:.5,bg:'rgba(20,110,60,.92)'});t2.position.y=2.6;Cr.add(t2);scene.add(Cr)}catch(err){}
  L=LIVE[u]={u,P,j:P.userData.j,C:Cr,lk,x,z,r,ph:Math.random()*6,v:0,st:0};P.position.set(x,gY(x,z),z);if(Cr)Cr.position.set(x,gY(x,z),z)}
 L.tx=x;L.tz=z;L.tr=r;L.m=e.m;L.seen=t}
for(const u in LIVE)if(!seen[u]&&t-(LIVE[u].seen||0)>6)liveRm(u);
if(RVF.g){RVF.away=!!(LIVE[RVF.u]);rivHours()}};
function liveRm(u){const L=LIVE[u];if(!L)return;scene.remove(L.P);if(L.C)scene.remove(L.C);const k=ALLJ.indexOf(L.j);if(k>=0)ALLJ.splice(k,1);delete LIVE[u];if(LHS&&LHS.u===u)LHS=null}
function liveStep(dt){for(const u in LIVE){const L=LIVE[u],car=L.m=='c';L.P.visible=!car;if(L.C)L.C.visible=car;const O=car&&L.C?L.C:L.P,dx=L.tx-O.position.x,dz=L.tz-O.position.z,d=Math.hypot(dx,dz);
 if(d>25){O.position.set(L.tx,gY(L.tx,L.tz),L.tz)}else if(d>.02){const k=Math.min(1,dt*3.2);O.position.x+=dx*k;O.position.z+=dz*k;O.position.y=gY(O.position.x,O.position.z)}
 L.v=L.v*.8+(d/Math.max(dt,.001))*.2*.05;let dr=L.tr-O.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));O.rotation.y+=dr*Math.min(1,dt*6);
 if(!car){const mv=d>.06;if(mv){L.ph+=dt*7;const sn=Math.sin(L.ph),c=Math.cos(L.ph);pose(L.j,[sn*.45,-sn*.45],[Math.max(0,-c)*.7,Math.max(0,c)*.7],[-sn*.3,sn*.3],[-.25,-.25]);L.st=0}else{L.st+=dt;if(!(LHS&&LHS.u===u))pose(L.j,[0,0],[0,0],[0,0],[-.15,-.15])}}}
/* handshake when my walking boss and a live boss stand still face to face */
if(DRV){const mv=Math.hypot(DRV.x-(MYP.x||0),DRV.z-(MYP.z||0));MYP.st=mv<.01?MYP.st+dt:0;MYP.x=DRV.x;MYP.z=DRV.z}
if(!LHS&&DRV&&DRV.m=='walk'&&bossP&&MYP.st>.5){for(const u in LIVE){const L=LIVE[u];if(L.m!='w'||L.st<.6)continue;const d=Math.hypot(L.P.position.x-DRV.x,L.P.position.z-DRV.z);if(d<1.7&&(!L.hsT||t-L.hsT>20)){LHS={u,t:0};L.hsT=t;break}}}
if(LHS){LHS.t+=dt;const L=LIVE[LHS.u];if(!L||LHS.t>3.4){LHS=null}else{const u2=LHS.t,sh=Math.sin(u2*9)*.12*(u2<2.4?1:0);pose(L.j,[0,0],[0,0],[0,-.95-sh],[0,-.35]);let r=Math.atan2(DRV.x-L.P.position.x,DRV.z-L.P.position.z)-L.P.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));L.P.rotation.y+=r*Math.min(1,dt*6)}}}
function hsMine(dt){if(!LHS||!bossP||!DRV)return;const L=LIVE[LHS.u];if(!L)return;const u2=LHS.t,sh=Math.sin(u2*9)*.12*(u2<2.4?1:0);pose(bossP.j,[0,0],[0,0],[0,-.95+sh],[0,-.35]);const g=bossP.g;let r=Math.atan2(L.P.position.x-g.position.x,L.P.position.z-g.position.z)-g.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));g.rotation.y+=r*Math.min(1,dt*6)}
api.liveN=()=>Object.keys(LIVE).length;api.hsOn=()=>!!LHS;
function rivTick(dt){try{liveStep(dt)}catch(e){}RVF.chk-=dt;if(RVF.chk<=0){RVF.chk=1;try{rivNear()}catch(e){console.warn(e)}}}
api.rivFull=()=>RVF;api._rivNear=()=>rivNear();
api.sync=S=>{if(!api.ok)return;G=S;try{rivals()}catch(e){}
{const l=S.loc,lk=l?[l.c,l.p,l.a,l.n||''].join('|'):'';if(K.loc!==lk){K.loc=lk;distBoard(l);town(l&&l.c=='IQ'?l:null);HOMEK='';areas(l&&l.c=='IQ'?l:null)}homeB(l&&l.c=='IQ'?l:null,S)}
const hk=[S.bld||0,S.pc,S.pcBroken>0,S.name,S.bb?S.bb.n+':'+(S.day-S.bb.d0):''].join('|');if(K.hq!==hk){K.hq=hk;hq(S)}
const ids=new Set(S.staff.map(p=>p.id));for(const [id,o] of PP)if(!ids.has(id)){people.remove(o.g);rmPick(o.g);PP.delete(id)}
S.staff.forEach(p=>{let o=PP.get(p.id);const k=p.role+p.lv+p.h+p.f;if(o&&o.k!==k){people.remove(o.g);rmPick(o.g);PP.delete(p.id);o=null}if(!o){o=mkP(p);PP.set(p.id,o)}bubble(o,p,S)});
let i=0;S.staff.forEach(p=>{if(p.role=='eng'||p.role=='acc'){const d=DESKS[i++];if(d)d.seat.material=mat(SEAT[p.lv],{roughness:.85})}});for(;i<DESKS.length;i++)DESKS[i].seat.material=mat(SEAT[1],{roughness:.85});
const bl=(S.look||'s')+JSON.stringify(S.lk||{});if(bossP&&bossP.lk!==bl){people.remove(bossP.g);rmPick(bossP.g);bossP=null}
if(!bossP){const BL=bossOpt(S.look||'s',S.lk);const g=person(Object.assign(BL.fem?{eye:1,skin:'#d4a988'}:{must:1,beard:1,eye:1,hair:'#1a1410',skin:'#c99a74'},BL));g.traverse(o=>{if(o.isMesh)o.userData.pick={t:'boss'}});people.add(g);PICK.push(g);bossP={g,j:g.userData.j,lk:bl,tag:spr('',{h:.42})};bossP.tag.position.y=2.15;g.add(bossP.tag)}
setSpr(bossP.tag,TL(S.sex=='f'?'المديرة':'المدير','Boss')+(S.boss?' '+S.boss:''),{bg:'rgba(120,92,30,.9)'});
site(S);crates(S);city(S);lvlX(S);lots(S);SOL=null};
/* v160 (owner: «من أروح لشركة صاحبي يطلع يستقبلني بالباب يسلّم عليّ بدون حكي»): greeting scene when visiting another company. The visitor (my boss, in my clothes) walks in from the yard gate, the host boss (their clothes) comes out of the office door, they shake hands, the host waves him in and both walk to the door. No words. Camera watches from the side; a tap on «⏭ تخطَّ» ends it. */
let GREET=null;
api.greet=o=>{if(!api.ok||!bossP||!HQD||DRV||TRIP)return false;if(GREET)greetEnd();INC=null;BIN=null;const dz=HQ.z+HQD.D/2,door={x:HQ.x,z:dz+1.2};const vo=Object.assign(o.vf?{eye:1,skin:'#d4a988'}:{must:1,beard:1,eye:1,hair:'#1a1410',skin:'#c99a74'},o.vo||{});
const vg=person(vo);people.add(vg);const vt=spr(o.vn||'',{h:.36,bg:'rgba(30,70,120,.9)'});vt.position.y=2.15;vg.add(vt);vg.position.set(door.x+.6,gY(door.x,door.z+8),door.z+8);vg.rotation.y=Math.PI;
const sk=document.createElement('button');sk.className='trsk grsk';sk.textContent=TL('⏭ تخطَّ','⏭ Skip');sk.onclick=()=>greetEnd();(document.querySelector('.stage')||document.body).append(sk);
GREET={t:0,door,vg,vj:vg.userData.j,hx:door.x,hz:door.z-.4,vx:door.x+.6,vz:door.z+8,sk,done:o.done,sv:{t:C.t.clone(),r:C.r,th:C.th,ph:C.ph}};goal.on=false;return true};
api.greetOn=()=>!!GREET;api.greetEnd=()=>greetEnd();
function greetEnd(){const Gr=GREET;if(!Gr)return;GREET=null;people.remove(Gr.vg);Gr.sk.remove();if(bossP)bossP.g.visible=true;C.t.copy(Gr.sv.t);C.r=Gr.sv.r;C.th=Gr.sv.th;C.ph=Gr.sv.ph;Gr.done&&Gr.done()}
function greetStep(dt){const Gr=GREET,g=bossP.g,j=bossP.j,vg=Gr.vg,vj=Gr.vj,d=Gr.door;Gr.t+=dt;const t0=Gr.t;
const mv=(P,J,px,pz,tx,tz,sp,o)=>{const dx=tx-px,dz=tz-pz,L=Math.hypot(dx,dz);let x=px,z=pz;if(L>.05){const st=Math.min(L,sp*dt);x+=dx/L*st;z+=dz/L*st;let r=Math.atan2(dx,dz)-P.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));P.rotation.y+=r*Math.min(1,dt*8);const w=t*6.5+o,sn=Math.sin(w),c=Math.cos(w);pose(J,[sn*.42,-sn*.42],[Math.max(0,-c)*.6,Math.max(0,c)*.6],[-sn*.3,sn*.3],[-.25,-.25])}P.position.set(x,gY(x,z),z);return [x,z,L<=.06]};
const face=(P,tx,tz)=>{let r=Math.atan2(tx-P.position.x,tz-P.position.z)-P.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));P.rotation.y+=r*Math.min(1,dt*6)};
g.visible=true;const mx=d.x+.3,mz=d.z+2.3;
if(t0<5.2){/* visitor walks in from the gate, host comes out of the door */const a=mv(vg,vj,Gr.vx,Gr.vz,mx+.3,mz+.55,1.35,0);Gr.vx=a[0];Gr.vz=a[1];
 if(t0>1.2){const b=mv(g,j,Gr.hx,Gr.hz,mx-.3,mz-.55,1.2,1.7);Gr.hx=b[0];Gr.hz=b[1];if(b[2]){face(g,vg.position.x,vg.position.z);pose(j,[0,0],[0,0],[0,0],[0,0])}}else{g.position.set(Gr.hx,gY(Gr.hx,Gr.hz),Gr.hz);g.rotation.y=0;pose(j,[0,0],[0,0],[0,0],[0,0])}
 if(a[2]){face(vg,g.position.x,g.position.z);pose(vj,[0,0],[0,0],[0,0],[0,0])}}
else if(t0<8.6){/* handshake: right hands meet, a small up-and-down, heads nod */const u=t0-5.2,sh=Math.sin(u*9)*.12*(u<2.4?1:0);face(vg,g.position.x,g.position.z);face(g,vg.position.x,vg.position.z);
 pose(j,[0,0],[0,0],[0,-.95+sh],[0,-.35]);pose(vj,[0,0],[0,0],[0,-.95-sh],[0,-.35]);if(j.head)j.head.rotation.x=.12+Math.max(0,Math.sin(u*2))*.12;if(vj.head)vj.head.rotation.x=.12+Math.max(0,Math.sin(u*2+1))*.12;
 if(u>2.6){pose(j,[0,0],[0,0],[0,-.7],[0,-.9]);g.rotation.y+=(-.8)*dt}}
else if(t0<13){/* host waves him in, both walk to the door */const b=mv(g,j,Gr.hx,Gr.hz,d.x-.35,d.z-.6,1.1,0);Gr.hx=b[0];Gr.hz=b[1];const a=mv(vg,vj,Gr.vx,Gr.vz,d.x+.35,d.z-.4,1.1,2);Gr.vx=a[0];Gr.vz=a[1];if(j.head)j.head.rotation.x=0;if(vj.head)vj.head.rotation.x=0;
 if(b[2]&&a[2]){vg.visible=false;g.visible=false}}
else{greetEnd();return}
const k=1-Math.pow(.05,dt),cx=(g.position.x+vg.position.x)/2,cz=(g.position.z+vg.position.z)/2;C.t.lerp(new T.Vector3(cx,1.25,cz),k);C.r+=(6.2-C.r)*k;C.ph+=(1.22-C.ph)*k;let th=Math.PI/2+.25,dth=th-C.th;dth=Math.atan2(Math.sin(dth),Math.cos(dth));C.th+=dth*k}
/* v160: show the boss's whole body (wardrobe preview) */api.lookBoss=()=>{if(!api.ok||!bossP||DRV||TRIP)return false;INC=null;BIN=null;const g=bossP.g;g.updateMatrixWorld(true);const P=new T.Vector3();g.getWorldPosition(P);const q=new T.Quaternion();g.getWorldQuaternion(q);const f=new T.Vector3(0,0,1).applyQuaternion(q);goal.t.set(P.x,P.y+1.05,P.z);goal.r=3.6;goal.th=Math.atan2(f.x,f.z)+.35;goal.ph=1.32;goal.on=true;Object.assign(SM,{th:0,ph:0,r:1,x:0,z:0});return true};
api._dbg=()=>({TRIP:()=>TRIP,navPath,losOK,VH,aoOff,MOBAO:()=>MOBAO,SMC,smcUp,LOD,lowOf,ALLJ,SIT:()=>SIT,WG,wgHit,obst,fpD,hitD,CPT,mkDz,mkRl,mkTk,mkMx,mkCr,mkPm,cars:()=>cars,WATER,PLACES,town,gY,OUTL,lots,hitS,solids,SG,BCG:()=>BCG,DRV:()=>DRV,car,suv,vehicle,vGeo,pose,person,look,scanify,T,HEAD,goal,lookFace,bossP:()=>bossP,FXC,FXS,FXB,R,people,cam,scene,PP,C,tod:()=>tod,setTod:v=>tod=v,wxf:(a,b,c,w)=>{dust=a;heat=b;frost=c;wet=w}});api.SCN=SCN;api.BCAR=BCAR;api.bcTier=bcTier;api.focus=focus;api._step=n=>{for(let i=0;i<n;i++)step(1/30)};
api.fx=n=>{if(n=='done'&&api.ok){fireworks(SITE.x,22,SITE.z);return}if(n=='truck'&&api.ok){const u=truck.userData;if(!u.st){u.st=1;u.x=-90;u.bed.visible=true}}};
return api})();
