/**
 * NEXUS - Business Intelligence & Decision Platform
 * Configuration Spreadsheet Repository
 */

var ConfigRepository = {
  /**
   * Reads data from a target sheet tab inside the Config Spreadsheet.
   * Converts sheet table rows to clean JSON object array keys based on headers.
   * 
   * @param {string} tabName Target sheet tab name.
   * @return {Array<Object>} List of row records.
   */
  getTableData: function(tabName) {
    try {
      var ssId = PropertiesService.getScriptProperties().getProperty(CONSTANTS.SCRIPT_PROP_CONFIG_SS);
      if (!ssId) {
        if (tabName === 'users' || tabName === 'user_scopes') return [];
        console.warn('CONFIG_SPREADSHEET_ID property not configured. Falling back to default non-auth data.');
        return this.getDefaultFallbackData(tabName);
      }
      
      var ss = SpreadsheetApp.openById(ssId);
      var sheet = ss.getSheetByName(tabName);
      if (!sheet) {
        if (tabName === 'users' || tabName === 'user_scopes') return [];
        console.warn('Sheet tab "' + tabName + '" not found in config spreadsheet. Using non-auth fallback.');
        return this.getDefaultFallbackData(tabName);
      }
      
      var lastRow = sheet.getLastRow();
      var lastCol = sheet.getLastColumn();
      if (lastRow <= 1) return []; // Empty sheet or only headers

      
      var data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
      var headers = data[0].map(function(h) { return h.toString().trim(); });
      var records = [];
      
      for (var r = 1; r < data.length; r++) {
        var row = data[r];
        var record = {};
        for (var c = 0; c < headers.length; c++) {
          if (headers[c]) {
            record[headers[c]] = row[c];
          }
        }
        records.push(record);
      }
      
      return records;
    } catch (e) {
      console.error('Error fetching sheet data for: ' + tabName, e);
      if (tabName === 'users' || tabName === 'user_scopes') return [];
      if (tabName === 'extrapolations') {
        console.error('Extrapolation rules read failed — returning empty list. No extrapolation will be applied.');
        return [];
      }
      return this.getDefaultFallbackData(tabName);
    }
  },

  /**
   * Persists a full table dataset back to the Config Spreadsheet.
   * Overwrites all rows (preserving header row) with the provided records.
   * 
   * @param {string} tabName Target sheet tab name.
   * @param {Array<Object>} records Array of row records to persist.
   * @param {Array<string>} headers Column header order (optional — derived from first record if omitted).
   * @return {boolean} True if write succeeded.
   */
  writeTableData: function(tabName, records, headers) {
    try {
      var ssId = PropertiesService.getScriptProperties().getProperty(CONSTANTS.SCRIPT_PROP_CONFIG_SS);
      if (!ssId) throw 'CONFIG_SPREADSHEET_ID not set';
      
      var ss = SpreadsheetApp.openById(ssId);
      var sheet = ss.getSheetByName(tabName);
      if (!sheet) throw 'Sheet tab "' + tabName + '" not found';
      
      records = records || [];
      
      // Derive headers if not provided: union of all record keys (preserving first-seen order)
      if (!headers || headers.length === 0) {
        headers = [];
        var seen = {};
        for (var i = 0; i < records.length; i++) {
          var row = records[i];
          for (var key in row) {
            if (row.hasOwnProperty(key) && !seen[key]) {
              seen[key] = true;
              headers.push(key);
            }
          }
        }
      }
      
      // Clear existing data rows (keep header row if present)
      var lastRow = sheet.getLastRow();
      var lastCol = sheet.getLastColumn();
      if (lastRow > 1) {
        sheet.getRange(2, 1, lastRow - 1, Math.max(lastCol, headers.length)).clearContent();
      }
      
      // Ensure header row is written
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      } else {
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      }
      
      // Write records
      if (records.length > 0) {
        var values = [];
        for (var r = 0; r < records.length; r++) {
          var rowValues = [];
          for (var c = 0; c < headers.length; c++) {
            var v = records[r][headers[c]];
            rowValues.push(v === undefined || v === null ? '' : v);
          }
          values.push(rowValues);
        }
        sheet.getRange(2, 1, values.length, headers.length).setValues(values);
      }
      
      return true;
    } catch (e) {
      console.error('Error writing sheet data for: ' + tabName, e);
      throw e;
    }
  },

  /**
   * Provides default bootstrap datasets for development and initial deployment verification.
   */
  getDefaultFallbackData: function(tabName) {
    if (tabName === 'users' || tabName === 'user_scopes') return [];
    if (tabName === 'extrapolations') {
      // Demo rules: in production these come from the config spreadsheet
      return [
        {
          label: 'July Closing - Guardian Skintific',
          month: '2026-07-01',
          brand: 'SKINTIFIC',
          channel_type: 'MT',
          account: 'guardian',
          extrapolate_by: 'VALUE',
          closing_target: 12398863000,
          status: 'ACTIVE'
        },
        {
          label: 'July Closing - Guardian Timephoria',
          month: '2026-07-01',
          brand: 'TIMEPHORIA',
          channel_type: 'MT',
          account: 'guardian',
          extrapolate_by: 'VALUE',
          closing_target: 12398863000,
          status: 'ACTIVE'
        },
        {
          label: 'July Closing - Online Timephoria',
          month: '2026-07-01',
          brand: 'TIMEPHORIA',
          channel_type: 'ONLINE',
          account: '',
          extrapolate_by: 'QTY',
          closing_target: 500733,
          status: 'ACTIVE'
        },
        {
          label: 'July Closing - Online Skintific',
          month: '2026-07-01',
          brand: 'SKINTIFIC',
          channel_type: 'ONLINE',
          account: '',
          extrapolate_by: 'QTY',
          closing_target: 500000,
          status: 'ACTIVE'
        }
      ];
    }
    return [];
  }
};
