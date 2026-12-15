# ZUVGO online store (Zuvari Limited)

Shopify store for **ZUVGO** (trading name of **Zuvari Limited**, UK). *Smart Solutions. Better Everyday Living.*

This repository holds everything: the Shopify theme, store setup scripts, product import tools, tests, content drafts, docs and the brand identity work.

## Folders
| Folder | What |
|---|---|
| `assets/ config/ layout/ locales/ sections/ snippets/ templates/` | The Shopify theme (this is what Shopify syncs) |
| `content/` | Page and blog drafts, uploaded by `npm run setup:content` |
| `catalogue/` | Product CSV template and example images |
| `scripts/` | TypeScript tools for the store (setup, import, report, backup, smoke) |
| `tests/` | Unit tests, theme-structure tests, Playwright end-to-end tests |
| `docs/` | Guides, checklists, runbook, acceptance tests |
| `zuvgo-brand/` | Brand identity boards and logo options |
| `.github/` | CI, scheduled reports, smoke tests |

`.shopifyignore` keeps non-theme folders out of Shopify.

## Start here
1. Read `docs/TO_CONFIRM.md` and send it to the owner.
2. Follow `docs/STORE_SETUP_CHECKLIST.md` in order.
3. Everyday use: `docs/ADMIN_GUIDE.md`. Problems: `docs/RUNBOOK.md`.

## Commands
```bash
npm ci                      # install tools (Node 22)
npm test                    # unit + theme structure tests
npm run theme:check         # Shopify Theme Check
npm run typecheck
npm run products:validate -- --file catalogue/zuvgo_products_template.csv
npm run products:images -- --dir photos/raw --out photos/ready
npm run products:import -- --file catalogue/my.csv            # dry run; add --apply to import
npm run report:weekly
npm run backup
npm run smoke -- --url https://your-domain.co.uk
E2E_BASE_URL=https://preview-url npm run test:e2e
```
Scripts that change the store are **dry-run by default**. Add `--apply` to make changes.

## Honesty rules built into the theme
No fake reviews, urgency, or "was" prices. Trust badges, reviews and the announcement bar are **off** until the owner switches them on. A unit test checks the defaults.
