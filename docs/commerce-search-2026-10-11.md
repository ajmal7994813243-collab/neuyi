# Commerce and professional-exam search coverage

The main education site now gives Commerce, ACCA, CA, CMA, EA and CS learners directly linked study guides rather than leaving most qualifications as labels in a course list. The existing ACCA guide is retained. New public guides cover accounting foundations, CA preparation, CMA India and US practice, Enrolled Agent preparation and CS CSEET study.

Each new guide contains original worked examples or exercises, explanations, explicit assumptions, current beta coverage and official resource links. The guides are accessible without a login. They do not reproduce official examination papers or assert accreditation, endorsement, complete syllabus coverage, exam outcomes or available AI feedback.

Course scope is explicit: CA Foundation, Inter and Final are listed; the CMA India beta is Foundation, while CMA US lists Parts 1 and 2; EA lists the three SEE parts; the current CS choice is CSEET, without claiming Executive or Professional coverage. CSEET references use ICSI's restructured material from June 2026 onwards. The original tax exercise uses a fictional flat rate and is not a tax-return calculation.

## Public URLs

- `https://neuyi.in/commerce/`
- `https://neuyi.in/learn/commerce-accounting-basics/`
- `https://neuyi.in/learn/acca-exam-practice/`
- `https://neuyi.in/learn/ca-exam-practice/`
- `https://neuyi.in/learn/cma-exam-practice/`
- `https://neuyi.in/learn/ea-exam-practice/`
- `https://neuyi.in/learn/cs-cseet-preparation/`

The homepage, Commerce overview and guide directory link to all six Commerce guides. Course cards link to the relevant guide, and the guides offer related study plus a route to the Commerce app. Existing Science content and its separate app entry remain available. No ERP marketing content is introduced.

## Search implementation

Homepage and Commerce metadata now describe all requested study routes. Every guide has unique metadata, its own canonical URL, indexable HTML, matching WebPage/Article/BreadcrumbList structured data and a sitemap entry. The directory's ItemList reflects all nine guides. New routes are registered in the Worker so they return indexable pages rather than the non-page noindex header. URL variants permanently redirect to the canonical trailing-slash path. Existing domain redirects, verification, CSP, SRI and content fingerprints remain in place.

A minimal dependency-free package manifest exposes the existing Worker build through the supported Sites build helper. It does not introduce a framework or runtime dependency.

## References verified on 11 October 2026

- Google Search Essentials: https://developers.google.com/search/docs/essentials
- Google helpful-content guidance: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- ICAI study-material directory: https://www.icai.org/post/study-material-nset
- ICMAI syllabus and study resources: https://icmai.in/ClntStudents/CMASyllabus
- IMA certification information: https://www.imaglobal.org/certifications
- IRS Enrolled Agent and SEE questions: https://www.irs.gov/tax-professionals/enrolled-agents/enrolled-agents-frequently-asked-questions
- ICSI restructured CSEET: https://www.icsi.edu/students/restructured-cseet
- ACCA study support: https://www.accaglobal.com/gb/en/student/exam-support-resources.html

## Verification and limits

The crawl-surface check passes for 14 pages, 486 local links and 113 asset references, including unique titles/descriptions, correct canonicals, sitemap membership, preserved Google verification and matching CSP/SRI. Original numeric examples and article-to-page identities were separately checked. The production Worker build succeeds and all 83 Worker response checks pass, including new route redirects and exact per-page canonicals.

No supported browser-control skill is available, so visual browser/mobile QA is not claimed. GSC Wizard returns `payment_required` because its trial/subscription is inactive. Google URL Inspection, sitemap resubmission, current index status and ranking are therefore not verified through Search Console. The sitemap remains publicly discoverable via robots.txt. Technical eligibility and publication do not guarantee that Google indexes a page or ranks it for broad, competitive searches.
