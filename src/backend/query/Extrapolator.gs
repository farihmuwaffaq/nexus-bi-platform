/**
 * NEXUS - Sales Extrapolation Engine
 */

var Extrapolator = {
  /**
   * Applies sales extrapolation multipliers to BQ query results.
   * 
   * @param {Array<Object>} rows BQ query rows.
   * @param {Object} payload Query visual settings ({ modelId, dimensions, metrics, filters }).
   * @return {Object} Extrapolation output: { rows: Array, appliedRules: Array }
   */
  extrapolate: function(rows, payload) {
    if (!rows || rows.length === 0) {
      return { rows: rows, appliedRules: [] };
    }

    var modelId = (payload.modelId || '').toLowerCase();
    // Exact-match whitelist of model IDs eligible for extrapolation
    var extrapolationEligibleModels = [
      'category_offline_performance',
      'category_online_performance',
      'category_sales_performance',
      'category_performance',
      'gt_sales_performance',
      'mt_sales_performance'
    ];
    if (extrapolationEligibleModels.indexOf(modelId) === -1) {
      return { rows: rows, appliedRules: [] };
    }

    // 1. Fetch extrapolation rules — prefer PropertiesService (user-saved rules), fallback to spreadsheet/hardcoded
    var rules = [];
    try {
      var savedRulesJson = PropertiesService.getScriptProperties().getProperty('NEXUS_EXTRAPOLATION_RULES');
      if (savedRulesJson) {
        rules = JSON.parse(savedRulesJson);
      }
    } catch (e) {
      console.warn('Failed to parse saved extrapolation rules from PropertiesService: ' + e);
    }
    if (rules.length === 0) {
      rules = ConfigRepository.getTableData('extrapolations') || [];
    }
    // Filter only ACTIVE rules
    rules = rules.filter(function(r) { return !r.status || r.status.toString().toUpperCase() === 'ACTIVE'; });
    if (rules.length === 0) {
      return { rows: rows, appliedRules: [] };
    }

    var appliedRules = [];
    var modifiedRows = JSON.parse(JSON.stringify(rows)); // Deep copy rows

    // Value and Qty columns mapping — includes metric_id aliases (QueryCompiler returns metric_id as column name)
    var valueCols = ['total_so_value', 'so_value', 'channel_perf_value', 'total_st_value', 'st_value', 'total_si_value', 'si_value', 'off_so_value', 'on_so_value', 'nat_sales_value', 'off_si_value', 'on_si_value', 'off_st_value', 'on_st_value', 'nat_si_value', 'nat_so_value', 'nat_st_value', 'sell_out_value', 'sell_in_value', 'sell_through_value', 'sales_value', 'revenue', 'value', 'mt_value', 'gt_value', 'mt_nmv'];
    var qtyCols = ['total_so_qty', 'so_qty', 'channel_perf_qty', 'total_st_qty', 'st_qty', 'total_si_qty', 'si_qty', 'off_so_qty', 'on_so_qty', 'nat_sales_qty', 'off_si_qty', 'on_si_qty', 'off_st_qty', 'on_st_qty', 'nat_si_qty', 'nat_so_qty', 'nat_st_qty', 'sell_out_qty', 'sell_in_qty', 'sell_through_qty', 'sales_qty', 'qty', 'quantity', 'mt_qty', 'gt_qty'];

    // Dynamically detect any numeric columns in the input rows
    if (rows.length > 0) {
      Object.keys(rows[0]).forEach(function(k) {
        var lk = k.toLowerCase();
        var isQty = lk.indexOf('qty') !== -1 || lk.indexOf('quantity') !== -1 || lk.indexOf('volume') !== -1 || lk.indexOf('units') !== -1;
        if (isQty) {
          if (qtyCols.indexOf(k) === -1) qtyCols.push(k);
        } else if (lk.indexOf('value') !== -1 || lk.indexOf('val') !== -1 || lk.indexOf('sales') !== -1 || lk.indexOf('revenue') !== -1 || lk.indexOf('nmv') !== -1 || lk.indexOf('so') !== -1 || lk.indexOf('st') !== -1 || lk.indexOf('si') !== -1) {
          if (valueCols.indexOf(k) === -1) valueCols.push(k);
        }
      });
    }

    // Resolve target month from payload filters as fallback for rows without date columns
    var payloadMonthStr = '';
    if (payload && payload.filters && payload.filters.dateRange) {
      var dr = payload.filters.dateRange;
      var drStart = dr.start || dr.from || dr.startDate || '';
      if (drStart) {
        payloadMonthStr = extractMonthStr(drStart);
      }
    }

    // Helper: extract YYYY-MM from date string/object safely (timezone-immune)
    function extractMonthStr(val) {
      if (!val) return '';
      if (typeof val === 'object' && val.v !== undefined) val = val.v;
      if (Object.prototype.toString.call(val) === '[object Date]') {
        if (isNaN(val.getTime())) return '';
        var uM = (val.getUTCMonth() + 1).toString();
        if (uM.length === 1) uM = '0' + uM;
        return val.getUTCFullYear() + '-' + uM;
      }
      var s = val.toString().trim();
      var m = s.match(/^(\d{4})-(\d{2})/);
      if (m) return m[1] + '-' + m[2];
      return '';
    }

    // Process each extrapolation rule
    rules.forEach(function(rule) {
      var targetMonthStr = '';
      if (rule.month) {
        targetMonthStr = extractMonthStr(rule.month);
      }

      if (!targetMonthStr) return;

      var targetBrand = (rule.brand || '').trim().toUpperCase();
      var targetAccount = (rule.account || '').trim().toLowerCase();
      var targetChannel = (rule.channel_type || '').trim().toUpperCase();
      var extrapolateBy = (rule.extrapolate_by || 'VALUE').toUpperCase();
      var closingTarget = parseFloat(rule.closing_target);

      if (isNaN(closingTarget) || closingTarget <= 0) return;

      // Find matching rows
      var matchingRowIndices = [];
      var bqSum = 0;

      modifiedRows.forEach(function(row, idx) {
        // 1. Check Brand — support multiple column name variants
        var rowBrand = '';
        var brandFields = ['brand', 'brand_of', 'comm_brand', 'product_brand', 'brand_name', 'manufacturer', 'off_brand', 'on_brand', 'nat_brand', 'cat_brand', 'hier_brand', 'inv_brand', 'jkt_brand'];
        for (var bf = 0; bf < brandFields.length; bf++) {
          if (row[brandFields[bf]] !== undefined && row[brandFields[bf]] !== null && row[brandFields[bf]] !== '') {
            rowBrand = row[brandFields[bf]];
            break;
          }
        }
        if (rowBrand.trim().toUpperCase() !== targetBrand) return;

        // 2. Check Date/Month — match full YYYY-MM OR month MM (e.g. 07 for July) across years
        var rowDateVal = null;
        var dateFields = ['calendar_date', 'combine_month', 'calendar_month', 'date', 'month', 'report_date', 'transaction_date', 'order_date', 'comm_date', 'sales_date', 'off_date', 'on_date', 'nat_date', 'cat_date', 'hier_date', 'off_month', 'on_month', 'nat_month', 'cat_month'];
        for (var df = 0; df < dateFields.length; df++) {
          if (row[dateFields[df]] !== undefined && row[dateFields[df]] !== null && row[dateFields[df]] !== '') {
            rowDateVal = row[dateFields[df]];
            break;
          }
        }

        var rowMonthStr = '';
        if (rowDateVal) {
          rowMonthStr = extractMonthStr(rowDateVal);
        }
        if (!rowMonthStr && payloadMonthStr) {
          rowMonthStr = payloadMonthStr;
        }

        // Match full YYYY-MM OR match month digits (e.g. '07' for July)
        var isMonthMatch = false;
        if (rowMonthStr && targetMonthStr) {
          if (rowMonthStr === targetMonthStr) {
            isMonthMatch = true;
          } else if (rowMonthStr.length >= 7 && targetMonthStr.length >= 7) {
            // Compare month component (MM)
            var rMM = rowMonthStr.substring(5, 7);
            var tMM = targetMonthStr.substring(5, 7);
            if (rMM === tMM) isMonthMatch = true;
          }
        }

        if (!isMonthMatch) return;

        // 3. Check Channel / Account — support multiple column name variants
        if (targetChannel) {
          var rowChannelRaw = '';
          var channelFields = ['channel_type', 'channel', 'channel_category', 'comm_channel', 'sales_channel', 'channel_of', 'off_channel', 'on_channel', 'nat_channel', 'cat_channel', 'hier_channel'];
          for (var cf = 0; cf < channelFields.length; cf++) {
            if (row[channelFields[cf]] !== undefined && row[channelFields[cf]] !== null && row[channelFields[cf]] !== '') {
              rowChannelRaw = row[channelFields[cf]];
              break;
            }
          }
          var rowChannel = rowChannelRaw.toString().trim().toUpperCase();
          // Normalize common aliases: OFFLINE -> MT, ONLINE -> ONLINE
          if (rowChannel === 'OFFLINE') rowChannel = 'MT';
          if (rowChannel === 'MEDIATEK' || rowChannel === 'MODERN TRADE') rowChannel = 'MT';
          if (rowChannel === 'ONLINE' || rowChannel === 'ECOMMERCE' || rowChannel === 'E-COMMERCE') rowChannel = 'ONLINE';
          if (rowChannel === 'GENERAL TRADE' || rowChannel === 'GT') rowChannel = 'GT';
          if (!rowChannelRaw || rowChannel !== targetChannel) return;
        }

        if (targetAccount) {
          var rowAccountRaw = '';
          var accountFields = ['account', 'account_name', 'reseller', 'reseller_name', 'store', 'store_name', 'customer', 'customer_name', 'comm_account', 'retailer', 'off_account', 'on_account', 'nat_account', 'cat_account', 'hier_account', 'off_reseller', 'on_reseller', 'nat_reseller'];
          for (var af = 0; af < accountFields.length; af++) {
            if (row[accountFields[af]] !== undefined && row[accountFields[af]] !== null && row[accountFields[af]] !== '') {
              rowAccountRaw = row[accountFields[af]];
              break;
            }
          }
          var rowAccount = rowAccountRaw.toString().trim().toLowerCase();
          // Allow partial match: 'guardian' matches 'guardian pharma', etc.
          if (!rowAccountRaw || (rowAccount.indexOf(targetAccount) === -1 && targetAccount.indexOf(rowAccount) === -1)) return;
        }

        matchingRowIndices.push(idx);

        // Calculate sum based on extrapolation type
        if (extrapolateBy === 'QTY') {
          for (var i = 0; i < qtyCols.length; i++) {
            if (row[qtyCols[i]] !== undefined && row[qtyCols[i]] !== null) {
              bqSum += parseFloat(row[qtyCols[i]]);
              break;
            }
          }
        } else {
          for (var i = 0; i < valueCols.length; i++) {
            if (row[valueCols[i]] !== undefined && row[valueCols[i]] !== null) {
              bqSum += parseFloat(row[valueCols[i]]);
              break;
            }
          }
        }
      });

      // Apply multiplier if we have data to extrapolate
      if (matchingRowIndices.length > 0 && bqSum > 0) {
        var multiplier = closingTarget / bqSum;
        
        matchingRowIndices.forEach(function(idx) {
          var row = modifiedRows[idx];
          
          valueCols.forEach(function(col) {
            if (row[col] !== undefined && row[col] !== null) {
              row[col] = Math.round(parseFloat(row[col]) * multiplier);
            }
          });
          
          qtyCols.forEach(function(col) {
            if (row[col] !== undefined && row[col] !== null) {
              row[col] = Math.round(parseFloat(row[col]) * multiplier);
            }
          });

          row.is_extrapolated = true;
        });

        appliedRules.push({
          rule: rule,
          multiplier: multiplier,
          bqSum: bqSum,
          closingTarget: closingTarget,
          affectedRows: matchingRowIndices.length
        });
      }
    });

    return {
      rows: modifiedRows,
      appliedRules: appliedRules
    };
  }
};
