/**
 * NEXUS - Business Intelligence & Decision Platform
 * Backend Authentication Resolver Service
 */

var AuthService = {
  /**
   * Resolves the verified authenticated Google session email.
   * Supports script properties overrides only inside DEV environments for local testing.
   * 
   * @return {string} Resolved email identifier or empty string.
   */
  getActiveUserEmail: function() {
    try {
      var env = getAppEnvironment();
      if (env === 'DEV') {
        var devEmail = PropertiesService.getScriptProperties().getProperty('DEV_USER_EMAIL');
        if (devEmail) {
          console.warn('DEV_USER_EMAIL property detected. Overriding user email session as: ' + devEmail);
          return devEmail.toLowerCase().trim();
        }
      }
      
      var email = Session.getActiveUser().getEmail();
      return email ? email.toLowerCase().trim() : '';
    } catch (e) {
      console.error('Error resolving session user email', e);
      return '';
    }
  }
};
