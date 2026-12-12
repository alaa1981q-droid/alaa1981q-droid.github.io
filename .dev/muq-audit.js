const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:450}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/gstatic|googleapis|firebase/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('muq-q','0');localStorage.setItem('muqawalat-tut','1')});
await p.goto('http://localhost:8799/muqawalat/');await p.waitForTimeout(4000);
await p.evaluate(()=>{const S=__G.S;Object.assign(S,{name:'نور',boss:'علاء',sex:'m',age:40,loc:{p:'البصرة',a:'القرنة',n:'الشرش'},lvl:+(new URLSearchParams(location.search).get('l')||9)});S.nwA=1;document.querySelectorAll('.mo').forEach(m=>m.remove());W.sync(S);W.drive(true)});
await p.waitForTimeout(1500);
// install probe
await p.evaluate(()=>{const d=W._dbg(),T=d.T,sc=d.scene;window.__au={};const A=window.__au;
A.list=()=>{const L=[];sc.updateMatrixWorld();sc.traverse(o=>{if(!o.isMesh||o.isSprite||!o.geometry)return;let q=o;while(q){if(!q.visible||(q.userData&&(q.userData.j||q.userData.nosol))||q===d.BCG())return;q=q.parent}if(o.material&&o.material.visible===false)return;if(o.material&&o.material.transparent&&o.material.opacity<.3)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.y<.3||bb.min.y>1.75)return;if(bb.max.y-bb.min.y<.12&&bb.max.y<.5)return;if(o.isInstancedMesh)return;L.push([o,bb])});A.L=L;return L.length};
const rc=new T.Raycaster(),V=new T.Vector3(),D=new T.Vector3();
A.probe=(x,z,r,hs)=>{const out=[];for(const [o,bb] of A.L){if(bb.min.x>x+r+.5||bb.max.x<x-r-.5||bb.min.z>z+r+.5||bb.max.z<z-r-.5)continue;for(const h of hs){if(h<bb.min.y||h>bb.max.y)continue;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;D.set(Math.cos(a),0,Math.sin(a));
 V.set(x,h,z);rc.set(V,D);rc.far=r;let hit=rc.intersectObject(o,false).length;
 if(!hit){V.set(x+D.x*(r+.6),h,z+D.z*(r+.6));rc.set(V,D.clone().negate());rc.near=.6;rc.far=.6+r;hit=rc.intersectObject(o,false).length;rc.near=0}
 if(hit){let nm=o.name||'';let q=o;let path=[];while(q&&path.length<4){path.push((q.type||'')+(q.userData&&Object.keys(q.userData).length?JSON.stringify(Object.keys(q.userData)):''));q=q.parent}out.push({x:+x.toFixed(2),z:+z.toFixed(2),h,bb:[bb.min.x,bb.max.x,bb.min.y,bb.max.y,bb.min.z,bb.max.z].map(v=>+v.toFixed(2)),geo:o.geometry.type,p:path.join('<')});break}}if(out.length&&out[out.length-1].bb&&out[out.length-1]._o!==1){}}}return out};
});
const places=await p.evaluate(()=>{W._dbg();const I=W.mapInfo();return (I.PL||I.places||I.PLACES||[]).map(q=>[q.n||q.ne,q.x,q.z])});
console.log('places',places.length);
const MODE=process.env.M;const res=MODE=='d'?{n:0,walk:[]}:await p.evaluate(async(places)=>{const d=W._dbg(),A=window.__au,out={walk:[],n:0};
 const extra=[['HQdoor',null,null]];
 for(const [n,x,z] of places){const D=d.DRV();if(!D)break;if(D.m!='walk')break;
  W.goTo(x,z,'n');W._step(2);A.list();
  for(let k=0;k<250;k++){if(k%20==0){const a=Math.random()*6.28;W.joy(Math.cos(a),Math.sin(a))}W._step(1);out.n++;const D2=d.DRV();const h=A.probe(D2.x,D2.z,.18,[.4,1,1.5]);if(h.length){out.walk.push(Object.assign({place:n},h[0]));break}}
  W.joy(0,0)}
 return out},places);

const dr=MODE=='w'?{n:0,hits:[]}:await p.evaluate(async(places)=>{const d=W._dbg(),A=window.__au,out={hits:[],n:0,stuck:0};
 const D=d.DRV();W.goTo(0,0,'hq');W._step(3);
 // get into car
 const g=d.BCG();const V=g.userData.veh;const P=g.localToWorld(V.out.clone());D.x=P.x+.3;D.z=P.z;W._step(2);W.carIn();W._step(150);
 if(d.DRV().m!='car')return {err:'no car '+d.DRV().m};
 const CPT=d.CPT;const probeCar=(tag)=>{const B=d.BCG(),c=Math.cos(B.rotation.y),s=Math.sin(B.rotation.y);for(const q of CPT){const px=B.position.x+q[0]*c+q[1]*s,pz=B.position.z-q[0]*s+q[1]*c;const h=A.probe(px,pz,.1,[.5,1.0,1.5]);if(h.length)return Object.assign({tag},h[0])}return null};
 // 1: drive out of the HQ through the gate (go straight from home for a while)
 A.list();
 const seq=[['gate',0]].concat(places.map(q=>[q[0],q]));
 for(const [tag,q] of seq){if(q){W.goTo(q[1],q[2]);W._step(2);A.list()}
  for(let k=0;k<200;k++){if(k%30==0){W.ped(1,0);W.joy(Math.random()<.5?0:(Math.random()*2-1),0)}if(k%60==45){W.ped(0,1)}
   W._step(1);out.n++;if(k%2)continue;const h=probeCar(tag);if(h){out.hits.push(h);break}}
  W.ped(0,1);W._step(20);W.ped(0,0);W.joy(0,0)}
 return out},places);
console.log('DRIVE',dr.err||'', 'frames',dr.n,'hits',dr.hits&&dr.hits.length);if(dr.hits)for(const h of dr.hits)console.log(JSON.stringify(h));
console.log('walk frames',res.n,'hits',res.walk.length);for(const h of res.walk)console.log(JSON.stringify(h));
await b.close()})();
