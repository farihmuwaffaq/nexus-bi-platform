/**
 * Offline test harness for NEXUS QueryCompiler, PermissionService and ScopeService.
Loads the original Apps Script .gs files into a Node VM, seeds an in-memory
mock ConfigRepository, and asserts that:
- governed SQL is compiled correctly,
- row-level scopes (brand/channel) are injected,
- permissions are enforced fail-closed,
- region conflicts are blocked,
- date inputs are validated.
 */
const { readFileSync } = require('fs');
const { join } = require('path');
const vm = require('vm');

const ROOT = join(__dirname, '..', 'src', 'backend');
const load = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const FILES = [
  'shared/Constants.gs',
  'catalog/ModelRegistry.gs',
  'catalog/DimensionRegistry.gs',
  'catalog/MetricRegistry.gs',
  'auth/ScopeService.gs',
  'auth/AuthService.gs',
  'auth/UserContextService.gs',
  'auth/PermissionService.gs',
  'query/RegionGuard.gs',
  'query/QueryCompiler.gs',
];

function assert(cond, msg) {
  if (!cond) { console.error('FAIL:', msg); process.exit(1); }
}

function buildSandbox() {
  const tables = {
    users: [
      { email: 'admin@example.com', full_name: 'Admin User', role_id: 'ADMIN', status: 'ACTIVE' },
      { email: 'analyst@example.com', full_name: 'Data Analyst', role_id: 'ANALYST', status: 'ACTIVE' },
      { email: 'viewer@example.com', full_name: 'Business Viewer', role_id: 'VIEWER', status: 'ACTIVE' },
      { email: 'suspended@example.com', full_name: 'Suspended', role_id: 'VIEWER', status: 'SUSPENDED' },
    ],
    user_scopes: [
      { email: 'analyst@example.com', scope_dimension: 'brand', scope_value: 'Brand A' },
      { email: 'analyst@example.com', scope_dimension: 'channel', scope_value: 'Shopee' },
      { email: 'viewer@example.com', scope_dimension: 'brand', scope_value: 'Brand B' },
      { email: 'admin@example.com', scope_dimension: 'all', scope_value: 'ALL' },
    ],
  };
  return {
    console: { ...console, warn() {}, error() {} },
    Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null }) },
    Session: { getActiveUser: () => ({ getEmail: () => sandbox.__email || '' }) },
    Utilities: { getUuid: () => 'test-uuid-' + Math.random().toString(36).slice(2) },
    ConfigRepository: {
      getTableData: (name) => tables[name] || [],
    },
    NEXUSLogger: { logAudit() {} },
    getAppEnvironment: () => 'PROD',
    __email: '',
  };
}

const sandbox = buildSandbox();
vm.createContext(sandbox);
for (const f of FILES) {
  try {
    vm.runInContext(load(f), sandbox, { filename: f });
  } catch (e) {
    console.error('Error loading', f, e.message);
    process.exit(1);
  }
}

// Helper to compile as a user
function compileAs(email, query) {
  sandbox.__email = email;
  const ctx = sandbox.UserContextService.getUserContext();
  return sandbox.QueryCompiler.compile(query, ctx);
}

function mustThrow(fn, msg) {
  try { fn(); assert(false, msg + ' did not throw'); } catch (e) { return e; }
}

// 1. compile basic query by ANALYST scoped to Brand A / Shopee
{
  const sql = compileAs('analyst@example.com', {
    modelId: 'category_offline_performance',
    dimensions: ['off_brand', 'off_sku'],
    metrics: ['off_si_value'],
    filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' } }
  });
  assert(sql.includes('category_offline_dataset'), 'FROM uses model source object');
  assert(sql.includes('off_brand'), 'dimension alias in SELECT');
  assert(sql.includes('SUM(`total_si_value`)'), 'metric aggregation in SELECT');
  assert(sql.includes("BETWEEN '2025-08-01' AND '2025-08-31'"), 'date filter injected');
  assert(sql.includes("`brand` IN ('Brand A')"), 'brand scope injected');
}

// 2. Admin with ALL scope -> no brand filter
{
  const sql = compileAs('admin@example.com', {
    modelId: 'category_offline_performance',
    dimensions: ['off_brand'],
    metrics: ['off_si_value'],
    filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' } }
  });
  assert(!sql.includes("`brand` IN ('ALL')"), 'ALL scope must not produce IN filter');
  assert(!sql.includes("`channel` IN ('ALL')"), 'ALL scope must not produce channel IN filter');
}

// 3. PermissionService fail-closed
{
  sandbox.__email = 'viewer@example.com';
  const viewer = sandbox.UserContextService.getUserContext();
  assert(!sandbox.PermissionService.hasPermission(viewer, 'sql.use'), 'VIEWER denied sql.use');
  assert(sandbox.PermissionService.hasPermission(viewer, 'dashboard.view'), 'VIEWER allowed dashboard.view');
  sandbox.__email = 'analyst@example.com';
  const analyst = sandbox.UserContextService.getUserContext();
  assert(sandbox.PermissionService.hasPermission(analyst, 'sql.use'), 'ANALYST allowed sql.use');
}

// 4. Region conflict throws REGION_CONFLICT
{
  const e = mustThrow(() => sandbox.RegionGuard.assertRegionSafe(['category_offline_performance', 'jakarta_stock_mart']),
    'cross-region query');
  assert(e === 'REGION_CONFLICT', 'region conflict throws correct string');
}

// 5. Scope validation logic
{
  const s1 = sandbox.ScopeService.resolveUserScope('analyst@example.com');
  assert(s1.brand.includes('Brand A') && s1.channel.includes('Shopee'), 'scope parsed correctly');
  assert(sandbox.ScopeService.validateScopeAccess(s1, 'brand', 'Brand A'), 'Brand A allowed');
  assert(!sandbox.ScopeService.validateScopeAccess(s1, 'brand', 'Brand B'), 'Brand B denied');
  const s2 = sandbox.ScopeService.resolveUserScope('viewer@example.com');
  assert(s2.brand.includes('Brand B'), 'viewer scope resolved');
}

// 6. Suspended user cannot authenticate
{
  sandbox.__email = 'suspended@example.com';
  mustThrow(() => sandbox.UserContextService.getUserContext(), 'suspended user');
}

// 7. Filter with array values is escaped / quoted
{
  const sql = compileAs('admin@example.com', {
    modelId: 'category_offline_performance',
    dimensions: ['off_brand'],
    metrics: ['off_si_value'],
    filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' }, brand: ["O'Brien", "D'Arcy"] }
  });
  assert(sql.includes("\\'"), 'single quotes escaped in IN filter');
}

// 8. Invalid date input is rejected (SQL injection guard)
{
  const e = mustThrow(() => compileAs('admin@example.com', {
    modelId: 'category_offline_performance',
    dimensions: ['off_brand'],
    metrics: ['off_si_value'],
    filters: { dateRange: { start: "2025-08-01' OR 1=1 --", end: '2025-08-31' } }
  }), 'malicious date range');
  assert(e === 'INVALID_DATE_RANGE', 'malicious date range throws INVALID_DATE_RANGE');
}

// 9. Channel scope is enforced alongside brand scope
{
  const sql = compileAs('analyst@example.com', {
    modelId: 'category_offline_performance',
    dimensions: ['off_brand'],
    metrics: ['off_si_value'],
    filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' } }
  });
  assert(sql.includes("`channel_type` IN ('Shopee')"), 'channel scope injected');
}

console.log('PASS: 9 nexus governance/compiler tests');
