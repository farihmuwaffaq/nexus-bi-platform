/**
 * NEXUS - Business Intelligence & Decision Platform
 * Catalog Backend Service and Global Endpoints
 */

var CatalogService = {
  /**
   * Resolves whitelisted models, metrics, and dimensions based on user permissions.
   * 
   * @return {Object} Governed catalogs payload.
   */
  getCatalogDetails: function() {
    try {
      // 1. Enforce Role Permissions Check
      var user = PermissionService.assertPermission('model.view');
      
      // 2. Fetch models allowed for user's role
      var allowedModels = ModelRegistry.getModelsForRole(user.role_id);
      var modelsList = [];
      
      for (var i = 0; i < allowedModels.length; i++) {
        var m = allowedModels[i];
        
        // 3. Resolve Metrics and Dimensions for each model
        var metrics = MetricRegistry.getMetricsForModel(m.model_id);
        var dimensions = DimensionRegistry.getDimensionsForModel(m.model_id);
        
        modelsList.push({
          model_id: m.model_id,
          model_name: m.model_name,
          description: m.description,
          business_domain: m.business_domain,
          region: m.region,
          source_dataset: m.source_dataset,
          source_object: m.source_object,
          owner: m.owner,
          freshness_sla: m.freshness_sla,
          metrics: metrics,
          dimensions: dimensions
        });
      }
      
      return buildSuccessResponse({
        models: modelsList
      });
    } catch (error) {
      if (error === 'PERMISSION_DENIED') {
        return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
      }
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, error.toString());
    }
  },

  /**
   * Fetches column value distribution & data profiling stats for a model column.
   * 
   * @param {Object} payload { model_id, column_name }
   * @return {Object} Column distribution payload
   */
  getColumnDistribution: function(payload) {
    try {
      var user = PermissionService.assertPermission('model.view');
      var modelId = payload.model_id;
      var columnName = payload.column_name;

      if (!modelId || !columnName) {
        return buildErrorResponse(CONSTANTS.ERRORS.INVALID_PARAMETER, 'Model and column required.');
      }

      var model = ModelRegistry.getModelById(modelId);
      if (!model) {
        return buildErrorResponse(CONSTANTS.ERRORS.INVALID_PARAMETER, 'Invalid model ID.');
      }

      // Build BigQuery profiling query
      var safeColumn = "`" + columnName.replace(/`/g, "") + "`";
      var sql = "SELECT " +
        "CAST(" + safeColumn + " AS STRING) AS val_label, " +
        "COUNT(*) AS val_count " +
        "FROM `" + model.source_dataset + "." + model.source_object + "` " +
        "WHERE " + safeColumn + " IS NOT NULL " +
        "GROUP BY 1 ORDER BY 2 DESC LIMIT 6;";

      var bqResult = BigQueryService.query(sql, model.region);
      
      var totalRows = 0;
      var distribution = [];
      if (bqResult && bqResult.rows) {
        bqResult.rows.forEach(function(r) {
          var cnt = parseInt(r.val_count) || 0;
          totalRows += cnt;
          distribution.push({
            label: r.val_label || '(Blank)',
            count: cnt
          });
        });
      }

      return buildSuccessResponse({
        model_id: modelId,
        column_name: columnName,
        total_sample_rows: totalRows,
        distribution: distribution
      });
    } catch (err) {
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, err.toString());
    }
  }
};

/**
 * Global entry point for frontend Catalog fetch.
 */
function fetchCatalog(payload) {
  return CatalogService.getCatalogDetails();
}

/**
 * Global entry point for column value distribution.
 */
function fetchColumnDistribution(payload) {
  return CatalogService.getColumnDistribution(payload);
}
