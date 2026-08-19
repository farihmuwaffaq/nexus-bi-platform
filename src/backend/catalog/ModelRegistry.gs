/**
 * NEXUS - Business Intelligence & Decision Platform
 * Governed Data Model Registry
 */

var ModelRegistry = {
  // Master list of whitelisted business models
  models: {
    'category_offline_performance': {
      model_id: 'category_offline_performance',
      model_name: 'Category Offline Sales',
      description: 'Offline commercial transactions combining Sell-In, Sell-Out, and Sell-Through from category offline views.',
      business_domain: 'Commercial',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'category',
      source_object: 'category_offline_dataset',
      default_date_field: 'calendar_date',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager',
      freshness_sla: '24h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['VIEWER', 'MANAGER', 'ANALYST', 'ADMIN']
    },
    'category_online_performance': {
      model_id: 'category_online_performance',
      model_name: 'Category Online Sales',
      description: 'Online commercial transactions combining Sell-In, Sell-Out, and Sell-Through from category online views.',
      business_domain: 'Commercial',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'category',
      source_object: 'category_online_dataset',
      default_date_field: 'calendar_date',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager',
      freshness_sla: '24h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['VIEWER', 'MANAGER', 'ANALYST', 'ADMIN']
    },
    'category_sales_performance': {
      model_id: 'category_sales_performance',
      model_name: 'Category Sales Master (National)',
      description: 'Unified sales performance combining Online, MT Sell-Out, and GT Sell-Through to represent National Level.',
      business_domain: 'Commercial',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'category',
      source_object: 'fact_category_dataset',
      default_date_field: 'calendar_date',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager',
      freshness_sla: '24h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['VIEWER', 'MANAGER', 'ANALYST', 'ADMIN']
    },
    'category_performance': {
      model_id: 'category_performance',
      model_name: 'Category Channel Performance',
      description: 'Monthly category performance summary broken down by online and offline channels.',
      business_domain: 'Category',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'category',
      source_object: 'monthly_channel_perf_summary',
      default_date_field: 'combine_month',
      certification_status: 'CERTIFIED',
      owner: 'Category Planning Manager',
      freshness_sla: '24h',
      row_scope_supported: false,
      is_active: true,
      allowed_roles: ['VIEWER', 'MANAGER', 'ANALYST', 'ADMIN']
    },
    'category_hierarchy': {
      model_id: 'category_hierarchy',
      model_name: 'Category Master Hierarchy',
      description: 'Product bible mapping SPU/SKU codes to category, segments, subsegments, skin concern, and variant hierarchies.',
      business_domain: 'Category',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'category',
      source_object: 'fact_category_bible',
      default_date_field: null,
      certification_status: 'CERTIFIED',
      owner: 'Master Data Manager',
      freshness_sla: 'Stable',
      row_scope_supported: false,
      is_active: true,
      allowed_roles: ['VIEWER', 'MANAGER', 'ANALYST', 'ADMIN']
    },
    'inventory_health': {
      model_id: 'inventory_health',
      model_name: 'Inventory Health & WOI',
      description: 'Master stock position consolidating Warehouse, GT Distributor, MT Store (Offline/Online/Transit), and GT Store with WOI health alerts.',
      business_domain: 'Inventory',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'reporting',
      source_object: 'v_summary_dashboard_master',
      default_date_field: null,
      certification_status: 'CERTIFIED',
      owner: 'Category & Supply Chain Operations Lead',
      freshness_sla: '12h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['VIEWER', 'MANAGER', 'ANALYST', 'ADMIN']
    },
    'stock_master_summary': {
      model_id: 'stock_master_summary',
      model_name: 'Master Consolidated Stock Summary',
      description: 'Unified 4-domain stock summary (Warehouse, GT DB, MT Store, GT Store) with L3M sales velocity & WOI alert logic.',
      business_domain: 'Inventory',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'reporting',
      source_object: 'v_summary_dashboard_master',
      default_date_field: null,
      certification_status: 'CERTIFIED',
      owner: 'Category & Supply Chain Operations Lead',
      freshness_sla: '12h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['VIEWER', 'MANAGER', 'ANALYST', 'ADMIN']
    },
    'gt_sales_performance': {
      model_id: 'gt_sales_performance',
      model_name: 'General Trade Sales Transactions',
      description: 'Daily transaction records of sell-through sales in traditional / General Trade retail stores.',
      business_domain: 'Commercial',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'gt_schema',
      source_object: 'fact_gt_sell_through_current_t',
      default_date_field: 'calendar_date',
      certification_status: 'CERTIFIED',
      owner: 'GT Commercial Manager',
      freshness_sla: '24h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['MANAGER', 'ANALYST', 'ADMIN']
    },
    'mt_sales_performance': {
      model_id: 'mt_sales_performance',
      model_name: 'Modern Trade Sales Transactions',
      description: 'Daily sell-out transaction records compiled from Watsons, Guardian, Aeon, and other Modern Trade retail portals.',
      business_domain: 'Commercial',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'mt_schema',
      source_object: 'sell_out_by_stores_t',
      default_date_field: 'calendar_date',
      certification_status: 'CERTIFIED',
      owner: 'MT Key Account Manager',
      freshness_sla: '24h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['MANAGER', 'ANALYST', 'ADMIN']
    },
    'perfect_store_audits': {
      model_id: 'perfect_store_audits',
      model_name: 'Perfect Store Execution',
      description: 'On-shelf stock levels, visit compliance counts, and store grade scoring audits.',
      business_domain: 'Operations',
      region: 'US',
      source_project: 'your-gcp-project-id',
      source_dataset: 'mt_schema',
      source_object: 'fact_perfect_store_t',
      default_date_field: 'check_stock_date',
      certification_status: 'CERTIFIED',
      owner: 'Retail Auditing Operations Lead',
      freshness_sla: '48h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['VIEWER', 'MANAGER', 'ANALYST', 'ADMIN']
    },
    'jakarta_stock_mart': {
      model_id: 'jakarta_stock_mart',
      model_name: 'Jakarta MT Stock Mart',
      description: 'Regional stock levels specifically recorded for the Jakarta distribution region (asia-southeast2).',
      business_domain: 'Inventory',
      region: 'asia-southeast2',
      source_project: 'your-gcp-project-id',
      source_dataset: 'mart_stock',
      source_object: 'mart_mt_stock',
      default_date_field: 'date',
      certification_status: 'CERTIFIED',
      owner: 'Jakarta Operations Lead',
      freshness_sla: '24h',
      row_scope_supported: true,
      is_active: true,
      allowed_roles: ['MANAGER', 'ANALYST', 'ADMIN']
    }
  },

  /**
   * Retrieves a whitelisted model by ID.
   * 
   * @param {string} id Model ID.
   * @return {Object|null} Model schema or null if not found/inactive.
   */
  getModel: function(id) {
    var model = this.models[id];
    return (model && model.is_active) ? model : null;
  },

  /**
   * Lists models allowed for a specific user role.
   * 
   * @param {string} roleId User role ID (e.g. 'VIEWER').
   * @return {Array<Object>} List of allowed model definitions.
   */
  getModelsForRole: function(roleId) {
    var result = [];
    for (var key in this.models) {
      var model = this.models[key];
      if (model.is_active && model.allowed_roles.indexOf(roleId) !== -1) {
        result.push(model);
      }
    }
    return result;
  }
};
