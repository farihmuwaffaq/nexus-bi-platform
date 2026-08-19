# NEXUS — Final Analytics Product Flow
## PRD Amendment / UX Flow Specification

**Document version:** 1.1  
**Date:** 7 August 2026  
**Status:** Final  
**Applies to:** `PRD_NEXUS_BI_PLATFORM_v1.0.md`  
**Purpose:** Finalize the primary NEXUS user flow, information architecture, content model, and dashboard workflow after benchmarking modern BI patterns.

> **Authority rule:** Where this document conflicts with navigation or analytics-flow sections of `PRD_NEXUS_BI_PLATFORM_v1.0.md`, this document takes precedence. Security, authorization, data-scope, BigQuery, semantic-layer, multi-region, backend, and deployment requirements from the master PRD remain unchanged.

---

# 1. Final Product Principle

NEXUS should not expose **Explore** and **Query Builder** as two separate product destinations.

The final analytical flow is:

```text
DATA
  ↓
EXPLORE
  ↓
ANALYSIS
  ↓
SAVE
 ┌───────────────┐
 ↓               ↓
LIBRARY       DASHBOARD
                 ↓
        FILTER / DRILL / EXPORT
```

The no-code Query Builder is the analytical engine **inside Explore**, not a separate navigation item.

---

# 2. Final NEXUS Information Architecture

```text
NEXUS

OVERVIEW
  Home
  Executive Dashboard

ANALYZE
  Explore
  SQL Editor                  [Analyst/Admin; V2 default]

INTELLIGENCE
  Category
  Product
  Sales
  Inventory
  NPD

LIBRARY
  My Workspace
  Shared
  Dashboards

DATA
  Data Catalog
  Metrics

WORKSPACE
  Alerts                      [V2/V3]
  Actions                     [V4]

ADMIN
  Users
  Roles & Permissions
  Data Models
  Data Quality
  Query Logs
  Audit Logs
  Settings
```

## 2.1 Navigation simplification

Remove:

```text
Analyze
  Explore
  Query Builder
```

Replace with:

```text
Analyze
  Explore
  SQL Editor
```

Query Builder functionality belongs inside Explore.

## 2.2 Library simplification

Replace:

```text
My Analysis
Shared Analysis
Dashboards
```

with:

```text
My Workspace
Shared
Dashboards
```

The reusable analytical object remains an **Analysis**.

---

# 3. Final Content Model

NEXUS uses five primary analytical concepts:

```text
DATA MODEL
    ↓
METRIC / DIMENSION
    ↓
ANALYSIS
    ↓
DASHBOARD
    ↓
LIBRARY / WORKSPACE
```

## 3.1 Data Model

A governed analytical source presented in business language.

Examples:

- Category Performance
- Sales Performance
- Inventory Health
- Product Performance
- NPD Performance

Business users should not need to choose physical BigQuery tables.

## 3.2 Metric

A reusable governed business calculation.

Examples:

- Sell Out Qty
- Sell Out Value
- Sell In Qty
- Current WOI
- Growth %
- Contribution %
- NPD Contribution %
- L3M Average

Certified metrics must use centralized definitions.

## 3.3 Analysis

An **Analysis** is a reusable analytical question containing:

```text
Data Model
+
Metrics
+
Dimensions
+
Filters
+
Date Range
+
Sort
+
Visualization
+
Display Configuration
```

Example:

```text
Analysis
──────────────────────────────
Lip Sell Out by Segment

Model
Category Performance

Metric
Sell Out Qty

Breakdown
Segment

Filters
Brand = TIMEPHORIA
Category = Lip

Period
Jan–Jul 2026

Visualization
Bar Chart
```

An Analysis can be unsaved, saved privately, shared, or pinned to a Dashboard.

## 3.4 Dashboard

A Dashboard is a curated collection of analytical cards.

Cards may contain:

- saved Analysis
- KPI
- chart
- table
- text
- section header

## 3.5 Workspace / Library

```text
LIBRARY

My Workspace
Shared
Dashboards
```

Future versions may add collections/folders without changing the underlying object model.

---

# 4. Primary End-to-End User Flow

```text
LOGIN
  ↓
HOME
  ↓
EXPLORE
  ↓
CHOOSE DATA MODEL
  ↓
SELECT METRICS
  ↓
SELECT DIMENSIONS
  ↓
ADD FILTERS
  ↓
SET DATE RANGE
  ↓
RUN
  ↓
VISUALIZE
  ↓
INVESTIGATE / DRILL
  ↓
SAVE ANALYSIS
  ↓
 ┌──────────────────────┐
 │                      │
 ▼                      ▼
MY WORKSPACE        ADD TO DASHBOARD
                           ↓
                      DASHBOARD
                           ↓
               FILTER / DRILL / EXPORT
```

---

# 5. Login and Entry Flow

```text
Open NEXUS URL
      ↓
Google Authentication
      ↓
Resolve Identity
      ↓
User Registry Check
      ↓
Status Check
      ↓
Role + Permission
      ↓
Data Scope
      ↓
Home
```

Failure states:

- Authentication failed
- User not registered
- Account suspended
- Missing scope
- Permission denied

No business data is loaded before authentication and authorization succeed.

---

# 6. Home Flow

Home is a management-oriented entry point, not a builder.

```text
HOME
 │
 ├── Business KPIs
 ├── Performance Trend
 ├── Needs Attention
 ├── Recently Viewed
 ├── Favorites
 └── Quick Actions
        │
        ├── Explore Data
        ├── Open Dashboard
        ├── Category Performance
        └── Inventory Health
```

---

# 7. Explore — Final UX Flow

Explore is the central self-service analytics workspace.

## 7.1 Entry

```text
Analyze
  → Explore
```

First state:

```text
What would you like to explore?

Category Performance
Sales Performance
Inventory Health
Product Performance
NPD Performance
```

The user selects a **Data Model**, not a physical warehouse table.

## 7.2 Build the analysis

```text
SELECT MODEL
     ↓
SELECT METRIC
     ↓
ADD BREAKDOWN
     ↓
ADD FILTER
     ↓
SELECT PERIOD
     ↓
RUN
```

Optional controls:

- Sort
- Limit
- Comparison
- Top N
- Visualization

## 7.3 Desktop layout

```text
┌─────────────────────────────────────────────────────────────────┐
│ Explore                                   Reset   Run   Save     │
├──────────────────┬──────────────────────────────────────────────┤
│ DATA MODEL       │ Visualization Toolbar                        │
│                  │                                              │
│ METRICS          │                 CHART                        │
│                  │                                              │
│ DIMENSIONS       │                                              │
│                  ├──────────────────────────────────────────────┤
│ FILTERS          │                                              │
│                  │               RESULT TABLE                   │
│ DATE RANGE       │                                              │
└──────────────────┴──────────────────────────────────────────────┘
```

---

# 8. Query Builder Inside Explore

The user-facing Query Builder exists inside Explore and supports:

- approved Data Model
- Metrics
- Dimensions
- Filters
- Date Range
- Sort
- Row Limit
- Visualization

The frontend sends structured analytical configuration to the backend, not unrestricted SQL.

---

# 9. Explore Result Flow

After **Run**:

```text
QUERY RUNNING
    ↓
RESULT
    ├── Chart
    ├── Table
    ├── Applied Filters
    ├── Query Duration
    ├── Rows Returned
    ├── Data Freshness
    └── Metric Definition
```

User can:

- change visualization
- change filters
- add/remove breakdown
- sort
- drill
- save
- export

---

# 10. Drill Flow

Drill is a core NEXUS interaction.

Category hierarchy:

```text
Brand
  ↓
Category
  ↓
Segment
  ↓
Sub-segment
  ↓
Variant
  ↓
SPU
  ↓
SKU
```

During drill-down preserve:

- date range
- brand
- channel
- account
- region
- user data scope
- applicable filters

Recommended breadcrumb:

```text
TIMEPHORIA › Lip › Matte › Lip Cream › SPU X
```

---

# 11. Save Analysis Flow

From Explore:

```text
Save
 ↓
Save Analysis
```

Required:

```text
Name
Description
Location
Visibility
```

Example:

```text
Name
Lip Sell Out by Segment

Save to
● My Workspace
○ Shared
○ Dashboard

Visibility
Private
```

---

# 12. Analysis Visibility

Supported:

- Private
- Team
- Role-based
- Explicit Users

No public anonymous Analysis sharing in V1.

Access always obeys:

```text
Authentication
+
Content Permission
+
Data Model Permission
+
Data Scope
```

Shared content must never override the viewer's data scope.

---

# 13. My Workspace

```text
My Workspace
  ├── Analyses
  ├── Favorites
  └── Recent
```

Primary actions:

- Open
- Edit
- Rename
- Duplicate
- Add to Dashboard
- Share/Move where permitted
- Archive

Preferred presentation: compact list/table.

Suggested columns:

- Name
- Type
- Model
- Owner
- Visibility
- Last Updated
- Last Run

---

# 14. Shared

Shared contains content available through:

- Team
- Role
- Explicit User access

Shared content still obeys Data Model Permission and Data Scope.

---

# 15. Dashboard Creation Flow

Two entry points:

## From Library

```text
Dashboards
   ↓
New Dashboard
```

## From Explore / Analysis

```text
Analysis
  ↓
Add to Dashboard
  ↓
Select Existing Dashboard
or
Create New Dashboard
```

---

# 16. Create Dashboard

Required:

```text
Dashboard Name
Description
Visibility
```

Then:

```text
Empty Dashboard
     ↓
Add Card
```

---

# 17. Dashboard Card Sources

Cards may originate from:

- Saved Analysis
- KPI / Metric
- Text
- Section Header

V1 should prioritize:

```text
Analysis
   ↓
Dashboard Card
```

so analytical logic stays reusable.

---

# 18. Pin to Dashboard

```text
Explore / Analysis
       ↓
Pin to Dashboard
       ↓
Select Dashboard
       ↓
Select Position
       ↓
Confirm
```

If needed:

```text
Create New Dashboard
```

After pinning:

```text
Open Dashboard
or
Continue Exploring
```

---

# 19. Dashboard Layout

Use governed drag-and-resize grid layout.

```text
┌──────────────┬──────────────┬──────────────┐
│ Total SO     │ Growth       │ NPD Contr.   │
├──────────────┴──────────────┴──────────────┤
│                                              │
│                SO Trend                      │
│                                              │
├──────────────────────┬───────────────────────┤
│ Segment Performance  │ Channel Performance   │
└──────────────────────┴───────────────────────┘
```

Edit-permitted users can:

- drag
- resize
- add
- remove
- reorder

Editing controls only appear in Edit mode.

---

# 20. Dashboard Filters

Dashboard filters are global controls with **explicit card mapping**.

Examples:

- Period
- Brand
- Category
- Channel
- Region
- Account
- Distributor

Example mapping:

```text
Brand Filter

Sales Trend          ✓
Segment Performance  ✓
NPD Contribution     ✓
Inventory Alert      ✓ through product_brand
```

Do not assume every filter automatically applies to every card.

---

# 21. Dashboard Filter Configuration

```text
Edit Dashboard
   ↓
Add Filter
   ↓
Choose Filter Type
   ↓
Set Default
   ↓
Map to Cards
   ↓
Save
```

The Dashboard Builder handles model-specific field mapping.

---

# 22. Dashboard Viewing

```text
Open Dashboard
      ↓
Load Authorized Cards
      ↓
Apply Default Filters
      ↓
Display
```

Viewer actions:

- change global filters
- refresh
- drill
- open source Analysis
- export where permitted
- favorite

---

# 23. Dashboard Refresh

V1:

- Manual Refresh
- Data Freshness indicator
- Last Refreshed

Example:

```text
Data through 6 Aug 2026
Last refreshed 08:15
```

Scheduled delivery/refresh belongs in V2.

---

# 24. Dashboard Sharing

Allowed:

- Private
- Team
- Role-based
- Explicit Users

Not allowed:

- Public anonymous URL
- Unauthenticated read-only link

Opening a Dashboard always requires NEXUS authentication.

---

# 25. Dashboard Lifecycle

```text
Create
  ↓
Draft
  ↓
Review
  ↓
Publish
  ↓
Published
  ↓
Archive
```

Statuses:

- Draft
- Published
- Archived

---

# 26. Dashboard Builder

```text
Dashboard
   ↓
Edit
   ↓
Dashboard Builder
```

Capabilities:

- Add Card
- Add Text
- Add Section
- Add Filter
- Move Card
- Resize Card
- Card Settings
- Filter Mapping
- Visibility Settings
- Save Draft
- Publish

Use a controlled grid, not a free-form design canvas.

---

# 27. Visualization Types

V1 target:

- KPI / Number
- Table
- Pivot-like Table
- Bar
- Column
- Line
- Area
- Donut
- Pie
- Stacked Bar
- 100% Stacked Bar
- Combo
- Scatter
- Treemap
- Sunburst
- Heatmap

Chart availability depends on result shape.

---

# 28. SQL Editor

SQL Editor is not part of the primary Manager flow.

```text
Analyze
  → SQL Editor
```

Default availability:

```text
Viewer   ✕
Manager  ✕
Analyst  ✓
Admin    ✓
```

SQL Editor is V2 by default.

SQL-based analyses should eventually feed the same Library/Dashboard architecture.

---

# 29. Data Catalog Flow

```text
Data
  ↓
Data Catalog
  ↓
Business Domain
  ↓
Data Model
  ↓
Dimensions / Metrics / Freshness / Owner
  ↓
Explore
```

Primary CTA:

```text
Explore this model
```

---

# 30. Metric Catalog Flow

```text
Data
  ↓
Metrics
  ↓
Metric Detail
```

Metric detail includes:

- Definition
- Formula
- Owner
- Certification
- Models
- Supported Dimensions
- Format

Primary CTA:

```text
Explore this Metric
```

which opens Explore with the metric preselected.

---

# 31. Intelligence Module Flow

Intelligence pages are opinionated entry points using the same backend query architecture.

```text
Intelligence Module
        ↓
Preconfigured Semantic Query
        ↓
NEXUS Query Engine
```

Each analytical state should support:

```text
Open in Explore
```

Therefore:

```text
INTELLIGENCE
     ↓
EXPLORE
     ↓
ANALYSIS
```

remains consistent.

---

# 32. Category Intelligence

```text
Category Overview
   ↓
Brand
   ↓
Category
   ↓
Segment
   ↓
SPU
   ↓
SKU
```

Tabs:

- Overview
- Segment
- Sub-segment
- SPU
- SKU
- Channel Mix
- NPD
- Growth / Contribution

---

# 33. Product Intelligence

```text
Search Product / SPU / SKU
       ↓
Product Overview
       ↓
Performance
Inventory
Channel
Lifecycle
NPD
       ↓
Open in Explore
```

---

# 34. Inventory Intelligence

```text
Inventory Overview
       ↓
Health Classification
       ↓
Low Stock / High WOI / Excess
       ↓
SKU / Distributor Detail
       ↓
Open in Explore
```

---

# 35. NPD Intelligence

```text
NPD Overview
     ↓
Contribution
     ↓
Portfolio Concentration
     ↓
SPU Performance
     ↓
Incrementality Investigation
     ↓
Open in Explore
```

Primary question:

> Are NPD launches creating incremental business value or fragmenting the existing portfolio?

---

# 36. Export Flow

From Analysis or Dashboard:

```text
Export
  ↓
CSV
XLSX
PDF where supported
```

Export obeys:

```text
User Permission
+
Data Model Permission
+
Data Scope
+
Export Limits
```

---

# 37. Search and Discovery

Future-ready global search should cover:

- Dashboards
- Analyses
- Data Models
- Metrics

Example:

```text
Search NEXUS
"lip performance"
```

could return:

```text
Dashboard — Lip Category Performance
Analysis  — Lip NPD Contribution
Metric    — NPD Contribution
Model     — Category Performance
```

---

# 38. Alerts — V2/V3

```text
Analysis / Metric
       ↓
Create Alert
       ↓
Condition
       ↓
Schedule
       ↓
Notification
```

Examples:

- Current WOI < WOI Standard
- NPD Contribution < threshold
- Sales decline > threshold
- Data stale

Alerts must reuse governed semantic queries.

---

# 39. Dashboard Subscription — V2

Separate concept from Alerts.

```text
Alert
→ condition based

Subscription
→ scheduled dashboard delivery
```

Possible flow:

```text
Dashboard
   ↓
Subscribe
   ↓
Schedule
   ↓
Recipient
   ↓
Saved Filter State
```

---

# 40. Permission Layers

NEXUS separates:

```text
APPLICATION PERMISSION
What feature can the user use?

CONTENT PERMISSION
Which Analysis / Dashboard can the user access?

DATA MODEL PERMISSION
Which governed models can the user query?

DATA SCOPE
Which rows/entities can the user see?
```

A shared Analysis or Dashboard never overrides lower-level data restrictions.

---

# 41. Final Role Experience

## Viewer

Can:

- View
- Filter
- Drill
- Export where permitted
- Favorite

Cannot:

- Build analysis
- Edit dashboards
- Access SQL
- Admin

## Manager

Adds:

- Explore
- Save Analysis
- Create allowed dashboards
- Pin to Dashboard

## Analyst

Adds:

- Advanced Explore
- SQL Editor
- Advanced dashboard authoring
- Broader export

## Admin

Adds:

- Users
- Roles
- Permissions
- Data Models
- Metrics Governance
- Query Logs
- Audit
- Settings

---

# 42. Final Navigation Logic by Role

```text
                   VIEWER   MANAGER   ANALYST   ADMIN

Home                 ✓         ✓         ✓        ✓
Executive Dashboard  ✓         ✓         ✓        ✓
Explore               -         ✓         ✓        ✓
SQL Editor            -         -         ✓        ✓
Intelligence          ✓         ✓         ✓        ✓
My Workspace          ✓         ✓         ✓        ✓
Shared                ✓         ✓         ✓        ✓
Dashboards            ✓         ✓         ✓        ✓
Data Catalog          ✓         ✓         ✓        ✓
Metrics               ✓         ✓         ✓        ✓
Admin                 -         -         -        ✓
```

Actual navigation remains permission-driven, not hard-coded only by role.

---

# 43. Core Object Relationship

```text
DATA MODEL
   │
   ├── DIMENSIONS
   │
   └── METRICS
          │
          ▼
       EXPLORE
          │
          ▼
       ANALYSIS
          │
          ├──────────→ MY WORKSPACE
          │
          ├──────────→ SHARED
          │
          └──────────→ DASHBOARD CARD
                              │
                              ▼
                          DASHBOARD
                              │
                      FILTER / DRILL
                              │
                              ▼
                           EXPLORE
```

---

# 44. Core UX Loop

These transitions should be effortless:

```text
Dashboard → Drill → Explore
Explore → Save → Analysis
Analysis → Dashboard
Data Catalog → Explore
Metric → Explore
Intelligence → Explore
```

Users should never need to rebuild the same analytical state simply because they entered through a different module.

---

# 45. Backend Consistency Rule

All analytical surfaces must reuse:

- Authentication
- Authorization
- Data Scope
- Model Registry
- Metric Registry
- Dimension Registry
- Region Guard
- Query Planner
- Query Compiler
- Query Executor
- Cache
- Query Logs

Do not build page-specific analytical backends.

---

# 46. Final V1 Scope

## Foundation
- Authentication
- Authorization
- Roles
- Data scopes
- App shell

## Governed Data
- Data Catalog
- Data Models
- Metrics
- Dimensions
- Hierarchies

## Analyze
- Explore
- No-code Query Builder inside Explore
- Visualizations
- Drill
- Save Analysis

## Library
- My Workspace
- Shared
- Dashboards
- Favorites/Recent

## Dashboard
- Create Dashboard
- Pin Analysis
- Grid drag/resize
- Global Filters
- Card Mapping
- Manual Refresh
- Freshness
- Visibility
- Draft/Published/Archived
- Export
- Drill/Open Analysis

## Intelligence
- Category
- Product
- Inventory
- NPD
- Sales where semantic models are ready

## Governance
- Admin Users
- Roles & Permissions
- Data Models
- Metrics
- Data Quality
- Query Logs
- Audit Logs

---

# 47. V2 Scope

- SQL Editor
- Advanced Pivot
- Calculated Fields
- Scheduled Dashboard Delivery
- Alerts
- Advanced Sharing
- Advanced Content Organization / Collections
- Enhanced Dashboard Builder

---

# 48. V3 Scope

- Ask NEXUS
- AI Insight
- Anomaly Detection
- Guided Root-Cause Analysis

AI must generate governed structured queries through the same semantic/query layer.

---

# 49. V4 Scope

- Decision Workspace
- Action Assignment
- Comments
- Decision Records
- Outcome Tracking
- Recommendation Workflow

Long-term flow:

```text
DATA
 ↓
ANALYSIS
 ↓
INSIGHT
 ↓
DECISION
 ↓
ACTION
 ↓
RESULT
```

---

# 50. Agent Implementation Instruction

Implementation agents must treat this document as the final analytical UX and content-flow contract.

Key changes from the original PRD:

1. **Remove Query Builder as a separate main navigation item.**
2. **Implement Query Builder inside Explore.**
3. **Use Analysis as the reusable saved analytical object.**
4. **Use My Workspace / Shared / Dashboards as the Library structure.**
5. **Dashboard cards should primarily reference reusable Analyses.**
6. **Dashboard global filters must support explicit card mapping.**
7. **No public/anonymous sharing.**
8. **Intelligence modules must reuse the same Query Engine and support Open in Explore.**
9. **Data Catalog and Metric Catalog should lead directly into Explore.**
10. **Dashboard → Drill → Explore is a core loop.**

Do not create separate calculation engines for different modules.

When implementation detail is ambiguous, follow:

```text
Security
→ Data correctness
→ Semantic consistency
→ Simple user flow
→ Visual usability
→ Implementation convenience
```

---

# 51. Final Product Flow Summary

```text
                         NEXUS

                         LOGIN
                           ↓
                          HOME
                           ↓
                        EXPLORE
                           ↓
             ┌──────── DATA MODEL ────────┐
             │                            │
          METRICS                    DIMENSIONS
             │                            │
             └──────── FILTERS ───────────┘
                           ↓
                          RUN
                           ↓
                     VISUALIZATION
                           ↓
                         DRILL
                           ↓
                      SAVE ANALYSIS
                           ↓
             ┌─────────────┴──────────────┐
             ↓                            ↓
       MY WORKSPACE                  DASHBOARD
                                          ↓
                              GLOBAL FILTER / DRILL
                                          ↓
                                       EXPLORE


OTHER ENTRY POINTS

DATA CATALOG ───────→ EXPLORE
METRICS ────────────→ EXPLORE
CATEGORY ───────────→ EXPLORE
PRODUCT ────────────→ EXPLORE
INVENTORY ──────────→ EXPLORE
NPD ────────────────→ EXPLORE
DASHBOARD DRILL ────→ EXPLORE
```

**This is the final primary NEXUS analytical flow for V1.**
