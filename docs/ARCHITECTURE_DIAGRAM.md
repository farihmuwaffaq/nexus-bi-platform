# NEXUS — Architecture & Request Lifecycle

## System context

```mermaid
flowchart LR
  U[Business user<br/>browser] --> SPA[Apps Script Web App<br/>HtmlService SPA]
  SPA -->|google.script.run| CTRL[Controllers<br/>Bootstrap / Query / Dashboard / Admin]
  CTRL --> AUTH[AuthService<br/>Session email]
  AUTH --> UCTX[UserContextService<br/>user + role + scope]
  UCTX --> PERM[PermissionService<br/>RBAC]
  UCTX --> SCOPE[ScopeService<br/>brand / channel / region]
  CTRL --> QC[QueryCompiler]
  QC --> REG[Model / Dimension / Metric<br/>Registries]
  QC --> RG[RegionGuard]
  QC --> SQL[Compiled BigQuery SQL]
  SQL --> BQ[(BigQuery)]
  BQ --> POST[Post-processing<br/>extrapolation / scoping]
  POST --> SPA
  CTRL --> CFG[(Config Spreadsheet<br/>users, scopes, dashboards)]
  CTRL --> LOG[(Audit Log)]
```

## Request lifecycle (governed query)

```mermaid
sequenceDiagram
  participant User
  participant SPA
  participant Controller
  participant Auth as AuthService / UserContextService
  participant Perm as PermissionService
  participant Compiler as QueryCompiler
  participant Guard as RegionGuard
  participant BQ as BigQuery

  User->>SPA: choose model, dimensions, metrics, date range
  SPA->>Controller: runQuery(payload)
  Controller->>Auth: resolve session email + user record + scopes
  Auth-->>Controller: {email, role_id, scope}
  Controller->>Perm: assertPermission('explore.use')
  alt permission denied
    Perm-->>Controller: throw PERMISSION_DENIED
    Controller-->>SPA: error envelope
  else allowed
    Controller->>Guard: assertRegionSafe(modelIds)
    alt cross-region
      Guard-->>Controller: throw REGION_CONFLICT
    else single region
      Controller->>Compiler: compile(queryObj, userContext)
      Compiler->>Compiler: whitelist dimensions/metrics for model
      Compiler->>Compiler: validate date range YYYY-MM-DD
      Compiler->>Compiler: append brand + channel + region scope filters
      Compiler-->>Controller: SQL
      Controller->>BQ: execute(SQL)
      BQ-->>Controller: rows
      Controller-->>SPA: success envelope
    end
  end
```

## Trust boundaries

| Boundary | Control | Where |
|---|---|---|
| Client → server | Every controller action checks `PermissionService.assertPermission` | `src/backend/auth/PermissionService.gs` |
| Identity | Google session email; `DEV_USER_EMAIL` override only when `APP_ENV=DEV` | `src/backend/auth/AuthService.gs` |
| User registry | Unknown or non-`ACTIVE` users rejected; missing scope rejected | `src/backend/auth/UserContextService.gs` |
| Data scope | Brand/channel/region filters appended server-side, never trusted from client | `src/backend/query/QueryCompiler.gs`, `ScopeService.gs` |
| SQL surface | Only registry-whitelisted dimensions/metrics; values escaped; dates regex-validated | `QueryCompiler.gs`, registries |
| Cross-region joins | `REGION_CONFLICT` thrown before execution | `src/backend/query/RegionGuard.gs` |
| Audit | Security violations and query events written to audit log | `PermissionService.gs`, `Logger.gs` |

## Offline verification path

```mermaid
flowchart LR
  GS[original .gs services] --> VM[Node VM sandbox]
  MOCK[Mocked ConfigRepository<br/>users / scopes] --> VM
  VM --> SQL[Compiled SQL]
  SQL --> SQLITE[(node:sqlite in-memory<br/>sample_data/fact_sales.csv)]
  SQLITE --> OUT[Scoped result rows]
```

This is what `tests/test-governance.js` and `demo/run_governed_query.js` exercise; it needs no GCP credentials and no network.
