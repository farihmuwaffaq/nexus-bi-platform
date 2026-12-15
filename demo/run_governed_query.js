/**
 * Compiles a governed query with the original NEXUS QueryCompiler and executes
 * the compiled SQL against an in-memory SQLite database seeded from
 * sample_data/fact_sales.csv (mapped to the category_offline_performance shape).
 *
 * Demonstrates the full chain without GCP: visual query -> governed SQL ->
 * row-level scope -> real result rows.
 *
 * Run: node demo/run_governed_query.js
 */
const { readFileSync } = require('fs');
const { join } = require('path');
const vm = require('vm');
const { DatabaseSync } = require('node:sqlite');

const ROOT = join(__dirname, '..');
const BACKEND = join(ROOT, 'src', 'backend');
const load = (rel) => readFileSync(join(BACKEND, rel), 'utf8');

const tables = {
  users: [
    { email: 'admin@example.com', role_id: 'ADMIN', status: 'ACTIVE' },
    { email: 'analyst@example.com', role_id: 'ANALYST', status: 'ACTIVE' },
    { email: 'viewer@example.com', role_id: 'VIEWER', status: 'ACTIVE' },
  ],
  user_scopes: [
    { email: 'analyst@example.com', scope_dimension: 'brand', scope_value: 'Brand A' },
    { email: 'analyst@example.com', scope_dimension: 'channel', scope_value: 'Shopee' },
    { email: 'viewer@example.com', scope_dimension: 'brand', scope_value: 'Brand B' },
    { email: 'admin@example.com', scope_dimension: 'all', scope_value: 'ALL' },
  ],
};

const sandbox = {
  console: { ...console, warn() {}, error() {} },
  Logger: { log() {} },
  PropertiesService: { getScriptProperties: () => ({ getProperty: () => null }) },
  Session: { getActiveUser: () => ({ getEmail: () => sandbox.__email || '' }) },
  Utilities: { getUuid: () => 'demo-uuid' },
  ConfigRepository: { getTableData: (name) => tables[name] || [] },
  NEXUSLogger: { logAudit() {} },
  getAppEnvironment: () => 'PROD',
  __email: '',
};
vm.createContext(sandbox);
for (const f of [
  'shared/Constants.gs', 'catalog/ModelRegistry.gs', 'catalog/DimensionRegistry.gs',
  'catalog/MetricRegistry.gs', 'auth/ScopeService.gs', 'auth/AuthService.gs',
  'auth/UserContextService.gs', 'auth/PermissionService.gs', 'query/RegionGuard.gs',
  'query/QueryCompiler.gs',
]) {
  vm.runInContext(load(f), sandbox, { filename: f });
}

// Seed SQLite from sample_data/fact_sales.csv into the offline model's columns.
const csv = readFileSync(join(ROOT, 'sample_data', 'fact_sales.csv'), 'utf8').trim().split(/\r?\n/);
const headers = csv[0].split(',');
const rows = csv.slice(1).map((l) => {
  const vals = l.split(',');
  const o = {};
  headers.forEach((h, i) => { o[h] = vals[i]; });
  return o;
});

const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE category_offline_dataset (
  calendar_date TEXT, brand TEXT, channel_type TEXT, sku_code TEXT, account TEXT, platform TEXT,
  total_si_value REAL, total_si_qty REAL, total_so_value REAL, total_so_qty REAL,
  total_st_value REAL, total_st_qty REAL)`);
const ins = db.prepare(`INSERT INTO category_offline_dataset
  (calendar_date, brand, channel_type, sku_code, account, platform, total_si_value, total_si_qty, total_so_value, total_so_qty, total_st_value, total_st_qty)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
for (const r of rows) {
  ins.run(r.order_date, r.brand, r.channel, r.sku, 'National', 'All', Number(r.gross_revenue), Number(r.qty), Number(r.net_revenue), Number(r.qty), 0, 0);
}

function compileAs(email, query) {
  sandbox.__email = email;
  const ctx = sandbox.UserContextService.getUserContext();
  return sandbox.QueryCompiler.compile(query, ctx);
}

function toSqlite(sql) {
  // Strip BigQuery project.dataset qualifiers so the table resolves to the local SQLite table.
  return sql.replace(/`[^`.\s]+\.[^`.\s]+\.`?([^`\s]+)`?/g, '"$1"').replace(/`/g, '"');
}

function run(email, query) {
  const sql = compileAs(email, query);
  const stmt = db.prepare(toSqlite(sql));
  const result = stmt.all();
  return { sql, result };
}

const query = {
  modelId: 'category_offline_performance',
  dimensions: ['off_brand', 'off_channel'],
  metrics: ['off_si_value', 'off_so_qty'],
  filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' } },
};

const analyst = run('analyst@example.com', query);
console.log('--- Compiled SQL (analyst, scope Brand A / Shopee) ---');
console.log(analyst.sql);
console.log('--- Rows ---');
console.table(analyst.result);

const admin = run('admin@example.com', query);
console.log('--- Admin sees all brands/channels ---');
console.table(admin.result);

if (analyst.result.length === 0) { console.error('FAIL: analyst query returned no rows'); process.exit(1); }
if (analyst.result.some((r) => r.off_brand !== 'Brand A' || r.off_channel !== 'Shopee')) {
  console.error('FAIL: scope leak'); process.exit(1);
}
if (admin.result.length <= analyst.result.length) { console.error('FAIL: admin should see more rows than scoped analyst'); process.exit(1); }
console.log('PASS: governed SQL executed against sample data with row-level brand+channel scope enforced');
