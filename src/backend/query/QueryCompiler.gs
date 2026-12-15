/**
 * NEXUS - Business Intelligence & Decision Platform
 * Query Compiler Service
 */

var QueryCompiler = {
  /**
   * Translates visual client configurations into clean BigQuery SQL.
   * Enforces date ranges and appends user-specific row-level scope boundaries.
   * 
   * @param {Object} queryObj Visual parameters ({ modelId, dimensions, metrics, filters }).
   * @param {Object} userContext Authenticated user details.
   * @return {string} Compiled SQL query.
   */
  compile: function(queryObj, userContext) {
    if (queryObj && (queryObj.notebook || queryObj.joins || queryObj.summaries)) {
      return QueryCompiler.compileNotebook(queryObj, userContext);
    }

    var modelId = queryObj.modelId;
    var model = ModelRegistry.getModel(modelId);
    if (!model) throw 'MODEL_NOT_FOUND';

    var compareMode = queryObj.comparePeriod || 'NONE';
    if (compareMode !== 'NONE' && (queryObj.dimensions || []).length && (queryObj.metrics || []).length && (model.default_date_column || model.default_date_field)) {
      return QueryCompiler.compilePoPQuery(queryObj, userContext, compareMode, model);
    }

    // 1. Resolve SELECT columns
    var selectFields = [];
    var groupByFields = [];
    
    // Process dimensions
    var dims = queryObj.dimensions || [];
    for (var i = 0; i < dims.length; i++) {
      var dim = DimensionRegistry.dimensions[dims[i]];
      if (!dim || dim.model_id !== modelId) throw 'INVALID_DIMENSION';
      var expr = '`' + dim.column_name + '` AS `' + dims[i] + '`';
      selectFields.push(expr);
      groupByFields.push('`' + dim.column_name + '`');
    }

    // Process metrics
    var mets = queryObj.metrics || [];
    for (var i = 0; i < mets.length; i++) {
      var met = MetricRegistry.metrics[mets[i]];
      if (!met || met.model_id !== modelId) throw 'INVALID_METRIC';
      var expr = '';
      if (met.aggregation_type === 'CUSTOM') {
        expr = met.sql_expression + ' AS `' + mets[i] + '`';
      } else {
        expr = met.aggregation_type + '(`' + met.sql_expression + '`) AS `' + mets[i] + '`';
      }
      selectFields.push(expr);
    }
    
    // 2. Build FROM clause
    var fromTable = '`' + model.source_project + '.' + model.source_dataset + '.' + model.source_object + '`';

    // 3. Build WHERE clauses (Filters & Scopes)
    var whereClauses = [];

    // Appending Date Filter
    if (model.default_date_field) {
      var start = '2026-07-01'; // Default backup dates
      var end = '2026-07-31';

      if (queryObj.filters && queryObj.filters.dateRange && queryObj.filters.dateRange.start && queryObj.filters.dateRange.end) {
        start = queryObj.filters.dateRange.start;
        end = queryObj.filters.dateRange.end;
      }

      // Dates are interpolated into SQL, so they must be strict YYYY-MM-DD values.
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(start)) || !/^\d{4}-\d{2}-\d{2}$/.test(String(end))) {
        throw 'INVALID_DATE_RANGE';
      }

      whereClauses.push('`' + model.default_date_field + '` BETWEEN \'' + start + '\' AND \'' + end + '\'');
    }

    // Appending Explicit Filters (Brand, Channel, Account, Column Filters)
    if (queryObj.filters) {
      for (var filterKey in queryObj.filters) {
        if (filterKey === 'dateRange') continue;
        var filterVal = queryObj.filters[filterKey];
        if (filterVal === undefined || filterVal === null || filterVal === '') continue;

        var targetCol = null;
        
        // 1. Match dimension_id directly
        if (DimensionRegistry.dimensions[filterKey] && DimensionRegistry.dimensions[filterKey].model_id === modelId) {
          targetCol = DimensionRegistry.dimensions[filterKey].column_name;
        }
        
        // 2. Match column_name or generic aliases (brand, channel, account)
        if (!targetCol) {
          for (var dimKey in DimensionRegistry.dimensions) {
            var d = DimensionRegistry.dimensions[dimKey];
            if (d.model_id === modelId) {
              var kLower = filterKey.toLowerCase();
              var colLower = d.column_name.toLowerCase();
              var dimIdLower = d.dimension_id.toLowerCase();
              
              if (colLower === kLower || dimIdLower === kLower || dimIdLower.endsWith('_' + kLower) || colLower.indexOf(kLower) !== -1) {
                targetCol = d.column_name;
                break;
              }
            }
          }
        }
        
        if (targetCol) {
          if (Array.isArray(filterVal)) {
            var inValues = filterVal.filter(function(v) { return v !== ''; }).map(function(v) {
              return '\'' + String(v).replace(/'/g, "\\'") + '\'';
            });
            if (inValues.length > 0) {
              whereClauses.push('`' + targetCol + '` IN (' + inValues.join(', ') + ')');
            }
          } else {
            whereClauses.push('`' + targetCol + '` = \'' + String(filterVal).replace(/'/g, "\\'") + '\'');
          }
        }
      }
    }

    // Appending Row-level Data Scopes (Brand/Region)
    if (model.row_scope_supported && userContext.scope) {
      // Brand Scope Filter
      var allowedBrands = userContext.scope.brand || [];
      if (allowedBrands.indexOf('ALL') === -1) {
        // Find which column maps to brand in this model
        var brandDim = null;
        for (var key in DimensionRegistry.dimensions) {
          var d = DimensionRegistry.dimensions[key];
          if (d.model_id === modelId && d.dimension_id.indexOf('brand') !== -1) {
            brandDim = d;
            break;
          }
        }
        if (brandDim && allowedBrands.length > 0) {
          var formattedBrands = allowedBrands.map(function(b) { return '\'' + b.replace(/'/g, "\\'") + '\''; }).join(', ');
          whereClauses.push('`' + brandDim.column_name + '` IN (' + formattedBrands + ')');
        }
      }

      // Channel Scope Filter
      var allowedChannels = userContext.scope.channel || [];
      if (allowedChannels.indexOf('ALL') === -1 && allowedChannels.length > 0) {
        var channelDim = null;
        for (var cKey in DimensionRegistry.dimensions) {
          var cd = DimensionRegistry.dimensions[cKey];
          if (cd.model_id === modelId && cd.dimension_id.indexOf('channel') !== -1) {
            channelDim = cd;
            break;
          }
        }
        if (channelDim) {
          var formattedChannels = allowedChannels.map(function(c) { return '\'' + String(c).replace(/'/g, "\\'") + '\''; }).join(', ');
          whereClauses.push('`' + channelDim.column_name + '` IN (' + formattedChannels + ')');
        }
      }

      // Region Scope Filter
      var allowedRegions = userContext.scope.region || [];
      if (allowedRegions.indexOf('ALL') === -1) {
        var regionDim = null;
        for (var key in DimensionRegistry.dimensions) {
          var d = DimensionRegistry.dimensions[key];
          if (d.model_id === modelId && d.dimension_id.indexOf('region') !== -1) {
            regionDim = d;
            break;
          }
        }
        if (regionDim && allowedRegions.length > 0) {
          var formattedRegions = allowedRegions.map(function(r) { return '\'' + r.replace(/'/g, "\\'") + '\''; }).join(', ');
          whereClauses.push('`' + regionDim.column_name + '` IN (' + formattedRegions + ')');
        }
      }
    }

    // 4. Assemble SQL Query Parts
    var sql = 'SELECT ' + selectFields.join(', \n       ') + ' \nFROM ' + fromTable;
    
    if (whereClauses.length > 0) {
      sql += ' \nWHERE ' + whereClauses.join(' AND \n      ');
    }
    
    if (groupByFields.length > 0) {
      sql += ' \nGROUP BY ' + groupByFields.join(', ');
    }
    
    // Apply Default Limit
    sql += ' \nLIMIT 50000';

    return sql;
  },

  /**
   * Compiles Metabase-style Notebook Editor step-by-step payloads into ANSI BigQuery SQL.
   */
  compileNotebook: function(queryObj, userContext) {
    var primaryModelId = queryObj.primaryModel || queryObj.modelId;
    var primaryModel = ModelRegistry.getModel(primaryModelId);
    if (!primaryModel) throw 'MODEL_NOT_FOUND';

    var selectFields = [];
    var groupByFields = [];
    var joinClauses = [];
    var whereClauses = [];

    var mainTableRef = '`' + primaryModel.source_project + '.' + primaryModel.source_dataset + '.' + primaryModel.source_object + '` AS `t0`';

    // 1. Process Joins
    var joins = queryObj.joins || [];
    for (var j = 0; j < joins.length; j++) {
      var jItem = joins[j];
      var jModel = ModelRegistry.getModel(jItem.modelId);
      if (jModel) {
        var jTableRef = '`' + jModel.source_project + '.' + jModel.source_dataset + '.' + jModel.source_object + '` AS `t' + (j + 1) + '`';
        var joinType = (jItem.joinType || 'LEFT').toUpperCase();
        var leftCol = jItem.on ? jItem.on.leftCol : 'sku_code';
        var rightCol = jItem.on ? jItem.on.rightCol : 'sku_code';
        joinClauses.push(joinType + ' JOIN ' + jTableRef + ' ON `t0`.`' + leftCol + '` = `t' + (j + 1) + '`.`' + rightCol + '`');
      }
    }

    // 2. Process Custom Columns
    var customCols = queryObj.customColumns || [];
    for (var c = 0; c < customCols.length; c++) {
      var cCol = customCols[c];
      selectFields.push(cCol.expr + ' AS `' + cCol.name + '`');
    }

    // 3. Process Group By
    var groupBy = queryObj.groupBy || [];
    for (var g = 0; g < groupBy.length; g++) {
      var gItem = groupBy[g];
      var fieldName = typeof gItem === 'string' ? gItem : gItem.field;
      var aliasName = typeof gItem === 'string' ? gItem : (gItem.alias || gItem.field);
      var bucket = typeof gItem === 'object' ? gItem.bucket : null;

      var colExpr = '`t0`.`' + fieldName + '`';
      if (bucket) {
        colExpr = 'DATE_TRUNC(`t0`.`' + fieldName + '`, ' + bucket.toUpperCase() + ')';
      }

      selectFields.push(colExpr + ' AS `' + aliasName + '`');
      groupByFields.push(colExpr);
    }

    // 4. Process Summaries / Metrics
    var summaries = queryObj.summaries || [];
    for (var s = 0; s < summaries.length; s++) {
      var sItem = summaries[s];
      var sType = (sItem.type || 'COUNT').toUpperCase();
      var sAlias = sItem.alias || (sType + '_' + (sItem.field || 'all'));

      if (sType === 'COUNT_ROWS' || sType === 'COUNT') {
        selectFields.push('COUNT(1) AS `' + sAlias + '`');
      } else if (sType === 'SUM') {
        selectFields.push('SUM(`t0`.`' + sItem.field + '`) AS `' + sAlias + '`');
      } else if (sType === 'AVG') {
        selectFields.push('AVG(`t0`.`' + sItem.field + '`) AS `' + sAlias + '`');
      } else if (sType === 'MIN') {
        selectFields.push('MIN(`t0`.`' + sItem.field + '`) AS `' + sAlias + '`');
      } else if (sType === 'MAX') {
        selectFields.push('MAX(`t0`.`' + sItem.field + '`) AS `' + sAlias + '`');
      } else if (sType === 'COUNT_DISTINCT') {
        selectFields.push('COUNT(DISTINCT `t0`.`' + sItem.field + '`) AS `' + sAlias + '`');
      }
    }

    if (selectFields.length === 0) {
      selectFields.push('`t0`.*');
    }

    // 5. Filters
    var filters = queryObj.filters || [];
    if (Array.isArray(filters)) {
      for (var f = 0; f < filters.length; f++) {
        var fItem = filters[f];
        if (fItem.op === 'PREVIOUS_12_MONTHS' || fItem.op === 'DATE_RANGE') {
          var dateCol = primaryModel.default_date_field || fItem.field || 'calendar_date';
          var start = fItem.start || '2025-08-01';
          var end = fItem.end || '2026-08-08';
          whereClauses.push('`t0`.`' + dateCol + '` BETWEEN \'' + start + '\' AND \'' + end + '\'');
        } else if (fItem.op === 'LT_WOI_STANDARD') {
          whereClauses.push("(`t0`.`whs_alert_status` LIKE '%Critical%' OR `t0`.`whs_alert_status` LIKE '%OOS Risk%' OR `t0`.`whs_alert_status` LIKE '%Watch Out%')");
        } else if (fItem.field && fItem.val) {
          whereClauses.push('`t0`.`' + fItem.field + '` = \'' + String(fItem.val).replace(/'/g, "\\'") + '\'');
        }
      }
    }

    // 6. Build SQL
    var sql = 'SELECT ' + selectFields.join(', \n       ') + ' \nFROM ' + mainTableRef;
    if (joinClauses.length > 0) {
      sql += ' \n' + joinClauses.join(' \n');
    }
    if (whereClauses.length > 0) {
      sql += ' \nWHERE ' + whereClauses.join(' AND \n      ');
    }
    if (groupByFields.length > 0) {
      sql += ' \nGROUP BY ' + groupByFields.join(', ');
    }
    if (queryObj.sort && queryObj.sort.field) {
      sql += ' \nORDER BY `' + queryObj.sort.field + '` ' + (queryObj.sort.dir || 'DESC').toUpperCase();
    }

    var limit = parseInt(queryObj.limit) || 50000;
    sql += ' \nLIMIT ' + limit;

    return sql;
  },

  /**
   * Compiles Period-over-Period (MoM / YoY) CTE comparison query.
   */
  compilePoPQuery: function(queryObj, userContext, compareMode, model) {
    var dims = queryObj.dimensions || [];
    var modelId = model.model_id;
    var resolvedDims = dims.map(function(id) {
      var dim = DimensionRegistry.getDimension ? DimensionRegistry.getDimension(id) : DimensionRegistry.dimensions[id];
      if (!dim || dim.model_id !== modelId) throw 'INVALID_DIMENSION';
      return dim;
    });
    var metricId = (queryObj.metrics || [])[0];
    var metric = MetricRegistry.getMetric ? MetricRegistry.getMetric(metricId) : MetricRegistry.metrics[metricId];
    if (!metric || metric.model_id !== modelId) throw 'INVALID_METRIC';

    var start = queryObj.dateStart || (queryObj.filters && queryObj.filters.dateRange && queryObj.filters.dateRange.start);
    var end = queryObj.dateEnd || (queryObj.filters && queryObj.filters.dateRange && queryObj.filters.dateRange.end);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start || '') || !/^\d{4}-\d{2}-\d{2}$/.test(end || '')) throw 'INVALID_DATE_RANGE';
    var interval = compareMode === 'YOY' ? 'YEAR' : 'MONTH';
    var previousStart = "DATE_SUB(DATE('" + start + "'), INTERVAL 1 " + interval + ')';
    var previousEnd = "DATE_SUB(DATE('" + end + "'), INTERVAL 1 " + interval + ')';

    var clauses = [];
    (Array.isArray(queryObj.filters) ? queryObj.filters : []).forEach(function(filter) {
      var dim = DimensionRegistry.getDimension ? DimensionRegistry.getDimension(filter.dimensionId) : DimensionRegistry.dimensions[filter.dimensionId];
      if (!dim || dim.model_id !== modelId) throw 'INVALID_FILTER';
      if (filter.operator !== 'EQUALS') throw 'INVALID_FILTER_OPERATOR';
      clauses.push('`' + dim.column_name + '` = \'' + String(filter.value).replace(/'/g, "\\'") + '\'');
    });
    var scope = ScopeService.resolveUserScope(userContext.email);
    [['brand', scope.brand], ['region', scope.region]].forEach(function(entry) {
      var dim = DimensionRegistry.getDimension ? DimensionRegistry.getDimension(entry[0]) : DimensionRegistry.dimensions[entry[0]];
      var values = entry[1] || [];
      if (dim && values.length && values.indexOf('ALL') === -1) {
        clauses.push('`' + dim.column_name + '` IN (' + values.map(function(value) {
          return "'" + String(value).replace(/'/g, "\\'") + "'";
        }).join(', ') + ')');
      }
    });

    var sourceObject = model.source_object || model.source_view;
    var fromTable = '`' + model.source_project + '.' + model.source_dataset + '.' + sourceObject + '`';
    var dateField = model.default_date_column || model.default_date_field;
    var dimSelect = resolvedDims.map(function(dim) { return '`' + dim.column_name + '` AS `' + dim.dimension_id + '`'; }).join(', ');
    var groupBy = resolvedDims.length ? ' GROUP BY ' + resolvedDims.map(function(dim) { return '`' + dim.column_name + '`'; }).join(', ') : '';
    var aggExpr = metric.aggregation_type === 'CUSTOM' ? metric.sql_expression : metric.aggregation_type + '(`' + metric.sql_expression + '`)';
    function period(alias, from, to, expressions) {
      return alias + ' AS (SELECT ' + (dimSelect ? dimSelect + ', ' : '') + aggExpr + ' AS value FROM ' + fromTable +
        ' WHERE DATE(`' + dateField + '`) BETWEEN ' + (expressions ? from : "DATE('" + from + "')") + ' AND ' + (expressions ? to : "DATE('" + to + "')") +
        (clauses.length ? ' AND ' + clauses.join(' AND ') : '') + groupBy + ')';
    }
    var join = resolvedDims.map(function(dim) { return 'c.`' + dim.dimension_id + '` = p.`' + dim.dimension_id + '`'; }).join(' AND ') || '1=1';
    var outputDims = resolvedDims.map(function(dim) { return 'COALESCE(c.`' + dim.dimension_id + '`, p.`' + dim.dimension_id + '`) AS `' + dim.dimension_id + '`'; });
    return 'WITH ' + period('current_period', start, end, false) + ', ' + period('previous_period', previousStart, previousEnd, true) +
      ' SELECT ' + (outputDims.length ? outputDims.join(', ') + ', ' : '') +
      'COALESCE(c.value, 0) AS current_value, COALESCE(p.value, 0) AS previous_value, ' +
      '(COALESCE(c.value, 0) - COALESCE(p.value, 0)) AS absolute_difference, ' +
      'ROUND(SAFE_DIVIDE(COALESCE(c.value, 0) - COALESCE(p.value, 0), NULLIF(p.value, 0)) * 100, 2) AS growth_percentage ' +
      'FROM current_period c FULL OUTER JOIN previous_period p ON ' + join + ' ORDER BY current_value DESC LIMIT 5000';
  }
};
