# Store setup checklist

Everything that cannot be set by code, with exact click-by-click steps. Tick each item as you go. Items marked **[TO CONFIRM]** need an answer from the owner first (see `docs/TO_CONFIRM.md`).

Order of work: 1 Store and access, 2 Connect the theme, 3 Run the setup scripts, 4 Theme settings, 5 Payments, 6 Delivery, 7 Tax, 8 Emails, 9 Policies, 10 Cookie consent and analytics, 11 Search, 12 Domain and email DNS, 13 Monitoring, 14 Launch.

## 1. Store and access
- [ ] The Shopify store is created **under Zuvari Limited's name** and the owner (Afsat Mohammed) is the **Store owner**.
- [ ] Settings > Users: add the developer as a **Collaborator or staff account with only the permissions needed** (themes, products, content, navigation). Never share the owner password.
- [ ] Turn on 2-step verification for the owner account (Account > Security).
- [ ] Settings > Store details: legal business name `Zuvari Limited`, address [TO CONFIRM registered office], contact email `admin@zuvari.co.uk`, currency GBP, time zone London.
- [ ] Settings > Plan: keep the **password page on** until launch day.

## 2. Connect the theme from GitHub
1. Online Store > Themes > **Add theme > Connect from GitHub**. Sign in to GitHub and allow Shopify to access `An-Israel/Zuvari-Limited`.
2. Choose the repository and the branch. **Use a branch other than the one that will be your live theme.** Shopify creates an **unpublished** theme that updates when you push to that branch.
3. Everything outside the theme folders (`zuvgo-brand`, `docs`, `scripts`, `tests`, `content`, `catalogue`) is ignored by Shopify (see `.shopifyignore`).
4. Open the theme editor (Customize). **Do not publish yet.** The previous live theme stays as your backup.

## 3. Create the store structure by script
Needs an Admin API token: Settings > Apps and sales channels > Develop apps > Create an app > Configure Admin API scopes:
`read_products, write_products, read_inventory, write_inventory, read_locations, read_content, write_content, read_online_store_pages, write_online_store_pages, write_online_store_navigation, read_publications, write_publications` > Install > copy the Admin API access token **once** into `.env` (copy `.env.example`). Never paste it into chat or commit it.

Run these in order (each shows what it would do; add `--apply` to do it):
```bash
npm ci
npm run setup:metafields -- --apply
npm run setup:collections -- --apply
npm run setup:content -- --apply
npm run setup:menus -- --apply
```
- [ ] Settings > Custom data > Products: nine `custom.*` definitions are present.
- [ ] Collections: 13 collections (10 categories, New Arrivals, Best Sellers, Special Offers). Categories are tag-driven: tag a product `kitchen`, `organisation`, `cleaning`, `bathroom`, `bedroom-living`, `bags`, `fashion`, `kids`, `beauty` or `essentials` and it appears automatically. [TO CONFIRM category list]
- [ ] Online Store > Pages: 14 pages created. Blog "News" has 3 **draft** articles.
- [ ] Online Store > Navigation: `main-menu`, `footer`, `footer-help`, `footer-company`, `footer-legal` exist.
- [ ] Theme editor > Footer: the four link lists are chosen (they are pre-set to the handles above).

## 4. Theme settings (Theme editor > Theme settings)
- [ ] **Brand:** upload the approved logo (SVG or PNG), reversed logo (for the dark footer), favicon.
- [ ] **Colours and fonts:** leave defaults unless the brand changes.
- [ ] **Company details:** company number, registered office, VAT number (only if registered). [TO CONFIRM] These appear in the footer once filled in.
- [ ] **Delivery, returns and trust:** fill in only what is **true**, then switch on each trust point. Leave a point off if unsure.
- [ ] **Announcement bar:** off unless there is a genuine message.
- [ ] **Reviews:** leave off until real reviews exist.
- [ ] **WhatsApp:** number `447508397080` (already set); change the greeting if you like.
- [ ] **Social:** add profile addresses when the accounts exist.
- [ ] **Home page:** Customize > Home. Choose a real photo for the hero. Add category tiles (pick collections). Choose the featured collection. Edit the "solve it" blocks with real problems and links.
- [ ] Replace every `[FOR APPROVAL]` / `[TO CONFIRM]` text with approved wording.

## 5. Payments (Settings > Payments)
- [ ] **Shopify Payments:** Activate, complete identity and business verification **in Zuvari Limited's name**, using the UK business bank account. Turns on cards, Apple Pay, Google Pay, Shop Pay.
- [ ] **PayPal:** Add PayPal Express Checkout with the company PayPal Business account.
- [ ] **Pay later (Klarna / Clearpay):** only if the owner wants it [TO CONFIRM].
- [ ] Settings > Checkout and Customer accounts > **Fraud protection** on.
- [ ] Test: switch Shopify Payments to **test mode** (Manage > Test mode) and place a test order with card `4242 4242 4242 4242`. Also test a declined card (`4000 0000 0000 0002`). Turn test mode off. Then one **real low-value order**, refund it afterwards.
> The brief mentions Paystack, Flutterwave and OPay. These are built for African merchants and do not fit a UK company selling to UK shoppers in pounds, so they are not used.

## 6. Delivery (Settings > Shipping and delivery)
- [ ] Add products' weights (the import template requires them).
- [ ] Create a **UK shipping profile** with rates by weight and/or price [TO CONFIRM carrier and rates: Royal Mail, Evri, DPD].
- [ ] Free delivery threshold: only if approved. Set the same number in Theme settings > Delivery so the basket shows progress.
- [ ] Areas: Northern Ireland, Highlands and islands, international [TO CONFIRM]. Add zones or exclude them, then say so on the Delivery page.
- [ ] **Labels and tracking:** install the Royal Mail Click & Drop app (or the chosen carrier's app) from the Shopify App Store, connect the account, and do a test shipment so the tracking number flows into the order and the shipping email.

## 7. Tax (Settings > Taxes and duties)
- [ ] VAT status [TO CONFIRM with accountant]. If VAT-registered: enter the VAT number, set **prices include VAT** as advised, and check invoices.
- [ ] If not registered: do not charge VAT; make sure the site does not say prices include VAT.

## 8. Notifications (Settings > Notifications)
- [ ] Sender email `admin@zuvari.co.uk` (verify it; see section 12 for DNS).
- [ ] Customize the templates (Order confirmation, Shipping confirmation, Shipping update, Out for delivery, Delivered, Refund, Abandoned checkout, Customer account emails): add the logo (Settings > Brand), use the brand colours, and add the footer line "ZUVGO is a trading name of Zuvari Limited, company no. [TO CONFIRM]".
- [ ] Place a test order and check each email arrives and looks right.
- [ ] Branded checkout: Settings > Checkout > Customize: logo, brand colours, fonts (checkout customization is available on Shopify plans that include it).
- [ ] Customer accounts: Settings > Customer accounts > choose **new customer accounts** (email code, no password).

## 9. Policies (Settings > Policies)
- [ ] Paste the **approved** versions of Privacy, Refund, Terms and Shipping into Settings > Policies so they show at checkout (drafts live in `content/pages/`).
- [ ] Legal sign-off on all drafts; remove the yellow "DRAFT" box from each page when approved.
- [ ] Confirm ICO registration status (privacy policy).

## 10. Cookie consent and analytics
- [ ] Settings > Customer privacy > turn on the **cookie banner** for the UK (opt-in).
- [ ] Install Google & YouTube app > connect GA4. Confirm **Consent Mode v2** works with Shopify's Customer Privacy API.
- [ ] Verify: open the site in a private window; before accepting the banner, the browser's Network tab shows no requests to google-analytics or googletagmanager.
- [ ] Settings > Customer events: confirm purchase, add to cart and search events arrive in GA4. The theme also sends `whatsapp_click` when someone taps WhatsApp.
- [ ] Exclude internal traffic and test orders in GA4.
- [ ] Search Console: add the domain and submit `https://<domain>/sitemap.xml`.

## 11. Search and filters
- [ ] Install **Shopify Search & Discovery** (free).
- [ ] Filters: add Availability, Price, Product type, Colour, Material (and a rating filter once reviews exist). Add `custom.materials` as a filter if useful.
- [ ] Synonyms: add common misspellings and alternative words (for example storage/storge, organiser/organizer).
- [ ] Test the typo search and the predictive search.

## 12. Domain and email DNS
- [ ] Buy the domain **in Zuvari Limited's name**. [TO CONFIRM domain]
- [ ] Settings > Domains > Connect existing domain. At your DNS provider add: **A record** `@` to `23.227.38.65` and **CNAME** `www` to `shops.myshopify.com` (Shopify shows the current values on that screen; use those if they differ).
- [ ] Wait for the SSL certificate to show **Active** (can take up to a day).
- [ ] Set the primary domain and make `www` redirect to it.
- [ ] **Email authentication** for `admin@zuvari.co.uk` (so order emails do not go to spam): add **SPF** (one TXT record at `@` that includes your mail provider and Shopify; use the exact include values each of them publishes, and keep a single SPF record), **DKIM** (the CNAME records Shopify shows under Settings > Notifications > Sender email > Authenticate, plus the ones your mail provider gives you), and **DMARC** (`_dmarc` TXT `v=DMARC1; p=none; rua=mailto:admin@zuvari.co.uk`, tighten to `quarantine` once reports look clean).
- [ ] Send a test to a Gmail and an Outlook address; check it lands in the inbox.

## 13. Monitoring
- [ ] Create a free uptime monitor (for example UptimeRobot) on the home page and `/cart`, alerts to `admin@zuvari.co.uk`, with SSL expiry alert.
- [ ] In GitHub: Settings > Variables > add `SMOKE_URL` (the live address) so the daily smoke test runs.
- [ ] Optional: add secrets `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_ADMIN_TOKEN` and variable `WEEKLY_REPORT_ENABLED=true` for the Monday report.

## 14. Launch (only after the owner's written approval)
1. [ ] All items in `docs/ACCEPTANCE_TESTS.md` are ticked with evidence.
2. [ ] Pre-launch backup: `npm run backup`.
3. [ ] Tag the release in Git (`v1.0.0`) and update `CHANGELOG.md`.
4. [ ] Online Store > Themes > the preview theme > **Publish**. The old theme stays in the library as the rollback.
5. [ ] Settings > Preferences > **remove the storefront password**.
6. [ ] `npm run smoke -- --url https://<domain>`
7. [ ] Check the uptime monitor is green; place one real order and refund it.
