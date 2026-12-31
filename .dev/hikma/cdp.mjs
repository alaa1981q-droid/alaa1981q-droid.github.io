// يشغّل جافاسكربت داخل صفحة التطبيق على الهاتف الوهمي: node cdp.mjs 'كود'
const L=await (await fetch('http://127.0.0.1:9222/json')).json(),w=new WebSocket(L.find(x=>/hikma/.test(x.url)).webSocketDebuggerUrl);setTimeout(()=>{console.log('مهلة');process.exit(1)},60000);
w.onopen=()=>w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:`(async()=>{const z=(t)=>new Promise(r=>setTimeout(r,t)),$=(s)=>document.querySelector(s);${process.argv[2]}})()`,awaitPromise:true,returnByValue:true,userGesture:true}}));
w.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===1){console.log(m.result?.result?.value??JSON.stringify(m));process.exit(0)}};
