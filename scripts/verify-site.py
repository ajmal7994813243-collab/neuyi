"""Validate the public crawl surface and security-sensitive asset references."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import base64
import hashlib
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path('public').resolve()
ORIGIN = 'https://neuyi.in'
ROUTES = ['/', '/commerce/', '/about/', '/learn/', '/learn/acca-exam-practice/', '/learn/commerce-accounting-basics/', '/learn/ca-exam-practice/', '/learn/cma-exam-practice/', '/learn/ea-exam-practice/', '/learn/cs-cseet-preparation/', '/learn/acca-pm-throughput-accounting/', '/learn/acca-pm-section-c-20-mark-question/', '/learn/cma-inter-cost-sheet/', "/acca-challenge/", "/cma-challenge/", "/cma-foundation-mock-test/", "/cma-inter-mock-test/", "/cma-final-mock-test/", "/cma-us-challenge/", "/cma-inter-paper-8-cost-accounting/", "/cma-inter-paper-6-financial-accounting/", "/cma-inter-group-1/", "/acca-pm-mock-exam/", "/acca-fr-mock-exam/", "/cma-us-part-1-mock-test/", "/cma-us-part-2-mock-test/", "/cma-inter-paper-5-business-laws-ethics/", "/cma-inter-paper-7-taxation/", "/cma-inter-paper-9-operations-strategic-management/", "/cma-inter-paper-10-corporate-accounting-auditing/", "/cma-inter-paper-11-financial-management-data-analytics/", "/cma-inter-paper-12-management-accounting/", "/cma-foundation-paper-2-accounting/", "/cma-foundation-paper-3-maths-statistics/", "/cma-final-paper-16-strategic-cost-management/", "/acca-fm-mock-exam/", "/acca-aa-mock-exam/", "/cma-inter-group-2/", "/free-mcq-practice/", "/cma-inter-mcq/"]


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.nodes = []
        self.ids = set()
        self.duplicates = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.nodes.append((tag, attrs))
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                self.duplicates.append(attrs['id'])
            self.ids.add(attrs['id'])

    def select(self, tag, **attrs):
        return [a for t, a in self.nodes if t == tag and all(a.get(k) == v for k, v in attrs.items())]


texts = {route: (ROOT / route.strip('/') / 'index.html').read_text() for route in ROUTES}
pages = {route: Page(text) for route, text in texts.items()}
headers = (ROOT / '_headers').read_text()
titles = set()
descriptions = set()
checked_links = 0
checked_assets = 0
for route, page in pages.items():
    text = texts[route]
    assert not re.search(r"jewellery|\bERP\b|erp\.neuyi\.in|/erp/|science|virtual-(?:physics|chemistry|biology)|zuwa", text, re.I), route
    assert not page.duplicates, (route, page.duplicates)
    assert len(page.select('h1')) == 1, route
    assert len(page.select('main')) == 1, route
    assert page.select('html', lang='en'), route
    canonical = page.select('link', rel='canonical')
    assert len(canonical) == 1 and canonical[0]['href'] == ORIGIN + route, route
    description = page.select('meta', name='description')
    assert len(description) == 1 and 70 <= len(description[0]['content']) <= 180, route
    descriptions.add(description[0]['content'])
    title = re.findall(r'<title>(.*?)</title>', text)
    assert len(title) == 1 and 20 <= len(title[0]) <= 85, route
    titles.add(title[0])
    assert page.select('meta', name='robots')[0]['content'].startswith('index, follow'), route
    assert page.select('meta', property='og:url')[0]['content'] == ORIGIN + route, route
    assert not re.search(r'\s+on[a-z]+\s*=', text, re.I), route
    assert not re.search(r'(?:href|src)\s*=\s*["\']javascript:', text, re.I), route
    for attrs in page.select('a'):
        href = attrs.get('href', '')
        parts = urlsplit(href)
        if parts.scheme in ('mailto', 'tel'):
            continue
        if parts.netloc and parts.netloc != 'neuyi.in':
            assert parts.scheme == 'https', (route, href)
            if attrs.get('target') == '_blank':
                assert {'noopener', 'noreferrer'} <= set(attrs.get('rel', '').split()), href
            continue
        target = parts.path or route
        if target == '/free-cma-mock-test.pdf':
            assert 'download' in attrs and (ROOT / target[1:]).read_bytes().startswith(b'%PDF-')
            checked_links += 1
            continue
        if 'data-screen-preview' in attrs:
            assert any(urlsplit(img['src']).path == target for img in page.select('img')), (route, href)
            assert attrs.get('aria-label') and target.startswith('/screens/'), (route, href)
            assert (ROOT / target.lstrip('/')).is_file(), (route, href)
            assert any(urlsplit(s['src']).path == '/screen-viewer.js' for s in page.select('script') if 'src' in s), route
            checked_links += 1
            continue
        assert target in pages, (route, href)
        if parts.fragment:
            assert unquote(parts.fragment) in pages[target].ids, (route, href)
        checked_links += 1
    for tag, attrs in page.nodes:
        key = 'src' if tag in ('img', 'script') else 'href' if tag == 'link' and attrs.get('rel') in ('stylesheet', 'icon', 'apple-touch-icon') else None
        if not key or key not in attrs:
            continue
        url = urlsplit(attrs[key])
        assert not url.netloc and url.path.startswith('/'), (route, attrs)
        path = ROOT / url.path.lstrip('/')
        assert path.is_file(), (route, path)
        if tag == 'img':
            assert all(k in attrs for k in ('alt', 'width', 'height')), (route, attrs)
        if tag == 'script' or attrs.get('rel') == 'stylesheet':
            expected = 'sha384-' + base64.b64encode(hashlib.sha384(path.read_bytes()).digest()).decode()
            assert attrs.get('integrity') == expected, (route, path)
            fingerprint = hashlib.sha256(path.read_bytes()).hexdigest()[:12]
            assert url.query == 'v=' + fingerprint, (route, path)
        checked_assets += 1
    structured = re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', text)
    assert len(structured) == 1, route
    for block in structured:
        data = json.loads(block)
        assert data['@context'] == 'https://schema.org'
        assert any(node.get('url') == ORIGIN + route and any(t in ('WebPage', 'CollectionPage', 'Article') for t in (node['@type'] if isinstance(node['@type'], list) else [node['@type']])) for node in data['@graph'])
        digest = base64.b64encode(hashlib.sha256(block.encode()).digest()).decode()
        assert "'sha256-" + digest + "'" in headers, route
    signins = page.select('a', **{'class':'site-sign-in'})
    assert len(signins) == 1, route
    challenge_signup = next((link['href'] for link in page.select('a') if link.get('href', '').startswith('https://commerce.neuyi.in/signup?next=')), None)
    expected_login = challenge_signup.replace('/signup?', '/login?', 1) if 'data-challenge-track=' in text else 'https://commerce.neuyi.in/login'
    assert signins[0]['href'] == expected_login, (route, signins[0]['href'])
    assert 'href="/#contact"' not in text and 'https://commerce.neuyi.in/contact' in text, route
    for nav in ('Main navigation', 'Footer navigation'):
        assert page.select('nav', **{'aria-label': nav}), (route, nav)
    for product in ['/commerce/']:
        assert any(a.get('href') == product for a in page.select('a')), (route, product)

assert len(titles) == len(descriptions) == len(ROUTES)
sitemap = ET.parse(ROOT / 'sitemap.xml')
ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
assert {node.text for node in sitemap.findall('.//s:loc', ns)} == {ORIGIN + r for r in ROUTES}
robots = (ROOT / 'robots.txt').read_text()
assert 'Sitemap: ' + ORIGIN + '/sitemap.xml' in robots
assert not re.search(r'^Disallow:\s*/\s*$', robots, re.M)
assert (ROOT / 'google01e39935953fc316.html').read_text().strip() == 'google-site-verification: google01e39935953fc316.html'
for name in ('Content-Security-Policy:', 'Strict-Transport-Security:', 'X-Content-Type-Options: nosniff', 'Referrer-Policy: no-referrer'):
    assert name in headers, name
assert "'unsafe-inline'" not in headers and "'unsafe-eval'" not in headers
assert not list(ROOT.rglob('*.map')) and not list(ROOT.rglob('.env*'))
assert 'https://commerce.neuyi.in/login' in texts['/']
challenge_routes = [route for route in ROUTES if 'challenge' in route or route in ('/cma-inter-mock-test/', '/cma-final-mock-test/', '/cma-foundation-mock-test/')]
assert len(challenge_routes) == 6
for route in ['/', *challenge_routes]:
    page = pages[route]
    assert 'sample' in page.ids
    assert len(page.select('input', type='radio', name='sample-answer')) == 4
    assert 'data-answer-reveal' in texts[route] and 'launch-calendar-preview' in texts[route]
    assert '"FAQPage"' in texts[route]
    assert 'regular practice and extra mocks start at ₹499 per paper for 30 days.' in texts[route]
    assert len(page.select('meta', name='description')[0]['content']) <= 155
    if route != '/':
        assert any(a.get('href','').startswith('https://commerce.neuyi.in/signup?next=') for a in page.select('a'))
assert 'why-neuyi' in pages['/about/'].ids and pages['/about/'].select('meta', name='twitter:card')[0]['content'] == 'summary_large_image'
assert 'mock-exams' in pages['/'].ids and 'profit-range' in pages['/commerce/'].ids
directory = pages['/learn/']
article_routes = {route for route in ROUTES if route.startswith('/learn/') and route != '/learn/'}
assert article_routes == {a['href'] for a in directory.select('a', **{'class': 'directory-article'})}
assert {'#acca', '#ca', '#cma', '#cs', '#ea', '#accounting'} <= {a['href'] for a in directory.select('a')}
for article, course in [('cs-cseet-preparation', 'cs'), ('ea-exam-practice', 'ea'), ('commerce-accounting-basics', 'commerce')]:
    links = {a['href'] for a in pages['/learn/' + article + '/'].select('a')}
    assert 'https://commerce.neuyi.in/billing?course=' + course in links, article
    assert 'https://commerce.neuyi.in/signup?course=' + course in links, article
    assert '/#courses' not in links, article
assert pages['/learn/cma-exam-practice/'].select('a', href='/cma-us-challenge/')
for route in (route for route in ROUTES if route.startswith('/learn/') and route != '/learn/'):
    page = pages[route]
    assert 'sample-question' in page.ids, route
    choices = page.select('input', type='radio', name='sample-answer')
    quiz = [attrs for tag, attrs in page.nodes if tag == 'div' and 'data-quiz' in attrs]
    assert len(choices) == 4 and len(quiz) == 1, route
    assert sum(option['value'] == quiz[0]['data-answer'] for option in choices) == 1, route
    assert 'data-check-answer' in texts[route] and 'data-answer-reveal' in texts[route], route
    assert any(tag == 'script' and attrs.get('src', '').startswith('/challenge.js?') for tag, attrs in page.nodes), route

assert not re.search(r'science|virtual-(?:physics|chemistry|biology)', (ROOT/'sitemap.xml').read_text(),re.I)
print(json.dumps({'pages': len(pages), 'local_links': checked_links, 'assets': checked_assets, 'sitemap': 'valid', 'metadata': 'unique', 'verification': 'preserved', 'CSP_and_integrity': 'valid'}))

# Check topic destinations, answer keys and the complete index before deployment.
sets = {u for u,body in texts.items() if 'class="paper-box"' in body}
index = texts['/free-mcq-practice/']
catalogue = {a['href'] for a in pages['/free-mcq-practice/'].select('a') if a.get('href') in sets}
assert len(sets) == 20 and catalogue == sets
questions = set()
total = 0
for u in sets:
    text = texts[u]
    rows = re.findall(r'<details id="(q\d+)" data-right="(\d)">(.*?)</details>',text,re.S)
    assert len(rows) == (15 if 'inter-group-' in u or u == '/cma-inter-mcq/' else 5), u
    for idx,(anchor,right,content) in enumerate(rows,1):
        assert anchor == 'q'+str(idx) and 'href="'+u+'#'+anchor+'"' in index
        choices = re.findall(r'<li>([^<]*)</li>',content)
        assert len(set(choices)) == 4 and '<b>Answer · '+choices[int(right)]+'</b>' in content
        total += 1
        questions.add(re.search(r'<strong>([^<]+)</strong>',content)[1])
    assert 'href="/free-mcq-practice/"' in text
    assert 'https://commerce.neuyi.in/signup?next=' in text
    if u.startswith('/cma-') and not u.startswith('/cma-us-'):
        assert '%3Flevel%3D'+u.split('-')[1]+'&amp;course=cma-india' in text
assert 'Choose Paper 8 after signup' in texts['/cma-inter-mock-test/']
assert total == len(questions) == 130
for u,body in texts.items():
    for node in json.loads(re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>',body)[1])['@graph']:
        if node['@type'] in ['BreadcrumbList','ItemList']:
            for ix,entry in enumerate(node['itemListElement'],1):
                assert entry['position']==ix and entry.get('url',entry.get('item')) in [ORIGIN+p for p in pages]
            if node['@type']=='BreadcrumbList':
                assert node['itemListElement'][-1]['item'] == ORIGIN+u
print(f'Passed {len(sets)} sets, {total} topic links, {len(questions)} unique questions and all breadcrumbs.')
