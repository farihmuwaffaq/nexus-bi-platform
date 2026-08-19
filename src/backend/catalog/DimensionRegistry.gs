/**
 * NEXUS - Business Intelligence & Decision Platform
 * Governed Dimension Registry
 */

var DimensionRegistry = {
  // Master list of whitelisted dimensions
  dimensions: {
    // 1. Commercial Performance Model Dimensions
    // 1. Category Offline Performance Dimensions
    'off_brand': {
      dimension_id: 'off_brand',
      label: 'Brand',
      description: 'Brand catalog identifier.',
      model_id: 'category_offline_performance',
      column_name: 'brand',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'off_sku': {
      dimension_id: 'off_sku',
      label: 'SKU Code',
      model_id: 'category_offline_performance',
      column_name: 'sku_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'off_segment': {
      dimension_id: 'off_segment',
      label: 'Category Segment',
      model_id: 'category_offline_performance',
      column_name: 'segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'off_subsegment': {
      dimension_id: 'off_subsegment',
      label: 'Sub-Segment',
      model_id: 'category_offline_performance',
      column_name: 'sub_segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'off_channel': {
      dimension_id: 'off_channel',
      label: 'Channel',
      model_id: 'category_offline_performance',
      column_name: 'channel_type',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'off_account': {
      dimension_id: 'off_account',
      label: 'Account Chain',
      model_id: 'category_offline_performance',
      column_name: 'account',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'off_platform': {
      dimension_id: 'off_platform',
      label: 'Platform',
      model_id: 'category_offline_performance',
      column_name: 'platform',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'off_date': {
      dimension_id: 'off_date',
      label: 'Calendar Date',
      model_id: 'category_offline_performance',
      column_name: 'calendar_date',
      type: 'DATE',
      is_filterable: true,
      is_groupable: true
    },
    
    // 1b. Category Online Performance Dimensions
    'on_brand': {
      dimension_id: 'on_brand',
      label: 'Brand',
      description: 'Brand catalog identifier.',
      model_id: 'category_online_performance',
      column_name: 'brand',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'on_sku': {
      dimension_id: 'on_sku',
      label: 'SKU Code',
      model_id: 'category_online_performance',
      column_name: 'sku_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'on_segment': {
      dimension_id: 'on_segment',
      label: 'Category Segment',
      model_id: 'category_online_performance',
      column_name: 'segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'on_subsegment': {
      dimension_id: 'on_subsegment',
      label: 'Sub-Segment',
      model_id: 'category_online_performance',
      column_name: 'sub_segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'on_channel': {
      dimension_id: 'on_channel',
      label: 'Channel',
      model_id: 'category_online_performance',
      column_name: 'channel_type',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'on_account': {
      dimension_id: 'on_account',
      label: 'Account Chain',
      model_id: 'category_online_performance',
      column_name: 'account',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'on_platform': {
      dimension_id: 'on_platform',
      label: 'Platform',
      model_id: 'category_online_performance',
      column_name: 'platform',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'on_date': {
      dimension_id: 'on_date',
      label: 'Calendar Date',
      model_id: 'category_online_performance',
      column_name: 'calendar_date',
      type: 'DATE',
      is_filterable: true,
      is_groupable: true
    },
    
    // 1c. Category Sales Master (National) Dimensions
    'nat_brand': {
      dimension_id: 'nat_brand',
      label: 'Brand',
      description: 'Brand catalog identifier.',
      model_id: 'category_sales_performance',
      column_name: 'brand',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'nat_sku': {
      dimension_id: 'nat_sku',
      label: 'SKU Code',
      model_id: 'category_sales_performance',
      column_name: 'sku_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'nat_segment': {
      dimension_id: 'nat_segment',
      label: 'Category Segment',
      model_id: 'category_sales_performance',
      column_name: 'segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'nat_subsegment': {
      dimension_id: 'nat_subsegment',
      label: 'Sub-Segment',
      model_id: 'category_sales_performance',
      column_name: 'sub_segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'nat_channel': {
      dimension_id: 'nat_channel',
      label: 'Channel',
      model_id: 'category_sales_performance',
      column_name: 'channel_type',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'nat_account': {
      dimension_id: 'nat_account',
      label: 'Account Chain',
      model_id: 'category_sales_performance',
      column_name: 'account',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'nat_platform': {
      dimension_id: 'nat_platform',
      label: 'Platform',
      model_id: 'category_sales_performance',
      column_name: 'platform',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'nat_date': {
      dimension_id: 'nat_date',
      label: 'Calendar Date',
      model_id: 'category_sales_performance',
      column_name: 'calendar_date',
      type: 'DATE',
      is_filterable: true,
      is_groupable: true
    },

    // 2. Category Performance Model Dimensions
    'cat_brand': {
      dimension_id: 'cat_brand',
      label: 'Brand',
      description: 'Brand scoping identifier.',
      model_id: 'category_performance',
      column_name: 'brand',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'cat_segment': {
      dimension_id: 'cat_segment',
      label: 'Product Segment',
      description: 'Sub-category level grouping (e.g. Cleanser, Sunscreen).',
      model_id: 'category_performance',
      column_name: 'segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'cat_sub_segment': {
      dimension_id: 'cat_sub_segment',
      label: 'Sub-Segment',
      description: 'Specific sub-segment classification.',
      model_id: 'category_performance',
      column_name: 'sub_segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'cat_sku': {
      dimension_id: 'cat_sku',
      label: 'SKU Code',
      description: 'Certified SKU identifier code.',
      model_id: 'category_performance',
      column_name: 'sku_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'cat_month': {
      dimension_id: 'cat_month',
      label: 'Performance Month',
      description: 'Monthly summary calendar bucket.',
      model_id: 'category_performance',
      column_name: 'combine_month',
      type: 'DATE',
      is_filterable: true,
      is_groupable: true
    },

    // 3. Category Hierarchy Model Dimensions
    'hier_brand': {
      dimension_id: 'hier_brand',
      label: 'Brand',
      model_id: 'category_hierarchy',
      column_name: 'brand',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'hier_category': {
      dimension_id: 'hier_category',
      label: 'Category',
      model_id: 'category_hierarchy',
      column_name: 'category',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'hier_segment': {
      dimension_id: 'hier_segment',
      label: 'Segment',
      model_id: 'category_hierarchy',
      column_name: 'segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'hier_subsegment': {
      dimension_id: 'hier_subsegment',
      label: 'Sub-Segment',
      model_id: 'category_hierarchy',
      column_name: 'sub_segment_1',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'hier_variant': {
      dimension_id: 'hier_variant',
      label: 'Variant Name',
      model_id: 'category_hierarchy',
      column_name: 'variant',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'hier_sku': {
      dimension_id: 'hier_sku',
      label: 'SKU Code',
      model_id: 'category_hierarchy',
      column_name: 'sku_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },

    // 4. Inventory Health Model Dimensions
    'inv_region': {
      dimension_id: 'inv_region',
      label: 'Warehouse Region',
      description: 'Physical region of the distributor (e.g. Jakarta, Sumatra).',
      model_id: 'inventory_health',
      column_name: 'region',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_distributor': {
      dimension_id: 'inv_distributor',
      label: 'Distributor Code',
      description: 'Assigned code for distributor operations.',
      model_id: 'inventory_health',
      column_name: 'distributor_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_brand': {
      dimension_id: 'inv_brand',
      label: 'Brand',
      description: 'Inventory brand classification.',
      model_id: 'inventory_health',
      column_name: 'brand',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_sku': {
      dimension_id: 'inv_sku',
      label: 'SKU Identifier',
      description: 'Target SKU code.',
      model_id: 'inventory_health',
      column_name: 'sku_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_category': {
      dimension_id: 'inv_category',
      label: 'Product Category',
      description: 'Stock classification category.',
      model_id: 'inventory_health',
      column_name: 'category',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_segment': {
      dimension_id: 'inv_segment',
      label: 'Category Segment',
      description: 'Segment classification.',
      model_id: 'inventory_health',
      column_name: 'segment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_subsegment': {
      dimension_id: 'inv_subsegment',
      label: 'Sub-Segment',
      description: 'Sub-segment classification.',
      model_id: 'inventory_health',
      column_name: 'subsegment',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_channel': {
      dimension_id: 'inv_channel',
      label: 'Channel Type',
      description: 'Channel type (Online / MT / GT).',
      model_id: 'inventory_health',
      column_name: 'channel_type',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_account': {
      dimension_id: 'inv_account',
      label: 'Account / Warehouse Name',
      description: 'Account or warehouse location name.',
      model_id: 'inventory_health',
      column_name: 'account',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'inv_health_status': {
      dimension_id: 'inv_health_status',
      label: 'WOI Health Status',
      description: 'Classification of stock health status (Critical, OOS Risk, Watch Out, Optimal, Overstock).',
      model_id: 'inventory_health',
      column_name: 'whs_alert_status',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    
    // 5. General Trade Sales Dimensions
    'gt_sku': {
      dimension_id: 'gt_sku',
      label: 'SKU Code',
      model_id: 'gt_sales_performance',
      column_name: 'product_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'gt_store': {
      dimension_id: 'gt_store',
      label: 'Store Name',
      model_id: 'gt_sales_performance',
      column_name: 'customer_name',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'gt_region': {
      dimension_id: 'gt_region',
      label: 'Region',
      model_id: 'gt_sales_performance',
      column_name: 'region',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'gt_distributor': {
      dimension_id: 'gt_distributor',
      label: 'Distributor Name',
      model_id: 'gt_sales_performance',
      column_name: 'distributor_name',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    
    // 6. Modern Trade Sales Dimensions
    'mt_account': {
      dimension_id: 'mt_account',
      label: 'Account Chain',
      model_id: 'mt_sales_performance',
      column_name: 'account',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'mt_store': {
      dimension_id: 'mt_store',
      label: 'Store Code',
      model_id: 'mt_sales_performance',
      column_name: 'store_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'mt_sku': {
      dimension_id: 'mt_sku',
      label: 'SKU Code',
      model_id: 'mt_sales_performance',
      column_name: 'skintific_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'mt_platform': {
      dimension_id: 'mt_platform',
      label: 'Portal Platform',
      model_id: 'mt_sales_performance',
      column_name: 'platform',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    
    // 7. Perfect Store Dimensions
    'ps_account': {
      dimension_id: 'ps_account',
      label: 'Account Chain',
      model_id: 'perfect_store_audits',
      column_name: 'account',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'ps_store': {
      dimension_id: 'ps_store',
      label: 'Store Name',
      model_id: 'perfect_store_audits',
      column_name: 'final_store_name',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'ps_sku': {
      dimension_id: 'ps_sku',
      label: 'SKU Code',
      model_id: 'perfect_store_audits',
      column_name: 'item_id',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'ps_grade': {
      dimension_id: 'ps_grade',
      label: 'Store Grade',
      model_id: 'perfect_store_audits',
      column_name: 'store_grade',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    
    // 8. Jakarta MT Stock Mart Dimensions
    'jkt_brand': {
      dimension_id: 'jkt_brand',
      label: 'Brand',
      model_id: 'jakarta_stock_mart',
      column_name: 'brand',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'jkt_account': {
      dimension_id: 'jkt_account',
      label: 'Account Chain',
      model_id: 'jakarta_stock_mart',
      column_name: 'account',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'jkt_sku': {
      dimension_id: 'jkt_sku',
      label: 'SKU Code',
      model_id: 'jakarta_stock_mart',
      column_name: 'sku_code',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'jkt_store': {
      dimension_id: 'jkt_store',
      label: 'Store Name',
      model_id: 'jakarta_stock_mart',
      column_name: 'store_name',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    },
    'jkt_dc': {
      dimension_id: 'jkt_dc',
      label: 'DC Name',
      model_id: 'jakarta_stock_mart',
      column_name: 'dc_name',
      type: 'STRING',
      is_filterable: true,
      is_groupable: true
    }
  },

  /**
   * Lists whitelisted dimensions registered to a target data model.
   * 
   * @param {string} modelId Target model.
   * @return {Array<Object>} List of whitelisted dimensions.
   */
  getDimensionsForModel: function(modelId) {
    var result = [];
    for (var key in this.dimensions) {
      var dim = this.dimensions[key];
      if (dim.model_id === modelId) {
        result.push(dim);
      }
    }
    return result;
  }
};
