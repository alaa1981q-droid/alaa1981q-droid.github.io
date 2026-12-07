(function(){
const SK="__fbstore";
const get=()=>JSON.parse(localStorage.getItem(SK)||"{}"),save=o=>localStorage.setItem(SK,JSON.stringify(o));
const subs=[];let conn=[];const tq=[];
function at(o,p){return p.split("/").filter(Boolean).reduce((a,k)=>a&&a[k],o)}
function setAt(o,p,v){const ks=p.split("/").filter(Boolean);let a=o;ks.slice(0,-1).forEach(k=>{a[k]=a[k]||{};a=a[k]});a[ks[ks.length-1]]=v}
function fire(){if(!window.__online)return;subs.forEach(s=>s.cb({val:()=>JSON.parse(JSON.stringify(at(get(),s.p)??null))}))}
window.addEventListener("storage",e=>{if(e.key===SK)fire()});
window.__online=true;
/* each named app keeps its own login (like real Firebase: auth is stored per app name) */
const authCbs={};
function auth(n){const AK="__fbauth"+(n?"_"+n:"");const cbs=authCbs[AK]=authCbs[AK]||[];
 return{onAuthStateChanged(cb){cbs.push(cb);setTimeout(()=>cb(JSON.parse(localStorage.getItem(AK)||"null")),50)},
   signInWithEmailAndPassword(e,p){if(p!=="pass1234")return Promise.reject({code:"auth/wrong-password"});const u={uid:"U-"+e,email:e};localStorage.setItem(AK,JSON.stringify(u));cbs.forEach(c=>c(u));return Promise.resolve()},
   signOut(){localStorage.removeItem(AK);cbs.forEach(c=>c(null));return Promise.resolve()}}}
function database(){return{ref(p){return{
   on(ev,cb){if(p===".info/connected"){conn.push(cb);setTimeout(()=>cb({val:()=>window.__online}),20);return}subs.push({p,cb});setTimeout(()=>cb({val:()=>JSON.parse(JSON.stringify(at(get(),p)??null))}),30)},
   once(){return Promise.resolve({val:()=>JSON.parse(JSON.stringify(at(get(),p)??null))})},
   transaction(fn){const run=()=>{const o=get();const cur=at(o,p);const v=fn(cur==null?null:JSON.parse(JSON.stringify(cur)));
     if(v===undefined)return {committed:false};setAt(o,p,JSON.parse(JSON.stringify(v)));save(o);setTimeout(fire,10);return {committed:true,snapshot:{val:()=>JSON.parse(JSON.stringify(v))}}};
     if(window.__online)return Promise.resolve(run());return new Promise(res=>tq.push(()=>res(run())))},
   set(v){if(!window.__online)return new Promise(()=>{});const o=get();setAt(o,p,v);save(o);setTimeout(fire,10);return Promise.resolve()}}}}}
window.firebase={initializeApp(){},auth:()=>auth(""),database,app:n=>({auth:()=>auth(n||""),database})};
window.__setOnline=v=>{window.__online=v;if(v){tq.splice(0).forEach(f=>f());setTimeout(fire,15)}conn.forEach(c=>c({val:()=>v}))};
/* test helper: another device writes while this one is offline (no event until we reconnect) */
window.__remoteWrite=(p,v)=>{const o=get();setAt(o,p,v);save(o);if(window.__online)setTimeout(fire,10)};
})();
