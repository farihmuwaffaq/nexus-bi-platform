/**
 * NEXUS - Business Intelligence & Decision Platform
 * Backend User Context Service
 */

var UserContextService = {
  /**
   * Alias for getUserContext for service compatibility.
   */
  getContext: function() {
    try {
      return this.getUserContext();
    } catch (e) {
      throw 'AUTH_IDENTITY_UNAVAILABLE';
    }
  },

  /**
   * Resolves the active user context profile from registry.
   * Enforces status validation.
   * 
   * @return {Object} Verified user metadata.
   */
  getUserContext: function() {
    var email = AuthService.getActiveUserEmail();
    if (!email) {
      throw 'AUTH_IDENTITY_UNAVAILABLE';
    }
    
    // Query sheet registry via ConfigRepository
    var users = ConfigRepository.getTableData('users');
    var matchedUser = null;
    
    for (var i = 0; i < users.length; i++) {
      if (users[i].email && users[i].email.toLowerCase().trim() === email) {
        matchedUser = users[i];
        break;
      }
    }
    
    if (!matchedUser) {
      throw 'USER_NOT_REGISTERED';
    }
    
    if (matchedUser.status !== 'ACTIVE') {
      throw 'USER_SUSPENDED';
    }
    
    // Resolve user data scopes
    var scope = ScopeService.resolveUserScope(email);
    if (!scope || Object.keys(scope).length === 0) {
      throw 'SCOPE_DENIED';
    }
    
    return {
      email: matchedUser.email,
      display_name: matchedUser.display_name,
      role_id: matchedUser.role_id,
      department: matchedUser.department,
      status: matchedUser.status,
      scope: scope
    };
  },

  /**
   * Orchestrates the bootstrap endpoint call from frontend.
   */
  bootstrap: function(payload) {
    try {
      var user = this.getUserContext();
      
      // Update last login audit log if this is a fresh bootstrap session
      NEXUSLogger.logAudit(user.email, 'USER_BOOTSTRAP', 'SYSTEM', 'SUCCESS', { env: getAppEnvironment() });
      
      return buildSuccessResponse({
        user: user,
        dataFreshness: 'Updated 10 min ago' // Simulated data freshness SLA
      });
    } catch (error) {
      if (error === 'AUTH_IDENTITY_UNAVAILABLE') {
        return buildErrorResponse(CONSTANTS.ERRORS.AUTH_IDENTITY_UNAVAILABLE);
      } else if (error === 'USER_NOT_REGISTERED') {
        return buildErrorResponse(CONSTANTS.ERRORS.USER_NOT_REGISTERED);
      } else if (error === 'USER_SUSPENDED') {
        return buildErrorResponse(CONSTANTS.ERRORS.USER_SUSPENDED);
      } else if (error === 'SCOPE_DENIED') {
        return buildErrorResponse(CONSTANTS.ERRORS.SCOPE_DENIED);
      }
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, error.toString());
    }
  }
};

/**
 * Global entry point for frontend App bootstrap call.
 */
function bootstrapApplication(payload) {
  return UserContextService.bootstrap(payload);
}
