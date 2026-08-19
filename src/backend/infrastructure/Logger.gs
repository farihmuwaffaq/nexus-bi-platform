/**
 * NEXUS - Business Intelligence & Decision Platform
 * Backend Audit and System Logger
 */

var NEXUSLogger = {
  /**
   * Logs administrative audit trails to Stackdriver.
   * 
   * @param {string} actorEmail Email of the administrator performing action.
   * @param {string} action Category of action (e.g. 'USER_SUSPEND').
   * @param {string} objectId Target identifier.
   * @param {string} result 'SUCCESS' | 'FAILED'
   * @param {Object} details Audit parameters.
   */
  logAudit: function(actorEmail, action, objectId, result, details) {
    var logData = {
      log_type: 'AUDIT',
      timestamp: new Date().toISOString(),
      actor: actorEmail || 'SYSTEM',
      action: action,
      object_id: objectId,
      result: result || 'SUCCESS',
      details: details ? JSON.stringify(details) : ''
    };
    
    // Log to Stackdriver logs
    console.log(JSON.stringify(logData));
    
    // Optional: Write to a spreadsheets audit log registry
    try {
      this.writeToSpreadsheetLog('audit_logs', logData);
    } catch (e) {
      console.error('Failed to write audit log to spreadsheet: ' + e.toString());
    }
  },

  /**
   * Logs analytical query events to Stackdriver.
   * 
   * @param {string} userEmail Active user email.
   * @param {string} modelId Whitelisted target model ID.
   * @param {string} region Location (US vs asia-southeast2).
   * @param {number} durationMs Execution duration.
   * @param {number} rowsReturned Count of rows retrieved.
   * @param {boolean} cacheHit True if served from cache.
   * @param {string} status 'SUCCESS' | 'FAILED'
   * @param {string} [errorCode] Failure code.
   */
  logQuery: function(userEmail, modelId, region, durationMs, rowsReturned, cacheHit, status, errorCode) {
    var logData = {
      log_type: 'QUERY',
      timestamp: new Date().toISOString(),
      user: userEmail || 'UNKNOWN',
      model_id: modelId || 'NONE',
      region: region || 'UNKNOWN',
      duration_ms: durationMs || 0,
      rows_returned: rowsReturned || 0,
      cache_hit: !!cacheHit,
      status: status || 'SUCCESS',
      error_code: errorCode || ''
    };
    
    // Log to Stackdriver logs
    console.log(JSON.stringify(logData));
    
    // Optional: Write to a spreadsheets query log registry
    try {
      this.writeToSpreadsheetLog('query_logs', logData);
    } catch (e) {
      console.error('Failed to write query log to spreadsheet: ' + e.toString());
    }
  },

  /**
   * Helper to write structured logs to a dedicated sheet tab inside the Config Spreadsheet.
   */
  writeToSpreadsheetLog: function(tabName, logObj) {
    var ssId = PropertiesService.getScriptProperties().getProperty(CONSTANTS.SCRIPT_PROP_CONFIG_SS);
    if (!ssId) return; // Silent return if spreadsheet configuration not set up yet
    
    var ss = SpreadsheetApp.openById(ssId);
    var sheet = ss.getSheetByName(tabName);
    if (!sheet) return; // Silently skip if tab doesn't exist yet
    
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var rowValues = [];
    
    for (var i = 0; i < headers.length; i++) {
      var headerKey = headers[i].toString().toLowerCase().trim();
      rowValues.push(logObj[headerKey] !== undefined ? logObj[headerKey] : '');
    }
    
    sheet.appendRow(rowValues);
  }
};
