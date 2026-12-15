# Acceptance tests (owner sign-off required)

Tick each item and record evidence (screenshot file name or order number) and the date. Launch only when every box is ticked and the owner has approved **in writing**.

Automated checks that support these: `npm test` (unit and theme structure), `npm run theme:check`, `npm run test:e2e` (set `E2E_BASE_URL`), Lighthouse CI, `npm run smoke`.

| # | Area | Test | Done | Evidence / order no. | Date |
|---|---|---|---|---|---|
| 1 | Brand | The approved logo, colours and fonts appear on the site, checkout, emails and favicon | [ ] | | |
| 2 | Pages | All 23 pages in the brief are live, plus the blog (`tests/e2e` "all 23 pages" passes) | [ ] | | |
| 3 | Navigation | Every menu link, tile, filter and search result leads to a relevant, non-empty page (e2e "empty collections" passes) | [ ] | | |
| 4 | Catalogue | The approved launch set is live with correct price, SKU, stock, images, benefit line and safety info | [ ] | | |
| 5 | Mobile | Home, menu, search, product, basket and checkout work on an iPhone | [ ] | | |
| 6 | Mobile | Same on an older Android phone | [ ] | | |
| 7 | Large text | With the phone's large-text accessibility setting on, nothing is cut off or overlapping | [ ] | | |
| 8 | Checkout | A successful **card** order; delivery, VAT and emails are correct | [ ] | | |
| 9 | Checkout | A successful **PayPal** order | [ ] | | |
| 10 | Checkout | A **declined card** shows a clear message and the basket is kept | [ ] | | |
| 11 | Stock | Two people cannot buy the last item (out-of-stock race): the second is told it is unavailable | [ ] | | |
| 12 | Stock | A sold-out product cannot be bought (e2e "sold-out" passes) | [ ] | | |
| 13 | Fulfilment | Label printed, tracking number added, shipping email with tracking received, tracking route works | [ ] | | |
| 14 | Refund | A test refund processed and the email received | [ ] | | |
| 15 | Accounts | Sign up, sign in, order history | [ ] | | |
| 16 | Legal | All policies live; "DRAFT" boxes removed only after approval; company details in the footer | [ ] | | |
| 17 | Cookies | Consent banner works; no analytics or marketing requests before accepting; analytics after accepting | [ ] | | |
| 18 | Accessibility | Statement published; keyboard-only pass of home, menu, search, product, basket; screen-reader smoke test (VoiceOver or NVDA); axe e2e clean; 200% zoom OK | [ ] | | |
| 19 | Performance | Lighthouse mobile on home, collection and product: Performance 90+; Accessibility, Best Practices, SEO 95+; LCP < 2.5 s; CLS < 0.05 | [ ] | | |
| 20 | Latency | Page load measured on real devices (record median and slowest of 10 loads per template) | [ ] | | |
| 21 | Tech | Domain, SSL active, `www` redirect, sitemap submitted, Search Console, analytics events, email SPF/DKIM/DMARC verified | [ ] | | |
| 22 | Honesty | No fake reviews, urgency or "was" prices; every trust point switched on is true | [ ] | | |
| 23 | Ownership | Every account is in Zuvari Limited's name; owner has full admin; `HANDOVER.md` complete | [ ] | | |
| 24 | Training | 60-minute session delivered and recorded; guides handed over | [ ] | | |
| 25 | Backup | Pre-launch backup taken and stored safely (`npm run backup`) | [ ] | | |
| 26 | Rollback | Previous theme is saved unpublished; a rollback was rehearsed | [ ] | | |

**Latency record (items 91 and 93):**

| Device | Home | Collection | Product | Notes |
|---|---|---|---|---|
| | | | | |

**Owner approval:** I approve launch. Name: ________  Date: ________  Signature: ________
