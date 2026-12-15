# NEXUS â€” Business Intelligence & Decision Platform

NEXUS is an internal business intelligence application that serves as a **unified, governed interface** for exploring, analyzing, visualizing, and acting on data in a company's data warehouse. Built for **Skintific**, it gives commercial, marketing, and operations teams a single place to ask questions of the warehouse without writing SQL.

NEXUS is deployed as a standalone **Google Apps Script Web App** and uses **Google BigQuery** as its analytical database.

> This repository is a **sanitized showcase** of the original internal project. Project IDs, script IDs, spreadsheet IDs, and emails have been replaced with placeholders, and the bundled data under `sample_data/` is synthetic.

---

## Highlights

- **Governed data exploration** â€” a parameterized BigQuery query compiler with automatic row-level security (brand/channel scoping), a multi-visualization switcher (table, bar, line, pie, pivot), and a Chart.js rendering layer.
- **Visual query builder** â€” non-technical users pick models, dimensions, metrics, and date ranges; the app compiles safe SQL server-side.
- **Dashboard hub** â€” responsive grid of Chart.js cards (bar, line, pie, scorecard, table) with global filters, drill-through, and CSV export.
- **RBAC + row-level security** â€” role/action permissions plus brand/channel scopes enforced on every query.
- **Sales extrapolation engine** â€” server-side post-processor that scales incomplete month-to-date data to closing targets per brand/channel/account.
- **Domain intelligence** â€” category intelligence, product ranking, and a stock WOI (weeks-of-inventory) health scorecard.
- **Admin center** â€” user management, scope assignment, query audit logs, and a data-quality / freshness scorecard.
- **Scheduled delivery & PoP** â€” scheduled report triggers, period-over-period saved queries, and live sales pacing (actual vs. projected vs. target).

---

## Architecture

```
Google Apps Script Web App (SPA)
â”œâ”€â”€ backend/  â€” Apps Script server code (.gs)
â”‚   â”œâ”€â”€ app/            BootstrapController: doGet() router, setupConfiguration()
â”‚   â”œâ”€â”€ auth/           AuthService, UserContextService, PermissionService (RBAC), ScopeService
â”‚   â”œâ”€â”€ catalog/        Model / Dimension / Metric registries (governed business semantics)
â”‚   â”œâ”€â”€ query/          QueryCompiler (parameterized SQL), RegionGuard, Extrapolator
â”‚   â”œâ”€â”€ dashboard/      DashboardController + DashboardRepository (CRUD on config sheet)
â”‚   â”œâ”€â”€ analysis/       AnalysisService (category, product, inventory intelligence)
â”‚   â”œâ”€â”€ infrastructure/ BigQueryService, ConfigRepository, Logger (audit)
â”‚   â””â”€â”€ shared/         Constants (response wrappers, error codes)
â””â”€â”€ frontend/ â€” HTML/CSS/JS single-page app served by Apps Script
    â”œâ”€â”€ styles/         design tokens, base, components, pages
    â””â”€â”€ js/             state store, API connectors, router, page controllers
```

**Data flow:** the SPA calls `google.script.run` â†’ backend controllers â†’ `QueryCompiler` builds parameterized SQL â†’ `BigQueryService` executes against BigQuery â†’ results are post-processed (extrapolation / scoping) â†’ rendered as tables or Chart.js cards. User profiles, scope permissions, extrapolation rules, and dashboard layouts persist in a **config Google Spreadsheet**.

---

## Tech stack

- **Platform:** Google Apps Script (V8), `HtmlService`
- **Warehouse:** Google BigQuery (Advanced Service)
- **Config store:** Google Sheets
- **Frontend:** vanilla JS SPA, Chart.js, custom design tokens
- **Tooling:** [clasp](https://github.com/google/clasp) for local development & deployment

---

## Running it yourself

1. **Prerequisites:** Node.js 18+, clasp (`npm install -g @google/clasp`), a GCP project with BigQuery enabled.
2. **Authenticate:** `clasp login`
3. **Create your own Apps Script project** and note its Script ID, then create a local `.clasp.json`:
   ```json
   { "scriptId": "YOUR_SCRIPT_ID", "rootDir": "src" }
   ```
4. **Point the backend at your project:** set `BIGQUERY_PROJECT` in `src/backend/shared/Constants.gs` to your GCP project ID.
5. **Push & deploy:**
   ```bash
   clasp push --force
   clasp deploy -d "Initial deploy"
   ```
6. **Seed the config sheet** using the sample CSVs in `sample_data/` (`users`, `user_scopes`, `dq_scorecard`) as tab templates, then run `setupConfiguration` from the Apps Script editor.

### Sample data

`sample_data/` contains synthetic CSVs so the app can be explored without touching real warehouse data:

| File | Purpose |
|------|---------|
| `users.csv` | User registry (roles: ADMIN / ANALYST / VIEWER) |
| `user_scopes.csv` | Row-level security scopes (brand / channel) |
| `dq_scorecard.csv` | Data-quality & freshness scorecard rows |
| `fact_sales.csv` | Example fact table for the query builder |

---

## Verified offline: governance tests + governed-query demo

No GCP project is needed to verify the governance core. The original `.gs`
services run in Node (VM sandbox) with a mocked config repository and an
in-memory SQLite database seeded from `sample_data/fact_sales.csv`:

```bash
node tests/test-governance.js      # 9 governance/compiler assertions
node demo/run_governed_query.js    # compiled SQL executed against sample data
node demo/interactive_demo_server.js  # interactive governed BI demo -> http://127.0.0.1:7333
```

### Interactive governed demo

`demo/interactive_demo_server.js` serves a single-page demo (Node `http` + in-memory
SQLite, no dependencies beyond Node 22+). It runs the **original** backend chain
(`UserContextService` → `PermissionService` → `ScopeService` → `RegionGuard` →
`QueryCompiler`) inside a VM sandbox and exposes four synthetic demo roles:

| Role | Scope | explore.use |
|---|---|---|
| Administrator | ALL | yes |
| Business Analyst | Brand A + Shopee | yes |
| Regional Manager | Brand A,B; region ALL | yes |
| Read-only Viewer | Brand B | no (queries denied) |

The role switcher is a **demonstration mechanism**, not authentication; the
production app resolves identity from the verified Google session. The demo shows
governed totals by brand/channel/product, active role + scope, server-side audit
log, and rejected probes (SQL-injection date, cross-region query, unauthorized
metric). Synthetic data only; no BigQuery, Sheets, or credentials.

Covered behaviour:

- **Query compiler** — whitelisted model/dimension/metric resolution, date-range filter, aggregation expressions, LIMIT.
- **Row-level security** — brand and channel scopes injected into `WHERE`; `ALL` scope produces no filter; single quotes escaped.
- **Injection guard** — date ranges must match `YYYY-MM-DD`; anything else throws `INVALID_DATE_RANGE`.
- **RBAC** — `VIEWER` denied `sql.use`, `ANALYST` allowed; suspended users rejected at authentication.
- **Region guard** — querying US and `asia-southeast2` models together throws `REGION_CONFLICT`.

`demo/run_governed_query.js` prints the compiled SQL and result rows for a scoped analyst (Brand A / Shopee) vs. an admin with `ALL` scope, proving the scope filter changes what the warehouse returns.

### Repository layout additions

```text
tests/test-governance.js       # offline governance test harness (Node)
demo/run_governed_query.js     # compiled SQL -> SQLite execution demo (Node)
docs/ARCHITECTURE_DIAGRAM.md   # data flow + request lifecycle diagrams
```
## Documentation

- [`docs/PRD.md`](docs/PRD.md) â€” original product requirements
- [`docs/ANALYTICS_FLOW.md`](docs/ANALYTICS_FLOW.md) â€” analytics flow specification

## License

[MIT](LICENSE) â€” shared as a portfolio piece. Replace all placeholders before any real deployment.

