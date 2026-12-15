# Changelog

Releases follow semantic versioning and are tagged in Git (`v1.0.0` and up).

## Unreleased (pre-launch build)
### Added
- ZUVGO Online Store 2.0 theme written from scratch: header with search and mega menu, mobile menu, basket drawer, home sections, collection with filters and sorting, product page (variants, gallery, accordions, sticky buy bar, JSON-LD), search with predictive suggestions, blog and article, FAQ with structured data, contact, order tracking help, reviews page, 404, password page.
- Theme settings for brand, colours, fonts, trust points (all off by default), reviews switch, announcement bar, WhatsApp button, company details.
- 14 page drafts (UK law, marked DRAFT / [TO CONFIRM]) and 3 starter blog posts.
- Store setup scripts (metafields, collections, menus, content), CSV product import keyed by SKU, validator, image preparation, weekly report, backup export, smoke test.
- Unit tests, theme-structure tests, Playwright and axe end-to-end tests, Lighthouse CI, GitHub Actions, Dependabot, devcontainer.
- Documentation: admin guide, photo guide, catalogue guide, store setup checklist, handover, runbook, engineering checklist (111 items), acceptance tests, P2 estimates, training script.
- Brand identity: Stage 1 board and Round 2 logo options (13 logos, 4 palettes) in `zuvgo-brand/`.

### Known limits
- The Order tracking page explains how customers follow an order; a lookup by order number and email needs a Shopify app and is not included.
- Logo is a text placeholder until the client approves one of the options.
- Scripts and e2e tests were written against Shopify's documented Admin API and have not yet been run against a live store.
