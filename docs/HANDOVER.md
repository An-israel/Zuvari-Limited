# Handover

Fill in every `[TO CONFIRM]` before launch. **Never write passwords here.** Share access through each service's own invite/transfer feature.

## Accounts and ownership
Everything must be in **Zuvari Limited's name**, with the owner holding the primary login.

| Account | Owner (legal entity) | Primary login | Access given to | How access was transferred |
|---|---|---|---|---|
| Shopify store | Zuvari Limited | Afsat Mohammed | Developer (collaborator, limited permissions) | Collaborator request from the owner |
| Domain registrar | Zuvari Limited | [TO CONFIRM] | none | [TO CONFIRM] |
| Email `admin@zuvari.co.uk` | Zuvari Limited | [TO CONFIRM] | none | [TO CONFIRM] |
| Shopify Payments / bank | Zuvari Limited | Afsat Mohammed | none | Owner only |
| PayPal Business | Zuvari Limited | Afsat Mohammed | none | Owner only |
| Google (Analytics, Search Console, Merchant Center) | Zuvari Limited | [TO CONFIRM] | developer as viewer/editor | Invite by email |
| GitHub repository `An-Israel/Zuvari-Limited` | [TO CONFIRM: owner should hold or be admin] | [TO CONFIRM] | developer | [TO CONFIRM] |
| WhatsApp number +44 7508 397080 | [TO CONFIRM] | Owner | none | n/a |
| Uptime monitor | Zuvari Limited | [TO CONFIRM] | none | n/a |

## Apps and monthly costs
Keep apps to a minimum. Each one costs money and speed. **Prices change: check the Shopify App Store before relying on these.**

| App / service | Purpose | Monthly cost |
|---|---|---|
| Shopify plan | Store platform | [TO CONFIRM chosen plan] |
| Shopify Payments | Card payments | Transaction fees only [TO CONFIRM] |
| Search & Discovery | Filters, synonyms | Free |
| Shopify Email | Newsletters | [TO CONFIRM] |
| Royal Mail Click & Drop (or carrier app) | Labels and tracking | [TO CONFIRM] |
| Google & YouTube | GA4 and Merchant Center | Free |
| Reviews app (P1) | Verified-buyer reviews | [TO CONFIRM] |
| Domain | `.co.uk` | [TO CONFIRM per year] |
| Uptime monitor | Alerts | Free tier |
| Email hosting | `admin@zuvari.co.uk` | [TO CONFIRM] |

## Theme
- Theme name: ZUVGO. Version: see `CHANGELOG.md` and Git tags (`v1.0.0`+).
- Source: GitHub `An-Israel/Zuvari-Limited`, connected to Shopify as an unpublished preview theme. The live theme is published by hand after sign-off. The previous theme is kept unpublished as a rollback.
- Written from scratch for this store (not a copy of another theme). Fonts are open-licence (SIL OFL), self-hosted.

## DNS records (fill in after the domain is bought)
| Type | Name | Value | Purpose |
|---|---|---|---|
| A | @ | Shopify's address shown in Settings > Domains | Root domain |
| CNAME | www | shops.myshopify.com | www |
| TXT | @ | SPF [TO CONFIRM] | Email authentication |
| CNAME | [from Shopify] | [from Shopify] | DKIM |
| TXT | _dmarc | `v=DMARC1; p=none; rua=mailto:admin@zuvari.co.uk` | DMARC |

## Secrets and rotation
- The Admin API token lives only in `.env` (never committed) or GitHub secrets.
- **Rotate** if a team member leaves, the token is pasted anywhere by mistake, or every 6 months: Shopify admin > Settings > Apps > Develop apps > the app > API credentials > Rotate (or uninstall and reinstall), then update `.env` and the GitHub secret.

## Access model (least privilege)
- Owner: Store owner. Staff: separate accounts with only the permissions they need (Orders, Products, no Settings > Plan). Developer: collaborator access, removed after the support period.

## Support after launch [TO CONFIRM with owner]
| Item | Proposal |
|---|---|
| Support period | [TO CONFIRM, e.g. 30 days] |
| Critical bug (site down, checkout failing, wrong price live) | Response within [TO CONFIRM, e.g. 4 working hours] |
| Normal bug | Response within [TO CONFIRM, e.g. 2 working days] |
| Chargeable new work | New features, new pages beyond the 23 and blog, marketplace integrations, extra apps, redesigns, large catalogue uploads beyond the launch set, anything in `P2_ESTIMATES.md` |

## Training
60-minute session; script in `TRAINING.md`. Recording link: [TO CONFIRM].
