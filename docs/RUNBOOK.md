# Runbook

Calm steps for when something goes wrong. Contact list first, then each incident, then the service targets and the post-incident template.

## Who to call [TO CONFIRM names and numbers]
| Role | Name | Phone | Email |
|---|---|---|---|
| Owner | Afsat Mohammed | +44 7508 397080 | admin@zuvari.co.uk |
| Developer | [TO CONFIRM] | [TO CONFIRM] | [TO CONFIRM] |
| Shopify support | Shopify Help Center, chat from admin (Help) | n/a | n/a |
| Payments | Shopify Payments support (in admin) | n/a | n/a |
| Domain / email provider | [TO CONFIRM] | | |

Shopify status: status.shopify.com. If Shopify itself is down, nothing on our side can fix it: tell customers by WhatsApp status/social and wait.

## Service targets (SLOs, SLIs, error budget)
| Indicator (SLI) | Target (SLO) |
|---|---|
| Uptime of home page and basket (external monitor) | 99.9% a month |
| Lighthouse mobile: Performance | 90 or more (home, collection, product) |
| Lighthouse mobile: Accessibility, Best Practices, SEO | 95 or more |
| Largest Contentful Paint (mid-range phone, 4G) | under 2.5 s |
| Cumulative Layout Shift | under 0.05 |
| Checkout success (orders started that complete, excluding abandonment) | no unexplained drop |

**Error budget:** 99.9% uptime allows about 43 minutes of downtime a month. If it is used up, stop new changes until the cause is fixed.

## Observability summary (one page)
- **Is it up?** External uptime monitor (home, `/cart`) alerts `admin@zuvari.co.uk`; the daily smoke workflow also checks key pages.
- **Is it fast and accessible?** Lighthouse CI and Playwright/axe run on every preview.
- **Are people buying?** Shopify analytics and GA4 (consent-based).
- **What did the scripts do?** Every script writes `logs/<script>-<time>.log`.
- **What needs attention?** The weekly report (`reports/weekly-<date>.md`).

## Incidents

### Site down or very slow
1. Check status.shopify.com and the uptime monitor.
2. Open the site on mobile data (not your Wi-Fi) and in a private window.
3. If Shopify is fine: Online Store > Themes. Did a theme change just go live? **Publish the previous theme** (it is kept as the backup).
4. Check Settings > Domains: is the domain connected and SSL Active? Did DNS change?
5. Run `npm run smoke -- --url https://<domain>` and note which pages fail.
6. Tell customers on WhatsApp/social if it lasts more than 15 minutes.

### Checkout failing
1. Place a test order yourself (a cheap item) and note the exact error.
2. Settings > Payments: is Shopify Payments active, any account alert or verification request? Is test mode still on?
3. Check shipping: no rate available for the address means missing weights or zones (Settings > Shipping).
4. An app or theme change? Switch back to the previous theme and retest.
5. Contact Shopify Support from admin with the error.

### Wrong price live
1. Products > fix the price now (or set the product to Draft).
2. Orders > find orders placed at the wrong price in that window.
3. Decide with the owner: honour the order, or contact the customer with a refund and apology (the Terms allow declining orders where a price was clearly wrong, but check consumer law and be fair). 
4. Note how it happened (CSV import? manual edit?). If from an import, re-run the validator and use the backup CSV to restore.

### Oversold item
1. Overselling is off, so this only happens from stock-count errors or other channels. Fix the count in Inventory.
2. Contact affected customers straight away: apologise, offer an alternative, a wait, or a full refund.
3. Cancel and refund the order if you cannot fill it (Orders > Refund > tick restock).

### Payment issue (payout missing, dispute, suspected fraud)
1. Settings > Payments > Shopify Payments: check alerts, verification and payout schedule.
2. Disputes: Orders > the order > respond within the deadline with tracking, delivery proof and messages.
3. Suspected fraud: do not ship; cancel and refund (see the fraud analysis on the order).

### Order emails not arriving or going to spam
1. Settings > Notifications: sender address verified? Domain authenticated?
2. Check SPF, DKIM and DMARC records (STORE_SETUP_CHECKLIST section 12).
3. Send a test to Gmail and Outlook; check spam folders.
4. Look at the order's timeline for "email sent" or "bounced".

### A review or complaint about safety
1. Stop selling the product (set to Draft). Keep the batch and supplier details.
2. Follow the Product Safety page: investigate, and if it is a safety risk tell the authorities and customers (OPSS guidance), and publish a recall notice.

## Restoring data
- Theme rollback: publish the previous theme in Online Store > Themes.
- Products: `npm run products:import -- --file backups/<date>/products.csv --apply --force` restores prices and details from a backup.
- Pages and menus: re-run `npm run setup:content -- --apply --overwrite` and `npm run setup:menus -- --apply`.

## Admin API version upgrade schedule
Shopify releases a new Admin API version each quarter (January, April, July, October) and supports each for about 12 months. Every quarter: read the changelog, change `SHOPIFY_API_VERSION` in `.env` and `DEFAULT_API_VERSION` in `scripts/lib/config.ts`, run every script with no `--apply` first, then update `CHANGELOG.md`.

## Blameless post-incident template
```
Title / date / who was involved:
Impact (who was affected, for how long, orders lost):
Timeline (times, what we saw, what we did):
Root cause (what made it possible, not who):
What went well:
What was lucky or went badly:
Actions (owner, due date): 1) ... 2) ...
```
