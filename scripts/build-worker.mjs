import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync,lstatSync} from 'node:fs';
import {resolve,join,relative,extname} from 'node:path';
import {createHash} from 'node:crypto';

await import('./refresh-integrity.mjs');

const root=resolve('public');
const assets=Object.create(null);
const types={'.pdf':'application/pdf','.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
function walk(dir){
 for(const entry of readdirSync(dir,{withFileTypes:true})){
  const file=join(dir,entry.name);
  if(entry.isSymbolicLink())throw new Error('Assets must be regular files');
  if(entry.isDirectory()){walk(file);continue;}
  if(!entry.isFile()||entry.name.startsWith('.')||entry.name.startsWith('_'))continue;
  const ext=extname(file),type=types[ext];if(!type)throw new Error('Unsupported public asset: '+relative(root,file));
  const buffer=readFileSync(file),binary=!['.html','.txt','.xml','.css','.js','.svg'].includes(ext);
  const hash=createHash('sha256').update(buffer).digest('hex');
  let path='/'+relative(root,file).replaceAll('\\','/');
  if(path.endsWith('/index.html'))path=path.slice(0,-10);
  if(path in assets)throw new Error('Duplicate public path: '+path);
  assets[path]={data:binary?buffer.toString('base64'):buffer.toString('utf8'),binary,type,length:buffer.length,etag:'"'+hash+'"',fingerprint:hash.slice(0,12)};
 }
}
walk(root);
const securityHeaders=Object.create(null);
for(const line of readFileSync(join(root,'_headers'),'utf8').split('\n')){
 if(!/^\s+[^:]+:/.test(line))continue;
 const at=line.indexOf(':');securityHeaders[line.slice(0,at).trim()]=line.slice(at+1).trim();
}
const manifest=JSON.parse(readFileSync('.openai/hosting.json','utf8'));
if(manifest.static)throw new Error('Worker builds must not retain static configuration');
const handler=readFileSync('worker/index.js','utf8');
const output='const ASSETS='+JSON.stringify(assets)+';\nconst SECURITY_HEADERS='+JSON.stringify(securityHeaders)+';\n'+handler;
// dist is generated output, and no source files are ever removed by this build.
if(lstatSync('dist',{throwIfNoEntry:false})?.isSymbolicLink())throw new Error('dist must not be a symlink');
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true});
writeFileSync('dist/server/index.js',output);
writeFileSync('dist/.openai/hosting.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({assets:Object.keys(assets).length,worker_bytes:Buffer.byteLength(output),project_id:manifest.project_id}));
