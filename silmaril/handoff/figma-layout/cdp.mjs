import fs from 'fs';
const [,, exprFile, outFile, shotFile] = process.argv;
const expr = fs.readFileSync(exprFile,'utf8');
const l=await (await fetch('http://127.0.0.1:9222/json/list')).json();
const ws=new WebSocket(l.find(t=>t.type==='page').webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(r=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);r(d)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.onopen=async()=>{
  const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
  if(shotFile){const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(shotFile,Buffer.from(s.result.data,'base64'));}
  const v = r.result.exceptionDetails ? {exception:r.result.exceptionDetails} : r.result.result.value;
  if(outFile) fs.writeFileSync(outFile, typeof v==='string'?v:JSON.stringify(v)); else console.log(typeof v==='string'?v:JSON.stringify(v));
  process.exit(0)};
