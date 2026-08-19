# NEXUS — Business Intelligence & Decision Platform

NEXUS is an internal business intelligence application that serves as a **unified, governed interface** for exploring, analyzing, visualizing, and acting on data in a company's data warehouse. Built for **Skintific**, it gives commercial, marketing, and operations teams a single place to ask questions of the warehouse without writing SQL.

NEXUS is deployed as a standalone **Google Apps Script Web App** and uses **Google BigQuery** as its analytical database.

> This repository is a **sanitized showcase** of the original internal project. Project IDs, script IDs, spreadsheet IDs, and emails have been replaced with placeholders, and the bundled data under `sample_data/` is synthetic.

---

## Highlights

- **Governed data exploration** — a parameterized BigQuery query compiler with automatic row-level security (brand/channel scoping), a multi-visualization switcher (table, bar, line, pie, pivot), and a Chart.js rendering layer.
- **Visual query builder** — non-technical users pick models, dimensions, metrics, and date ranges; the app compiles safe SQL server-side.
- **Dashboard hub** — responsive grid of Chart.js cards (bar, line, pie, scorecard, table) with global filters, drill-through, and CSV export.
- **RBAC + row-level security** — role/action permissions plus brand/channel scopes enforced on every query.
- **Sales extrapolation engine** — server-side post-processor that scales incomplete month-to-date data to closing targets per brand/channel/account.
- **Domain intelligence** — category intelligence, product ranking, and a stock WOI (weeks-of-inventory) health scorecard.
- **Admin center** — user management, scope assignment, query audit logs, and a data-quality / freshness scorecard.
- **Scheduled delivery & PoP** — scheduled report triggers, period-over-period saved queries, and live sales pacing (actual vs. projected vs. target).

---

## Architecture

```
Google Apps Script Web App (SPA)
├── backend/  — Apps Script server code (.gs)
│   ├── app/            BootstrapController: doGet() router, setupConfiguration()
│   ├── auth/           AuthService, UserContextService, PermissionService (RBAC), ScopeService
│   ├── catalog/        Model / Dimension / Metric registries (governed business semantics)
│   ├── query/          QueryCompiler (parameterized SQL), RegionGuard, Extrapolator
│   ├── dashboard/      DashboardController + DashboardRepository (CRUD on config sheet)
│   ├── analysis/       AnalysisService (category, product, inventory intelligence)
│   ├── infrastructure/ BigQueryService, ConfigRepository, Logger (audit)
│   └── shared/         Constants (response wrappers, error codes)
└── frontend/ — HTML/CSS/JS single-page app served by Apps Script
    ├── styles/         design tokens, base, components, pages
    └── js/             state store, API connectors, router, page controllers
```

**Data flow:** the SPA calls `google.script.run` → backend controllers → `QueryCompiler` builds parameterized SQL → `BigQueryService` executes against BigQuery → results are post-processed (extrapolation / scoping) → rendered as tables or Chart.js cards. User profiles, scope permissions, extrapolation rules, and dashboard layouts persist in a **config Google Spreadsheet**.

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

## Documentation

- [`docs/PRD.md`](docs/PRD.md) — original product requirements
- [`docs/ANALYTICS_FLOW.md`](docs/ANALYTICS_FLOW.md) — analytics flow specification

## License

[MIT](LICENSE) — shared as a portfolio piece. Replace all placeholders before any real deployment.
