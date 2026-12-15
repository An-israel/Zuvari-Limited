# Production engineering checklist (111 items)

ZUVGO runs on Shopify, which provides the servers, checkout, database, CDN and security. So most infrastructure items are **PLATFORM** (Shopify does it) or **NOT NEEDED** (we deliberately add nothing, to keep cost and fragility low). Items marked **BUILD** are implemented in this repository.

- BUILD: 50
- PLATFORM: 29
- NOT NEEDED: 32

| # | Item | Status | Where it lives | Notes |
|---|---|---|---|---|
| 1 | Rate limiting | BUILD | scripts/lib/shopify.ts | Reads Admin API throttle status and pauses before the budget runs out; backs off on 429. |
| 2 | Caching | BUILD | theme `srcset`; scripts/lib/shopify.ts `cached()` | Responsive images at correct sizes; API lookups (location, collection and page ids) cached per run. |
| 3 | Load balancing | PLATFORM | Shopify | Handled by Shopify. Nothing to configure. |
| 4 | Reverse proxies | PLATFORM | Shopify | Shopify edge. Nothing to configure. |
| 5 | API gateways | PLATFORM | Shopify | Admin API is Shopify's gateway; scripts pin an API version. |
| 6 | CI/CD | BUILD | .github/workflows/* | Theme Check, types, unit tests, Lighthouse and Playwright. Deploy workflow pushes to an UNPUBLISHED theme only; going live is manual after sign-off. |
| 7 | Docker | BUILD | .devcontainer/devcontainer.json | Optional devcontainer so any developer runs the scripts the same way. |
| 8 | Kubernetes | NOT NEEDED | - | No servers to run. Shopify hosts the store. |
| 9 | Service discovery | NOT NEEDED | - | Single platform, no services to discover. |
| 10 | Circuit breakers | NOT NEEDED | - | Scripts use retry and exponential backoff instead. |
| 11 | Timeouts | BUILD | scripts/lib/shopify.ts, stage-upload.ts, smoke.ts | 30 s on every Admin API call, 60 s on image upload, 20 s on smoke checks. |
| 12 | Retries | BUILD | scripts/lib/shopify.ts | Up to 6 attempts on 429, 5xx, timeouts and network errors. |
| 13 | Exponential backoff | BUILD | scripts/lib/retry.ts | Exponential with jitter, capped at 30 s. Unit tested. |
| 14 | Idempotency | BUILD | scripts/import-products.ts | Products keyed by SKU: re-running updates and never duplicates. Setup scripts skip what already exists. |
| 15 | Message queues | NOT NEEDED | - | No asynchronous workloads at this scale. |
| 16 | Pub/sub | NOT NEEDED | - | Not needed. |
| 17 | Event-driven architecture | NOT NEEDED | - | Not needed. Shopify handles order events internally. |
| 18 | Distributed transactions | NOT NEEDED | - | One system of record (Shopify). |
| 19 | Saga pattern | NOT NEEDED | - | Not needed. |
| 20 | Dead letter queues | BUILD | scripts/import-products.ts | Failed rows are written to reports/failed_rows.csv with the reason, for the owner to fix and re-run. |
| 21 | Cron jobs | BUILD | scripts/weekly-report.ts, .github/workflows/weekly-report.yml | Weekly report: sold-out items still featured, missing safety info or alt text, low-stock best sellers, stale new-arrival tags. |
| 22 | WebSockets | NOT NEEDED | - | Storefront has no real-time features. |
| 23 | Long polling | NOT NEEDED | - | Not needed. |
| 24 | Server-sent events | NOT NEEDED | - | Not needed. |
| 25 | Database indexing | BUILD | metafield definitions; Search & Discovery filters; consistent tags | Metafields and tags are used for filters; tags drive collections. Filters are switched on in the admin (see STORE_SETUP_CHECKLIST). |
| 26 | Query optimization | BUILD | sections/*.liquid | Collections are paginated; no loops over all products; only the needed fields are rendered. |
| 27 | N+1 queries | BUILD | sections/*.liquid | No per-item lookups inside loops. Related products load through Shopify's recommendations endpoint after the page. |
| 28 | Connection pooling | PLATFORM | Shopify | Handled by Shopify. |
| 29 | Read replicas | NOT NEEDED | - | No database of our own. |
| 30 | Sharding | NOT NEEDED | - | Not needed. |
| 31 | Partitioning | NOT NEEDED | - | Not needed. |
| 32 | Replication | PLATFORM | Shopify | Handled by Shopify. |
| 33 | Leader election | NOT NEEDED | - | Not needed. |
| 34 | CAP theorem | NOT NEEDED | - | Not our design decision. Note: Shopify inventory is the single source of truth and orders reserve stock at checkout. |
| 35 | Eventual consistency | NOT NEEDED | - | Note: inventory shown on the storefront can lag by a few seconds; checkout re-checks stock, and overselling is switched off. |
| 36 | Optimistic locking | BUILD | scripts/import-products.ts | Compares the product's `updatedAt` with the last sync time; skips products edited in the admin since (use --force to overwrite). |
| 37 | Pessimistic locking | NOT NEEDED | - | Not needed. |
| 38 | Distributed locks | NOT NEEDED | - | Not needed. |
| 39 | Race conditions | BUILD | scripts/import-products.ts | Same optimistic check, plus products are processed one at a time. |
| 40 | Deadlocks | NOT NEEDED | - | No locks. |
| 41 | Memory leaks | BUILD | assets/theme.js | Single delegated listeners, no global state, aborted in-flight search requests. Lighthouse long-task check in CI. |
| 42 | Garbage collection | NOT NEEDED | - | Browser-managed. |
| 43 | Thread safety | NOT NEEDED | - | Single-threaded JavaScript. |
| 44 | Backpressure | BUILD | scripts/prepare-images.ts, import-products.ts | Images and products are processed in small batches (4 at a time). |
| 45 | Autoscaling | PLATFORM | Shopify | Handled by Shopify. |
| 46 | Horizontal scaling | PLATFORM | Shopify | Handled by Shopify. |
| 47 | Vertical scaling | PLATFORM | Shopify | Handled by Shopify. |
| 48 | CDN | PLATFORM | Shopify | Shopify's CDN serves theme assets and images. |
| 49 | Edge caching | BUILD | layout/theme.liquid | Static assets use `asset_url` and are served from Shopify's CDN with a version parameter. |
| 50 | Cache invalidation | BUILD | layout/theme.liquid | The `asset_url` version parameter changes when a file changes, so browsers fetch the new version. |
| 51 | Feature flags | BUILD | config/settings_schema.json | Theme settings switch on or off: each trust claim, reviews, announcement bar, WhatsApp button, cart behaviour. All claims default to OFF. |
| 52 | Blue-green deployment | PLATFORM | Shopify | Publishing a theme is atomic. The previous theme stays as an unpublished backup. |
| 53 | Canary releases | NOT NEEDED | - | Use unpublished theme preview links instead. |
| 54 | Rolling deployments | PLATFORM | Shopify | Handled by Shopify. |
| 55 | Rollbacks | BUILD | Git tags; Shopify theme library; backup export | Keep the previous theme unpublished as a backup; tag each release; restore data from backups/<date>/products.csv. |
| 56 | Health checks | BUILD | scripts/smoke.ts, .github/workflows/smoke.yml | Post-deploy and daily smoke test of home, collection, product, cart, search and all pages. |
| 57 | Liveness and readiness probes | PLATFORM | Shopify | Handled by Shopify. Our smoke test is the external check. |
| 58 | Monitoring | BUILD | docs/RUNBOOK.md | Uptime monitor on the domain (setup steps in STORE_SETUP_CHECKLIST) plus Shopify analytics. |
| 59 | Logging | BUILD | scripts/lib/logger.ts | Every script writes a timestamped file in logs/. |
| 60 | Distributed tracing | NOT NEEDED | - | No distributed system. |
| 61 | Metrics | BUILD | scripts/weekly-report.ts | Weekly summary numbers written to reports/weekly-<date>.md. |
| 62 | Alerts | BUILD | docs/RUNBOOK.md | Uptime and SSL alerts go to admin@zuvari.co.uk once the monitor is set up. |
| 63 | SLOs | BUILD | docs/RUNBOOK.md (Service targets) | Lighthouse mobile scores, LCP and CLS limits, 99.9% uptime target. |
| 64 | SLIs | BUILD | docs/RUNBOOK.md (Service targets) | Documented with the SLOs: LCP, CLS, Lighthouse scores, uptime, checkout success. |
| 65 | Error budgets | BUILD | docs/RUNBOOK.md (Service targets) | Documented with the SLOs: at 99.9% the allowance is about 43 minutes of downtime a month. |
| 66 | Observability | BUILD | docs/RUNBOOK.md (Observability summary) | One page showing how uptime monitor, Shopify analytics, logs and the weekly report fit together. |
| 67 | Secrets management | BUILD | .env.example, .gitignore, GitHub secrets | Admin API token only in .env (never committed) or GitHub secrets; rotation steps in HANDOVER. |
| 68 | IAM | BUILD | docs/HANDOVER.md | Owner keeps ownership; staff accounts and collaborators get least-privilege permissions. |
| 69 | OAuth | PLATFORM | Shopify | App and API authentication handled by Shopify. |
| 70 | JWT rotation | PLATFORM | Shopify | Handled by Shopify. |
| 71 | TLS (SSL) | PLATFORM | Shopify | Free certificate for the domain. Check it shows as active after connecting the domain. |
| 72 | Encryption at rest | PLATFORM | Shopify | Handled by Shopify. |
| 73 | Encryption in transit | PLATFORM | Shopify | HTTPS everywhere. Smoke test only accepts https URLs. |
| 74 | WAF | PLATFORM | Shopify | Handled by Shopify. |
| 75 | DDoS protection | PLATFORM | Shopify | Handled by Shopify. |
| 76 | CORS | BUILD | assets/theme.js | The storefront only calls its own Shopify endpoints (cart, search suggest, recommendations). |
| 77 | CSRF | BUILD | sections/*.liquid | All forms use Shopify form tags, so Shopify's CSRF protection applies. |
| 78 | SQL injection | PLATFORM | Shopify | No database access of our own. |
| 79 | XSS | BUILD | sections/*.liquid, assets/theme.js | All text output uses `| escape`; the JS builds search results with textContent. A unit test fails the build on unescaped setting output. |
| 80 | SSRF | BUILD | scripts/lib/config.ts, stage-upload.ts | Scripts only talk to *.myshopify.com and Shopify upload hosts; anything else is refused. Unit tested. |
| 81 | Database migrations | BUILD | scripts/setup-*.ts | Metafield definitions, collections, menus and content are created by versioned, re-runnable scripts. |
| 82 | Schema versioning | BUILD | scripts/setup-metafields.ts (SCHEMA_VERSION) | The store structure is reproducible from the repository. |
| 83 | Disaster recovery | PLATFORM | Shopify + scripts/backup-export.ts | Shopify hosts the data; we keep our own monthly export (products, collections, pages, articles, menus). See RUNBOOK. |
| 84 | Backups | BUILD | scripts/backup-export.ts | Pre-launch full export, then monthly export to backups/<date>/. |
| 85 | Failover | PLATFORM | Shopify | Handled by Shopify. |
| 86 | Multi-region deployment | NOT NEEDED | - | Shopify serves globally. |
| 87 | Chaos engineering | NOT NEEDED | - | Not needed. Instead test checkout with a declined card and an out-of-stock race (ACCEPTANCE_TESTS). |
| 88 | Cost optimization | BUILD | docs/HANDOVER.md (App list and monthly costs) | Minimal apps; every recurring cost is listed. |
| 89 | Cold starts | PLATFORM | Shopify | No servers of ours. |
| 90 | Serverless limits | NOT NEEDED | - | No serverless. Note: Admin API rate limits are handled by the scripts (item 1). |
| 91 | Latency | BUILD | docs/ACCEPTANCE_TESTS.md | Measured on real devices and recorded. |
| 92 | Throughput | PLATFORM | Shopify | Handled by Shopify. |
| 93 | P99 latency | BUILD | docs/ACCEPTANCE_TESTS.md | Measured on real devices and recorded. |
| 94 | Tail latency | PLATFORM | Shopify | Handled by Shopify. |
| 95 | Network partitions | PLATFORM | Shopify | Handled by Shopify. |
| 96 | Clock skew | PLATFORM | Shopify | Handled by Shopify. |
| 97 | DNS | BUILD | docs/STORE_SETUP_CHECKLIST.md (Domain and email) | Exact records: A record and `www` CNAME to Shopify; SPF, DKIM and DMARC for the sender address. |
| 98 | TCP vs UDP | PLATFORM | Shopify | Handled by Shopify. |
| 99 | HTTP/2 and HTTP/3 | PLATFORM | Shopify | Handled by Shopify. |
| 100 | gRPC | NOT NEEDED | - | Not needed. |
| 101 | Webhooks | NOT NEEDED | - | Not needed at launch. Add only if a later integration requires them. |
| 102 | API versioning | NOT NEEDED | scripts/lib/config.ts | We do not offer an API. Admin API version is pinned (default in config.ts) and reviewed every quarter; upgrade schedule in RUNBOOK. |
| 103 | Semantic versioning | BUILD | CHANGELOG.md, Git tags | Theme releases tagged v1.0.0 and up. |
| 104 | Infrastructure as code | BUILD | repository | Theme in Git; store structure in scripts; settings checklist in docs. |
| 105 | Terraform | NOT NEEDED | - | Not needed. |
| 106 | Helm charts | NOT NEEDED | - | Not needed. |
| 107 | Build caching | BUILD | .github/workflows/ci.yml | npm dependency cache in CI. |
| 108 | Dependency hell | BUILD | package-lock.json, .github/dependabot.yml, CI `npm audit` | Lockfile, weekly Dependabot, audit in CI. |
| 109 | Production incidents | BUILD | docs/RUNBOOK.md | Site down, checkout failing, wrong price live, oversold item, payment issue, email deliverability. |
| 110 | On-call | BUILD | docs/RUNBOOK.md | Who to call and how [TO CONFIRM names and numbers]. |
| 111 | Postmortems | BUILD | docs/RUNBOOK.md | Short blameless template. |
