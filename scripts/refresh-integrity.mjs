import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';

// Keep asset fingerprints, SRI and the restrictive CSP in sync after edits.
const root=resolve('public');
const pages=[];
function walk(dir){for(const entry of readdirSync(dir,{withFileTypes:true})){const p=join(dir,entry.name);if(entry.isDirectory())walk(p);else if(entry.name.endsWith('.html')&&!entry.name.startsWith('google'))pages.push(p);}}
walk(root);
const hashes=new Set();
for(const page of pages){
 let html=readFileSync(page,'utf8');
 const assetTag=/<(?:link\b[^>]*\brel="stylesheet"[^>]*|script\b[^>]*\bsrc="[^"]+"[^>]*)>/g;
 html=html.replace(assetTag,tag=>{
  const attr=tag.startsWith('<link')?'href':'src';
  const source=tag.match(new RegExp(attr+'="([^"]+)"'))?.[1];
  if(!source?.startsWith('/')||source.startsWith('//'))throw new Error('Expected a same-origin asset');
  const pathname=source.split('?')[0];
  const data=readFileSync(join(root,pathname));
  const fingerprint=createHash('sha256').update(data).digest('hex').slice(0,12);
  const integrity='sha384-'+createHash('sha384').update(data).digest('base64');
  return tag.replace(/\s+(?:integrity|crossorigin)="[^"]*"/g,'').replace(new RegExp(attr+'="[^"]+"'),attr+'="'+pathname+'?v='+fingerprint+'"').replace(/>$/,' integrity="'+integrity+'" crossorigin="anonymous">');
 });
 // Image URLs with content fingerprints use the Worker's existing immutable cache.
 // Keep favicon URLs stable: only update images in page content.
 html=html.replace(/<img\b[^>]*\bsrc="[^"]+"[^>]*>/g,tag=>{
  const source=tag.match(/\bsrc="([^"]+)"/)?.[1];
  if(!source?.startsWith('/')||source.startsWith('//'))return tag;
  const pathname=source.split('?')[0];
  const data=readFileSync(join(root,pathname));
  const fingerprint=createHash('sha256').update(data).digest('hex').slice(0,12);
  return tag.replace(/\bsrc="[^"]+"/,'src="'+pathname+'?v='+fingerprint+'"');
 });
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
  if(!/\bsrc=/.test(match[1]))hashes.add("'sha256-"+createHash('sha256').update(match[2]).digest('base64')+"'");
 }
 writeFileSync(page,html);
}
const headerPath=join(root,'_headers');
const headers=readFileSync(headerPath,'utf8').replace(/script-src 'self'[^;]*;/,"script-src 'self' https://www.googletagmanager.com "+[...hashes].join(' ')+';');
writeFileSync(headerPath,headers);
console.log('Refreshed integrity for '+pages.length+' public pages and '+hashes.size+' structured-data blocks.');
