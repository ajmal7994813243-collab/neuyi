# NEUYI Commerce

[Choose a free CMA mock test](https://neuyi.in/cma-challenge/) for CMA India Foundation, Intermediate or Final. Choose a level to see the format, try a public example and start a timed paper.

## Practice material for students and study groups

[Download Set 01 with worked answers (PDF)](public/free-cma-mock-test.pdf). Allow five minutes for your level. Print only the question pages for a group session, then compare the methods on the corresponding answer page.

| Level | Focus | Questions | Solutions |
| --- | --- | --- | --- |
| [Foundation](https://neuyi.in/cma-foundation-mock-test/) | Accounting and business maths | Page 1 | Page 4 |
| [Intermediate](https://neuyi.in/cma-inter-mock-test/) | Cost accounting and financial management | Page 2 | Page 5 |
| [Final](https://neuyi.in/cma-final-mock-test/) | Strategic cost and performance decisions | Page 3 | Page 6 |

For further practice, work through the [CMA Inter Paper 8 cost sheet](https://neuyi.in/learn/cma-inter-cost-sheet/) and check which inventory adjustment affects each subtotal.

NEUYI writes independent practice material. The short sets are revision exercises. See [ICMAI](https://icmai.in/) for official exam information.

## Website development

The site uses HTML, CSS and JavaScript in `public/`. The Worker serves the generated assets and manages redirects. Run these checks with Node.js and Python 3 from the repository root.

```sh
npm run build
python3 scripts/verify-site.py
node scripts/verify-worker.mjs
node scripts/verify-analytics.mjs
```
