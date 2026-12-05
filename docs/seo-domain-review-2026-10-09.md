# NEUYI education website and domain review

The education website contains Science and Commerce. Jewellery ERP remains a separate public product at `https://erp.neuyi.in/` and is absent from the education site's pages, navigation, structured data and sitemap.

The preferred education origin is `https://neuyi.in`. The Worker returns permanent redirects from the previous hosting domains and `www.neuyi.in`, normalises page aliases, and redirects the retired `/erp/` landing page to the independent ERP website. Redirect targets are fixed, and queries are preserved.

The Google verification file is served unchanged at its exact `.html` path. This remains accessible on previously verified hosts. Public pages have unique metadata, self-referencing canonical URLs, consistent NEUYI site-name data and a four-page sitemap. Unknown paths return HTTP 404 with noindex; the old landing page returns a redirect rather than a duplicate page.

The existing asset sources moved from `dist/` to `public/`. The dependency-free build embeds them in a Worker, which applies the existing security headers and Content Security Policy to actual responses. `dist/` is generated output, not an additional source copy.

Validation: four-page SEO and link checks; asset integrity and CSP hashes; 48 Worker response checks; 11 checks against the compiled Cloudflare Worker; and 11 navigation/sample interaction checks. Tests use public assets and local disposable runtimes, with no writes to learner or business data.

Observed before deployment: neuyi.in served HTTP 200 with an indexable page, the correct canonical and no noindex response header. Browser, Googlebot-style and Google Inspection-style requests succeeded. The custom domain and HTTPS were active. These checks do not establish actual Google index status or prove access from Google's own crawler network.

Search Console inspection and sitemap submission could not be checked through the connected service because its subscription had expired. Public search results are not conclusive evidence of indexing. Google selects the displayed site name and canonical after crawling; source changes cannot guarantee an immediate search-result update.

Build and verify:

```sh
node scripts/refresh-integrity.mjs
python scripts/verify-site.py
node --check public/script.js
node scripts/build-worker.mjs
node scripts/verify-worker.mjs
```

## Search-result follow-up — 2026-10-11

The owner's screenshot still showed the old `neuyi-commerce-science.ajmal7994813243.chatgpt.site` result with the site name “ChatGPT”. Live HTTP checks found a platform-managed 307 from that indexed hostname to `neuyi.ajmal7994813243.chatgpt.site`, followed by the Worker's 301 to `https://neuyi.in/`. The native Site slug was restored to `neuyi-commerce-science` so the indexed hostname reaches the Worker's permanent redirect directly. The public custom domain remains `https://neuyi.in`, with the same project and public audience.

The preferred `WebSite.name` and `og:site_name` are now explicitly `neuyi.in`, with `NEUYI` as the alternate structured-data name. The organization and product branding remain NEUYI. Public brand images no longer carry the blanket non-page `noindex` response header. Canonical URLs, verification content, page redirects and security headers are preserved; the sitemap dates reflect this metadata update.

Verification: four-page SEO/link/integrity checks and all 48 existing Worker response checks passed. No browser control is available in this environment; no visual layout was changed. GSC Wizard again returned `payment_required`, so Google URL Inspection, sitemap resubmission and an indexing request were not completed. Google controls the displayed name and URL after recrawling; this update does not establish that the Google search result has changed.

Google references: https://developers.google.com/search/docs/appearance/site-names and https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes.

## Learning-content SEO update — 2026-10-11

The owner requested stronger search visibility after manually confirming that neuyi.in was indexed and successfully requesting a recrawl in Google Search Console. The new homepage heading includes NEUYI in visible text; its title and description describe the actual Commerce and Science products. The footer also identifies the official domain in readable text.

Added a public `/learn/` directory and four distinct guides: `/learn/acca-exam-practice/`, `/learn/virtual-physics-lab/`, `/learn/virtual-chemistry-lab/` and `/learn/virtual-biology-lab/`. Each guide contains original worked examples, reasoning, limitations and links to official ACCA or OpenStax references. The numeric examples are expressly illustrative, not fabricated learner results. The existing beta coverage and coming-soon AI status are preserved. There are no claimed reviews, endorsements, exam-pass guarantees, complete syllabuses or clinical validation.

The guides are linked from the homepage, the relevant product page and the shared navigation. Each has its own title, description and canonical, plus WebPage, Article and BreadcrumbList data that matches visible content. The directory has an ItemList. The sitemap now contains nine public education pages. No ERP content was added to the education site.

Image content URLs now carry deterministic fingerprints, activating the existing Worker's immutable caching policy. Favicon URLs stay stable. Font origins are preconnected. This is a delivery improvement, not a measured Core Web Vitals or ranking claim.

Validation: nine-page crawl/metadata checks, 256 local links, 73 asset references, valid sitemap and CSP/SRI, and 63 Worker response checks. Browser QA is unavailable in this environment. Google indexing and ranking of the new pages are not established by source checks or publication. Google Search Console sitemap submission remains a separate account-side step because the connected GSC Wizard service returns `payment_required`.

Google guidance used: https://developers.google.com/search/docs/fundamentals/seo-starter-guide, https://developers.google.com/search/docs/fundamentals/creating-helpful-content, https://developers.google.com/search/docs/appearance/structured-data/article and https://developers.google.com/search/docs/appearance/structured-data/breadcrumb.
