/**
 * NEXUS - Business Intelligence & Decision Platform
 * Governed Metric Registry
 */

var MetricRegistry = {
  // Master list of certified business metrics
  metrics: {
    // 1. Commercial Performance Model Metrics
    // 1. Category Offline Performance Metrics
    'off_si_value': {
      metric_id: 'off_si_value',
      label: 'Sell-In Value',
      model_id: 'category_offline_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_si_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'off_si_qty': {
      metric_id: 'off_si_qty',
      label: 'Sell-In Qty',
      model_id: 'category_offline_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_si_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'off_so_value': {
      metric_id: 'off_so_value',
      label: 'Sell-Out Value',
      model_id: 'category_offline_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_so_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'off_so_qty': {
      metric_id: 'off_so_qty',
      label: 'Sell-Out Qty',
      model_id: 'category_offline_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_so_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'off_st_value': {
      metric_id: 'off_st_value',
      label: 'Sell-Through Value',
      model_id: 'category_offline_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_st_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'off_st_qty': {
      metric_id: 'off_st_qty',
      label: 'Sell-Through Qty',
      model_id: 'category_offline_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_st_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    
    // 1b. Category Online Performance Metrics
    'on_si_value': {
      metric_id: 'on_si_value',
      label: 'Sell-In Value',
      model_id: 'category_online_performance',
      aggregation_type: 'SUM',
      sql_expression: 'si_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'on_si_qty': {
      metric_id: 'on_si_qty',
      label: 'Sell-In Qty',
      model_id: 'category_online_performance',
      aggregation_type: 'SUM',
      sql_expression: 'si_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'on_so_value': {
      metric_id: 'on_so_value',
      label: 'Sell-Out Value',
      model_id: 'category_online_performance',
      aggregation_type: 'SUM',
      sql_expression: 'so_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'on_so_qty': {
      metric_id: 'on_so_qty',
      label: 'Sell-Out Qty',
      model_id: 'category_online_performance',
      aggregation_type: 'SUM',
      sql_expression: 'so_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'on_st_value': {
      metric_id: 'on_st_value',
      label: 'Sell-Through Value',
      model_id: 'category_online_performance',
      aggregation_type: 'SUM',
      sql_expression: 'st_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'on_st_qty': {
      metric_id: 'on_st_qty',
      label: 'Sell-Through Qty',
      model_id: 'category_online_performance',
      aggregation_type: 'SUM',
      sql_expression: 'st_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    
    // 1c. Category Sales Master (National) Metrics
    'nat_sales_value': {
      metric_id: 'nat_sales_value',
      label: 'National Sales Value',
      description: 'Unified national retail sales value summing Online + MT Sell-Out + GT Sell-Through.',
      model_id: 'category_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'channel_perf_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'nat_sales_qty': {
      metric_id: 'nat_sales_qty',
      label: 'National Sales Qty',
      description: 'Unified national retail sales volume in units.',
      model_id: 'category_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'channel_perf_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'nat_si_value': {
      metric_id: 'nat_si_value',
      label: 'Sell-In Value',
      model_id: 'category_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_si_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'nat_so_value': {
      metric_id: 'nat_so_value',
      label: 'Sell-Out Value',
      model_id: 'category_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_so_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'nat_st_value': {
      metric_id: 'nat_st_value',
      label: 'Sell-Through Value',
      model_id: 'category_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_st_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },

    // 2. Category Channel Performance Metrics
    'channel_perf_value': {
      metric_id: 'channel_perf_value',
      label: 'Channel Perf Value',
      description: 'Revenue performance summary for specific channels.',
      model_id: 'category_performance',
      aggregation_type: 'SUM',
      sql_expression: 'channel_perf_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },
    'channel_perf_qty': {
      metric_id: 'channel_perf_qty',
      label: 'Channel Perf Qty',
      description: 'Unit sales volume summary for specific channels.',
      model_id: 'category_performance',
      aggregation_type: 'SUM',
      sql_expression: 'channel_perf_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager'
    },

    // 3. Inventory Health Model Metrics
    'current_stock': {
      metric_id: 'current_stock',
      label: 'Current Stock Qty',
      description: 'Total physical units of stock on hand in distributor warehouse locations.',
      model_id: 'inventory_health',
      aggregation_type: 'SUM',
      sql_expression: 'current_stock_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'in_transit_stock': {
      metric_id: 'in_transit_stock',
      label: 'In-Transit Stock Qty',
      description: 'Total stock units currently shipped and in transit to warehouses.',
      model_id: 'inventory_health',
      aggregation_type: 'SUM',
      sql_expression: 'in_transit_stock_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'total_inventory_value': {
      metric_id: 'total_inventory_value',
      label: 'Total Inventory Value',
      description: 'Monetary value of stock on hand plus in transit stock.',
      model_id: 'inventory_health',
      aggregation_type: 'SUM',
      sql_expression: 'total_stock_val',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'current_woi': {
      metric_id: 'current_woi',
      label: 'Current WOI',
      description: 'Active Weeks of Inventory indicator calculated by dividing total stock on hand by average weekly sales velocity (L3M).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'SAFE_DIVIDE(SUM(total_stock_qty), (SUM(l3m_so_mt_gt_qty) / 4.33))',
      format_type: 'NUMBER',
      unit: 'Weeks',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'whs_woi': {
      metric_id: 'whs_woi',
      label: 'WHS WOI',
      description: 'Weeks of Inventory for National Warehouse based on MT+GT Sell-In velocity (L3M). Formula: SUM(whs_stock_qty) / (SUM(l3m_si_mt_gt_qty) / 4.33).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'SAFE_DIVIDE(SUM(whs_stock_qty), (SUM(l3m_si_mt_gt_qty) / 4.33))',
      format_type: 'NUMBER',
      unit: 'Weeks',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'mt_si_woi': {
      metric_id: 'mt_si_woi',
      label: 'MT SI WOI',
      description: 'WOI Sell-In Modern Trade based on MT Sell-In velocity (L3M). Formula: SUM(mt_store_stock_qty) / (SUM(l3m_si_mt_qty) / 4.33).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'SAFE_DIVIDE(SUM(mt_store_stock_qty), (SUM(l3m_si_mt_qty) / 4.33))',
      format_type: 'NUMBER',
      unit: 'Weeks',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'mt_so_woi': {
      metric_id: 'mt_so_woi',
      label: 'MT SO WOI',
      description: 'WOI Sell-Out MT Store based on MT Sell-Out velocity (L3M). Formula: SUM(mt_store_stock_qty) / (SUM(l3m_so_mt_qty) / 4.33).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'SAFE_DIVIDE(SUM(mt_store_stock_qty), (SUM(l3m_so_mt_qty) / 4.33))',
      format_type: 'NUMBER',
      unit: 'Weeks',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'db_woi': {
      metric_id: 'db_woi',
      label: 'DB WOI',
      description: 'WOI GT Distributor Stock based on GT Sell-Through velocity (L3M). Formula: SUM(db_stock_qty) / (SUM(l3m_st_gt_qty) / 4.33).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'SAFE_DIVIDE(SUM(db_stock_qty), (SUM(l3m_st_gt_qty) / 4.33))',
      format_type: 'NUMBER',
      unit: 'Weeks',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'gt_store_woi': {
      metric_id: 'gt_store_woi',
      label: 'GT Store WOI',
      description: 'WOI GT Store Stock based on GT Sell-Out velocity (L3M). Formula: SUM(gt_store_stock_qty) / (SUM(l3m_so_gt_qty) / 4.33).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'SAFE_DIVIDE(SUM(gt_store_stock_qty), (SUM(l3m_so_gt_qty) / 4.33))',
      format_type: 'NUMBER',
      unit: 'Weeks',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'store_woi': {
      metric_id: 'store_woi',
      label: 'Store WOI (Combined)',
      description: 'WOI Combined Store (MT+GT) based on combined MT+GT Sell-Out velocity (L3M). Formula: SUM(total_store_stock_qty) / (SUM(l3m_so_mt_gt_qty) / 4.33).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'SAFE_DIVIDE(SUM(total_store_stock_qty), (SUM(l3m_so_mt_gt_qty) / 4.33))',
      format_type: 'NUMBER',
      unit: 'Weeks',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'mt_transit_ratio': {
      metric_id: 'mt_transit_ratio',
      label: 'MT Transit Ratio',
      description: 'Percentage of MT Stock currently in transit. Formula: SUM(mt_transit_stock_qty) / SUM(mt_total_inc_transit_qty).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'SAFE_DIVIDE(SUM(mt_transit_stock_qty), NULLIF(SUM(mt_total_inc_transit_qty), 0))',
      format_type: 'PERCENT',
      unit: '%',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'low_stock_count': {
      metric_id: 'low_stock_count',
      label: 'Low Stock SKU Count',
      description: 'Total count of SKUs currently under stocked (WOI is below standard threshold limits).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: "COUNT(DISTINCT IF(whs_alert_status LIKE '%Critical%' OR whs_alert_status LIKE '%OOS Risk%' OR whs_alert_status LIKE '%Watch Out%', sku_code, NULL))",
      format_type: 'INTEGER',
      unit: 'SKUs',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'wh_stock_qty': {
      metric_id: 'wh_stock_qty',
      label: 'Warehouse Stock Qty',
      description: 'Physical stock units stored in central/distributor warehouses.',
      model_id: 'inventory_health',
      aggregation_type: 'SUM',
      sql_expression: 'whs_stock_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'gt_db_stock_qty': {
      metric_id: 'gt_db_stock_qty',
      label: 'GT DB Stock Qty',
      description: 'Stock units held at General Trade distributor points.',
      model_id: 'inventory_health',
      aggregation_type: 'SUM',
      sql_expression: 'db_stock_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'mt_store_stock_qty': {
      metric_id: 'mt_store_stock_qty',
      label: 'MT Store Stock Qty',
      description: 'Stock units currently held across Modern Trade store outlets.',
      model_id: 'inventory_health',
      aggregation_type: 'SUM',
      sql_expression: 'mt_store_stock_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'l3m_sales_velocity': {
      metric_id: 'l3m_sales_velocity',
      label: 'L3M Sales Velocity (Qty)',
      description: 'Average monthly sales velocity over the last 3 months.',
      model_id: 'inventory_health',
      aggregation_type: 'SUM',
      sql_expression: 'l3m_avg_monthly_sales_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'woi_standard': {
      metric_id: 'woi_standard',
      label: 'WOI Standard (Weeks)',
      description: 'Target weeks of inventory standard limit.',
      model_id: 'inventory_health',
      aggregation_type: 'AVG',
      sql_expression: 'woi_standard',
      format_type: 'NUMBER',
      unit: 'Weeks',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    'excess_stock_count': {
      metric_id: 'excess_stock_count',
      label: 'Excess Stock SKU Count',
      description: 'Total count of SKUs with over-stocked inventory (>12 weeks of supply).',
      model_id: 'inventory_health',
      aggregation_type: 'CUSTOM',
      sql_expression: 'COUNT(DISTINCT IF(current_woi_by_am_l3m > 12, sku, NULL))',
      format_type: 'INTEGER',
      unit: 'SKUs',
      certification_status: 'CERTIFIED',
      owner: 'Supply Chain Operations Lead'
    },
    
    // 4. General Trade Sales Metrics
    'gt_qty': {
      metric_id: 'gt_qty',
      label: 'GT Qty Sold',
      description: 'Total General Trade units sold.',
      model_id: 'gt_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'quantity',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'GT Commercial Manager'
    },
    'gt_value': {
      metric_id: 'gt_value',
      label: 'GT Net Sales Value',
      description: 'Total General Trade revenue generated in IDR.',
      model_id: 'gt_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'total_include_discount',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'GT Commercial Manager'
    },
    
    // 5. Modern Trade Sales Metrics
    'mt_qty': {
      metric_id: 'mt_qty',
      label: 'MT Qty Sold',
      description: 'Total Modern Trade units sold.',
      model_id: 'mt_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'sell_out_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'MT Key Account Manager'
    },
    'mt_value': {
      metric_id: 'mt_value',
      label: 'MT Gross Sales Value',
      description: 'Total Modern Trade gross sales value in IDR.',
      model_id: 'mt_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'sell_out_value',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'MT Key Account Manager'
    },
    'mt_nmv': {
      metric_id: 'mt_nmv',
      label: 'MT Net Monetary Value (NMV)',
      description: 'Total Modern Trade net monetary sales value in IDR.',
      model_id: 'mt_sales_performance',
      aggregation_type: 'SUM',
      sql_expression: 'sell_out_nmv',
      format_type: 'CURRENCY',
      unit: 'IDR',
      certification_status: 'CERTIFIED',
      owner: 'MT Key Account Manager'
    },
    
    // 6. Perfect Store Metrics
    'ps_stock': {
      metric_id: 'ps_stock',
      label: 'Audited Shelf Stock',
      description: 'Total physical units of stock found on shelves during retailer store audits.',
      model_id: 'perfect_store_audits',
      aggregation_type: 'SUM',
      sql_expression: 'stock',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Retail Auditing Operations Lead'
    },
    'ps_visits': {
      metric_id: 'ps_visits',
      label: 'MTD Visit Count',
      description: 'Average month-to-date store audits visits.',
      model_id: 'perfect_store_audits',
      aggregation_type: 'AVG',
      sql_expression: 'mtd_visit',
      format_type: 'NUMBER',
      unit: 'Visits',
      certification_status: 'CERTIFIED',
      owner: 'Retail Auditing Operations Lead'
    },
    
    // 7. Jakarta MT Stock Mart Metrics
    'jkt_total_qty': {
      metric_id: 'jkt_total_qty',
      label: 'Total Stock Qty',
      description: 'Total physical stock in Jakarta warehouses.',
      model_id: 'jakarta_stock_mart',
      aggregation_type: 'SUM',
      sql_expression: 'total_qty',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Jakarta Operations Lead'
    },
    'jkt_online_qty': {
      metric_id: 'jkt_online_qty',
      label: 'Online Stock Qty',
      description: 'Total physical stock allocated to online channels in Jakarta.',
      model_id: 'jakarta_stock_mart',
      aggregation_type: 'SUM',
      sql_expression: 'online',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Jakarta Operations Lead'
    },
    'jkt_offline_qty': {
      metric_id: 'jkt_offline_qty',
      label: 'Offline Stock Qty',
      description: 'Total physical stock allocated to offline channels in Jakarta.',
      model_id: 'jakarta_stock_mart',
      aggregation_type: 'SUM',
      sql_expression: 'offline',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Jakarta Operations Lead'
    },
    'jkt_transit_qty': {
      metric_id: 'jkt_transit_qty',
      label: 'Transit Stock Qty',
      description: 'Total stock units currently in transit in Jakarta.',
      model_id: 'jakarta_stock_mart',
      aggregation_type: 'SUM',
      sql_expression: 'transit',
      format_type: 'INTEGER',
      unit: 'Units',
      certification_status: 'CERTIFIED',
      owner: 'Jakarta Operations Lead'
    }
  },

  /**
   * Retrieves a certified metric by ID.
   */
  getMetric: function(id) {
    var metric = this.metrics[id];
    return (metric && metric.certification_status === 'CERTIFIED') ? metric : null;
  },

  /**
   * Lists certified metrics registered to a target data model.
   * 
   * @param {string} modelId Target model.
   * @return {Array<Object>} List of whitelisted metrics.
   */
  getMetricsForModel: function(modelId) {
    var result = [];
    for (var key in this.metrics) {
      var metric = this.metrics[key];
      if (metric.model_id === modelId && metric.certification_status === 'CERTIFIED') {
        result.push(metric);
      }
    }
    return result;
  }
};
