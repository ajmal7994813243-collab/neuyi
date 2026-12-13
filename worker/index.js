const CANONICAL_ORIGIN = 'https://neuyi.in';
const OLD_HOSTS = new Set([
  'www.neuyi.in', 'neuyi.com', 'www.neuyi.com',
  'neuyi.ajmal7994813243.chatgpt.site',
  'neuyi-commerce-science.ajmal7994813243.chatgpt.site',
]);
const PAGES = new Set(["/", "/commerce/", "/about/", "/learn/", "/learn/acca-exam-practice/", "/learn/commerce-accounting-basics/", "/learn/ca-exam-practice/", "/learn/cma-exam-practice/", "/learn/ea-exam-practice/", "/learn/cs-cseet-preparation/", "/learn/acca-pm-throughput-accounting/", "/learn/acca-pm-section-c-20-mark-question/", "/learn/cma-inter-cost-sheet/", "/acca-challenge/", "/cma-challenge/", "/cma-foundation-mock-test/", "/cma-inter-mock-test/", "/cma-final-mock-test/", "/cma-us-challenge/", "/cma-inter-paper-8-cost-accounting/", "/cma-inter-paper-6-financial-accounting/", "/cma-inter-group-1/", "/acca-pm-mock-exam/", "/acca-fr-mock-exam/", "/cma-us-part-1-mock-test/", "/cma-us-part-2-mock-test/", "/cma-inter-paper-5-business-laws-ethics/", "/cma-inter-paper-7-taxation/", "/cma-inter-paper-9-operations-strategic-management/", "/cma-inter-paper-10-corporate-accounting-auditing/", "/cma-inter-paper-11-financial-management-data-analytics/", "/cma-inter-paper-12-management-accounting/", "/cma-foundation-paper-2-accounting/", "/cma-foundation-paper-3-maths-statistics/", "/cma-final-paper-16-strategic-cost-management/", "/acca-fm-mock-exam/", "/acca-aa-mock-exam/", "/cma-inter-group-2/", "/free-mcq-practice/", "/cma-inter-mcq/"]);
const MOVED_PAGES = new Map([
  ['/plans/', 'https://commerce.neuyi.in/plans'],
  ['/science/', 'https://science.neuyi.in/'],
  ['/learn/virtual-physics-lab/', 'https://science.neuyi.in/#subjects'],
  ['/learn/virtual-chemistry-lab/', 'https://science.neuyi.in/#subjects'],
  ['/learn/virtual-biology-lab/', 'https://science.neuyi.in/#subjects'],
]);
const VERIFICATION = '/google01e39935953fc316.html';

function headers(extra = {}) {
  return new Headers({...SECURITY_HEADERS, ...extra});
}

function redirect(location) {
  return new Response(null, {
    status: 301,
    headers: headers({Location: location, 'Cache-Control': 'public, max-age=300'}),
  });
}

function notFound(request) {
  const content = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Page not found | NEUYI</title></head><body><main><h1>Page not found</h1><p><a href="https://neuyi.in/">Return to NEUYI</a></p></main></body></html>';
  return new Response(request.method === 'HEAD' ? null : content, {
    status: 404,
    headers: headers({'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, follow', 'Cache-Control': 'no-store'}),
  });
}

function normalPagePath(path) {
  if (path === '/index.html' || path === '/index') return '/';
  for (const route of [...PAGES, ...MOVED_PAGES.keys()]) {
    if (route !== '/' && [route.slice(0, -1), route + 'index.html', route + 'index'].includes(path)) return route;
  }
  return path;
}

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, {status: 405, headers: headers({Allow: 'GET, HEAD', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store'})});
    }
    if (/%(?:2f|5c|00)/i.test(url.pathname)) return notFound(request);
    let path;
    try {path = decodeURIComponent(url.pathname);} catch {return notFound(request);}
    if (/[\\\u0000-\u001f\u007f]/.test(path)) return notFound(request);

    // Keep the exact verification file accessible on previously verified hosts.
    if (path !== VERIFICATION) {
      if (['/erp', '/erp/', '/erp/index', '/erp/index.html'].includes(path)) {
        return redirect('https://erp.neuyi.in/' + url.search);
      }
      const normalized = normalPagePath(path);
      const moved = MOVED_PAGES.get(normalized);
      if (moved) {
        const destination = new URL(moved);
        destination.search = url.search;
        return redirect(destination.href);
      }
      if (OLD_HOSTS.has(url.hostname) || url.protocol === 'http:' || normalized !== path) {
        const target = url.hostname === 'neuyi-commerce-home.ajmal-hussai-2659.chatgpt.site' ? 'https://' + url.hostname : CANONICAL_ORIGIN;
        return redirect(target + normalized + url.search);
      }
      path = normalized;
    }

    const asset = ASSETS[path];
    if (!asset) return notFound(request);
    const analyticsScript = path === '/neuyi-analytics.js';
    const configuredId = env?.NEUYI_GA_MEASUREMENT_ID;
    const measurementId = typeof configuredId === 'string' && /^G-[A-Z0-9]{7,14}$/.test(configuredId) ? configuredId : '';
    const analyticsBody = analyticsScript ? asset.data.replace('__NEUYI_MEASUREMENT_ID__', measurementId) : null;
    const etag = analyticsScript ? asset.etag.slice(0, -1) + '-' + (measurementId || 'inactive') + '"' : asset.etag;
    const fingerprinted = !analyticsScript && /\.(?:css|js|png|webp|svg)$/.test(path) && url.searchParams.get('v') === asset.fingerprint;
    const responseHeaders = headers({
      'Content-Type': asset.type,
      ETag: etag,
      'Cache-Control': fingerprinted ? 'public, max-age=31536000, immutable' : PAGES.has(path) || analyticsScript ? 'public, max-age=0, must-revalidate' : 'public, max-age=300',
    });
    if (path === '/neuyi-analytics.js' || path === '/neuyi-analytics.css') {
      responseHeaders.set('Cross-Origin-Resource-Policy', 'same-site');
    }
    // Public brand images identify NEUYI in search results and should be indexable.
    const brandImage = path.startsWith('/brand/') && asset.type.startsWith('image/');
    if (!PAGES.has(path) && !brandImage) responseHeaders.set('X-Robots-Tag', 'noindex, follow');
    if (request.headers.get('If-None-Match') === etag) {
      return new Response(null, {status: 304, headers: responseHeaders});
    }
    responseHeaders.set('Content-Length', String(analyticsBody === null ? asset.length : new TextEncoder().encode(analyticsBody).length));
    let body = null;
    if (request.method !== 'HEAD') body = asset.binary ? Uint8Array.from(atob(asset.data), char => char.charCodeAt(0)) : analyticsBody ?? asset.data;
    return new Response(body, {status: 200, headers: responseHeaders});
  },
};
