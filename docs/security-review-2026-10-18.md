# NEUYI website security review — 18 October 2026

Scope: the public neuyi.in landing website, its generated asset Worker,
canonical redirects and browser security headers. Commerce application
authentication, paid access and owner APIs are reviewed separately in the
neuyi-commerce project.

## Fixed

Percent-encoded CR/LF in a path on a legacy hostname was decoded and included in
the canonical redirect Location. The Fetch Headers implementation correctly
refused the header, but the uncaught exception produced a server error instead
of a controlled response. This was reproduced against the built local Worker.
No successful response-header injection was observed.

Decoded control characters, DEL and backslashes now return the existing
no-store 404 before redirect construction or asset lookup. Normal canonical
redirects, query parameters, search verification and public assets are preserved.

## Architecture and validation

The site serves an explicit generated whitelist of static assets. It has no
learner account database, API credentials or user-write API. Unsupported methods
return 405. HTML uses CSP hashes and local script integrity; source/configuration
paths are not in the deployed asset whitelist.

- Built Worker: 95 response/security checks, including 12 encoded-control
  regressions across canonical and legacy hostnames.
- Static structure: 14 pages, 486 local links and 113 asset references checked;
  sitemap, unique metadata, verification and CSP/integrity checks pass.
- The custom Worker builds successfully and source whitespace checks pass.

The corrected source is published through the existing Sites project, retaining
the public audience. This review does not claim a browser/device audit, external
penetration test or validation of the separate Science and ERP applications.
