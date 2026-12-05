// Development only: the Sites preview daemon owns this process and its port.
// Serve the built public Worker so preview also exercises its CSP and routes.
import {createServer} from 'node:http';
import {readFileSync,statSync} from 'node:fs';
await import('./build-worker.mjs');
let modified = -1, worker;
async function currentWorker(){
  const stamp=statSync('dist/server/index.js').mtimeMs;
  if(stamp!==modified){
    const source=readFileSync('dist/server/index.js').toString('base64');
    worker=(await import('data:text/javascript;base64,'+source)).default;modified=stamp;
  }
  return worker;
}
const portIndex=process.argv.indexOf('--port');
const port=Number(process.env.PORT||(portIndex>=0?process.argv[portIndex+1]:4173));
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid preview port');
const server=createServer(async(req,res)=>{
  try{
    const app=await currentWorker();
    const response=await app.fetch(new Request(new URL(req.url,'https://neuyi.in'),{method:req.method,headers:req.headers}));
    // The managed preview URL is HTTP. Keep production's restrictive CSP but
    // do not upgrade its local asset URLs to an unavailable HTTPS listener.
    const responseHeaders=new Headers(response.headers);
    responseHeaders.set('Content-Security-Policy',responseHeaders.get('Content-Security-Policy').replace(/;?\s*upgrade-insecure-requests/g,''));
    // A temporary, untracked QA document may embed same-origin pages at phone
    // widths. This development-only exception never changes production CSP.
    if(new URL(req.url,'https://neuyi.in').pathname==='/qa-widths.html')responseHeaders.set('Content-Security-Policy',responseHeaders.get('Content-Security-Policy').replace("frame-src 'none'","frame-src 'self'"));
    res.writeHead(response.status,Object.fromEntries(responseHeaders));res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(500,{'Content-Type':'text/plain'});res.end('Preview unavailable');}
});
server.listen(port,'0.0.0.0',()=>console.log('Commerce presentation preview ready'));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
