import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const source=readFileSync('dist/server/index.js');
const {default:worker}=await import('data:text/javascript;base64,'+source.toString('base64'));
const request=(path,options={})=>worker.fetch(new Request('https://neuyi.in'+path,options));
let checks=0;
for(const path of ["/", "/commerce/", "/about/", "/learn/", "/learn/acca-exam-practice/", "/learn/commerce-accounting-basics/", "/learn/ca-exam-practice/", "/learn/cma-exam-practice/", "/learn/ea-exam-practice/", "/learn/cs-cseet-preparation/", "/learn/acca-pm-throughput-accounting/", "/learn/acca-pm-section-c-20-mark-question/", "/learn/cma-inter-cost-sheet/", "/acca-challenge/", "/cma-challenge/", "/cma-foundation-mock-test/", "/cma-inter-mock-test/", "/cma-final-mock-test/", "/cma-us-challenge/", "/cma-inter-paper-8-cost-accounting/", "/cma-inter-paper-6-financial-accounting/", "/cma-inter-group-1/", "/acca-pm-mock-exam/", "/acca-fr-mock-exam/", "/cma-us-part-1-mock-test/", "/cma-us-part-2-mock-test/", "/cma-inter-paper-5-business-laws-ethics/", "/cma-inter-paper-7-taxation/", "/cma-inter-paper-9-operations-strategic-management/", "/cma-inter-paper-10-corporate-accounting-auditing/", "/cma-inter-paper-11-financial-management-data-analytics/", "/cma-inter-paper-12-management-accounting/", "/cma-foundation-paper-2-accounting/", "/cma-foundation-paper-3-maths-statistics/", "/cma-final-paper-16-strategic-cost-management/", "/acca-fm-mock-exam/", "/acca-aa-mock-exam/", "/cma-inter-group-2/", "/free-mcq-practice/", "/cma-inter-mcq/"]){
 const response=request(path);assert.equal(response.status,200);const html=await response.text();
 assert.ok(html.includes('<link rel="canonical" href="https://neuyi.in'+path+'">'));assert.doesNotMatch(html,/jewellery|\bERP\b|erp\.neuyi\.in|science|virtual-(?:physics|chemistry|biology)|zuwa/i);
 assert.equal(response.headers.get('x-robots-tag'),null);assert.equal(response.headers.get('x-content-type-options'),'nosniff');
 const csp=response.headers.get('content-security-policy');assert.ok(csp);assert.ok(!csp.includes('unsafe-inline'));
 for(const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){
  const hash=createHash('sha256').update(match[1]).digest('base64');assert.ok(csp.includes("'sha256-"+hash+"'"));
 }
 checks++;
 const head=request(path,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');assert.equal(head.headers.get('etag'),response.headers.get('etag'));checks++;
 const cached=request(path,{headers:{'If-None-Match':response.headers.get('etag')}});assert.equal(cached.status,304);checks++;
}
for(const host of ['www.neuyi.in','neuyi.com','www.neuyi.com','neuyi.ajmal7994813243.chatgpt.site','neuyi-commerce-science.ajmal7994813243.chatgpt.site']){
 for(const path of ['/','/commerce/?utm_source=old-link']){
  const response=worker.fetch(new Request('https://'+host+path));assert.equal(response.status,301);assert.equal(response.headers.get('location'),'https://neuyi.in'+path);checks++;
 }
}
for(const [path,target] of [['/index.html','/'],['/commerce','/commerce/'],['/about/index','/about/'],['/learn/commerce-accounting-basics','/learn/commerce-accounting-basics/'],['/learn/ca-exam-practice','/learn/ca-exam-practice/'],['/learn/cma-exam-practice/index.html','/learn/cma-exam-practice/'],['/learn/ea-exam-practice/index','/learn/ea-exam-practice/'],['/learn/cs-cseet-preparation','/learn/cs-cseet-preparation/']]){
 const r=request(path);assert.equal(r.status,301);assert.equal(r.headers.get('location'),'https://neuyi.in'+target);checks++;
}
const trackedRoute = request('/acca-challenge?src=reel1');
assert.equal(trackedRoute.status,301);
assert.equal(trackedRoute.headers.get('location'),'https://neuyi.in/acca-challenge/?src=reel1');
checks++;
const insecure=worker.fetch(new Request('http://neuyi.in/science'));assert.equal(insecure.status,301);assert.equal(insecure.headers.get('location'),'https://science.neuyi.in/');checks++;
for(const path of ['/erp','/erp/','/erp/index.html']){const r=request(path);assert.equal(r.status,301);assert.equal(r.headers.get('location'),'https://erp.neuyi.in/');checks++;}
for(const host of ['neuyi.in','www.neuyi.in','neuyi.ajmal7994813243.chatgpt.site']){
 const r=worker.fetch(new Request('https://'+host+'/google01e39935953fc316.html'));assert.equal(r.status,200);assert.equal(await r.text(),'google-site-verification: google01e39935953fc316.html\n');assert.equal(r.headers.get('x-robots-tag'),'noindex, follow');checks++;
}
for(const path of ['/robots.txt','/sitemap.xml','/script.js','/styles.css','/brand/neuyi-logo.png','/brand/neuyi-icon-192.png']){
 const r=request(path);assert.equal(r.status,200);const bytes=Buffer.from(await r.arrayBuffer());assert.ok(bytes.length);assert.equal(Number(r.headers.get('content-length')),bytes.length);checks++;
 if(path.endsWith('.png')){assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');checks++;}
}
const sitemap=await request('/sitemap.xml').text();assert.doesNotMatch(sitemap,/\/erp\//);checks++;
for(const path of ['/unknown-page/','/api/erp','/_headers','/.openai/hosting.json','/science%2findex.html','/%00']){const r=request(path);assert.equal(r.status,404);assert.equal(r.headers.get('x-robots-tag'),'noindex, follow');checks++;}
assert.equal(request('/',{method:'POST'}).status,405);checks++;
console.log('Worker response checks passed: '+checks+' (redirects, crawl access, verification, assets, security headers).');

for(const host of ['neuyi.in','www.neuyi.in','neuyi.ajmal7994813243.chatgpt.site'])for(const path of ['/science%0d%0a/','/%09unsafe','/%01unsafe','/%7funsafe']){const r=worker.fetch(new Request('https://'+host+path));assert.equal(r.status,404);assert.equal(r.headers.get('Location'),null);assert.equal(r.headers.get('Cache-Control'),'no-store');checks++;}
console.log('Worker security checks including encoded controls: '+checks);

for (const [path, target] of [
  ['/plans/', 'https://commerce.neuyi.in/plans'],
  ['/science/', 'https://science.neuyi.in/'],
  ['/learn/virtual-physics-lab/', 'https://science.neuyi.in/#subjects'],
  ['/learn/virtual-chemistry-lab/', 'https://science.neuyi.in/#subjects'],
  ['/learn/virtual-biology-lab/', 'https://science.neuyi.in/#subjects'],
]) {
  for (const variant of [path, path.slice(0,-1), path+'index', path+'index.html']) {
    for (const host of ['neuyi.in', 'www.neuyi.in']) {
      const destination = new URL(target);
      destination.search = '?src=old-guide';
      const response = worker.fetch(new Request('https://'+host+variant+'?src=old-guide', {method:'HEAD'}));
      assert.equal(response.status, 301);
      assert.equal(response.headers.get('Location'), destination.href);
      assert.equal(await response.text(), '');
      checks++;
    }
  }
}
assert.equal(request('/assets/neuyi-lab.webp').status,404);checks++;
console.log('Final Commerce-only response/security checks passed: '+checks+'; moved pages redirect and verification remains available.');

const handout = request('/free-cma-mock-test.pdf');
assert.equal(handout.status,200);
assert.equal(handout.headers.get('content-type'),'application/pdf');
assert.deepEqual(Buffer.from(await handout.arrayBuffer()),readFileSync('public/free-cma-mock-test.pdf'));
const cma = await request('/cma-challenge/').text();
assert.match(cma,/<h1>Free CMA mock test<\/h1>/);
assert.equal((cma.match(/class="quick-set"/g)||[]).length,3);
const quickItems=[...cma.matchAll(/<fieldset data-correct="(\d)">(.*?)<\/fieldset>/gs)];
assert.equal(quickItems.length,15);
for (const [,i,item] of quickItems) {
  const options=[...item.matchAll(/value="\d">([^<]+)<\/label>/g)].map(m=>m[1]);
  assert.equal(new Set(options).size,4);
  assert.ok(item.includes('<strong>'+options[Number(i)]+'.</strong>'));
}
console.log('CMA PDF, three levels, 15 questions, 60 options and solution mappings passed.');
