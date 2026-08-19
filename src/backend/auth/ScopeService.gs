/**
 * NEXUS - Business Intelligence & Decision Platform
 * Backend Row-Level Data Scope Service
 */

var ScopeService = {
  /**
   * Queries user scope allocations from spreadsheet config repository.
   * Compiles dimension keys and splits comma-separated values into arrays.
   * 
   * @param {string} email Target user email.
   * @return {Object} Dictionary of dimension arrays (e.g. { brand: ['SKINTIFIC'], region: ['US'] }).
   */
  resolveUserScope: function(email) {
    if (!email) return {};
    
    var rawScopes = ConfigRepository.getTableData('user_scopes');
    var scopeObj = {};
    
    for (var i = 0; i < rawScopes.length; i++) {
      var record = rawScopes[i];
      if (record.email && record.email.toLowerCase().trim() === email.toLowerCase().trim()) {
        var dimension = record.scope_dimension ? record.scope_dimension.toLowerCase().trim() : '';
        var rawValues = record.scope_value ? record.scope_value.toString().trim() : '';
        
        if (dimension && rawValues) {
          // Split comma separated rules, clean whitespaces
          var parsedValues = rawValues.split(',').map(function(v) { return v.trim(); }).filter(function(v) { return v.length > 0; });
          
          if (!scopeObj[dimension]) {
            scopeObj[dimension] = [];
          }
          
          // Append values to current dimension array
          scopeObj[dimension] = scopeObj[dimension].concat(parsedValues);
        }
      }
    }
    
    return scopeObj;
  },

  /**
   * Evaluates if a request filter value is within the user's allowed scope.
   * 
   * @param {Object} userScope Resolved scope from resolveUserScope().
   * @param {string} dimension Target filter column dimension (e.g. 'brand').
   * @param {*} value Target value or list of values to query.
   * @return {boolean} True if allowed.
   */
  validateScopeAccess: function(userScope, dimension, value) {
    if (!userScope) return false;
    if (userScope.all && userScope.all.indexOf('ALL') !== -1) return true;
    
    var allowedValues = userScope[dimension.toLowerCase()];
    if (!allowedValues) return false; // Fail closed if dimension not configured
    
    // Check if user is granted complete access
    if (allowedValues.indexOf('ALL') !== -1) {
      return true;
    }
    
    var requestValues = Array.isArray(value) ? value : [value];
    
    // Every requested filter value must match user's allowed scopes list
    for (var i = 0; i < requestValues.length; i++) {
      var reqVal = requestValues[i].toString().toUpperCase();
      var isAllowed = false;
      
      for (var j = 0; j < allowedValues.length; j++) {
        if (allowedValues[j].toUpperCase() === reqVal) {
          isAllowed = true;
          break;
        }
      }
      
      if (!isAllowed) return false; // Return immediately if any value is out-of-scope
    }
    
    return true;
  }
};
