/* v102 «أصوات المدينة»: ambient sounds by place, all synthesized (no audio files). Listener = camera target; each source fades with distance and with zoom-out.
   site: diesel engine + concrete mixer drum + truck reverse beeps (main project running, by day) · road: traffic hum + passing cars · souq: crowd murmur · birds by day, crickets at night · rain, dust wind. */
(function(){'use strict';let ac=null,M=null,S={},buf=null,lastBeep=0,lastPass=0,lastBird=0,lastCrk=0;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),fall=(d,R)=>{const k=cl(1-d/R,0,1);return k*k};
function noise(){if(buf)return buf;const n=ac.sampleRate*2;buf=ac.createBuffer(1,n,ac.sampleRate);const d=buf.getChannelData(0);let b=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b=.98*b+.02*w;d[i]=w*.6+b*3}return buf}
function nsrc(){const s=ac.createBufferSource();s.buffer=noise();s.loop=true;s.loopStart=Math.random();s.start(0,Math.random()*1.5);return s}
function filt(type,f,q){const x=ac.createBiquadFilter();x.type=type;x.frequency.value=f;if(q)x.Q.value=q;return x}
function gain(v){const g=ac.createGain();g.gain.value=v||0;return g}
function lfo(f,depth,param){const o=ac.createOscillator(),g=gain(depth);o.frequency.value=f;o.connect(g).connect(param);o.start();return o}
function build(){M=gain(0);M.connect(ac.destination);
 /* diesel engine */{const g=gain(0),lp=filt('lowpass',260,.7),o1=ac.createOscillator(),o2=ac.createOscillator();o1.type='sawtooth';o1.frequency.value=46;o2.type='square';o2.frequency.value=92.6;const g2=gain(.35);o1.connect(lp);o2.connect(g2).connect(lp);lfo(.8,2.2,o1.frequency);lfo(.8,4.4,o2.frequency);lp.connect(g).connect(M);o1.start();o2.start();S.eng=g}
 /* mixer drum */{const g=gain(0),lp=filt('lowpass',420,.8),am=gain(.5),s=nsrc();s.connect(lp).connect(am).connect(g).connect(M);lfo(1.25,.45,am.gain);S.mix=g}
 /* traffic hum */{const g=gain(0),lp=filt('lowpass',330,.5),s=nsrc();s.connect(lp).connect(g).connect(M);S.trf=g}
 /* crowd murmur: 3 voice bands with random level */{const g=gain(0);S.crw=g;g.connect(M);S.cb=[380,720,1150].map(f=>{const s=nsrc(),bp=filt('bandpass',f,2.2),v=gain(.2);s.connect(bp).connect(v).connect(g);return v})}
 /* rain */{const g=gain(0),hp=filt('highpass',1600),s=nsrc();s.connect(hp).connect(g).connect(M);S.rain=g}
 /* dust wind */{const g=gain(0),bp=filt('bandpass',420,.6),am=gain(.6),s=nsrc();s.connect(bp).connect(am).connect(g).connect(M);lfo(.17,.4,am.gain);lfo(.11,160,bp.frequency);S.wind=g}}
function blip(f0,f1,d,v,type,t0){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+(t0||0);o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(M);o.start(t);o.stop(t+d+.03)}
function whoosh(v){const s=ac.createBufferSource();s.buffer=noise();const bp=filt('bandpass',300,.7),g=gain(0),t=ac.currentTime;s.connect(bp).connect(g).connect(M);g.gain.linearRampToValueAtTime(v,t+1.1);g.gain.linearRampToValueAtTime(0,t+2.6);bp.frequency.setValueAtTime(260,t);bp.frequency.linearRampToValueAtTime(520,t+1.2);bp.frequency.linearRampToValueAtTime(220,t+2.6);s.start(t,Math.random());s.stop(t+2.7)}
function set(g,v){g.gain.setTargetAtTime(v,ac.currentTime,.35)}
function upd(){const G=window.__G,W=window.W;if(!G||!W||!W.camT||!W.mapInfo)return;const a=G.AC;if(!a)return;if(a!==ac){ac=a;buf=null;build()}
 const on=G.SND&&!document.hidden&&a.state==='running';set(M,on?0.55:0);if(!on)return;const st=G.S;if(!st)return;
 const c=W.camT(),mi=W.mapInfo(),zf=cl(1.35-c.r/120,.15,1),day=1-c.n,now=a.currentTime,P=mi.P||{x:c.x,z:c.z},lx=P.x,lz=P.z;
 const act=st.projects&&st.projects.some(p=>!p.out),dS=Math.hypot(lx-mi.SITE.x,lz-mi.SITE.z),site=act&&day>.4&&!(st.rain>0&&c.wk!='h')?fall(dS,70)*zf:0;
 set(S.eng,.16*site);set(S.mix,.22*site);if(site>.15&&now-lastBeep>14+Math.random()*12){lastBeep=now;for(let i=0;i<4;i++)blip(1050,1040,.22,.05*site,'square',i*.55)}
 const dR=Math.min(Math.abs(lz-26),Math.abs(lz-64)+6),trf=fall(dR,55)*zf*(day>.3?1:.35);set(S.trf,.2*trf);if(trf>.2&&now-lastPass>3+Math.random()*5){lastPass=now;whoosh(.18*trf)}
 let dQ=1e9;(mi.PLACES||[]).forEach(p=>{if(p.i==='🛍️')dQ=Math.min(dQ,Math.hypot(lx-p.x,lz-p.z))});const crw=fall(dQ,45)*zf*(day>.3?1:.25);set(S.crw,.5*crw);if(crw>.02)S.cb.forEach(v=>v.gain.setTargetAtTime(.05+Math.random()*.35,now,.08));
 set(S.rain,.22*(c.wet||0));set(S.wind,.5*(c.dust||0));
 if(day>.5&&!(c.wet>.3)&&!(c.dust>.3)&&now-lastBird>2.5+Math.random()*5){lastBird=now;const b=1900+Math.random()*1500,n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++)blip(b*(1+Math.random()*.15),b*(.7+Math.random()*.6),.08+Math.random()*.08,.03*zf,'sine',i*.13)}
 if(day<.3&&!(c.wet>.3)&&now-lastCrk>.9+Math.random()*1.6){lastCrk=now;for(let i=0;i<3;i++)blip(4300,4250,.05,.018*zf,'triangle',i*.09)}}
window.__ASW={upd,S:()=>S,M:()=>M};setInterval(()=>{try{upd()}catch(e){}},220)})();
