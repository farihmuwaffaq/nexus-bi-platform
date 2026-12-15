/**
 * NEXUS recruiter-facing interactive governance demo.
 *
 * Single-file web app that reuses the ORIGINAL backend governance chain
 * (UserContextService -> PermissionService -> ScopeService -> RegionGuard ->
 * QueryCompiler) running in Node, executed against an in-memory SQLite
 * database seeded from sample_data/fact_sales.csv.
 *
 * IMPORTANT: the role switcher is a DEMONSTRATION mechanism only, not
 * authentication. The production app resolves identity from the verified
 * Google session (AuthService -> Session.getActiveUser). This demo swaps
 * the sandbox session email to show how each role is enforced server-side.
 *
 * Run: node demo/interactive_demo_server.js  (then open http://127.0.0.1:7333)
 * Stop: Ctrl+C (or close the terminal).
 */
const { readFileSync } = require('fs');
const { join } = require('path');
const http = require('http');
const vm = require('vm');
const { DatabaseSync } = require('node:sqlite');

const ROOT = join(__dirname, '..');
const BACKEND = join(ROOT, 'src', 'backend');
const load = (rel) => readFileSync(join(BACKEND, rel), 'utf8');

// ---------------------------------------------------------------------------
// Backend chain (original .gs files) in a VM sandbox
// ---------------------------------------------------------------------------
const auditLog = [];
const tables = {
  users: [
    { email: 'admin@example.com', display_name: 'Ayu Kartika', role_id: 'ADMIN', department: 'Data', status: 'ACTIVE' },
    { email: 'analyst@example.com', display_name: 'Budi Santoso', role_id: 'ANALYST', department: 'Commercial', status: 'ACTIVE' },
    { email: 'manager@example.com', display_name: 'Citra Regional', role_id: 'MANAGER', department: 'Regional', status: 'ACTIVE' },
    { email: 'viewer@example.com', display_name: 'Dewi Read-only', role_id: 'VIEWER', department: 'Marketing', status: 'ACTIVE' },
  ],
  user_scopes: [
    { email: 'admin@example.com', scope_dimension: 'all', scope_value: 'ALL' },
    { email: 'analyst@example.com', scope_dimension: 'brand', scope_value: 'Brand A' },
    { email: 'analyst@example.com', scope_dimension: 'channel', scope_value: 'Shopee' },
    { email: 'manager@example.com', scope_dimension: 'brand', scope_value: 'Brand A,Brand B' },
    { email: 'manager@example.com', scope_dimension: 'region', scope_value: 'ALL' },
    { email: 'viewer@example.com', scope_dimension: 'brand', scope_value: 'Brand B' },
  ],
};
const sandbox = {
  console: { ...console, warn() {}, error() {} },
  Logger: { log() {} },
  PropertiesService: { getScriptProperties: () => ({ getProperty: () => null }) },
  Session: { getActiveUser: () => ({ getEmail: () => sandbox.__email || '' }) },
  Utilities: { getUuid: () => 'demo-' + Math.random().toString(36).slice(2) },
  ConfigRepository: { getTableData: (name) => tables[name] || [] },
  NEXUSLogger: {
    logAudit: (email, action, object, result) => {
      auditLog.unshift({ time: new Date().toISOString(), email, action, object, result });
      if (auditLog.length > 200) auditLog.pop();
    },
    logQuery: (email, model, region, dur, rows) => {
      auditLog.unshift({ time: new Date().toISOString(), email, action: 'QUERY ' + model, object: region, result: rows + ' rows, ' + dur + 'ms' });
      if (auditLog.length > 200) auditLog.pop();
    },
  },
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

// ---------------------------------------------------------------------------
// SQLite warehouse seeded from sample_data/fact_sales.csv
// ---------------------------------------------------------------------------
const csv = readFileSync(join(ROOT, 'sample_data', 'fact_sales.csv'), 'utf8').trim().split(/\r?\n/);
const headers = csv[0].split(',');
const rows = csv.slice(1).map((l) => { const v = l.split(','); const o = {}; headers.forEach((h, i) => { o[h] = v[i]; }); return o; });
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE category_offline_dataset (
  calendar_date TEXT, brand TEXT, channel_type TEXT, sku_code TEXT, account TEXT, platform TEXT,
  total_si_value REAL, total_si_qty REAL, total_so_value REAL, total_so_qty REAL,
  total_st_value REAL, total_st_qty REAL)`);
const ins = db.prepare(`INSERT INTO category_offline_dataset
  (calendar_date, brand, channel_type, sku_code, account, platform, total_si_value, total_si_qty, total_so_value, total_so_qty, total_st_value, total_st_qty)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
for (const r of rows) {
  ins.run(r.order_date, r.brand, r.channel, r.sku, 'National', 'All',
    Number(r.gross_revenue), Number(r.qty), Number(r.net_revenue), Number(r.qty), 0, 0);
}

const toSqlite = (sql) => sql.replace(/`[^`.\s]+\.[^`.\s]+\.`?([^`\s]+)`?/g, '"$1"').replace(/`/g, '"');

// ---------------------------------------------------------------------------
// Governance operations exposed to the UI (backend authorization enforced)
// ---------------------------------------------------------------------------
function ctxFor(email) { sandbox.__email = email; return sandbox.UserContextService.getUserContext(); }

function governedQuery(email, query) {
  const user = ctxFor(email); // throws if suspended/unregistered
  if (!sandbox.PermissionService.hasPermission(user, 'explore.use')) {
    sandbox.NEXUSLogger.logAudit(email, 'QUERY', 'BLOCKED', 'FAILED', {});
    return { ok: false, code: 'PERMISSION_DENIED', message: 'Role has no explore access.' };
  }
  const sql = sandbox.QueryCompiler.compile(query, user); // scope + injection guards
  const result = db.prepare(toSqlite(sql)).all();
  return { ok: true, sql, rows: result, scope: user.scope, role: user.role_id };
}

function tryOp(fn) { try { return { ok: true, data: fn() }; } catch (e) { return { ok: false, code: String(e) }; } }

const OPS = {
  'sales': (email) => governedQuery(email, {
    modelId: 'category_offline_performance', dimensions: ['off_brand'], metrics: ['off_si_value'],
    filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' } },
  }),
  'channel': (email) => governedQuery(email, {
    modelId: 'category_offline_performance', dimensions: ['off_channel'], metrics: ['off_si_value'],
    filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' } },
  }),
  'product': (email) => governedQuery(email, {
    modelId: 'category_offline_performance', dimensions: ['off_sku'], metrics: ['off_si_value', 'off_si_qty'],
    filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' } },
  }),
  'region-probe': (email) => {
    const user = ctxFor(email);
    const allowed = sandbox.ScopeService.validateScopeAccess(user.scope, 'region', 'National');
    return { ok: true, allowed, scope: user.scope };
  },
  'unauthorized-metric': (email) => governedQuery(email, {
    modelId: 'category_offline_performance', dimensions: ['off_brand'], metrics: ['SECRET_REVENUE'],
    filters: { dateRange: { start: '2025-08-01', end: '2025-08-31' } },
  }),
  'cross-region': (email) => {
    const user = ctxFor(email);
    if (!sandbox.PermissionService.hasPermission(user, 'explore.use')) return { ok: false, code: 'PERMISSION_DENIED' };
    return tryOp(() => sandbox.RegionGuard.assertRegionSafe(['category_offline_performance', 'jakarta_stock_mart']));
  },
  'injection': (email) => governedQuery(email, {
    modelId: 'category_offline_performance', dimensions: ['off_brand'], metrics: ['off_si_value'],
    filters: { dateRange: { start: "2025-08-01' OR 1=1 --", end: '2025-08-31' } },
  }),
  'scope-probe': (email) => {
    const user = ctxFor(email);
    return { ok: true, role: user.role_id, scope: user.scope, permissions: {
      explore: sandbox.PermissionService.hasPermission(user, 'explore.use'),
      sql: sandbox.PermissionService.hasPermission(user, 'sql.use'),
      dashboards: sandbox.PermissionService.hasPermission(user, 'dashboard.view'),
      audit: sandbox.PermissionService.hasPermission(user, 'auditlog.view'),
    } };
  },
};

// ---------------------------------------------------------------------------
// HTTP server + single-page UI
// ---------------------------------------------------------------------------
const ROLES = [
  { email: 'admin@example.com', label: 'Administrator', desc: 'ALL scope, full permissions' },
  { email: 'analyst@example.com', label: 'Business Analyst', desc: 'Brand A + Shopee scope' },
  { email: 'manager@example.com', label: 'Regional Manager', desc: 'Brand A,B regional scope' },
  { email: 'viewer@example.com', label: 'Read-only Viewer', desc: 'Brand B, no explore' },
];
const CARDS = [
  ['sales', 'Total Sell-In by Brand'],
  ['channel', 'Channel Performance'],
  ['product', 'Product Performance'],
];
const HTML = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NEXUS Governed BI Demo</title><style>
:root{--canvas:#f2f4f3;--paper:#fbfcfb;--ink:#101714;--soft:#46514c;--muted:#6e7974;--signal:#0d6b48;--wash:#dcece5;--line:rgba(16,23,20,.12)}
*{box-sizing:border-box}body{font:14px/1.5 'Segoe UI',system-ui,sans-serif;background:var(--canvas);color:var(--ink);margin:0}
.wrap{max-width:1100px;margin:0 auto;padding:24px 20px}
.kick{font-family:Consolas,monospace;font-size:11px;color:var(--signal);letter-spacing:.12em;text-transform:uppercase}
h1{margin:.2em 0 0;font-size:24px} .sub{color:var(--soft);margin:.3em 0 18px}
.bar{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
.role{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:10px 14px;cursor:pointer;min-width:170px}
.role.on{border-color:var(--signal);background:var(--wash)}
.role b{display:block}.role span{font-size:12px;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin:14px 0}
.card{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:14px}
.card h3{margin:0 0 6px;font-size:13px;color:var(--muted);font-family:Consolas,monospace;text-transform:uppercase;letter-spacing:.06em}
.card .v{font-size:24px;font-weight:700;color:var(--signal)} .card .n{font-size:12px;color:var(--muted)}
table{border-collapse:collapse;width:100%;background:var(--paper);border:1px solid var(--line);border-radius:8px;overflow:hidden;font-size:13px;margin:8px 0}
th,td{padding:7px 10px;border-bottom:1px solid var(--line);text-align:left}th{background:#eef3f0;font-size:12px;color:var(--muted)}
pre{background:#0d1512;color:#c9e6d6;padding:10px;border-radius:8px;font-size:11px;overflow:auto;max-height:220px}
button{background:var(--signal);color:#fff;border:0;border-radius:8px;padding:8px 14px;cursor:pointer;font-weight:600}
button.sec{background:var(--paper);color:var(--signal);border:1px solid var(--signal)}
.warn{background:#f6e8c9;color:#5c4a12;padding:8px 12px;border-radius:8px;font-size:13px}
.bad{background:#f6dcd6;color:#7c2d1d;padding:8px 12px;border-radius:8px;font-size:13px}
.note{font-size:12px;color:var(--muted)}
ul.audit{font-size:12px;color:var(--soft);list-style:none;padding:0;max-height:180px;overflow:auto}
ul.audit li{padding:4px 0;border-bottom:1px solid var(--line)}
</style></head><body><div class="wrap">
<p class="kick">FM / 02 / NEXUS GOVERNED BI DEMO</p>
<h1>NEXUS — Governed Business Intelligence</h1>
<p class="sub">Synthetic data. Role switcher is a demo mechanism — authorization is enforced by the original backend services.</p>
<div class="bar" id="roles"></div>
<div class="grid" id="metrics"></div>
<div class="grid" id="ops"></div>
<div id="out"></div>
<div class="card"><h3>Active role &amp; data scope</h3><div id="scope"></div></div>
<div class="card"><h3>Audit log (server-side)</h3><ul class="audit" id="audit"></ul></div>
<p class="note">Unauthorized metric/dimension requests, cross-region queries, and SQL-injection attempts are rejected by QueryCompiler / RegionGuard. SQL shown is the governed query compiled server-side.</p>
</div><script>
let role=${JSON.stringify(ROLES[1].email)};
const R=${JSON.stringify(ROLES)},C=${JSON.stringify(CARDS)};
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
const $=id=>document.getElementById(id);
function roles(){const b=$('roles');b.innerHTML='';R.forEach(r=>{const d=el('div','role'+(r.email===role?' on':''),'<b>'+r.label+'</b><span>'+r.desc+'</span>');d.onclick=()=>{role=r.email;render()};b.appendChild(d)})}
async function api(op){const r=await fetch('/api?role='+encodeURIComponent(role)+'&op='+op);return r.json()}
function fmt(n){if(n===null||n===undefined)return'—';if(Math.abs(n)>=1e9)return(n/1e9).toFixed(2)+'B';if(Math.abs(n)>=1e6)return(n/1e6).toFixed(1)+'M';if(Math.abs(n)>=1e3)return(n/1e3).toFixed(0)+'K';return n.toFixed?n.toFixed(0):n}
function out(j,op){const o=$('out');o.innerHTML='';
 if(!j.ok){o.appendChild(el('div',/REGION|INVALID|PERMISSION/.test(j.code||'')?'bad':'bad','<b>Rejected:</b> '+j.code+' '+(j.message||'')));
   if(j.sql)o.appendChild(el('pre',null,j.sql));return}
 o.appendChild(el('pre',null,j.sql));
 if(j.rows){const t=el('table');const h=el('tr');Object.keys(j.rows[0]).forEach(k=>h.appendChild(el('th',null,k)));t.appendChild(h);
  j.rows.forEach(r=>{const tr=el('tr');Object.values(r).forEach(v=>tr.appendChild(el('td',null,typeof v==='number'?fmt(v):String(v))));t.appendChild(tr)});
  o.appendChild(t)}}
async function render(){roles();$('out').innerHTML='';$('audit').innerHTML='';$('scope').innerHTML='…';
 const sp=await api('scope-probe');
 $('scope').innerHTML='<table><tr><th>Role</th><td>'+sp.role+'</td></tr><tr><th>Scope</th><td>'+JSON.stringify(sp.scope)+'</td></tr><tr><th>explore</th><td>'+(sp.permissions.explore?'✓':'✗')+'</td></tr><tr><th>sql.use</th><td>'+(sp.permissions.sql?'✓':'✗')+'</td></tr><tr><th>auditlog</th><td>'+(sp.permissions.audit?'✓':'✗')+'</td></tr></table>';
 const m=$('metrics');m.innerHTML='';
 if(!sp.permissions.explore){m.appendChild(el('div','warn','<b>Read-only role:</b> explore queries are denied server-side (PERMISSION_DENIED). Switch role to run governed queries.'))}
 else for(const c of C){const j=await api(c[0]);const d=el('div','card','<h3>'+c[1]+'</h3>');
   if(j.ok){const tot=j.rows.reduce((s,r)=>s+(r.off_si_value||0),0);const sku=j.rows.length;
    d.appendChild(el('div','v',fmt(tot)));d.appendChild(el('div','n',sku+' groups · governed scope applied'));
    d.onclick=()=>out(j,c[0]);d.style.cursor='pointer'}else{d.appendChild(el('div','n','Rejected: '+j.code))}
   m.appendChild(d)}
 const o=$('ops');o.innerHTML='';
 const probeCard=el('div','card','<h3>Governance probes — click to test backend rejection</h3>');
 [['injection','SQL injection'],['cross-region','Cross-region query'],['unauthorized-metric','Unauthorized metric']].forEach(([op,label])=>{
  const b=el('button','sec',label);b.style.marginRight='8px';b.onclick=async()=>{out(await api(op),op);refreshAudit()};probeCard.appendChild(b)});
 o.appendChild(probeCard);
 refreshAudit();}
async function refreshAudit(){const a=await fetch('/audit').then(r=>r.json());$('audit').innerHTML=a.map(e=>'<li><b>'+e.email+'</b> · '+e.action+' · '+e.object+' · '+e.result+'</li>').join('')}
render();
</script></body></html>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  res.setHeader('Content-Type', url.pathname === '/audit' ? 'application/json' : 'text/html; charset=utf-8');
  if (url.pathname === '/api') {
    const op = url.searchParams.get('op') || 'sales';
    const email = url.searchParams.get('role') || 'analyst@example.com';
    if (!OPS[op]) { res.end(JSON.stringify({ ok: false, code: 'UNKNOWN_OP' })); return; }
    const r = (() => { try { return OPS[op](email); } catch (e) { return { ok: false, code: String(e) }; } })();
    res.end(JSON.stringify(r));
    return;
  }
  if (url.pathname === '/audit') { res.end(JSON.stringify(auditLog)); return; }
  res.end(HTML);
});
server.listen(7333, '127.0.0.1', () => {
  console.log('NEXUS governed demo: http://127.0.0.1:7333 (Ctrl+C to stop)');
});
