import fs from 'fs';
const CID=process.argv[2];
const l=await (await fetch('http://127.0.0.1:9222/json/list')).json();
const ws=new WebSocket(l.find(t=>t.type==='page').webSocketDebuggerUrl);let id=0;
const send=(m,p={})=>new Promise(r=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);r(d.result||d)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=async(e)=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result?r.result.value:r};
const D='C:/Vaults/Personal/apps/silmaril/.scratch/figma-layout/';
const SIG=`JSON.stringify([...document.querySelectorAll('p, span')].filter(e=>{const r=e.getBoundingClientRect();return r.height>0&&r.top>0&&r.top<innerHeight}).slice(-60).map(e=>Math.round(e.getBoundingClientRect().top)))`;
ws.onopen=async()=>{
 if(await ev('typeof window.figma')!=='object'){ await ev(fs.readFileSync(D+'capture.js','utf8')+';1'); }
 await new Promise(r=>setTimeout(r,4000));
 const s1=await ev(SIG);
 const s=await send('Page.captureScreenshot',{format:'png'});
 const dom=await ev(fs.readFileSync(D+'extract_full.js','utf8'));
 const s2=await ev(SIG);
 ev(`window.figma.captureForDesign({ captureId: '${CID}', endpoint: 'https://mcp.figma.com/mcp/capture/${CID}/submit?bindVariables=true&promptId=6f0d3a52-8c1e-4b7a-9d2f-3e5a7c1b9d40', selector: 'body' }).then(()=>'ok')`);
 fs.writeFileSync(D+'ref2.png',Buffer.from(s.data,'base64')); fs.writeFileSync(D+'ref2_dom.json',dom);
 await new Promise(r=>setTimeout(r,1500));
 const s3=await ev(SIG);
 console.log('stable12', s1===s2, 'stable13', s1===s3);
 await new Promise(r=>setTimeout(r,43000));
 await ev(`document.getElementById('__figma_capture_toolbar_host__')?.remove()`);
 console.log('done'); process.exit(0)};
