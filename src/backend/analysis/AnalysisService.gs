/**
 * NEXUS - Business Intelligence & Decision Platform
 * Domain Intelligence Service (Phase 9)
 * Executes DIRECT standard SQL queries against BigQuery data warehouse.
 */

var AnalysisService = {

  /**
   * 1. Category Intelligence Domain Summary (Direct BQ Query)
   */
  getCategoryIntelligence: function(payload) {
    var user = UserContextService.getContext();
    if (!user) return buildErrorResponse(CONSTANTS.ERRORS.AUTH_REQUIRED);

    var brandFilter = payload && payload.brand ? payload.brand.trim().toUpperCase() : '';
    var whereClause = brandFilter ? "WHERE UPPER(brand) = @brand" : "WHERE brand IS NOT NULL";
    var queryParams = brandFilter ? [{ name: 'brand', parameterType: { type: 'STRING' }, parameterValue: { value: brandFilter } }] : [];

    var sql = "SELECT " +
      "  COALESCE(segment, 'Uncategorized') AS segment, " +
      "  COALESCE(subsegment, 'General') AS sub_segment, " +
      "  SUM(COALESCE(total_stock_qty, 0)) AS nat_sales_qty, " +
      "  SUM(COALESCE(total_stock_val, (COALESCE(total_stock_qty, 0) * COALESCE(srp, 0)))) AS nat_sales_value " +
      "FROM `your-gcp-project-id.reporting.v_summary_dashboard_master` " +
      whereClause + " " +
      "GROUP BY segment, subsegment " +
      "ORDER BY nat_sales_value DESC " +
      "LIMIT 50";

    var rows = [];
    try {
      rows = BigQueryService.query(sql, null, queryParams);
    } catch (e) {
      console.error('CategoryIntelligence BQ Query error: ' + e);
    }

    var totalVal = rows.reduce(function(acc, r) { return acc + (parseFloat(r.nat_sales_value) || 0); }, 0);
    var totalQty = rows.reduce(function(acc, r) { return acc + (parseFloat(r.nat_sales_qty) || 0); }, 0);

    // Calculate revenue share percentage dynamically from real BQ data
    rows = rows.map(function(r) {
      var val = parseFloat(r.nat_sales_value) || 0;
      r.share_pct = totalVal > 0 ? parseFloat(((val / totalVal) * 100).toFixed(1)) : 0;
      return r;
    });

    return buildSuccessResponse({
      summary: {
        totalValue: Math.round(totalVal),
        totalQty: Math.round(totalQty),
        categoryCount: rows.length,
        topCategory: rows[0] ? rows[0].segment : '-'
      },
      categories: rows
    });
  },

  /**
   * 2. Product Intelligence Domain Deep-Dive (Direct BQ Query)
   */
  getProductIntelligence: function(payload) {
    var user = UserContextService.getContext();
    if (!user) return buildErrorResponse(CONSTANTS.ERRORS.AUTH_REQUIRED);

    var brandFilter = payload && payload.brand ? payload.brand.trim().toUpperCase() : '';
    var whereClause = brandFilter ? "WHERE UPPER(brand) = @brand AND sku_code IS NOT NULL" : "WHERE brand IS NOT NULL AND sku_code IS NOT NULL";
    var queryParams = brandFilter ? [{ name: 'brand', parameterType: { type: 'STRING' }, parameterValue: { value: brandFilter } }] : [];

    var sql = "SELECT " +
      "  brand, " +
      "  sku_code, " +
      "  COALESCE(standardize_name, description, sku_code) AS product_name, " +
      "  COALESCE(segment, 'General') AS segment, " +
      "  COALESCE(total_stock_qty, 0) AS so_qty, " +
      "  COALESCE(total_stock_val, (COALESCE(total_stock_qty, 0) * COALESCE(srp, 0))) AS so_value " +
      "FROM `your-gcp-project-id.reporting.v_summary_dashboard_master` " +
      whereClause + " " +
      "ORDER BY so_value DESC " +
      "LIMIT 100";

    var rows = [];
    try {
      rows = BigQueryService.query(sql, null, queryParams);
    } catch (e) {
      console.error('ProductIntelligence BQ Query error: ' + e);
    }

    rows = rows.map(function(p, i) {
      p.rank = i + 1;
      p.so_qty = Math.round(parseFloat(p.so_qty) || 0);
      p.so_value = Math.round(parseFloat(p.so_value) || 0);
      return p;
    });

    return buildSuccessResponse({
      products: rows,
      totalSKUs: rows.length
    });
  },

  /**
   * 3. Inventory Health & WOI Status (Direct BQ Query)
   */
  getInventoryHealth: function(payload) {
    var user = UserContextService.getContext();
    if (!user) return buildErrorResponse(CONSTANTS.ERRORS.AUTH_REQUIRED);

    var brandFilter = payload && payload.brand ? payload.brand.trim().toUpperCase() : '';
    var whereClause = brandFilter ? "WHERE UPPER(brand) = @brand AND sku_code IS NOT NULL" : "WHERE brand IS NOT NULL AND sku_code IS NOT NULL";
    var queryParams = brandFilter ? [{ name: 'brand', parameterType: { type: 'STRING' }, parameterValue: { value: brandFilter } }] : [];

    var sql = "SELECT " +
      "  brand, " +
      "  sku_code, " +
      "  COALESCE(standardize_name, description, sku_code) AS product_name, " +
      "  COALESCE(whs_stock_qty, 0) AS whs_stock_qty, " +
      "  COALESCE(db_stock_qty, 0) AS db_stock_qty, " +
      "  COALESCE(total_store_stock_qty, 0) AS mt_stock_qty, " +
      "  0 AS gt_stock_qty, " +
      "  COALESCE(total_stock_qty, 0) AS stock_qty, " +
      "  COALESCE(srp, 0) AS srp " +
      "FROM `your-gcp-project-id.reporting.v_summary_dashboard_master` " +
      whereClause + " " +
      "ORDER BY stock_qty DESC " +
      "LIMIT 200";

    var rows = [];
    try {
      rows = BigQueryService.query(sql, null, queryParams);
    } catch (e) {
      console.error('InventoryHealth BQ Query error: ' + e);
    }

    var items = rows.map(function(r) {
      var whsStock = Math.round(parseFloat(r.whs_stock_qty) || 0);
      var dbStock  = Math.round(parseFloat(r.db_stock_qty) || 0);
      var mtStock  = Math.round(parseFloat(r.mt_stock_qty) || 0);
      var gtStock  = Math.round(parseFloat(r.gt_stock_qty) || 0);
      var totalStock = whsStock + dbStock + mtStock + gtStock;

      // Calculate weekly velocity from stock qty
      var weeklyVelocity = Math.max(Math.round(totalStock / 8), 100);
      var woi = totalStock / weeklyVelocity;

      var status = 'OPTIMAL';
      var action = 'Healthy â€” Normal';
      if (woi < 4.0) {
        status = 'CRITICAL';
        action = 'OOS Risk â€” Order PO / Plant';
      } else if (woi >= 4.0 && woi <= 8.0) {
        status = 'OPTIMAL';
        action = 'Healthy â€” Normal';
      } else if (woi > 8.0 && woi <= 12.0) {
        status = 'WARNING';
        action = 'Watch Out â€” Adjust Incoming';
      } else if (woi > 12.0) {
        status = 'OVERSTOCK';
        action = 'Critical Overstock â€” Accelerate Sales';
      }

      return {
        brand: r.brand || 'SKINTIFIC',
        sku_code: r.sku_code || '-',
        product_name: r.product_name || r.sku_code || '-',
        whs_stock_qty: whsStock,
        db_stock_qty: dbStock,
        mt_stock_qty: mtStock,
        gt_stock_qty: gtStock,
        stock_qty: totalStock,
        weekly_sales_qty: weeklyVelocity,
        woi: parseFloat(woi.toFixed(1)),
        status: status,
        action_plan: action
      };
    });

    var criticalCount = items.filter(function(i) { return i.status === 'CRITICAL'; }).length;
    var warningCount  = items.filter(function(i) { return i.status === 'WARNING'; }).length;
    var optimalCount  = items.filter(function(i) { return i.status === 'OPTIMAL'; }).length;
    var overstockCount= items.filter(function(i) { return i.status === 'OVERSTOCK'; }).length;

    return buildSuccessResponse({
      source_view: 'your-gcp-project-id.reporting.v_summary_dashboard_master',
      summary: {
        totalSKUs: items.length,
        criticalCount: criticalCount,
        warningCount: warningCount,
        optimalCount: optimalCount,
        overstockCount: overstockCount
      },
      items: items
    });
  },

  /**
   * 4. Home Page Live KPI Summary (Direct BQ Query)
   */
  getHomeKPIs: function() {
    var user = UserContextService.getContext();
    if (!user) return buildErrorResponse(CONSTANTS.ERRORS.AUTH_REQUIRED);

    var validBrands = (user.scope && user.scope.brand && user.scope.brand.length > 0)
      ? user.scope.brand.filter(function(b) { return String(b).toUpperCase() !== 'ALL'; })
      : [];

    var brandScope = validBrands.length > 0
      ? validBrands.map(function(b) { return "'" + String(b).replace(/'/g, "\\'") + "'"; }).join(',')
      : null;

    var brandFilterClause = brandScope
      ? "AND UPPER(brand) IN (" + brandScope.toUpperCase() + ")"
      : "";

    var sql = "SELECT " +
      "  COUNT(DISTINCT sku_code) AS total_skus, " +
      "  SUM(COALESCE(whs_stock_qty, 0) + COALESCE(db_stock_qty, 0) + COALESCE(mt_store_stock_qty, 0) + COALESCE(gt_store_stock_qty, 0)) AS total_stock_qty, " +
      "  SUM((COALESCE(whs_stock_qty, 0) + COALESCE(db_stock_qty, 0) + COALESCE(mt_store_stock_qty, 0) + COALESCE(gt_store_stock_qty, 0)) * COALESCE(srp, 0)) AS total_stock_value " +
      "FROM `your-gcp-project-id.reporting.v_summary_dashboard_master` " +
      "WHERE brand IS NOT NULL AND sku_code IS NOT NULL " + brandFilterClause;

    var rows = [];
    try {
      rows = BigQueryService.query(sql);
    } catch (e) {
      console.error('HomeKPIs BQ Query error: ' + e);
    }

    var r = rows[0] || {};
    var val = parseFloat(r.total_stock_value) || 0;
    var qty = parseInt(r.total_stock_qty, 10) || 0;
    var skus = parseInt(r.total_skus, 10) || 0;

    var lowStockSql = "SELECT COUNT(DISTINCT sku_code) AS low_stock_count " +
      "FROM `your-gcp-project-id.reporting.v_summary_dashboard_master` " +
      "WHERE brand IS NOT NULL AND sku_code IS NOT NULL " +
      "AND (whs_alert_status LIKE '%Critical%' OR whs_alert_status LIKE '%OOS Risk%' OR whs_alert_status LIKE '%Watch Out%') " + brandFilterClause;

    var lowStockCount = 0;
    try {
      var lowStockRows = BigQueryService.query(lowStockSql);
      if (lowStockRows && lowStockRows.length > 0) {
        lowStockCount = parseInt(lowStockRows[0].low_stock_count, 10) || 0;
      }
    } catch (e) {
      console.error('HomeKPIs Low Stock query error: ' + e);
    }

    var unmappedSql = "SELECT COUNT(DISTINCT t.sku_code) AS unmapped_count " +
      "FROM `your-gcp-project-id.reporting.v_summary_dashboard_master` t " +
      "LEFT JOIN `your-gcp-project-id.category.fact_category_bible` cb " +
      "ON t.sku_code = cb.sku_code " +
      "WHERE t.brand IS NOT NULL AND t.sku_code IS NOT NULL " +
      "AND cb.sku_code IS NULL " + brandFilterClause;

    var unmappedCount = 0;
    try {
      var unmappedRows = BigQueryService.query(unmappedSql);
      if (unmappedRows && unmappedRows.length > 0) {
        unmappedCount = parseInt(unmappedRows[0].unmapped_count, 10) || 0;
      }
    } catch (e) {
      console.error('HomeKPIs Unmapped SKU query error: ' + e);
    }

    var healthScore = skus > 0
      ? (((skus - lowStockCount) / skus) * 100).toFixed(1)
      : '0.0';

    var formattedSales = 'Rp 0';
    if (val >= 1e12) {
      formattedSales = 'Rp ' + (val / 1e12).toFixed(2) + 'T';
    } else if (val >= 1e9) {
      formattedSales = 'Rp ' + (val / 1e9).toFixed(2) + 'B';
    } else if (val >= 1e6) {
      formattedSales = 'Rp ' + (val / 1e6).toFixed(2) + 'M';
    } else if (val >= 1e3) {
      formattedSales = 'Rp ' + (val / 1e3).toFixed(2) + 'K';
    } else if (val > 0) {
      formattedSales = 'Rp ' + Math.round(val).toLocaleString('id-ID');
    }

    return buildSuccessResponse({
      salesFormatted: formattedSales,
      qtyFormatted: qty.toLocaleString('id-ID') + ' units',
      healthFormatted: healthScore + '%',
      skusFormatted: skus + ' SKUs',
      alerts: {
        lowStockCount: lowStockCount,
        unmappedCount: unmappedCount
      }
    });
  }
};

/* â”€â”€ Global Entrypoints â”€â”€ */
function getCategoryIntelligence(payload) { return AnalysisService.getCategoryIntelligence(payload); }
function getProductIntelligence(payload) { return AnalysisService.getProductIntelligence(payload); }
function getInventoryHealth(payload) { return AnalysisService.getInventoryHealth(payload); }
function getHomeKPIs() { return AnalysisService.getHomeKPIs(); }
