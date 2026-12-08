/* cloud.js — قاعدة بيانات «بيع أقساط» المستقلّة (بدل قاعدة claude.ai).
   - كل شركة = حساب دخول واحد (بريد + رمز) في مشروع Firebase الخاص بالأقساط؛ بياناتها في c/{uid}/... ولا يقرأها غيرها (القواعد).
   - يعمل بلا إنترنت: كل شيء محفوظ في الجهاز (IndexedDB) ويتزامن مع السحابة حين يرجع الإنترنت.
   - يقدّم نفس الواجهة التي كان يستعملها التطبيق القديم: db.collection(k).onSnapshot / doc() / where().get() / db.doc('a/b').set/get/delete. */
(function(){
const COLS=['customers','sales','payments','expenses','income','staff','salaries','stock','docs','log','trash','settings','meta','closes'];
const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
const locDay=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
/* ---------- تخزين الجهاز (IndexedDB، يتحمّل الصور) ---------- */
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('aqsat',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
let IDB=null;
async function kvGet(k){IDB=IDB||await idb();return new Promise(res=>{const t=IDB.transaction('kv').objectStore('kv').get(k);t.onsuccess=()=>res(t.result);t.onerror=()=>res(undefined)})}
async function kvSet(k,v){IDB=IDB||await idb();return new Promise(res=>{const t=IDB.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>res()})}
async function kvKeys(){IDB=IDB||await idb();return new Promise(res=>{const t=IDB.transaction('kv').objectStore('kv').getAllKeys();t.onsuccess=()=>res(t.result||[]);t.onerror=()=>res([])})}
/* نسخة احتياط يومية تلقائية بالجهاز (آخر 7 أيام) */
async function dailyBak(){const td=locDay(),pre='bak_'+cid+'_';if(await kvGet('baklast_'+cid)===td)return;
  await kvSet(pre+td,{t:Date.now(),D:clone(D)});await kvSet('baklast_'+cid,td);
  const old=(await kvKeys()).filter(k=>String(k).indexOf(pre)===0).sort().reverse().slice(7);for(const k of old)await kvDel(k)}
/* (v36) نسخة أسبوعية بالسحابة: c/{uid}/cbak/{السبت} (بدون صور الهويات وسجل العمليات)، الفهرس c/{uid}/cbix، تبقى آخر 4 أسابيع */
function weekKey(){const d=new Date();d.setDate(d.getDate()-((d.getDay()+1)%7));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
let cbDone=false;
async function cloudBak(){if(cbDone||!fbdb||!online)return;cbDone=true;const wk=weekKey(),base=fbdb.ref('c/'+cid);
  const ix=(await base.child('cbix').once('value')).val()||{};if(ix[wk])return;
  if(!Object.keys(D.sales||{}).length&&!Object.keys(D.payments||{}).length)return;
  const B={};COLS.forEach(c=>{if(c!=='log')B[c]=clone(D[c])||{}});Object.keys(B.docs).forEach(id=>{const x=B.docs[id];if(x&&x.img)delete x.img});
  await base.child('cbak/'+wk).set({t:Date.now(),D:B});ix[wk]=Date.now();
  const up={['cbix/'+wk]:ix[wk]};Object.keys(ix).sort().reverse().slice(4).forEach(k=>{up['cbix/'+k]=null;up['cbak/'+k]=null});await base.update(up)}
async function kvDel(k){IDB=IDB||await idb();return new Promise(res=>{const t=IDB.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=()=>res();t.onerror=()=>res()})}

let cid=null,D={},dirty={},seq=0,fbdb=null,online=false,subs=[],saveT=0;
COLS.forEach(c=>D[c]={});
function persist(){clearTimeout(saveT);saveT=setTimeout(()=>kvSet('store_'+cid,{D,dirty}),250)}
function snapOf(col,o){let L=Object.keys(D[col]||{}).map(id=>[id,D[col][id]]);
  if(o&&o.where)L=L.filter(([,v])=>v&&v[o.where[0]]===o.where[2]);
  if(o&&o.order){const [f,dir]=o.order;L.sort((a,b)=>{const x=a[1][f],y=b[1][f];return (x>y?1:x<y?-1:0)*(dir==='desc'?-1:1)})}
  if(o&&o.limit)L=L.slice(0,o.limit);
  return {docs:L.map(([id,v])=>({id,data:()=>clone(v),exists:true})),size:L.length,empty:!L.length}}
function emit(col){subs.forEach(s=>{if(s.col!==col)return;try{s.doc?s.cb(docSnap(col,s.doc)):s.cb(snapOf(col,s.o))}catch(e){console.error(e)}})}
function docSnap(col,id){const v=(D[col]||{})[id];return {id,exists:v!=null,data:()=>clone(v)}}
function write(col,id,v){D[col]=D[col]||{};if(v==null)delete D[col][id];else D[col][id]=clone(v);dirty[col+'/'+id]=++seq;persist();emit(col);push();return Promise.resolve()}
function push(){if(!fbdb||!online)return;Object.keys(dirty).forEach(k=>{const s=dirty[k],[col,id]=k.split('/');const v=(D[col]||{})[id];
  fbdb.ref('c/'+cid+'/'+k).set(v==null?null:v).then(()=>{if(dirty[k]===s){delete dirty[k];persist();status()}}).catch(e=>console.warn('push',k,e&&e.code))});status()}
function merge(col,R){R=R||{};const L=D[col]=D[col]||{};let ch=false;
  Object.keys(R).forEach(id=>{if(dirty[col+'/'+id])return;if(JSON.stringify(L[id])!==JSON.stringify(R[id])){L[id]=R[id];ch=true}});
  Object.keys(L).forEach(id=>{if(!(id in R)&&!dirty[col+'/'+id]){delete L[id];ch=true}});
  if(ch){persist();emit(col)}}
function ref(col,id){return{id,
  set:v=>write(col,id,v),update:v=>write(col,id,Object.assign({},(D[col]||{})[id],v)),delete:()=>write(col,id,null),
  get:()=>Promise.resolve(docSnap(col,id)),
  onSnapshot(cb){const s={col,doc:id,cb};subs.push(s);setTimeout(()=>cb(docSnap(col,id)),0);return()=>{subs=subs.filter(x=>x!==s)}}}}
function query(col,o){return{
  onSnapshot(cb){const s={col,o,cb};subs.push(s);setTimeout(()=>cb(snapOf(col,o)),0);return()=>{subs=subs.filter(x=>x!==s)}},
  get:()=>Promise.resolve(snapOf(col,o)),
  orderBy:(f,dir)=>query(col,Object.assign({},o,{order:[f,dir||'asc']})),
  limit:n=>query(col,Object.assign({},o,{limit:n})),
  where:(f,op,v)=>query(col,Object.assign({},o,{where:[f,op,v]})),
  doc:id=>ref(col,id||newId())}}
const db={collection:col=>query(col,{}),doc:p=>{const [c,i]=p.split('/');return ref(c,i)},
  /* أرقام الوصولات المتسلسلة ١، ٢، ٣… لكل نوع: بالإنترنت عبر transaction حتى لا يأخذ جهازان نفس الرقم */
  async nextNo(name){const loc=()=>{const m=Object.assign({},D.meta.counters);m[name]=(+m[name]||0)+1;write('meta','counters',m);return m[name]};
    if(fbdb&&online){try{const r=await fbdb.ref('c/'+cid+'/meta/counters/'+name).transaction(n=>Math.max(+n||0,+(D.meta.counters||{})[name]||0)+1);
      if(r.committed){const n=r.snapshot.val();D.meta.counters=Object.assign({},D.meta.counters,{[name]:n});persist();return n}}catch(e){}}
    return loc()}};
/* ---------- حالة الاتصال (شريط صغير) ---------- */
function status(){const n=Object.keys(dirty).length,el=document.getElementById('aqNet');if(!el)return;
  el.className=fbdb?(online?(n?'wait':'ok'):'off'):'loc';
  el.textContent=!fbdb?'💻 وضع تجريبي على هذا الجهاز':online?(n?'⏳ يرفع '+n+' تغيير…':'☁️ متزامن'):'📴 بلا إنترنت — محفوظ بالجهاز ('+n+' ينتظر)'}
/* ---------- تنزيل الملفات (Excel / نسخة للطباعة) ---------- */
const DL={save({filename,data}){const b=data instanceof Blob?data:new Blob([data],{type:/\.html?$/.test(filename)?'text/html;charset=utf-8':'application/octet-stream'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return Promise.resolve()}};
/* ---------- الدخول ---------- */
function loginBox(msg){const app=document.getElementById('app');
  app.innerHTML=`<div class="lgw"><div class="lgc"><div class="lgi">🏪</div><h2>${window.AQ_SHOP||"تسجيل الدخول"}</h2><p class="mut">سجّل الدخول بحساب محلّك</p>
  <input id="lgE" type="email" placeholder="البريد الإلكتروني" autocomplete="username" dir="ltr"><input id="lgP" type="password" placeholder="الرمز" autocomplete="current-password" dir="ltr">
  <button id="lgB" class="btn">دخول</button><div id="lgM" class="lgm">${msg||''}</div><div style="margin-top:14px;font-size:13px;font-weight:700;color:#777">تصميم: علاء المطوري · <a href="tel:07729000455" style="color:inherit;text-decoration:none">07729000455</a></div></div></div>`;
  const go=()=>{const b=document.getElementById('lgB');b.disabled=true;b.textContent='…';
    firebase.auth().signInWithEmailAndPassword(document.getElementById('lgE').value.trim(),document.getElementById('lgP').value).catch(e=>{b.disabled=false;b.textContent='دخول';
      document.getElementById('lgM').textContent=/network/.test(e&&e.code||'')?'لا يوجد إنترنت، والدخول أول مرة يحتاج إلى إنترنت':'البريد أو الرمز غير صحيح'})};
  document.getElementById('lgB').onclick=go;document.getElementById('lgP').onkeydown=e=>{if(e.key==='Enter')go()}}
async function open(uid){cid=uid;const st=await kvGet('store_'+cid);if(st&&st.D){COLS.forEach(c=>D[c]=st.D[c]||{});dirty=st.dirty||{}}
  if(!document.getElementById('aqNet')){const n=document.createElement('div');n.id='aqNet';document.body.appendChild(n)}status();
  setTimeout(()=>dailyBak().catch(()=>{}),8000)}
function start(){const FB=window.AQ_FB;
  if(!FB||!window.firebase){return open('local').then(()=>({db,DL,uid:'local',local:true}))}
  try{firebase.initializeApp(FB)}catch(e){}
  return new Promise(res=>{let done=false;
    firebase.auth().onAuthStateChanged(async u=>{if(!u){if(done)location.reload();else loginBox();return}if(done)return;done=true;
      await open(u.uid);fbdb=firebase.database();
      fbdb.ref('.info/connected').on('value',x=>{online=!!x.val();status();if(online){push();setTimeout(()=>cloudBak().catch(e=>{cbDone=false;console.warn('cbak',e&&e.code)}),30000)}});
      COLS.forEach(c=>fbdb.ref('c/'+cid+'/'+c).on('value',x=>merge(c,x.val()),e=>console.warn('read',c,e&&e.code)));
      res({db,DL,uid:u.uid,email:u.email})})})}
window.AQ={start,db,
  logout(){if(window.firebase&&window.AQ_FB)firebase.auth().signOut();else location.reload()},
  pending:()=>Object.keys(dirty).length,
  async backups(){const pre='bak_'+cid+'_';return (await kvKeys()).filter(k=>String(k).indexOf(pre)===0).map(k=>String(k).slice(pre.length)).sort().reverse()},
  async saveBackup(day){const b=day?await kvGet('bak_'+cid+'_'+day):{t:Date.now(),D};if(!b)return false;
    await DL.save({filename:'نسخة-احتياط-'+(day||locDay())+'.json',data:new Blob([JSON.stringify(b.D)],{type:'application/json'})});return true},
  async wipeLocal(){if(cid)await kvDel('store_'+cid)},
  /* نسخ السحابة الأسبوعية: القائمة والترجيع (null = لا يوجد إنترنت) */
  async cloudList(){if(!fbdb||!online)return null;const ix=(await fbdb.ref('c/'+cid+'/cbix').once('value')).val()||{};return Object.keys(ix).sort().reverse().map(k=>({wk:k,t:ix[k]}))},
  async cloudRestore(wk){if(!fbdb||!online)return false;const b=(await fbdb.ref('c/'+cid+'/cbak/'+wk).once('value')).val();if(!b||!b.D)return false;
    await this.saveBackup();/* قبل الاسترجاع: ينزل ملف بالوضع الحالي حتى ما يضيع شي */
    COLS.forEach(c=>{if(c==='log'||c==='meta')return;const cur=D[c]||{};let nw=clone(b.D[c])||{};
      if(c==='docs')nw=Object.assign(nw,clone(cur));/* الصور والإلغاءات الحالية تبقى */
      new Set(Object.keys(cur).concat(Object.keys(nw))).forEach(id=>{if(JSON.stringify(cur[id])!==JSON.stringify(nw[id]))dirty[c+'/'+id]=++seq});
      D[c]=nw;emit(c)});
    persist();push();return true}};
})();
/* شكل شاشة الدخول وشريط الاتصال + تسجيل عامل الأوفلاين */
(function(){const s=document.createElement('style');s.textContent=`
.lgw{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(160deg,#0f766e,#134e4a)}
.lgc{width:100%;max-width:360px;background:#fff;border-radius:22px;padding:26px 22px;box-shadow:0 18px 40px rgba(0,0,0,.25);text-align:center;display:flex;flex-direction:column;gap:12px}
.lgc .lgi{font-size:52px}.lgc h2{margin:0;color:#0f766e}.lgc input{font:inherit;font-size:16px;padding:12px 14px;border:1.5px solid #cbd5d1;border-radius:12px;text-align:left}
.lgc .btn{font:inherit;font-weight:700;font-size:17px;padding:12px;border:0;border-radius:12px;background:#0f766e;color:#fff;box-shadow:0 4px 0 #0b4f4a;cursor:pointer}
.lgm{color:#b42318;font-weight:600;min-height:1.2em}
#aqNet{position:fixed;left:10px;bottom:10px;z-index:50;font:600 12px 'IBM Plex Sans Arabic',sans-serif;padding:4px 10px;border-radius:20px;background:#ecfdf5;color:#065f46;box-shadow:0 2px 6px rgba(0,0,0,.12);pointer-events:none;opacity:.92}
#aqNet.off{background:#fff7ed;color:#9a3412}#aqNet.wait{background:#eff6ff;color:#1e40af}#aqNet.loc{background:#fef9c3;color:#854d0e}
@media print{#aqNet{display:none}}`;document.head.appendChild(s);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})})();
