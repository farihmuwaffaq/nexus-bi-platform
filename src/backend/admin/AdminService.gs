/**
 * NEXUS - Business Intelligence & Decision Platform
 * Admin Control & Operational Service (Phase 10)
 */

var AdminService = {

  /**
   * 1. Get all registered users for user management UI
   */
  getUsers: function() {
    PermissionService.assertPermission('user.manage');
    var users = ConfigRepository.getTableData('users') || [];
    return buildSuccessResponse({ users: users });
  },

  /**
   * 2. Save/Update user profile and assigned role
   */
  saveUser: function(payload) {
    PermissionService.assertPermission('user.manage');
    var userRecord = payload.user;
    if (!userRecord || !userRecord.email) {
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, 'User email is required.');
    }

    var users = ConfigRepository.getTableData('users') || [];
    var existingIdx = users.findIndex(function(u) { return u.email.toLowerCase() === userRecord.email.toLowerCase(); });

    if (existingIdx !== -1) {
      users[existingIdx] = Object.assign({}, users[existingIdx], userRecord);
    } else {
      users.push(userRecord);
    }

    // Save to Script Properties as fast registry cache
    PropertiesService.getScriptProperties().setProperty('NEXUS_USER_REGISTRY', JSON.stringify(users));

    // Persist back to Config Spreadsheet so subsequent reads reflect the change
    try {
      ConfigRepository.writeTableData('users', users);
    } catch (persistErr) {
      console.error('Failed to persist users to spreadsheet: ' + persistErr);
    }

    return buildSuccessResponse({ user: userRecord });
  },

  /**
   * 3. Get user row-level security scopes (Brand & Region rules)
   */
  getUserScopes: function() {
    PermissionService.assertPermission('user.manage');
    var scopes = ConfigRepository.getTableData('user_scopes') || [];
    return buildSuccessResponse({ scopes: scopes });
  },

  /**
   * 4. Save user RLS scope rule
   */
  saveUserScope: function(payload) {
    PermissionService.assertPermission('user.manage');
    var scopeRule = payload.scope;
    if (!scopeRule || !scopeRule.email) {
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, 'Scope email is required.');
    }

    var scopes = ConfigRepository.getTableData('user_scopes') || [];
    var existingIdx = scopes.findIndex(function(s) {
      return s.email.toLowerCase() === scopeRule.email.toLowerCase() && s.scope_dimension === scopeRule.scope_dimension;
    });

    if (existingIdx !== -1) {
      scopes[existingIdx] = scopeRule;
    } else {
      scopes.push(scopeRule);
    }

    PropertiesService.getScriptProperties().setProperty('NEXUS_USER_SCOPES', JSON.stringify(scopes));

    // Persist back to Config Spreadsheet so subsequent reads reflect the change
    try {
      ConfigRepository.writeTableData('user_scopes', scopes);
    } catch (persistErr) {
      console.error('Failed to persist user_scopes to spreadsheet: ' + persistErr);
    }

    return buildSuccessResponse({ scope: scopeRule });
  },

  /**
   * 5. Get recent query execution audit logs
   */
  getQueryAuditLogs: function() {
    PermissionService.assertPermission('user.manage');

    // Read audit logs from config spreadsheet 'audit_logs' tab if available
    var logs = [];
    try {
      logs = ConfigRepository.getTableData('audit_logs') || [];
    } catch (e) {
      console.error('Failed to read audit_logs tab: ' + e);
    }

    return buildSuccessResponse({ logs: logs, isMock: logs.length === 0 });
  },

  /**
   * 6. Data Quality (DQ) Scorecard & Dataset Freshness
   */
  getDataQualityScorecard: function() {
    PermissionService.assertPermission('user.manage');

    // Read DQ scorecard from config spreadsheet 'dq_scorecard' tab if available
    var datasets = [];
    try {
      datasets = ConfigRepository.getTableData('dq_scorecard') || [];
    } catch (e) {
      console.error('Failed to read dq_scorecard tab: ' + e);
    }

    return buildSuccessResponse({
      summary: {
        totalDatasets: datasets.length,
        healthyCount: datasets.filter(function(d) { return d.status === 'HEALTHY'; }).length,
        warningCount: datasets.filter(function(d) { return d.status === 'WARNING'; }).length,
        overallScore: datasets.length > 0 ? Math.round((datasets.filter(function(d) { return d.status === 'HEALTHY'; }).length / datasets.length) * 1000) / 10 + '%' : 'N/A'
      },
      datasets: datasets,
      isMock: datasets.length === 0
    });
  },

  /**
   * Dispatches summary report email to target recipient (Admin Action)
   */
  sendSummaryReport: function(payload) {
    PermissionService.assertPermission('user.manage');
    var recipient = payload && typeof payload.recipient === 'string' ? payload.recipient.trim() : null;
    return ScheduledReportService.sendDailySummaryEmail(recipient);
  },

  getScheduledReportTriggerStatus: function() {
    PermissionService.assertPermission('user.manage');
    return ScheduledReportService.getDailyScheduledReportTriggerStatus();
  },

  installScheduledReportTrigger: function() {
    PermissionService.assertPermission('user.manage');
    return ScheduledReportService.installDailyScheduledReportTrigger();
  },

  removeScheduledReportTrigger: function() {
    PermissionService.assertPermission('user.manage');
    return ScheduledReportService.removeDailyScheduledReportTrigger();
  },

  reportOperationsReady: function() {
    return true;
  }
};

/* ── Global Entrypoints ── */
function getUsers() { return AdminService.getUsers(); }
function saveUser(payload) { return AdminService.saveUser(payload); }
function getUserScopes() { return AdminService.getUserScopes(); }
function saveUserScope(payload) { return AdminService.saveUserScope(payload); }
function getQueryAuditLogs() { return AdminService.getQueryAuditLogs(); }
function getDataQualityScorecard() { return AdminService.getDataQualityScorecard(); }
function sendSummaryReport(payload) { return AdminService.sendSummaryReport(payload); }
function getScheduledReportTriggerStatus() { return AdminService.getScheduledReportTriggerStatus(); }
function installScheduledReportTrigger() { return AdminService.installScheduledReportTrigger(); }
function removeScheduledReportTrigger() { return AdminService.removeScheduledReportTrigger(); }
