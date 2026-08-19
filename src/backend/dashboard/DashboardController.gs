/**
 * NEXUS - Business Intelligence & Decision Platform
 * Dashboard Controller — Server-side entrypoints for Dashboard Hub
 */

var DashboardController = {

  /**
   * List all dashboards visible to the current user.
   */
  list: function() {
    var user = UserContextService.getUserContext();

    var dashboards = DashboardRepository.getDashboardsForUser(user);
    return buildSuccessResponse({ dashboards: dashboards });
  },

  /**
   * Fetch a single dashboard and its cards.
   */
  get: function(payload) {
    var user = UserContextService.getUserContext();
    if (!payload || !payload.dashboardId) return buildErrorResponse(CONSTANTS.ERRORS.VALIDATION_ERROR, 'Dashboard ID is required.');

    var dashboard = DashboardRepository.getDashboardById(payload.dashboardId);
    if (!dashboard) return buildErrorResponse(CONSTANTS.ERRORS.MODEL_NOT_FOUND, 'Dashboard not found.');

    // Access check
    if (!DashboardController._canAccess(dashboard, user)) {
      return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
    }

    var cards = DashboardRepository.getCardsByDashboardId(payload.dashboardId);

    // Deserialize JSON fields
    cards = cards.map(function(card) {
      try { card.query_payload = JSON.parse(card.query_payload); } catch(e) {}
      try { card.global_filter_mapping = JSON.parse(card.global_filter_mapping); } catch(e) {}
      return card;
    });

    return buildSuccessResponse({ dashboard: dashboard, cards: cards });
  },

  /**
   * Create or update a dashboard.
   */
  save: function(payload) {
    var user = UserContextService.getUserContext();
    if (!PermissionService.hasPermission(user, 'dashboard.create')) return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);

    var dashboard = payload && payload.dashboard ? payload.dashboard : {};
    if (!dashboard.name || !String(dashboard.name).trim()) return buildErrorResponse(CONSTANTS.ERRORS.VALIDATION_ERROR, 'Dashboard name is required.');

    // Only owner or ADMIN can edit
    if (dashboard.dashboard_id) {
      var existing = DashboardRepository.getDashboardById(dashboard.dashboard_id);
      if (!existing) return buildErrorResponse(CONSTANTS.ERRORS.MODEL_NOT_FOUND, 'Dashboard not found.');
      if (!DashboardController._canEdit(existing, user)) {
        return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
      }
      dashboard.owner_email = existing.owner_email;
    }

    dashboard.owner_email = dashboard.owner_email || user.email;
    dashboard.department   = dashboard.department || user.department || '';
    dashboard.status       = dashboard.status || 'DRAFT';
    dashboard.visibility   = dashboard.visibility || 'PRIVATE';

    var saved = DashboardRepository.saveDashboard(dashboard);
    return buildSuccessResponse({ dashboard: saved });
  },

  /**
   * Archive a dashboard (soft delete).
   */
  archive: function(payload) {
    var user = UserContextService.getUserContext();
    if (!payload || !payload.dashboardId) return buildErrorResponse(CONSTANTS.ERRORS.VALIDATION_ERROR, 'Dashboard ID is required.');

    var existing = DashboardRepository.getDashboardById(payload.dashboardId);
    if (!existing) return buildErrorResponse(CONSTANTS.ERRORS.MODEL_NOT_FOUND, 'Dashboard not found.');
    if (!DashboardController._canEdit(existing, user)) {
      return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
    }

    DashboardRepository.archiveDashboard(payload.dashboardId);
    return buildSuccessResponse({ archived: true });
  },

  /**
   * Save (add/update) a card on a dashboard.
   */
  saveCard: function(payload) {
    var user = UserContextService.getUserContext();

    var card = payload && payload.card ? payload.card : {};
    if (!card.dashboard_id) return buildErrorResponse(CONSTANTS.ERRORS.VALIDATION_ERROR, 'Dashboard ID is required.');
    if (card.card_id) {
      var existingCard = DashboardRepository.getCardById(card.card_id);
      if (!existingCard) return buildErrorResponse(CONSTANTS.ERRORS.MODEL_NOT_FOUND, 'Card not found.');
      if (existingCard.dashboard_id !== card.dashboard_id) return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
    }
    var dashboard = DashboardRepository.getDashboardById(card.dashboard_id);
    if (!dashboard) return buildErrorResponse(CONSTANTS.ERRORS.MODEL_NOT_FOUND, 'Dashboard not found.');
    if (!DashboardController._canEdit(dashboard, user)) {
      return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
    }

    var saved = DashboardRepository.saveCard(card);
    return buildSuccessResponse({ card: saved });
  },

  /**
   * Delete a card from a dashboard.
   */
  deleteCard: function(payload) {
    var user = UserContextService.getUserContext();
    if (!payload || !payload.cardId) return buildErrorResponse(CONSTANTS.ERRORS.VALIDATION_ERROR, 'Card ID is required.');
    var card = DashboardRepository.getCardById(payload.cardId);
    if (!card) return buildErrorResponse(CONSTANTS.ERRORS.MODEL_NOT_FOUND, 'Card not found.');
    var dashboard = DashboardRepository.getDashboardById(card.dashboard_id);
    if (!dashboard || !DashboardController._canEdit(dashboard, user)) return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);

    DashboardRepository.deleteCard(payload.cardId);
    return buildSuccessResponse({ deleted: true });
  },

  /**
   * Re-execute a card's saved query and return fresh data.
   */
  refreshCard: function(payload) {
    var user = UserContextService.getUserContext();
    if (!payload || !payload.cardId) return buildErrorResponse(CONSTANTS.ERRORS.VALIDATION_ERROR, 'Card ID is required.');
    var card = DashboardRepository.getCardById(payload.cardId);
    if (!card) return buildErrorResponse(CONSTANTS.ERRORS.MODEL_NOT_FOUND, 'Card not found.');
    var dashboard = DashboardRepository.getDashboardById(card.dashboard_id);
    if (!dashboard || !DashboardController._canAccess(dashboard, user)) return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
    if (!card.query_payload) {
      return buildErrorResponse(CONSTANTS.ERRORS.INTERNAL_ERROR, 'Card has no query payload.');
    }

    // Apply any global filter overrides from the dashboard viewer
    var queryPayload;
    try {
      queryPayload = typeof card.query_payload === 'string'
        ? JSON.parse(card.query_payload)
        : card.query_payload;
    } catch (e) {
      return buildErrorResponse(CONSTANTS.ERRORS.VALIDATION_ERROR, 'Card query payload is invalid.');
    }

    if (payload.globalFilters) {
      queryPayload = DashboardController._applyGlobalFilters(queryPayload, payload.globalFilters, card.global_filter_mapping);
    }

    // Execute through full query pipeline (includes Extrapolator)
    var result = QueryController.run(queryPayload);

    if (result.ok) {
      DashboardRepository.updateCardRefreshedAt(card.card_id);
    }

    return result;
  },

  /**
   * Export all card data for the dashboard to CSV format (permission-gated).
   */
  exportDashboard: function(payload) {
    var user = UserContextService.getUserContext();
    if (!payload || !payload.dashboardId) return buildErrorResponse(CONSTANTS.ERRORS.VALIDATION_ERROR, 'Dashboard ID is required.');
    if (!PermissionService.hasPermission(user, 'analysis.create')) {
      return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
    }

    var dashboard = DashboardRepository.getDashboardById(payload.dashboardId);
    if (!dashboard || !DashboardController._canAccess(dashboard, user)) {
      return buildErrorResponse(CONSTANTS.ERRORS.PERMISSION_DENIED);
    }

    var cards = DashboardRepository.getCardsByDashboardId(payload.dashboardId);
    var exportData = [];

    cards.forEach(function(card) {
      try {
        var qp = typeof card.query_payload === 'string' ? JSON.parse(card.query_payload) : card.query_payload;
        var result = QueryController.run(qp);
        if (result.ok) {
          exportData.push({ cardTitle: card.title, rows: result.data.rows });
        }
      } catch (e) {
        console.warn('Export failed for card: ' + card.card_id + ' — ' + e);
      }
    });

    return buildSuccessResponse({ export: exportData });
  },

  /* ── Private helpers ── */

  _canAccess: function(dashboard, user) {
    if (user.role_id === 'ADMIN') return true;
    var userEmail = String(user.email || '').toLowerCase();
    if (String(dashboard.owner_email || '').toLowerCase() === userEmail) return true;
    var vis = (dashboard.visibility || 'PRIVATE').toUpperCase();
    if (vis === 'TEAM') return dashboard.department === (user.department || '');
    if (vis === 'ROLE') {
      var roles = (dashboard.allowed_roles || '').split(',').map(function(r) { return r.trim().toUpperCase(); });
      return roles.indexOf((user.role_id || '').toUpperCase()) !== -1;
    }
    if (vis === 'EXPLICIT') {
      var emails = (dashboard.allowed_emails || '').split(',').map(function(e) { return e.trim().toLowerCase(); });
      return emails.indexOf(userEmail) !== -1;
    }
    return false;
  },

  _canEdit: function(dashboard, user) {
    return user.role_id === 'ADMIN' || String(dashboard.owner_email || '').toLowerCase() === String(user.email || '').toLowerCase();
  },

  _applyGlobalFilters: function(queryPayload, globalFilters, mapping) {
    var payload = JSON.parse(JSON.stringify(queryPayload));
    if (!payload.filters) payload.filters = {};
    if (!globalFilters) return payload;
    
    // Inject brand global filter if set
    if (globalFilters.brand) {
      payload.filters.brand = globalFilters.brand;
    }
    // Inject channel global filter if set
    if (globalFilters.channel) {
      payload.filters.channel = globalFilters.channel;
      payload.filters.channel_type = globalFilters.channel;
    }
    // Inject account global filter if set
    if (globalFilters.account) {
      payload.filters.account = globalFilters.account;
      payload.filters.account_name = globalFilters.account;
    }
    // Inject date range global filter if set
    if (globalFilters.dateFrom && globalFilters.dateTo) {
      payload.filters.dateRange = {
        start: globalFilters.dateFrom,
        end: globalFilters.dateTo
      };
    }
    return payload;
  }
};

/* ── Global entrypoints ── */

function getDashboards() { return DashboardController.list(); }
function getDashboard(payload) { return DashboardController.get(payload); }
function saveDashboard(payload) { return DashboardController.save(payload); }
function archiveDashboard(payload) { return DashboardController.archive(payload); }
function saveDashboardCard(payload) { return DashboardController.saveCard(payload); }
function deleteDashboardCard(payload) { return DashboardController.deleteCard(payload); }
function refreshDashboardCard(payload) { return DashboardController.refreshCard(payload); }
function exportDashboard(payload) { return DashboardController.exportDashboard(payload); }
