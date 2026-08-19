/**
 * NEXUS - Business Intelligence & Decision Platform
 * Backend Authorization Guard Service
 */

var PermissionService = {
  // Central Roles to Permissions Mapping Whitelist
  rolePermissions: {
    'VIEWER': [
      'dashboard.view',
      'analysis.view',
      'metric.view',
      'model.view',
      'dataquality.view'
    ],
    'MANAGER': [
      'dashboard.view',
      'dashboard.create',
      'dashboard.publish',
      'analysis.view',
      'analysis.create',
      'analysis.share',
      'explore.use',
      'metric.view',
      'model.view',
      'dataquality.view'
    ],
    'ANALYST': [
      'dashboard.view',
      'dashboard.create',
      'dashboard.publish',
      'analysis.view',
      'analysis.create',
      'analysis.share',
      'explore.use',
      'sql.use',
      'export.summary',
      'export.detail',
      'metric.view',
      'model.view',
      'dataquality.view'
    ],
    'ADMIN': [
      'dashboard.view',
      'dashboard.create',
      'dashboard.publish',
      'analysis.view',
      'analysis.create',
      'analysis.share',
      'explore.use',
      'sql.use',
      'export.summary',
      'export.detail',
      'metric.view',
      'metric.manage',
      'model.view',
      'model.manage',
      'user.manage',
      'role.manage',
      'querylog.view',
      'auditlog.view',
      'dataquality.view',
      'settings.manage'
    ]
  },

  /**
   * Evaluates if a user's role has permission to execute an action.
   * 
   * @param {Object} user User context returned by UserContextService.
   * @param {string} permission String token mapping to action.
   * @return {boolean} True if authorized.
   */
  hasPermission: function(user, permission) {
    if (!user || !user.role_id) return false;
    
    var permissions = this.rolePermissions[user.role_id] || [];
    return permissions.indexOf(permission) !== -1;
  },

  /**
   * Asserts permission checks for server actions.
   * Fails closed immediately if unauthorized.
   * 
   * @param {string} permission String token mapping to action.
   * @return {Object} Verified user context.
   * @throws {string} 'PERMISSION_DENIED'
   */
  assertPermission: function(permission) {
    var user = UserContextService.getUserContext();
    if (!this.hasPermission(user, permission)) {
      NEXUSLogger.logAudit(user.email, 'SECURITY_VIOLATION', permission, 'FAILED', { reason: 'Unauthorized permission request' });
      throw 'PERMISSION_DENIED';
    }
    return user;
  }
};
