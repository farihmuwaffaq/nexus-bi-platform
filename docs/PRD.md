# NEXUS â€” Business Intelligence & Decision Platform
## Master Product Requirements Document (PRD)

**Document version:** 1.0  
**Document date:** 7 August 2026  
**Status:** Final baseline for implementation  
**Primary implementation:** Google Apps Script Web App + BigQuery  
**Standalone Apps Script Project ID:** `YOUR_SCRIPT_ID`  
**Repository working name:** `nexus-bi-platform`  
**Product name:** **NEXUS**  
**Tagline:** **Business Intelligence & Decision Platform**

---

# 1. Executive Summary

NEXUS is an internal business intelligence application designed to provide one governed interface for exploring, analyzing, visualizing, and acting on data in the Skintific Data Warehouse.

NEXUS is not intended to reproduce every feature of Metabase. Its first objective is to provide a controlled, fast, business-friendly analytics layer optimized for Category, Commercial, Product, Sales, and Inventory workflows while preserving a path toward broader self-service BI.

The product should evolve through the following value chain:

**Data â†’ Explore â†’ Analyze â†’ Insight â†’ Decision â†’ Action**

The first implementation will use a standalone Google Apps Script project as the web application and backend orchestration layer, with BigQuery as the analytical source of truth. App metadata may initially use a dedicated configuration spreadsheet, but the architecture must allow metadata to migrate later to BigQuery or another application database without redesigning the frontend.

NEXUS must be secure by default. Possessing the application URL must not grant access. Every user must be authenticated, registered, active, assigned a role, and evaluated against applicable data scopes before data is returned.

---

# 2. Source Basis and Design Decisions

## 2.1 Warehouse facts sourced from the supplied data warehouse reference

The NEXUS warehouse integration is based on the supplied **Skintific Data Warehouse - Comprehensive Datasets Reference Document**, dated 7 August 2026.

Source-supported facts used by this PRD include:

- The warehouse project is `your-gcp-project-id`.
- The catalog contains 43 datasets across the `US` and `asia-southeast2` locations.
- Category Team priority datasets are `category`, `mt_schema`, `gt_schema`, `reporting`, and `rsa`.
- `gt_mart` is the primary curated General Trade data mart.
- `reporting` includes pre-calculated reporting assets including `v_summary_dashboard_master` and `data_quality_issue`.
- `rsa.stock_analysis` contains inventory/WOI-oriented analytical fields.
- `gt_mart.sec_user_scope` is a candidate source for row-level security scope.
- BigQuery does not permit cross-region joins between the US and Jakarta datasets.
- The category hierarchy can be driven by `category.fact_category_bible`.
- Daily actuals and monthly targets require date-granularity handling to avoid fan-out errors.

## 2.2 NEXUS-specific product and engineering decisions

The following are NEXUS product design decisions, not claims taken from the warehouse catalog:

- NEXUS will use a standalone Apps Script web app rather than a spreadsheet-bound script.
- The frontend will be an SPA-like HTML/CSS/JavaScript application delivered through Apps Script `HtmlService`.
- Backend functions will be modularized into controllers, services, repositories, security, and shared utility layers.
- BigQuery access will be restricted to approved datasets, tables, dimensions, metrics, filters, and query patterns.
- The frontend must never receive unrestricted BigQuery credentials or execute arbitrary client-generated SQL directly.
- All protected backend functions must perform server-side authorization.
- Business users should work primarily through semantic models, certified metrics, and governed dimensions instead of physical table/column names.
- The UI will use a clean enterprise analytics design system with responsive layouts.
- A phased roadmap will defer advanced AI, alert automation, and decision workflow until the analytical foundation is stable.

---

# 3. Product Vision

## 3.1 Vision statement

Create a single internal platform where business teams can confidently answer performance questions without needing to understand the physical warehouse structure, while ensuring that every metric, query, dashboard, and data access path is governed.

## 3.2 Product promise

NEXUS should make this possible:

> A Category Manager can sign in, select a business question, explore approved metrics and dimensions, drill from category to SKU, compare performance across channels, save the analysis to a dashboard, and trust that the data definition and access scope are consistent.

## 3.3 Long-term positioning

NEXUS should mature into:

**Self-Service BI + Domain Intelligence + Decision Workspace**

Long-term modules may include:

- Category Intelligence
- Product Intelligence
- Sales Intelligence
- Inventory Intelligence
- NPD Intelligence
- Data Quality
- Ask NEXUS
- Alerts
- Action Management
- Decision Tracking

---

# 4. Product Principles

1. **Secure by default**  
   No data is returned before authentication and authorization.

2. **Business language first**  
   Users see "Sell Out", "WOI", "NPD Contribution", and "Category", not raw technical field names by default.

3. **One metric, one definition**  
   Certified metrics must have centralized definitions.

4. **Gold layer first**  
   Prefer `gt_mart`, `reporting`, and `rsa` where suitable. Silver/raw datasets require intentional exposure.

5. **Region-aware by design**  
   Dataset location is part of every model and query plan.

6. **Fast before flexible**  
   Common workflows should use optimized semantic models and reporting views before exposing arbitrary joins.

7. **Progressive complexity**  
   Viewer < Manager < Analyst < Admin experiences must expose only relevant capabilities.

8. **Explainability**  
   Users should be able to inspect metric definitions, filters, date range, refresh state, and source model.

9. **No silent data correction**  
   NEXUS should expose data quality issues rather than silently replacing incorrect source data.

10. **Apps Script is an MVP application layer, not the permanent scaling assumption**  
    Components must be modular enough to migrate to Cloud Run/Node.js and a modern frontend later.

---

# 5. Goals and Non-Goals

## 5.1 V1 goals

- Secure Google-based login and controlled access.
- User, role, and data-scope management.
- Governed Data Catalog.
- Semantic metric and dimension layer.
- Self-service Explore experience.
- No-code Query Builder.
- Core visualizations and data table.
- Save analyses.
- Build and consume dashboards.
- Category, Product, and Inventory intelligence entry points.
- Data quality visibility.
- Query logging and administrative auditability.
- Multi-region query guard.
- Responsive desktop/tablet/mobile experience.
- Stable repository, environments, deployment process, and rollback strategy.

## 5.2 V1 non-goals

- Full Metabase feature parity.
- Public anonymous sharing.
- Embedded external/customer analytics.
- Unlimited arbitrary SQL for all users.
- Cross-region live joins.
- Hundreds or thousands of concurrent users.
- Full notebook experience.
- AI-generated SQL as a mandatory dependency.
- Complex real-time streaming dashboards.
- Complete action/approval workflow.
- Replacing BigQuery IAM or source-system governance.

---

# 6. Target Users

## 6.1 Viewer

Primary need:
- Consume trusted dashboards and reports.

Can:
- Log in.
- View assigned dashboards.
- Use allowed dashboard filters.
- Drill where explicitly enabled.
- Export allowed data.
- View metric definitions.

Cannot:
- Build queries.
- Access SQL.
- Create global metrics.
- Manage users.
- Bypass data scope.

## 6.2 Manager

Primary need:
- Monitor business performance and investigate drivers.

Can:
- All Viewer capabilities.
- Use Explore.
- Save private analyses.
- Save/share team analyses when permitted.
- Create dashboards from approved models.
- Drill through business hierarchies.
- Create personal views/bookmarks.

## 6.3 Analyst

Primary need:
- Perform deeper self-service analysis and create reusable analytical content.

Can:
- All Manager capabilities.
- Advanced Query Builder.
- Create calculated fields where allowed.
- Use approved SQL Editor capability when enabled.
- Create dashboards for assigned teams.
- Propose new metrics.
- Inspect query details.
- Export larger result sets subject to limits.

## 6.4 Admin

Primary need:
- Govern the product.

Can:
- All capabilities.
- Manage users.
- Manage roles and scopes.
- Manage datasets/models.
- Manage certified metrics and dimensions.
- Manage query and export limits.
- View query logs.
- View audit logs.
- Disable users or models.
- Inspect data quality.
- Configure app behavior.

---

# 7. Authentication and Authorization

## 7.1 Security model

NEXUS uses four independent checks:

**Authentication â†’ User Registry â†’ Role/Permission â†’ Data Scope**

A successful Google identity alone does not imply access.

## 7.2 Login requirements

**AUTH-001**  
The application must require a signed-in Google identity before application data is visible.

**AUTH-002**  
The system must resolve a verified user email or a reliable authenticated identifier.

**AUTH-003**  
The resolved user must exist in the NEXUS user registry.

**AUTH-004**  
The user record must have `status = ACTIVE`.

**AUTH-005**  
The user's assigned role must be loaded before navigation is rendered.

**AUTH-006**  
Server-side authorization must be repeated for every protected backend action. Hiding a menu item is not authorization.

**AUTH-007**  
If identity cannot be reliably resolved, the application must fail closed and return an authentication error.

**AUTH-008**  
A suspended or inactive user must immediately lose application access on the next protected request.

## 7.3 Google authentication implementation

The implementation must not assume that `Session.getActiveUser().getEmail()` is always populated.

Preferred deployment strategy depends on the organization's Workspace configuration:

### Option A â€” Google Workspace internal deployment
Use Apps Script domain-restricted access where feasible, then validate the authenticated email against the NEXUS user registry.

### Option B â€” Explicit Google identity
Use an explicit Google sign-in flow and server-side verification of the returned identity token, then map the verified email to the NEXUS user registry.

The implementation team must choose the mode that reliably identifies end users in the actual deployment domain. Identity validation must be verified in DEV before business functionality is released.

## 7.4 Authorization structure

Each user record contains or resolves to:

- `user_id`
- `email`
- `display_name`
- `role_id`
- `department`
- `status`
- `default_home`
- `created_at`
- `updated_at`
- `last_login_at`

Role defines actions.

Data scope defines visible rows/domains.

## 7.5 Data scope

Possible scope dimensions:

- Brand
- Country
- Region
- Province
- Distributor
- Account
- Channel
- Dataset/model
- Business domain

Scope evaluation rules:

1. `ALL` grants all values within the granted model.
2. Multiple values inside a dimension are OR conditions.
3. Different dimensions are AND conditions.
4. Deny rules override allow rules if explicit deny rules are introduced.
5. Row-level rules must be appended server-side.
6. The client must not be trusted to supply its own scope.

## 7.6 Candidate integration with `gt_mart.sec_user_scope`

Where compatible, NEXUS should map the authenticated email/user to `gt_mart.sec_user_scope`.

If the table does not support all NEXUS roles/domains, NEXUS may maintain an application-specific scope table and use `sec_user_scope` as a synchronized or supplemental source.

---

# 8. Login and Access UX

## 8.1 Login screen

Layout:

- Centered NEXUS mark/wordmark.
- Product name.
- Short descriptor: "Business Intelligence & Decision Platform".
- Primary button: **Continue with Google**.
- Small text: "Internal access only".
- No dashboard data should be loaded behind the login page.
- App version in bottom corner.
- Support/contact action.

## 8.2 Access denied screen

States:

### Not registered
**Title:** Access restricted  
**Message:** Your Google account is authenticated but is not registered for NEXUS.  
**Action:** Contact administrator.

### Suspended
**Title:** Account suspended  
**Message:** Your NEXUS access is currently inactive.  
**Action:** Contact administrator.

### Scope missing
**Title:** Access configuration incomplete  
**Message:** Your account does not have a valid data scope.  
**Action:** Contact administrator.

### Authentication failed
**Title:** Sign-in failed  
**Action:** Try again.

---

# 9. Information Architecture

Primary navigation:

```text
NEXUS

OVERVIEW
- Home
- Executive Dashboard

ANALYZE
- Explore
- Query Builder
- SQL Editor [Analyst/Admin; V2 default]

INTELLIGENCE
- Category
- Product
- Sales
- Inventory
- NPD

LIBRARY
- My Analysis
- Shared Analysis
- Dashboards

DATA
- Data Catalog
- Metrics

WORKSPACE
- Alerts [V2/V3]
- Actions [V4]

ADMIN
- Users
- Roles & Permissions
- Data Models
- Data Quality
- Query Logs
- Audit Logs
- Settings
```

Navigation is permission-driven.

---

# 10. Home

## 10.1 Objective

Give users an immediate business overview and shortcuts to relevant work.

## 10.2 Components

**HOME-001 â€” Greeting and context**  
Display user name, current scope summary, and data refresh state.

**HOME-002 â€” KPI cards**  
Cards are configurable by role/home profile. Examples:
- Sell Out Qty
- Sell Out Value
- Sell In
- Growth
- NPD Contribution
- Stock at Risk

**HOME-003 â€” Trend chart**  
Default current-period performance trend.

**HOME-004 â€” Needs Attention**  
Examples:
- Low stock
- High WOI
- Material sales decline
- Data quality issues

**HOME-005 â€” Recent items**
- Recently viewed dashboards
- Recent analyses
- Favorites

**HOME-006 â€” Quick actions**
- Explore data
- Open dashboard
- View inventory health

Home must not issue dozens of independent BigQuery calls. Prefer one aggregated home endpoint and cache.

---

# 11. Data Catalog

## 11.1 Objective

Present business data as governed models rather than 43 raw datasets.

## 11.2 Catalog hierarchy

Example:

```text
Commercial
  Sales Performance
  Sell In
  Sell Through
  Sell Out
  Targets

Category
  Product Master
  Category Hierarchy
  NPD Performance

Inventory
  Warehouse Stock
  Distributor Stock
  Store Stock
  WOI / Stock Health

Operations
  Store Master
  Perfect Store
  BA / Field Operations
```

## 11.3 Catalog model metadata

Every published model must contain:

- `model_id`
- `model_name`
- `description`
- `business_domain`
- `owner`
- `certification_status`
- `region`
- `source_project`
- `source_dataset`
- `source_object`
- `source_type` (`TABLE`, `VIEW`, `SEMANTIC_MODEL`)
- `default_date_field`
- `freshness_sla`
- `last_refresh_at`
- `row_scope_supported`
- `is_active`
- `allowed_roles`

## 11.4 Catalog requirements

**CAT-001**  
Physical Bronze datasets are hidden by default.

**CAT-002**  
Gold models should rank above Silver sources.

**CAT-003**  
Users must be able to search by business term, model name, dimension, or metric.

**CAT-004**  
Dataset location must be visible in technical details.

**CAT-005**  
Each model page must show available dimensions, metrics, freshness, owner, and source.

---

# 12. Priority Warehouse Models

## 12.1 Category

### `category.fact_category_bible`
Primary use:
- Category hierarchy.
- SKU classification.
- Lifecycle.
- Variant.
- Active ingredient.
- Skin concern.
- SKU grouping.

Primary hierarchy:
**Brand â†’ Category â†’ Segment â†’ Sub-segment â†’ Variant â†’ SPU/SKU Grouping â†’ SKU**

### `category.monthly_channel_perf_summary`
Primary use:
- Monthly channel/category performance.
- Fast segment, SKU grouping, SKU, channel analysis.

## 12.2 RSA

### `rsa.stock_analysis`
Primary use:
- Stock health.
- Current stock.
- In-transit.
- WOI.
- L3M sell-through basis.
- Stock potential.

### `rsa.si_st_so_target_data_all`
Primary use:
- SI/ST/SO.
- Distributor/customer.
- Target comparison.

## 12.3 GT

### `gt_schema.dim_store_database_gt_t`
Primary use:
- GT store master.
- Geography.
- Distributor relationship.
- Store grade.
- Field management.

### `gt_schema.fact_gt_sell_through_current_t`
Primary use:
- Daily GT sell-through.

## 12.4 MT

### `mt_schema.dim_store_v2_t`
Primary use:
- MT store master.
- Account/store/geography.
- Store grade.
- sales potential.

### `mt_schema.sell_out_by_stores_t`
Primary use:
- MT sell-out by store.

### `mt_schema.fact_perfect_store_t`
Primary use:
- Stock/compliance/visit analytics.

## 12.5 Reporting

### `reporting.v_summary_dashboard_master`
Primary use:
- Fast dashboard/explore model where its grain supports the requested analysis.

### `reporting.data_quality_issue`
Primary use:
- Data Health module.

## 12.6 GT Mart

Primary published entities may use:
- `gt_mart.dim_product`
- `gt_mart.dim_store`
- `gt_mart.fact_sell_in`
- `gt_mart.fact_sell_out`
- `gt_mart.fact_sell_through`
- `gt_mart.fact_target`
- `gt_mart.sec_user_scope`

---

# 13. Multi-Region Architecture

## 13.1 Known regions

- `US`
- `asia-southeast2`

## 13.2 Region rule

**REGION-001**  
Every published data model must declare its BigQuery location.

**REGION-002**  
A single generated query may use only objects that BigQuery can legally query together within one compatible location.

**REGION-003**  
The Query Builder must block incompatible cross-region joins before execution.

**REGION-004**  
The user must receive a business-friendly error:
> These sources are stored in different BigQuery regions and cannot be queried together in real time.

**REGION-005**  
The query planner must never silently copy data between regions.

## 13.3 Future cross-region strategy

If cross-region analysis becomes necessary, use an explicit data engineering process such as:
- replicated curated tables,
- scheduled materialization,
- approved export/load pipeline,
- or a common regional mart.

This is outside the NEXUS V1 query engine.

---

# 14. Semantic Layer

## 14.1 Objective

Centralize metric and dimension definitions so dashboards do not independently recreate business logic.

## 14.2 Metric object

Fields:

- `metric_id`
- `label`
- `description`
- `business_domain`
- `model_id`
- `aggregation_type`
- `sql_expression`
- `format_type`
- `unit`
- `certification_status`
- `owner`
- `allowed_dimensions`
- `required_filters`
- `is_active`
- `version`
- `created_at`
- `updated_at`

## 14.3 Metric certification

Statuses:
- Draft
- Proposed
- Certified
- Deprecated

Only Certified metrics are shown by default to Managers and Viewers.

## 14.4 Candidate metrics

Initial candidates:
- Sell In Qty
- Sell In Value
- Sell Through Qty
- Sell Through Value
- Sell Out Qty
- Sell Out Value
- Stock Qty
- Stock Value
- Current WOI
- Target
- Achievement %
- Growth %
- Contribution %
- NPD Contribution %
- L3M Average
- OOS / Low Stock Count
- High WOI Count

Exact formulas must be approved against existing business definitions before certification.

## 14.5 Dimension object

Fields:

- `dimension_id`
- `label`
- `model_id`
- `field_expression`
- `data_type`
- `dimension_group`
- `hierarchy_id`
- `sort_order`
- `filterable`
- `groupable`
- `searchable`
- `is_active`

---

# 15. Explore

## 15.1 Objective

Provide a fast, guided analytical workflow for non-technical users.

## 15.2 Explore flow

1. Select business model.
2. Select one or more metrics.
3. Select breakdown dimensions.
4. Add filters.
5. Set date period.
6. Run.
7. View visualization and table.
8. Drill.
9. Save analysis.
10. Add to dashboard.

## 15.3 Explore layout

Desktop:

```text
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Explore                                         Run | Save  â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ MODEL           â”‚ Visualization toolbar                     â”‚
â”‚ METRICS         â”‚                                           â”‚
â”‚ DIMENSIONS      â”‚                Chart                      â”‚
â”‚ FILTERS         â”‚                                           â”‚
â”‚ DATE            â”‚                                           â”‚
â”‚                 â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚                 â”‚ Result table                              â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

## 15.4 Explore requirements

**EXP-001**  
Model selection determines available fields.

**EXP-002**  
Only fields allowed by the semantic model are visible.

**EXP-003**  
Search must exist in metric and dimension lists.

**EXP-004**  
The user can add multiple filters using AND logic by default.

**EXP-005**  
Supported filter operators depend on data type.

**EXP-006**  
Date presets:
- Today
- Yesterday
- This week
- Last week
- MTD
- Last month
- L3M
- YTD
- Custom

**EXP-007**  
Query does not execute on every UI change. Explicit Run is required for material changes.

**EXP-008**  
Result metadata must show:
- Last run time
- Rows returned
- Query duration
- Data freshness
- Applied scope

**EXP-009**  
Users can reset query state.

**EXP-010**  
Users can inspect metric definitions without leaving the page.

---

# 16. Query Builder

## 16.1 Query configuration contract

Frontend should send a structured config, not raw SQL:

```json
{
  "modelId": "category_performance",
  "metrics": ["sell_out_qty", "npd_contribution"],
  "dimensions": ["segment", "sku_grouping"],
  "filters": [
    {"field": "brand", "operator": "IN", "value": ["TIMEPHORIA"]}
  ],
  "dateRange": {
    "field": "calendar_date",
    "start": "2026-01-01",
    "end": "2026-07-31"
  },
  "sort": [
    {"field": "sell_out_qty", "direction": "DESC"}
  ],
  "limit": 500
}
```

## 16.2 Server query pipeline

```text
Request
  â†“
Authenticate user
  â†“
Authorize action
  â†“
Load user scope
  â†“
Validate model
  â†“
Validate metrics/dimensions
  â†“
Resolve physical fields
  â†“
Validate region
  â†“
Apply row scope
  â†“
Apply parameterized filters
  â†“
Estimate/validate query policy
  â†“
Generate SQL
  â†“
Cache lookup
  â†“
BigQuery
  â†“
Normalize response
  â†“
Audit/query log
  â†“
Client
```

## 16.3 Query security

**QUERY-001**  
No model/table name supplied by a client may be interpolated without server-side whitelist resolution.

**QUERY-002**  
Filter values must use query parameters wherever BigQuery supports parameterization.

**QUERY-003**  
Dimensions and metrics must resolve from registered metadata.

**QUERY-004**  
Default row limits must apply.

**QUERY-005**  
Query timeout/polling behavior must fail gracefully before Apps Script execution timeout.

**QUERY-006**  
Admins may configure maximum bytes billed or equivalent cost guard where technically supported.

**QUERY-007**  
Every query must log user, model, timestamp, duration, status, and relevant query metadata.

**QUERY-008**  
The frontend must never be able to disable server-side row scope.

---

# 17. SQL Editor

SQL Editor is **V2 by default**, available only to Analyst/Admin.

Requirements when enabled:

- Restricted to approved projects/datasets.
- Read-only by default.
- No DDL/DML unless separately enabled for Admin.
- Query estimate/cost guard.
- Query history.
- Saved SQL questions.
- Region declaration/detection.
- Result limits.
- Audit logs.
- Explicit warning when using non-certified/raw sources.

SQL Editor must not be required for ordinary business workflows.

---

# 18. Automatic Date Granularity

## 18.1 Problem

Transactional facts may be daily while targets are monthly.

## 18.2 Requirement

When a semantic model intentionally compares daily actuals against monthly targets:

- Actuals must be aggregated to the target grain before joining.
- The semantic model must declare grain compatibility.
- NEXUS must prevent a join that would multiply target rows through fan-out.

**DATE-001**  
A model must declare its default grain and date field.

**DATE-002**  
Join relationships must declare cardinality and compatible grains.

**DATE-003**  
The query engine must reject unsupported grain combinations.

---

# 19. Visualization Layer

## 19.1 V1 visualization types

- KPI / Number
- Table
- Pivot-like table
- Bar
- Column
- Line
- Area
- Donut
- Pie
- Stacked bar
- 100% stacked bar
- Combo chart
- Scatter
- Treemap
- Sunburst
- Heatmap

Map visualization may be added after geospatial model validation.

## 19.2 Visualization behavior

- Auto-suggest suitable chart type based on data shape.
- User can override.
- Data table always remains available.
- Legend can be toggled.
- Sort is explicit.
- Numeric formatting follows metric metadata.
- Long labels truncate visually but remain available on hover.
- Empty results must not render a misleading zero chart.
- Tooltips must show metric names and formatted values.
- Chart titles are editable when saved.

## 19.3 Color usage

Core product UI uses neutral surfaces and a restrained primary accent.

Charts should:
- prioritize categorical distinction,
- use semantic warning colors only for actual warning/critical states,
- avoid assigning arbitrary business meaning to colors,
- use consistent metric/category mappings within a dashboard where possible.

---

# 20. Dashboard

## 20.1 Dashboard consumption

Users can:

- Open dashboards.
- Apply global filters.
- Refresh.
- Drill into supported cards.
- Open source analysis.
- Export where permitted.
- Favorite.
- View last refresh.

## 20.2 Dashboard creation

Manager/Analyst can create dashboards using saved analyses.

V1 should support:
- Add saved card.
- Remove card.
- Resize card.
- Reorder card.
- Add text/section.
- Configure global filters.
- Map global filters to card fields.
- Save draft/published state.

## 20.3 Dashboard lifecycle

Statuses:
- Draft
- Published
- Archived

Visibility:
- Private
- Team
- Role-based
- Explicit users

No public anonymous dashboard in V1.

## 20.4 Dashboard layout model

Each card stores:
- `dashboard_id`
- `card_id`
- `analysis_id`
- `x`
- `y`
- `w`
- `h`
- `title_override`
- `filter_mapping`
- `display_options`

---

# 21. Saved Analysis and Library

## 21.1 Saved analysis

Store:
- name
- description
- owner
- model
- query config
- visualization config
- visibility
- tags
- created/updated timestamps
- last run
- version

## 21.2 Library sections

- My Analysis
- Shared Analysis
- Dashboards
- Favorites
- Recent

## 21.3 Search

Search by:
- title
- description
- owner
- tag
- model
- metric

---

# 22. Category Intelligence

## 22.1 Objective

Provide an opinionated Category Manager workflow on top of the general BI engine.

## 22.2 Default views

- Category Overview
- Segment Performance
- Sub-segment Performance
- SPU Performance
- SKU Performance
- Channel Mix
- NPD Performance
- Growth/Contribution Matrix

## 22.3 Drill hierarchy

Default hierarchy derived from category master:

**Brand â†’ Category â†’ Segment â†’ Sub-segment â†’ Variant â†’ SKU Grouping/SPU â†’ SKU**

Drill must retain:
- period
- brand
- channel
- data scope

## 22.4 NPD

Where a reliable NPD flag/lifecycle definition exists, display:
- NPD SO
- NPD contribution
- NPD count
- NPD performance distribution
- concentration by SPU/SKU
- comparison against existing portfolio

The precise NPD definition must be governed and certified.

---

# 23. Product Intelligence

Default use cases:

- Product overview.
- Lifecycle.
- Category/segment classification.
- Channel performance.
- Stock health.
- Store presence where supported.
- Historical trend.
- NPD status.
- Drill to SKU.

Product Intelligence should reuse the same semantic layer and not create a separate metric universe.

---

# 24. Inventory Intelligence

## 24.1 Source foundation

Initial primary source: `rsa.stock_analysis`, supplemented only by approved models.

## 24.2 Default metrics

- Current Stock
- In Transit
- Total Stock
- Current WOI
- WOI Standard
- L3M sell-through basis
- Last month sell-through
- Stock value
- Low Stock SKU count
- High WOI SKU count

## 24.3 Health state

Configurable classification, for example:

- Critical Low
- Low
- Healthy
- High
- Excess

Threshold logic must be configurable/certified rather than hard-coded in UI.

## 24.4 Stock alert UI

Table columns may include:
- Brand
- Category
- SPU
- SKU
- Distributor
- Current stock
- In transit
- L3M rate
- Current WOI
- WOI standard
- Health
- Suggested next step [future]

---

# 25. Data Quality

## 25.1 Objective

Allow users and admins to understand when dashboard results may be affected by source/master-data problems.

## 25.2 Initial source

`reporting.data_quality_issue`

## 25.3 UI

Data Health page:

- Overall issue count.
- Open critical issues.
- Issues by category/type.
- Issues by source/model.
- Trend.
- Issue table.

## 25.4 Dashboard integration

If a dashboard depends on a model with material known issues, NEXUS may display a non-blocking data-quality banner.

NEXUS must not silently correct source data unless a certified semantic model explicitly contains the correction.

---

# 26. Admin â€” User Management

## 26.1 User list

Columns:
- Name
- Email
- Role
- Department
- Scope summary
- Status
- Last login
- Updated at

## 26.2 Admin actions

- Add user.
- Edit user.
- Activate.
- Suspend.
- Assign role.
- Assign data scope.
- Reset default landing page.
- Inspect user audit history.

## 26.3 Safety

- Admin cannot accidentally remove the last active Super Admin.
- Sensitive changes require an explicit confirmation modal.
- Every user change creates an audit record.

---

# 27. Admin â€” Roles and Permissions

Permission examples:

- `dashboard.view`
- `dashboard.create`
- `dashboard.publish`
- `analysis.view`
- `analysis.create`
- `analysis.share`
- `explore.use`
- `sql.use`
- `export.summary`
- `export.detail`
- `metric.view`
- `metric.manage`
- `model.view`
- `model.manage`
- `user.manage`
- `role.manage`
- `querylog.view`
- `auditlog.view`
- `dataquality.view`
- `settings.manage`

Roles should map to permissions rather than hard-coding permission checks by role name.

---

# 28. Admin â€” Data Models

Admin can:

- Publish/unpublish model.
- Assign business domain.
- Set region.
- Set physical source.
- Define date field.
- Define dimensions.
- Define metrics.
- Define relationships.
- Set row scope mapping.
- Define freshness expectation.
- Limit roles.
- Mark Certified/Experimental/Deprecated.

No business user should automatically gain access to a new warehouse table merely because the table exists.

---

# 29. Export

## 29.1 V1

Supported:
- CSV
- XLSX where technically appropriate
- Dashboard PDF may be V1.1/V2 if browser rendering quality is not reliable in initial release

## 29.2 Rules

- Export obeys row-level scope.
- Export obeys permissions.
- Row limits differ for summary vs detailed export.
- Export creates audit log.
- Sensitive/detail export may be Analyst/Admin-only.

---

# 30. Search, Favorites, and Recents

Global search should cover:
- dashboards
- analyses
- metrics
- data models

Favorites:
- dashboards
- analyses

Recents:
- last opened items per user

---

# 31. UI/UX Design System

## 31.1 Visual direction

NEXUS should feel:
- modern
- premium
- analytical
- calm
- information-dense without being cluttered
- credible for management use

Avoid:
- oversized decorative elements
- excessive gradients
- unnecessary glassmorphism
- playful consumer-app patterns
- dense spreadsheets as the default interaction

## 31.2 Layout

Desktop:
- Left navigation: 240â€“264 px expanded.
- Collapsed navigation: 64â€“72 px.
- Top utility bar: ~56â€“64 px.
- Content max width should flex for BI tables and dashboards.
- 12-column dashboard grid.

Tablet:
- Collapsible sidebar/drawer.

Mobile:
- Navigation becomes drawer or compact navigation.
- Dashboard cards become one-column or two-column where viable.
- Explore configuration becomes a slide-over panel.
- Wide tables support horizontal scrolling.
- Complex dashboard editing may be read-only on small mobile screens in V1.

## 31.3 Suggested design tokens

### Core surfaces
- Page background: light neutral.
- Card surface: white.
- Border: subtle cool gray.
- Text primary: near-black/navy.
- Text secondary: muted gray.
- Primary accent: indigo/blue family.
- Success: green.
- Warning: amber.
- Critical: red.

Exact hex values should be centralized as CSS variables and may be adjusted during visual QA.

### Typography
Preferred:
- Inter, if packaging/serving is acceptable.
Fallback:
- system UI stack.

Type scale:
- 12: labels/meta.
- 14: body/table.
- 16: emphasized body.
- 20â€“24: section heading.
- 28â€“32: page heading/KPI emphasis.

### Spacing
Use a 4px base scale:
- 4
- 8
- 12
- 16
- 24
- 32
- 40
- 48

### Radius
- Inputs/buttons: 8â€“10px.
- Cards: 12â€“16px.
- Modals: 16px.

## 31.4 Components

Required shared components:
- AppShell
- Sidebar
- Topbar
- Breadcrumb
- PageHeader
- Button
- IconButton
- Input
- SearchInput
- Select
- MultiSelect
- DateRangePicker
- Checkbox
- Radio
- Toggle
- Tabs
- Badge
- Tooltip
- MetricInfoPopover
- Card
- KpiCard
- DataTable
- Pagination
- ChartContainer
- FilterChip
- FilterPanel
- EmptyState
- ErrorState
- Skeleton
- Toast
- Modal
- ConfirmDialog
- Drawer
- DropdownMenu
- UserMenu
- PermissionGate

All UI must use shared primitives to avoid screen-by-screen styling drift.

---

# 32. UX States

Every data-driven screen must explicitly support:

## Loading
- Skeletons for cards/tables.
- Avoid indefinite spinner-only pages.
- Long-running query state should show "Running query".

## Empty
Examples:
- No data for current filters.
- No saved analysis yet.
- No dashboard assigned.
- No data-quality issue.

## Error
Classes:
- Authentication.
- Permission.
- Validation.
- Region conflict.
- Query timeout.
- BigQuery error.
- Network/server error.
- App configuration error.

Error messages should explain what the user can do next without revealing credentials or internal stack traces.

## Success
Use concise toast/banner for:
- Saved analysis.
- Dashboard updated.
- User added.
- Permission changed.

---

# 33. Accessibility

Minimum targets:

- Keyboard navigable core actions.
- Visible focus states.
- Semantic labels for form controls.
- Color is not the only carrier of status.
- Sufficient text/background contrast.
- Table headers are semantically identifiable.
- Icons used for actions must have accessible labels/tooltips.
- Motion must not be necessary to understand state.

---

# 34. Frontend Architecture

## 34.1 Rendering strategy

Apps Script serves an `index.html` shell using `HtmlService`.

The frontend behaves as an SPA-like application:
- client-side router/state,
- reusable views/components,
- backend calls through a single API wrapper,
- permission-aware navigation,
- normalized response handling.

Do not create one disconnected HTML file per page with duplicated scripts.

## 34.2 Frontend modules

Suggested structure:

```text
src/
  frontend/
    index.html
    styles/
      tokens.html
      base.html
      components.html
      pages.html
    js/
      app.html
      router.html
      state.html
      api.html
      auth.html
      permissions.html
      formatters.html
      charts.html
      tables.html
      components/
      pages/
```

Apps Script may require HTML includes during build/runtime, but logical modules must remain separated in the repository.

## 34.3 Client state

Store:
- authenticated user.
- permissions.
- user scope summary.
- navigation state.
- active filters.
- active query config.
- cached client metadata.
- UI preferences.

Do not store sensitive authorization truth only in client state.

## 34.4 Backend call envelope

Example response:

```json
{
  "ok": true,
  "data": {},
  "meta": {
    "requestId": "req_xxx",
    "serverTime": "2026-08-07T14:30:00+07:00"
  },
  "error": null
}
```

Error:

```json
{
  "ok": false,
  "data": null,
  "meta": {
    "requestId": "req_xxx"
  },
  "error": {
    "code": "PERMISSION_DENIED",
    "message": "You do not have access to this data."
  }
}
```

---

# 35. Backend Architecture

Suggested repository structure:

```text
src/
  backend/
    app/
      AppController.gs
      BootstrapController.gs

    auth/
      AuthService.gs
      UserContextService.gs
      PermissionService.gs
      ScopeService.gs

    catalog/
      CatalogService.gs
      ModelRegistry.gs
      MetricRegistry.gs
      DimensionRegistry.gs

    query/
      QueryController.gs
      QueryValidator.gs
      QueryPlanner.gs
      QueryCompiler.gs
      QueryExecutor.gs
      QueryPolicyService.gs
      RegionGuard.gs

    dashboard/
      DashboardController.gs
      DashboardService.gs

    analysis/
      AnalysisController.gs
      AnalysisService.gs

    admin/
      UserAdminService.gs
      RoleAdminService.gs
      AuditService.gs

    dataquality/
      DataQualityService.gs

    infrastructure/
      BigQueryService.gs
      ConfigRepository.gs
      CacheService.gs
      LockService.gs
      Logger.gs
      ErrorMapper.gs

    shared/
      Constants.gs
      Validation.gs
      DateUtils.gs
      FormatUtils.gs

  frontend/
  appsscript.json
```

## 35.1 Controller rule

Controllers:
- validate request envelope,
- call services,
- return normalized response.

Controllers must not contain large SQL strings or business rules.

## 35.2 Service rule

Services:
- implement business/application logic,
- call repositories/infrastructure,
- enforce authorization where appropriate.

## 35.3 Query repository/infrastructure rule

Only the query infrastructure layer should communicate directly with BigQuery for analytical queries.

---

# 36. BigQuery Integration

Apps Script will use the BigQuery Advanced Service or an approved equivalent integration.

Requirements:

**BQ-001**  
BigQuery API/service must be enabled for the script project.

**BQ-002**  
Project IDs, model sources, and locations come from config, not scattered constants.

**BQ-003**  
Queries must specify the correct location.

**BQ-004**  
Long-running query jobs must be polled safely and stop before Apps Script execution limits become a reliability risk.

**BQ-005**  
Large result sets should use pagination or result limits.

**BQ-006**  
Dashboard queries should prefer curated/pre-aggregated sources when available.

**BQ-007**  
Query failures must be mapped to safe application errors.

---

# 37. Apps Script Runtime Constraints

Apps Script has platform quotas and execution constraints. NEXUS must be engineered around them.

Design consequences:

- Avoid long synchronous request chains.
- Avoid one server function per dashboard card if a batched endpoint can serve multiple cards.
- Cache stable metadata aggressively.
- Use BigQuery's own execution rather than processing large datasets inside Apps Script memory.
- Return aggregated results rather than raw millions of rows.
- Poll query jobs with bounded retries.
- Keep page bootstrap compact.
- Prefer pre-computed warehouse views for high-traffic dashboard cards.
- Measure and log backend duration.

A migration trigger should be defined if Apps Script becomes the bottleneck.

---

# 38. Caching Strategy

Cache candidates:

## Long-lived metadata
- Roles.
- Permissions.
- Data model registry.
- Metric registry.
- Dimension registry.

## Short-lived analytical data
- Common dashboard queries.
- Filter value lists.
- Home summary.

Cache key must include:
- model/query signature,
- date/filter state,
- relevant user data scope,
- metric version,
- region.

Never serve cached data created for a broader data scope to a narrower user.

---

# 39. App Metadata Storage

## 39.1 MVP option

A dedicated NEXUS configuration spreadsheet may initially store non-high-volume app metadata.

Suggested tabs:
- `users`
- `roles`
- `role_permissions`
- `user_scopes`
- `models`
- `metrics`
- `dimensions`
- `hierarchies`
- `saved_analyses`
- `dashboards`
- `dashboard_cards`
- `settings`

## 39.2 Preferred evolution

Move operational metadata to a dedicated application dataset/database when write volume, concurrency, governance, or relational complexity justifies it.

Do not mix app metadata into random operational spreadsheets.

## 39.3 Secrets

Secrets must not be stored in source code or committed config.

Use:
- Script Properties,
- approved Google Cloud secret management in a later architecture,
- or another approved secure mechanism.

The Apps Script Project ID is configuration and may exist in local deployment metadata; OAuth secrets, service-account keys, passwords, and tokens must never be committed.

---

# 40. Query Logs and Audit Logs

## 40.1 Query log

Fields:
- `request_id`
- `user_id/email`
- `timestamp`
- `model_id`
- `query_hash`
- `region`
- `duration_ms`
- `rows_returned`
- `bytes_processed` if available
- `cache_hit`
- `status`
- `error_code`

Avoid storing sensitive raw filter values unless needed and approved.

## 40.2 Audit log

Capture:
- login success/failure.
- user added/changed/suspended.
- role changes.
- scope changes.
- model changes.
- metric changes.
- dashboard publish/archive.
- sensitive exports.
- settings changes.

Audit records should be append-oriented and immutable to ordinary admins.

---

# 41. Performance Requirements

Target experience for ordinary internal use:

- App shell visible quickly after authentication.
- Navigation interaction feels immediate.
- Metadata/filter lists should use cache.
- Typical Explore query target: under 5â€“10 seconds where warehouse model supports it.
- Dashboard target: useful first content under 5 seconds for cached/common queries and under 10 seconds for uncached normal queries.
- Heavy queries must show a clear running state.
- Avoid blocking the entire UI while one card fails.

These are product targets, not guarantees against poorly optimized source queries.

---

# 42. Reliability and Error Handling

Use stable error codes, e.g.:

- `AUTH_REQUIRED`
- `AUTH_IDENTITY_UNAVAILABLE`
- `USER_NOT_REGISTERED`
- `USER_SUSPENDED`
- `PERMISSION_DENIED`
- `SCOPE_DENIED`
- `MODEL_NOT_FOUND`
- `FIELD_NOT_ALLOWED`
- `INVALID_FILTER`
- `REGION_CONFLICT`
- `QUERY_POLICY_BLOCKED`
- `QUERY_TIMEOUT`
- `BIGQUERY_ERROR`
- `CONFIG_ERROR`
- `INTERNAL_ERROR`

Never show stack traces or raw credentials to end users.

---

# 43. Security Requirements

**SEC-001**  
No anonymous data access.

**SEC-002**  
Every backend data action checks active user identity.

**SEC-003**  
Every backend action checks permission.

**SEC-004**  
Every analytical query applies server-resolved scope.

**SEC-005**  
Physical table access is whitelist-based.

**SEC-006**  
Query parameters are used for user filter values.

**SEC-007**  
No credentials in frontend HTML/JS.

**SEC-008**  
No secrets committed to Git.

**SEC-009**  
Administrative writes are audited.

**SEC-010**  
Public/anonymous web app deployment is prohibited for production unless a future security review explicitly approves it.

**SEC-011**  
Exports use the same authorization and row-scope path as on-screen queries.

**SEC-012**  
Suspended users fail closed.

---

# 44. Responsive Behavior

## Desktop
Full feature set.

## Tablet
Full consumption + Explore; dashboard editing supported with simplified interactions.

## Mobile
Primary goals:
- login,
- view dashboards,
- filter,
- view KPI,
- view tables,
- inspect alerts.

Complex builder/editing can be restricted in V1 if interaction quality is poor.

---

# 45. Notifications and Alerts â€” Future

V2/V3 candidate:
- low stock threshold.
- high WOI.
- target achievement threshold.
- significant decline.
- data freshness issue.
- data quality issue.

Alerts require:
- rule.
- owner.
- scope.
- frequency.
- suppression window.
- channel.
- audit.

Do not implement repeated Apps Script polling without evaluating quota impact.

---

# 46. Ask NEXUS â€” V3

Natural-language analysis architecture:

```text
Question
  â†“
Intent parser
  â†“
Semantic model selection
  â†“
Metric/dimension resolution
  â†“
Scope validation
  â†“
Structured query config
  â†“
Existing query engine
  â†“
Result
  â†“
Narrative insight
```

AI must not bypass the semantic layer or user authorization.

Generated insights must disclose:
- period.
- filters.
- metric definitions/reference.
- uncertainty when applicable.

---

# 47. Decision Workspace â€” V4

Future flow:

**Insight â†’ Create Action â†’ Assign Owner â†’ Target â†’ Due Date â†’ Status â†’ Outcome**

Candidate objects:
- Action.
- Comment.
- Assignee.
- Evidence.
- Decision.
- Outcome.
- Activity history.

Decision Workspace is deliberately deferred until NEXUS analytical trust and adoption are established.

---

# 48. Development Repository

Recommended root:

```text
nexus-bi-platform/
  README.md
  PRD_NEXUS_BI_PLATFORM_v1.0.md
  .gitignore
  .clasp.json
  appsscript.json

  src/
    backend/
    frontend/

  docs/
    architecture/
    data-models/
    adr/
    runbooks/

  tests/
    unit/
    integration/
    fixtures/

  scripts/
```

`.clasp.json` should target the existing standalone script:

```json
{
  "scriptId": "YOUR_SCRIPT_ID",
  "rootDir": "src"
}
```

Adjust `rootDir` if the final clasp-compatible build structure differs.

---

# 49. Environment Strategy

Minimum:

- DEV
- STAGING/UAT
- PROD

Preferred:
- separate Apps Script projects/deployments per environment,
- separate app config,
- explicit environment variable,
- production deployment never used for experiments.

If only one Apps Script project exists initially, create the code structure so separate environments can be introduced without major refactor.

Never point automated tests or developer experiments at production metadata writes.

---

# 50. Deployment

## 50.1 Deployment checklist

- Tests pass.
- No secrets in diff.
- Config validated.
- BigQuery service enabled.
- Required scopes reviewed.
- Authentication tested with:
  - authorized user,
  - unregistered user,
  - suspended user.
- Data scope tested.
- Multi-region guard tested.
- Query limit tested.
- UAT passed.
- Version/tag created.
- Deployment notes recorded.

## 50.2 Rollback

Every production deployment must have:
- identifiable version.
- release note.
- prior stable deployment/version reference.
- documented rollback steps.

---

# 51. Testing Strategy

## 51.1 Unit tests

Focus:
- permission resolution.
- data-scope composition.
- model registry.
- metric resolution.
- query validation.
- region guard.
- date handling.
- query compiler.
- formatting.
- error mapping.

## 51.2 Integration tests

Test:
- BigQuery connection.
- approved sample queries.
- user registry.
- scope enforcement.
- saved analysis CRUD.
- dashboard CRUD.
- query logging.

## 51.3 Security tests

Must include:
- client modifies role.
- client removes scope filter.
- client sends unregistered model ID.
- client attempts physical table injection.
- unregistered user.
- suspended user.
- user requests another brand/region outside scope.
- export outside scope.
- cross-region request.

## 51.4 UAT

Representative users:
- Viewer.
- Manager.
- Analyst.
- Admin.

---

# 52. Observability

Admin/system should be able to inspect:
- requests.
- query failure rate.
- slow queries.
- Apps Script errors.
- BigQuery errors.
- cache hit ratio.
- active users.
- most-used models.
- most-used dashboards.
- export activity.

Avoid capturing business-sensitive data unnecessarily in logs.

---

# 53. V1 Detailed Scope

## Epic A â€” Foundation
- Repository.
- clasp setup.
- existing Apps Script project linked.
- environment config.
- `doGet`.
- frontend shell.
- backend response envelope.
- logging.
- error handling.

## Epic B â€” Authentication & Authorization
- Google identity.
- user registry.
- active status.
- role.
- permission.
- scope.
- access-denied states.

## Epic C â€” Data Catalog & Semantic Layer
- model registry.
- dimensions.
- metrics.
- hierarchy.
- region metadata.
- certification.

## Epic D â€” Query Engine
- structured query config.
- validator.
- planner.
- region guard.
- scope injector.
- compiler.
- executor.
- cache.
- logs.

## Epic E â€” Explore
- model picker.
- metric picker.
- dimensions.
- filters.
- date.
- run.
- chart.
- table.
- save.

## Epic F â€” Dashboard
- dashboard consumption.
- dashboard create/edit.
- cards.
- global filters.
- visibility.
- favorites.

## Epic G â€” Domain Intelligence
- Category.
- Product.
- Inventory.

## Epic H â€” Admin
- Users.
- roles.
- scopes.
- models.
- metrics.
- data quality.
- query logs.
- audit.

---

# 54. Phased Roadmap

## V1 â€” Governed BI Foundation
- Login/security.
- Home.
- Data Catalog.
- Semantic layer.
- Explore.
- Query Builder.
- Core visualization.
- Saved analyses.
- Dashboards.
- Category Intelligence.
- Product Intelligence.
- Inventory Intelligence.
- Data Quality.
- Admin.
- Query/Audit logs.

## V1.1 â€” Usability & Performance
- query optimization.
- richer dashboard builder.
- export improvements.
- more chart configuration.
- enhanced drill-through.
- content search.
- favorites/recent refinements.

## V2 â€” Analyst Power Tools
- SQL Editor.
- calculated fields.
- advanced pivot.
- dashboard subscriptions/report scheduling.
- alert rules.
- advanced sharing.
- expanded model authoring.

## V3 â€” AI Intelligence
- Ask NEXUS.
- AI insight summaries.
- anomaly detection.
- guided root-cause exploration.

## V4 â€” Decision Platform
- Action Workspace.
- assignments.
- comments.
- decision records.
- recommendation workflows.
- result tracking.

---

# 55. Acceptance Criteria â€” Release Gate

NEXUS V1 is not production-ready until all items below pass.

## Security
- [ ] Anonymous user cannot access data.
- [ ] Unregistered authenticated user cannot access app content.
- [ ] Suspended user cannot access app content.
- [ ] Role permissions are enforced server-side.
- [ ] Data scopes are enforced server-side.
- [ ] Export obeys data scope.
- [ ] Physical BigQuery objects are whitelisted.
- [ ] No secrets exist in repository history for the release.

## Query Engine
- [ ] Approved semantic query compiles and runs.
- [ ] Invalid dimension/metric is rejected.
- [ ] Cross-region query is rejected before BigQuery execution.
- [ ] Date filters are correct.
- [ ] Row limits are enforced.
- [ ] Query errors map to safe UX errors.
- [ ] Query logs are captured.

## UI/UX
- [ ] Login page complete.
- [ ] Access denied states complete.
- [ ] Desktop navigation complete.
- [ ] Tablet navigation usable.
- [ ] Mobile dashboard consumption usable.
- [ ] Loading, empty, error, and success states implemented.
- [ ] Shared design components used consistently.
- [ ] Core keyboard/focus behavior works.

## Explore
- [ ] Model can be selected.
- [ ] Metrics can be selected.
- [ ] Dimensions can be selected.
- [ ] Filters work.
- [ ] Date range works.
- [ ] Visualization renders.
- [ ] Data table renders.
- [ ] Analysis can be saved.
- [ ] Saved analysis can be reopened.

## Dashboard
- [ ] Dashboard can be opened.
- [ ] Global filter works.
- [ ] Card follows permission/scope.
- [ ] Manager/Analyst can create allowed dashboard.
- [ ] Visibility rules work.
- [ ] Archived dashboard is not shown by default.

## Admin
- [ ] Admin can add user.
- [ ] Admin can suspend user.
- [ ] Admin can assign role.
- [ ] Admin can assign scope.
- [ ] Admin can publish/unpublish model.
- [ ] Admin can manage metric certification.
- [ ] Audit log records admin changes.

## Data
- [ ] Category hierarchy works against approved category model.
- [ ] Inventory view can read approved RSA model.
- [ ] Data Quality page reads approved reporting source.
- [ ] US and Jakarta model locations are correctly registered.

## Operations
- [ ] DEV/UAT flow documented.
- [ ] Production deployment checklist completed.
- [ ] Rollback tested/documented.
- [ ] Admin runbook exists.

---

# 56. Definition of Done for Every Feature

A feature is done only when:

1. Requirement is implemented.
2. Server-side permission is implemented.
3. Data-scope behavior is tested if data is involved.
4. Loading state exists.
5. Empty state exists.
6. Error state exists.
7. Mobile/tablet behavior is intentionally handled.
8. Logging exists where needed.
9. Unit/integration tests cover critical logic.
10. No secret or environment-specific value is hard-coded improperly.
11. Documentation is updated.
12. UAT acceptance criteria are satisfied.

---

# 57. Risks and Mitigations

## Apps Script execution limits
**Risk:** heavy or highly concurrent BI workloads exceed runtime/concurrency constraints.  
**Mitigation:** BigQuery-native aggregation, caching, batched endpoints, query limits, performance logging, migration trigger.

## Query cost
**Risk:** self-service users create expensive BigQuery queries.  
**Mitigation:** curated models, partition filters, row limits, cost policy, certified metrics, admin query logs.

## Metric inconsistency
**Risk:** different teams calculate the same KPI differently.  
**Mitigation:** semantic layer + certification + owner + version.

## Cross-region data
**Risk:** users expect US and Jakarta sources to join.  
**Mitigation:** region guard + explicit replicated mart strategy when required.

## Spreadsheet metadata concurrency
**Risk:** config spreadsheet becomes unreliable as application metadata store.  
**Mitigation:** keep MVP metadata low-volume and design repository abstraction for migration.

## Authentication ambiguity
**Risk:** user email is unavailable in some Apps Script execution contexts.  
**Mitigation:** validate the chosen deployment mode in DEV; use an explicit Google identity flow when needed; fail closed.

## Permission leakage through UI-only controls
**Risk:** user manipulates client requests.  
**Mitigation:** all authorization and scope checks run again server-side.

## Source data quality
**Risk:** incorrect master data causes misleading dashboards.  
**Mitigation:** Data Quality module, source transparency, no silent fixes.

---

# 58. Migration Trigger Beyond Apps Script

Evaluate migration of backend/frontend when one or more become recurring constraints:

- runtime/concurrency limits materially affect users,
- user population grows significantly,
- dashboard traffic becomes high,
- background workloads become substantial,
- authentication requirements exceed Apps Script patterns,
- metadata writes require stronger transactional behavior,
- frontend complexity outgrows HtmlService,
- CI/CD and observability requirements become materially more sophisticated.

Target future architecture:

```text
React / Next.js
      â†“
Cloud Run / Node.js API
      â†“
Semantic / Query Service
      â†“
BigQuery
```

The semantic model, query config contract, permissions, dashboards, and metadata concepts defined in this PRD must remain portable.

---

# 59. Initial Implementation Sequence

Do not begin by building every dashboard.

Recommended order:

1. Repository + clasp + baseline project.
2. App shell and design tokens.
3. Authentication.
4. User registry and authorization.
5. Data model registry.
6. Semantic metric/dimension registry.
7. BigQuery service.
8. Region guard.
9. Query validator/compiler/executor.
10. Explore UI.
11. Visualization/table.
12. Saved analysis.
13. Dashboard.
14. Category Intelligence.
15. Inventory Intelligence.
16. Product Intelligence.
17. Data Quality.
18. Admin.
19. Audit/query logs.
20. Performance hardening.
21. UAT.
22. Production deployment.

Do not implement Ask NEXUS before the governed query engine is stable.

---

# 60. Initial Product Screens

Required V1 screens:

1. Login
2. Access Restricted
3. Home
4. Explore
5. Query Builder
6. Analysis Detail
7. My Analysis
8. Shared Analysis
9. Dashboard Detail
10. Dashboard Builder
11. Category Intelligence
12. Product Intelligence
13. Inventory Intelligence
14. Data Catalog
15. Metric Catalog
16. Data Quality
17. Admin Users
18. Admin User Detail
19. Admin Roles
20. Admin Data Models
21. Admin Metric Management
22. Query Logs
23. Audit Logs
24. Settings
25. Profile/User Menu

---

# 61. Initial Screen UX Notes

## Home
Management-friendly, low configuration, summary first.

## Explore
Analytical workspace; configuration left, visualization center, data table bottom.

## Dashboard
Consumption first. Editing controls hidden until Edit mode.

## Admin
Table-heavy but with clear search/filter and side-panel detail editing.

## Metric Catalog
Definition-first. Each metric should answer:
- What does it mean?
- How is it calculated?
- Where can I use it?
- Who owns it?
- Is it certified?

## Data Catalog
Business-first. Physical schema details should be secondary.

---

# 62. Product Success Measures

Initial measures:

Adoption:
- Weekly active users.
- Repeat usage.
- Dashboard opens.
- Explore sessions.

Self-service:
- Saved analyses created.
- Percentage of sessions completed without manual SQL.
- Number of certified metrics reused across dashboards.

Trust:
- Query error rate.
- Data-quality issue visibility.
- Percentage of published dashboards using certified metrics.

Performance:
- Median query duration.
- P90 query duration.
- Cache hit rate.
- Page bootstrap duration.

Governance:
- Unauthorized request blocks.
- Active user registry accuracy.
- Models with owner/certification metadata.

---

# 63. Open Implementation Decisions to Resolve During DEV

These are intentionally implementation-level and should not change product scope:

1. Exact authentication deployment mode based on Google Workspace environment.
2. Initial metadata storage: dedicated spreadsheet vs application BigQuery dataset.
3. Initial visualization library compatible with Apps Script HtmlService.
4. Exact chart theme.
5. Exact cache TTL per model.
6. Query byte/cost guard values.
7. Maximum export row limits.
8. Whether dashboard PDF is V1 or V1.1.
9. Which specific curated physical views will back each first semantic model.
10. Whether ST/SO naming in each domain requires an explicit business glossary reconciliation.

Any unresolved point must default to the more secure/governed option rather than silently broadening access.

---

# 64. Bootstrap Configuration

Project constants should resolve from environment/configuration rather than scattered literals.

Required bootstrap values:

```text
APP_NAME=NEXUS
APP_ENV=DEV|STAGING|PROD
APP_TIMEZONE=Asia/Jakarta
BIGQUERY_PROJECT=your-gcp-project-id
DEFAULT_REGION=US
SCRIPT_PROJECT_ID=YOUR_SCRIPT_ID
```

Do not store credentials in the source repository.

---

# 65. Final Product Definition

NEXUS V1 succeeds when an authorized internal user can:

1. Authenticate using a controlled Google identity.
2. Be recognized by the NEXUS user registry.
3. Receive the correct role and data scope.
4. Navigate a business-friendly data catalog.
5. Analyze approved data without writing SQL.
6. Use consistent certified metrics.
7. Drill through Category/Product/Inventory views.
8. Save analyses.
9. Build or consume dashboards according to permission.
10. Trust that BigQuery region, security scope, query governance, and audit controls are enforced by the backend.

The product must be designed from day one so that future modulesâ€”SQL Editor, alerts, Ask NEXUS, anomaly detection, and Decision Workspaceâ€”extend the same governed analytical core rather than creating parallel systems.

---

# 66. Implementation Rule for Coding Agents

This PRD is the product contract.

A coding agent must:

- implement in the stated sequence unless a dependency requires a documented deviation;
- never weaken authentication, authorization, data scope, region guard, or query whitelist to make development easier;
- never hard-code credentials;
- never expose a raw unrestricted BigQuery query endpoint to the browser;
- maintain modular frontend/backend boundaries;
- maintain backward-compatible query-config contracts where practical;
- add tests for security-critical logic before considering the feature complete;
- stop a production deployment when release-gate security or data-scope acceptance criteria fail;
- document architectural deviations in `docs/adr/`.

When product behavior is ambiguous, prefer:
**security â†’ data correctness â†’ governed consistency â†’ usability â†’ implementation convenience**.

---

## Reference Notes

Warehouse structure, priority datasets, table schemas, region layout, category hierarchy recommendation, candidate row-level security source, and stock/data-quality source requirements in this PRD are grounded in the supplied **Skintific Data Warehouse - Comprehensive Datasets Reference Document (7 August 2026)**.

Implementation behavior for Apps Script web app identity must account for Google Apps Script execution-context limitations; the implementation should be validated against the actual Workspace/deployment configuration before production rollout.

