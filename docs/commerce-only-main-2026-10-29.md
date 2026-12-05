# Commerce-only main Site — 29 October 2026

Requested scope: make neuyi.in a polished Commerce-only entry point.
Existing public project: `appgprj_6abc6caa3d648191b2133f22dd221acb`.
Opened v19 source `af7bfaab8314b46623e772b72a584a3f66e878a0` using the
Sites source workflow; use native publication results for the resulting version.

## Result

- Replaced the two-product chooser with a Commerce homepage: nine explicit
  course signup destinations, working ROCE sample, Learn/Practice/Mock/Review
  explanation, full-mock preview, Finance Career Pack, free guides and support.
- Rebuilt overview, About and guide-directory pages. Preserved all six Commerce
  subject articles and their worked examples and official reference links.
- Applied the approved navy/teal logo and icons, coordinated indigo/violet/aqua
  accents, responsive navigation and clearer typography across ten live pages.
- Removed Science cards, app/account links, contact details, structured-data
  descriptions and guide-directory entries from the main Site. Removed its
  three lab guides and Science marketing page from the public source.
- Old Science marketing routes return HTTP410/noindex with a Commerce home
  link; aliases still normalize safely. The separate Science app/data were
  not accessed or modified. Existing ERP redirect handling is preserved.
- Ten Commerce pages remain in the sitemap. Canonicals, unique metadata,
  restrictive production CSP, SRI/cache fingerprints and Google verification
  remain intact. Build now refreshes integrity before packaging assets.
- Commerce app, user accounts, purchase records and payment pause unchanged.
  Public copy distinguishes free questions, private invitations, pending
  written marks and the optional tester AI pilot.

## Validation

- Production build and JavaScript syntax check pass.
- Crawl/source check: ten pages, 268 local links and 60 asset references;
  valid sitemap, metadata, Google verification, CSP and integrity.
- 101 Worker response/security checks: active pages, GET/HEAD/ETag, canonical
  aliases, encoded/control-path rejection, verification, retired410 routes,
  absence of retired content and security headers.
- Browser: real sample profit change gives30%; doubling capital returns15%;
  Work it out and Explain it modes show the matching formula/explanation.
- Browser mobile frames contain the real homepage: 320px frame has305px
  content viewport, 390px frame375px, 768px frame753px. All three report
  scrollWidth equal to clientWidth after fixing the header and decorative
  preview overflow. Menu opens and Escape closes it. Desktop homepage and
  the original ACCA guide were visually inspected.
- These are cloud-browser responsive checks, not physical-phone testing.

The Node development server runs only under the managed Sites preview daemon.
It omits HTTPS upgrading on that HTTP preview and permits same-origin frames
only for a temporary QA document. Production retains HTTPS upgrading and
`frame-src 'none'`. The temporary QA file is removed before release.
