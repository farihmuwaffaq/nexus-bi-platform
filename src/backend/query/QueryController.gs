/**
 * NEXUS - Business Intelligence & Decision Platform
 * Query Controller Endpoints
 */

var QueryController = {
  /**
   * Orchestrates the query execution sequence from the client.
   * 
   * @param {Object} payload Query visual settings ({ modelId, dimensions, metrics, filters }).
   * @return {Object} Response envelope containing row data and metadata.
   */
  run: function(payload) {
    var startTime = new Date().getTime();
    var user = null;
    var model = null;
    
    try {
      // 1. Authorize: Enforce viewer permission check
      user = PermissionService.assertPermission('explore.use');
      
      // Handle Native SQL Editor execution
      if (payload && payload.custom_sql) {
        var rawSql = payload.custom_sql.trim();
        var projId = 'your-gcp-project-id';
        var sqlRows = BigQueryService.query(rawSql, projId);
        
        // Apply row-level scope filtering to custom SQL results
        // Native SQL mode bypasses compile-time scope injection, so filter post-query
        if (user && user.scope) {
          sqlRows = sqlRows.filter(function(row) {
            for (var dim in user.scope) {
              if (!user.scope.hasOwnProperty(dim)) continue;
              var allowed = user.scope[dim];
              if (allowed.indexOf('ALL') !== -1) continue;
              // Find matching column key (case-insensitive)
              var rowVal = null;
              for (var key in row) {
                if (row.hasOwnProperty(key) && key.toLowerCase() === dim.toLowerCase()) {
                  rowVal = row[key];
                  break;
                }
              }
              if (rowVal === null || rowVal === undefined) continue;
              var match = false;
              for (var i = 0; i < allowed.length; i++) {
                if (allowed[i].toUpperCase() === rowVal.toString().toUpperCase()) {
                  match = true;
                  break;
                }
              }
              if (!match) return false;
            }
            return true;
          });
        }
        
        var duration = new Date().getTime() - startTime;
        NEXUSLogger.logQuery(user.email, 'CUSTOM_SQL', 'US', duration, sqlRows.length, false, 'SUCCESS', null);
        return buildSuccessResponse({
          rows: sqlRows,
          sql: rawSql,
          durationMs: duration,
          extrapolated: false
        });
      }

      var primaryModelId = payload.primaryModel || payload.modelId;
      model = ModelRegistry.getModel(primaryModelId);
      if (!model) throw 'MODEL_NOT_FOUND';
      
      var targetModels = [primaryModelId];
      if (payload.joins && Array.isArray(payload.joins)) {
        payload.joins.forEach(function(j) { if (j.modelId) targetModels.push(j.modelId); });
      }

      // 2. Guard: Verify multi-model region safety
      RegionGuard.assertRegionSafe(targetModels);
      
      // 3. Compile: Build SQL standard expression
      var sql = QueryCompiler.compile(payload, user);
      console.log('Executing Compiled SQL: \n' + sql);
      
      // 4. Execute: Call BigQuery
      var rows = BigQueryService.query(sql, model.source_project);
      
      // 5. Extrapolate: Apply closing target multipliers if rules exist
      var extrapolationResult = Extrapolator.extrapolate(rows, payload);
      rows = extrapolationResult.rows;
      var appliedRules = extrapolationResult.appliedRules;
      
      var durationMs = new Date().getTime() - startTime;
      
      // 6. Audit: Log successful query event
      NEXUSLogger.logQuery(user.email, primaryModelId, model.region, durationMs, rows.length, appliedRules.length > 0, 'SUCCESS', null);
      
      return buildSuccessResponse({
        rows: rows,
        sql: sql,
        durationMs: durationMs,
        extrapolated: appliedRules.length > 0,
        extrapolatedRulesApplied: appliedRules.length,
        extrapolationSummary: appliedRules.map(function(r) {
          return {
            label: r.rule.label || (r.rule.brand + ' / ' + r.rule.account + ' ' + r.rule.month),
            multiplier: r.multiplier.toFixed(4),
            bqSum: r.bqSum,
            closingTarget: r.closingTarget,
            affectedRows: r.affectedRows
          };
        })
      });
      
    } catch (error) {
      var durationMs = new Date().getTime() - startTime;
      var errStr = error.toString();
      var errCode = 'QUERY_FAILED';
      
      if (error === 'PERMISSION_DENIED') {
        return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
      } else if (error === 'REGION_CONFLICT') {
        return buildErrorResponse(CONSTANTS.ERRORS.REGION_CONFLICT);
      } else if (error === 'MODEL_NOT_FOUND') {
        return buildErrorResponse(CONSTANTS.ERRORS.MODEL_NOT_FOUND);
      }
      
      // Log failed query event
      if (user) {
        NEXUSLogger.logQuery(user.email, payload ? payload.modelId : 'NONE', model ? model.region : 'UNKNOWN', durationMs, 0, false, 'FAILED', errStr);
      }
      
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, errStr);
    }
  },

  /** Runs governed live sales query and calculates target pacing. */
  simulateExtrapolation: function(payload) {
    try {
      PermissionService.assertPermission('explore.use');
      if (!payload || !payload.modelId || !payload.metric || !Array.isArray(payload.metrics) || payload.metrics.indexOf(payload.metric) === -1) {
        return buildErrorResponse(CONSTANTS.ERRORS.INVALID_REQUEST, 'Model and metric are required.');
      }
      var target = Number(payload.target);
      var elapsedDays = Number(payload.elapsedDays);
      var totalDays = Number(payload.totalDays);
      if (!isFinite(target) || target < 0 || !isFinite(elapsedDays) || elapsedDays <= 0 || !isFinite(totalDays) || totalDays < elapsedDays) {
        return buildErrorResponse(CONSTANTS.ERRORS.INVALID_REQUEST, 'Invalid target or pacing period.');
      }

      var queryResponse = QueryController.run({
        modelId: payload.modelId,
        dimensions: payload.dimensions || [],
        metrics: payload.metrics,
        filters: payload.filters || []
      });
      if (!queryResponse || !queryResponse.ok) return queryResponse;

      var rows = queryResponse.data && queryResponse.data.rows ? queryResponse.data.rows : [];
      var actual = rows.reduce(function(sum, row) {
        var value = Number(row[payload.metric]);
        return sum + (isFinite(value) ? value : 0);
      }, 0);
      var remainingDays = Math.max(totalDays - elapsedDays, 0);
      var gap = target - actual;
      var currentRunRate = actual / elapsedDays;
      var requiredRunRate = remainingDays > 0 ? gap / remainingDays : 0;
      return buildSuccessResponse({
        actual: actual,
        target: target,
        gap: gap,
        elapsedDays: elapsedDays,
        remainingDays: remainingDays,
        currentRunRate: currentRunRate,
        requiredRunRate: requiredRunRate,
        projected: actual + (currentRunRate * remainingDays)
      });
    } catch (e) {
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, e.toString());
    }
  },

/**
   * Returns all extrapolation rules from PropertiesService (user-saved) or fallback.
   */
  getExtrapolationRules: function() {
    try {
      PermissionService.assertPermission('explore.use');
      
      // Try PropertiesService first (user-saved rules)
      var rules = [];
      var savedRulesJson = PropertiesService.getScriptProperties().getProperty('NEXUS_EXTRAPOLATION_RULES');
      if (savedRulesJson) {
      rules = JSON.parse(savedRulesJson);
    }
    // Fallback to Spreadsheet / hardcoded demo
    if (rules.length === 0) {
      rules = ConfigRepository.getTableData('extrapolations') || [];
    }
    
    return buildSuccessResponse({ rules: rules });
  } catch (e) {
    return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
  }
  },

  /**
   * Saves updated extrapolation rules.
   * PRIMARY: PropertiesService (immediately available to Extrapolator).
   * SECONDARY: Config Spreadsheet tab 'extrapolations' (if configured).
   */
  saveExtrapolationRules: function(payload) {
    try {
      PermissionService.assertPermission('explore.use');
      var rules = payload.rules || [];
      
      // 1. PRIMARY: Always save to Script Properties for immediate availability
      var rulesJson = JSON.stringify(rules);
    PropertiesService.getScriptProperties().setProperty('NEXUS_EXTRAPOLATION_RULES', rulesJson);
    
    // 2. SECONDARY: Write to config spreadsheet if configured
    try {
      var ssId = PropertiesService.getScriptProperties().getProperty(CONSTANTS.SCRIPT_PROP_CONFIG_SS);
      if (ssId) {
        var ss = SpreadsheetApp.openById(ssId);
        var sheet = ss.getSheetByName('extrapolations');
        if (!sheet) {
          sheet = ss.insertSheet('extrapolations');
          sheet.getRange(1, 1, 1, 8).setValues([['label','month','brand','channel_type','account','extrapolate_by','closing_target','status']]);
        }
        var lastRow = sheet.getLastRow();
        if (lastRow > 1) sheet.getRange(2, 1, lastRow - 1, 8).clearContent();
        if (rules.length > 0) {
          var rows = rules.map(function(r) {
            return [r.label || '', r.month || '', r.brand || '', r.channel_type || '', r.account || '', r.extrapolate_by || 'VALUE', r.closing_target || 0, r.status || 'ACTIVE'];
          });
          sheet.getRange(2, 1, rows.length, 8).setValues(rows);
        }
      }
    } catch (ssErr) {
      console.warn('Could not write extrapolation rules to Spreadsheet: ' + ssErr);
    }
    
    return buildSuccessResponse({ saved: rules.length });
  } catch (e) {
    return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, e.toString());
  }
},

/**
 * Saves visual query setup into script properties storage.
 */
saveQuery: function(payload) {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty('NEXUS_SAVED_QUERIES');
    var list = raw ? JSON.parse(raw) : [];

    var newQuery = {
      query_id: 'q_' + new Date().getTime(),
      title: payload.title || 'Untitled Query',
      description: payload.description || '',
      payload: payload.payload || {},
      created_at: new Date().toISOString()
    };

    list.unshift(newQuery);
    PropertiesService.getScriptProperties().setProperty('NEXUS_SAVED_QUERIES', JSON.stringify(list));

    return buildSuccessResponse(newQuery);
  } catch (e) {
    return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, e.toString());
  }
},

/**
 * Retrieves all saved custom queries.
 */
getSavedQueries: function() {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty('NEXUS_SAVED_QUERIES');
    var list = raw ? JSON.parse(raw) : [];
    return buildSuccessResponse(list);
  } catch (e) {
    return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, e.toString());
  }
},

/**
 * Deletes saved query by ID.
 */
deleteSavedQuery: function(payload) {
  try {
    var queryId = payload && payload.query_id;
    var raw = PropertiesService.getScriptProperties().getProperty('NEXUS_SAVED_QUERIES');
    var list = raw ? JSON.parse(raw) : [];

    var filtered = list.filter(function(q) { return q.query_id !== queryId; });
    PropertiesService.getScriptProperties().setProperty('NEXUS_SAVED_QUERIES', JSON.stringify(filtered));

      return buildSuccessResponse({ deletedId: queryId });
    } catch (e) {
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, e.toString());
    }
  }
};

/* â”€â”€â”€ Global Entrypoints â”€â”€â”€ */
function executeQuery(payload) { return QueryController.run(payload); }
function getExtrapolationRules() { return QueryController.getExtrapolationRules(); }
function saveExtrapolationRules(payload) { return QueryController.saveExtrapolationRules(payload); }
function simulateExtrapolation(payload) { return QueryController.simulateExtrapolation(payload); }
function listSavedQueries() { return SavedQueriesService.list(); }
function getSavedQuery(payload) { return SavedQueriesService.get(payload); }
function saveQuery(payload) { return SavedQueriesService.save(payload); }
function deleteSavedQuery(payload) { return SavedQueriesService.delete(payload); }
