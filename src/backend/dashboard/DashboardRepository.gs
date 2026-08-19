/**
 * NEXUS - Business Intelligence & Decision Platform
 * Dashboard Repository — CRUD against Config Spreadsheet tabs:
 *   `dashboards` and `dashboard_cards`
 */

var DashboardRepository = {

  TABS: {
    DASHBOARDS: 'dashboards',
    CARDS: 'dashboard_cards'
  },

  /* ── Private: Spreadsheet access ── */

  _getSheet: function(tabName, createIfMissing) {
    var ssId = PropertiesService.getScriptProperties().getProperty(CONSTANTS.SCRIPT_PROP_CONFIG_SS);
    if (!ssId) throw new Error('CONFIG_SPREADSHEET_ID not set.');
    var ss = SpreadsheetApp.openById(ssId);
    var sheet = ss.getSheetByName(tabName);
    if (!sheet && createIfMissing) {
      sheet = ss.insertSheet(tabName);
      if (tabName === this.TABS.DASHBOARDS) {
        sheet.getRange(1, 1, 1, 12).setValues([[
          'dashboard_id','name','description','owner_email','status',
          'visibility','allowed_roles','allowed_emails','is_favorite',
          'created_at','updated_at','department'
        ]]);
      } else if (tabName === this.TABS.CARDS) {
        sheet.getRange(1, 1, 1, 12).setValues([[
          'card_id','dashboard_id','title','chart_type','query_payload',
          'position_x','position_y','width','height',
          'global_filter_mapping','last_refreshed_at','created_at'
        ]]);
      }
    }
    return sheet;
  },

  _readSheet: function(tabName) {
    try {
      var sheet = this._getSheet(tabName, false);
      if (!sheet) return [];
      var lastRow = sheet.getLastRow();
      var lastCol = sheet.getLastColumn();
      if (lastRow <= 1) return [];
      var data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
      var headers = data[0].map(function(h) { return h.toString().trim(); });
      var records = [];
      for (var r = 1; r < data.length; r++) {
        var row = data[r];
        var record = {};
        for (var c = 0; c < headers.length; c++) {
          if (headers[c]) record[headers[c]] = row[c];
        }
        // Skip completely empty rows
        if (!record[headers[0]]) continue;
        records.push(record);
      }
      return records;
    } catch (e) {
      console.error('DashboardRepository._readSheet error for ' + tabName + ': ' + e);
      return [];
    }
  },

  _upsertRow: function(tabName, idField, record) {
    var sheet = this._getSheet(tabName, true);
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return h.toString().trim(); });

    // Build row array in header order
    var rowData = headers.map(function(h) {
      var val = record[h];
      return (val !== undefined && val !== null) ? val : '';
    });

    // Search for existing row
    if (lastRow > 1) {
      var idColIdx = headers.indexOf(idField);
      var colData = sheet.getRange(2, idColIdx + 1, lastRow - 1, 1).getValues();
      for (var r = 0; r < colData.length; r++) {
        if (colData[r][0].toString() === record[idField].toString()) {
          sheet.getRange(r + 2, 1, 1, rowData.length).setValues([rowData]);
          return;
        }
      }
    }
    // Append new row
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, rowData.length).setValues([rowData]);
  },

  _deleteRow: function(tabName, idField, idValue) {
    var sheet = this._getSheet(tabName, false);
    if (!sheet) return;
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return;
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return h.toString().trim(); });
    var idColIdx = headers.indexOf(idField);
    var colData = sheet.getRange(2, idColIdx + 1, lastRow - 1, 1).getValues();
    for (var r = colData.length - 1; r >= 0; r--) {
      if (colData[r][0].toString() === idValue.toString()) {
        sheet.deleteRow(r + 2);
      }
    }
  },

  /* ── Dashboard CRUD ── */

  getDashboardsForUser: function(user) {
    var all = this._readSheet(this.TABS.DASHBOARDS);
    var email = user.email;
    var role = user.role_id;
    var dept = user.department || '';

    return all.filter(function(d) {
      if ((d.status || '').toString().toUpperCase() === 'ARCHIVED') return false;
      if (role === 'ADMIN') return true;
      var vis = (d.visibility || 'PRIVATE').toString().toUpperCase();
      if (String(d.owner_email || '').toLowerCase() === String(email || '').toLowerCase()) return true;
      if (vis === 'TEAM') return dept && d.department === dept;
      if (vis === 'ROLE') {
        var roles = (d.allowed_roles || '').split(',').map(function(r) { return r.trim().toUpperCase(); });
        return roles.indexOf(role.toUpperCase()) !== -1;
      }
      if (vis === 'EXPLICIT') {
        var emails = (d.allowed_emails || '').split(',').map(function(e) { return e.trim().toLowerCase(); });
        return emails.indexOf(email.toLowerCase()) !== -1;
      }
      return false;
    });
  },

  getDashboardById: function(dashboardId) {
    var all = this._readSheet(this.TABS.DASHBOARDS);
    for (var i = 0; i < all.length; i++) {
      if (all[i].dashboard_id === dashboardId) return all[i];
    }
    return null;
  },

  saveDashboard: function(dashboard) {
    if (!dashboard.dashboard_id) {
      dashboard.dashboard_id = 'db_' + Utilities.getUuid().replace(/-/g, '').substring(0, 12);
      dashboard.created_at = new Date().toISOString();
    }
    dashboard.updated_at = new Date().toISOString();
    this._upsertRow(this.TABS.DASHBOARDS, 'dashboard_id', dashboard);
    return dashboard;
  },

  archiveDashboard: function(dashboardId) {
    var d = this.getDashboardById(dashboardId);
    if (d) {
      d.status = 'ARCHIVED';
      d.updated_at = new Date().toISOString();
      this._upsertRow(this.TABS.DASHBOARDS, 'dashboard_id', d);
    }
  },

  /* ── Card CRUD ── */

  getCardsByDashboardId: function(dashboardId) {
    var all = this._readSheet(this.TABS.CARDS);
    return all.filter(function(c) { return c.dashboard_id === dashboardId; });
  },

  getCardById: function(cardId) {
    var cards = this._readSheet(this.TABS.CARDS);
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].card_id === cardId) return cards[i];
    }
    return null;
  },

  saveCard: function(card) {
    if (!card.card_id) {
      card.card_id = 'cd_' + Utilities.getUuid().replace(/-/g, '').substring(0, 12);
      card.created_at = new Date().toISOString();
    }
    // Serialize JSON fields
    if (typeof card.query_payload === 'object') card.query_payload = JSON.stringify(card.query_payload);
    if (typeof card.global_filter_mapping === 'object') card.global_filter_mapping = JSON.stringify(card.global_filter_mapping);
    this._upsertRow(this.TABS.CARDS, 'card_id', card);
    return card;
  },

  updateCardRefreshedAt: function(cardId) {
    var all = this._readSheet(this.TABS.CARDS);
    for (var i = 0; i < all.length; i++) {
      if (all[i].card_id === cardId) {
        all[i].last_refreshed_at = new Date().toISOString();
        this._upsertRow(this.TABS.CARDS, 'card_id', all[i]);
        return;
      }
    }
  },

  deleteCard: function(cardId) {
    this._deleteRow(this.TABS.CARDS, 'card_id', cardId);
  }
};
