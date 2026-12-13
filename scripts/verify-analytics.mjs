import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const workerCode = readFileSync('dist/server/index.js');
const {default:worker} = await import('data:text/javascript;base64,'+workerCode.toString('base64'));
const testId = 'G-NEUYITEST1';
const assetUrl = 'https://neuyi.in/neuyi-analytics.js';
const configured = worker.fetch(new Request(assetUrl), {NEUYI_GA_MEASUREMENT_ID:testId});
const inactive = worker.fetch(new Request(assetUrl), {NEUYI_GA_MEASUREMENT_ID:'invalid<secret>'});
const configuredCode = await configured.text();
const inactiveCode = await inactive.text();
assert.equal(configured.headers.get('Cross-Origin-Resource-Policy'),'same-site');
assert.equal(Number(configured.headers.get('Content-Length')),Buffer.byteLength(configuredCode));
assert.notEqual(configured.headers.get('ETag'),inactive.headers.get('ETag'));
assert(!inactiveCode.includes('invalid<secret>'));
assert(inactiveCode.includes("const tag = '';"));

class Node {
  constructor(tag) { this.tag = tag; this.children = []; this.handlers = new Map(); this.classList = {toggle(){}}; }
  append(...nodes) { for (const child of nodes) child.parentElement = this; this.children.push(...nodes); }
  remove() { const parent = this.parentElement; if (parent) parent.children = parent.children.filter(x=>x!==this); }
  setAttribute() {}
  addEventListener(name,fn) { this.handlers.set(name,fn); }
  find(match) {
    if (match(this)) return this;
    for (const child of this.children) { const matchChild = child.find(match); if (matchChild) return matchChild; }
  }
}

function fixture(uri, cookieJar = new Map(), code = configuredCode) {
  const head = new Node('head'), body = new Node('body');
  const document = {
    head,body,readyState:'complete', visibilityState:'visible',
    referrer:'https://www.google.com/search?q=private-referrer',
    get cookie() { return [...cookieJar].map(([k,v])=>k+'='+v).join('; '); },
    set cookie(value) {
      const [item] = value.split(';');
      const [key,v] = item.split('=');
      if (value.includes('Max-Age=0')) cookieJar.delete(key);
      else cookieJar.set(key,v);
    },
    createElement(tag) { return new Node(tag); },
    getElementById(id) { return head.find(x=>x.id===id) || body.find(x=>x.id===id); },
    addEventListener() {},
    querySelector() { return null; },
  };
  const location = new URL(uri);
  const window = {addEventListener(){}};
  window.self = window.top = window;
  runInNewContext(code,{window,document,location,URL,URLSearchParams});
  const call = (label)=>body.find(x=>x.textContent===label)?.handlers.get('click')?.();
  const payload = ()=>JSON.parse(JSON.stringify(Array.from(window.dataLayer||[],item=>Array.from(item))));
  const googleScripts = ()=>head.children.filter(x=>x.tag==='script'&&x.src.startsWith('https://www.googletagmanager.com/'));
  return {window,location,call,body,payload,googleScripts,cookieJar};
}

const noTag = fixture('https://neuyi.in/',new Map(),inactiveCode);
assert.equal(noTag.googleScripts().length,0);
assert.equal(noTag.body.children.length,0);
const landing = fixture('https://neuyi.in/acca-challenge/?utm_source=instagram&utm_medium=organic_social&utm_campaign=dec26_acca_revision&utm_content=d1&email=private%40example.test');
landing.window.neuyiAnalytics.track('sample_answered',{course:'acca'});
assert.equal(landing.googleScripts().length,0);
assert.deepEqual(landing.payload(),[]);
landing.call('Continue without analytics');
assert.equal(landing.googleScripts().length,0);
landing.window.neuyiAnalytics.preferences();
landing.call('Allow analytics');
const first = landing.payload();
assert.equal(landing.googleScripts().length,1);
assert.deepEqual(first[0].slice(0,2),['consent','default']);
assert.equal(first[0][2].analytics_storage,'denied');
assert.equal(first[1][2].analytics_storage,'granted');
assert.equal(first[1][2].ad_user_data,'denied');
assert.equal(first.find(event=>event[0]==='config')[2].send_page_view,false);
const page = first.find(event=>event[1]==='page_view')[2];
assert.equal(page.page_location,'https://neuyi.in/acca-challenge/');
assert.equal(page.page_referrer,'https://www.google.com/');
assert.equal(page.campaign_source,'instagram');
assert.equal(page.campaign_content,'d1');
landing.window.neuyiAnalytics.track('sample_answered',{course:'acca',contact:'private@example.test'});
landing.window.neuyiAnalytics.track('sample_answered',{course:'invalid'});
assert.equal(landing.payload().filter(event=>event[1]==='sample_answered').length,1);
assert(!JSON.stringify(landing.payload()).includes('private'));

const app = fixture('https://commerce.neuyi.in/signup?next=%2Facca-challenge%3Fsrc%3Dwa_acca_d1&visit=private-id',landing.cookieJar);
assert.equal(app.googleScripts().length,1,'The shared choice applies to Commerce');
app.window.neuyiAnalytics.track('sign_up',{course:'acca',method:'mobile',userId:'private-id'});
const signup = app.payload().find(event=>event[1]==='sign_up')[2];
assert.equal(signup.page_location,'https://commerce.neuyi.in/signup');
assert.equal(signup.method,'mobile');
assert(!JSON.stringify(app.payload()).includes('private-id'));
app.location.pathname = '/billing';
const purchase = {course:'acca',paper:'acca-pm',transaction_id:'12345678-1234-4234-8234-123456789abc',
  value:499,currency:'INR',plan:'paper-30-20261017-v2',contact:'private@example.test',payment_id:'private-payment'};
app.window.neuyiAnalytics.track('purchase',purchase);
app.window.neuyiAnalytics.track('purchase',purchase);
const paid = app.payload().filter(event=>event[1]==='purchase');
assert.equal(paid.length,1,'Refreshing the same payment cannot count a second purchase');
assert.equal(paid[0][2].value,499);
assert.equal(paid[0][2].currency,'INR');
assert.equal(paid[0][2].items[0].item_variant,'paper-30-20261017-v2');
assert(!JSON.stringify(paid).includes('private'));
for (const invalid of [{transaction_id:'private@example.test'},{value:NaN},{currency:'USD'},
  {plan:'controlled-paper-30-100-20261019'},{paper:'private@example.test'}])
  app.window.neuyiAnalytics.track('purchase',{...purchase,transaction_id:'22345678-1234-4234-8234-123456789abc',...invalid});
assert.equal(app.payload().filter(event=>event[1]==='purchase').length,1);
app.location.pathname = '/billing/receipt/private-id';
app.window.neuyiAnalytics.visit();
const before = app.payload().length;
app.window.neuyiAnalytics.track('checkout_started',{course:'acca',paper:'acca-pm'});
assert.equal(app.payload().length,before);
assert.equal(app.window['ga-disable-'+testId],true);
landing.window.neuyiAnalytics.preferences();
landing.call('Continue without analytics');
assert.equal(landing.window['ga-disable-'+testId],true);
assert.equal(fixture('https://commerce.neuyi.in/',landing.cookieJar).googleScripts().length,0);
const denied = fixture('https://commerce.neuyi.in/billing',landing.cookieJar);
denied.window.neuyiAnalytics.track('purchase',purchase);
assert.equal(denied.payload().filter(event=>event[1]==='purchase').length,0);
console.log('Analytics tests passed for opt-in, denial and revocation, cross-site choices, tagged links, redacted URLs, private routes and inactive setup.');

const linksTest = readFileSync('public/challenge.js','utf8');
for(const [slug,src,course,content] of [
  ['cma-us-part-2-mock-test','ig_us_d09_en','cma-us','d09_en'],
  ['acca-pm-mock-exam','ig_acca_d08_ml','acca','d08_ml'],
  ['cma-inter-paper-8-cost-accounting','ig_cma_d21_ml','cma-india','d21_ml']
]){
  const location = new URL('https://neuyi.in/'+slug+'/?src='+src+'&email=private');
  const signup = {href:'https://commerce.neuyi.in/signup?course='+course+'&next=%2F'+(course==='acca'?'acca-challenge':'cma-challenge'),addEventListener(){}};
  const local={href:'https://neuyi.in/learn/'};
  const document = {body:{dataset:{challengeTrack:course}},querySelector(){return null},
    querySelectorAll(s){return s==='a[href]'?[signup,local]:s==='[data-challenge-link]'?[signup]:[]}};
  runInNewContext(linksTest,{document,URLSearchParams,URL,location,crypto:{randomUUID:()=> 'test-visit'},fetch:async()=>({})});
  const end = new URL(signup.href);
  assert.equal(end.searchParams.get('visit'),'test-visit');
  assert.equal(end.searchParams.get('src'),src);
  assert.equal(new URL(end.searchParams.get('next'),end.origin).searchParams.get('src'),src);
  assert.equal(new URL(local.href).searchParams.get('src'),src);
  assert(!signup.href.includes('private'));
  const practice = fixture(location.href);
  practice.call('Allow analytics');
  practice.window.neuyiAnalytics.track('practice_started',{course});
  const signupView = fixture(signup.href,practice.cookieJar);
  signupView.window.neuyiAnalytics.track('sign_up',{course,method:'email'});
  for(const [site,name] of [[practice,'practice_started'],[signupView,'sign_up']]){
    let props=site.payload().find(e=>e[1]===name)[2];
    assert.equal(props.campaign_source,'instagram');
    assert.equal(props.campaign_content,content);
    assert(!JSON.stringify(props).includes('test-visit'));
  }
}
console.log('Instagram attribution tests passed across three courses and simulated signup.');
