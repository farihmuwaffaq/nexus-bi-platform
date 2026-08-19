/**
 * NEXUS - Business Intelligence & Decision Platform
 * Scheduled Report & Automated Email Dispatcher Service
 */

var ScheduledReportService = {
  /**
   * Generates and dispatches daily executive KPI summary email.
   * Can be triggered by Apps Script Time Trigger or Admin UI manual trigger.
   * 
   * @param {string} [recipientOverride] Optional email recipient
   * @return {Object} Execution result metadata
   */
  sendDailySummaryEmail: function(recipientOverride) {
    try {
      var recipient = recipientOverride || 'analyst@example.com';
      
      // Fetch latest home overview KPIs
      var kpiResponse = AnalysisService.getHomeKPIs({});
      if (!kpiResponse || kpiResponse.ok !== true || !kpiResponse.data) {
        throw new Error('HOME_KPI_DATA_UNAVAILABLE');
      }
      var kpiData = kpiResponse.data || {};

      var dateStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd MMMM yyyy (HH:mm WIB)');

      var htmlBody = 
        '<div style="font-family:\'Segoe UI\',Helvetica,Arial,sans-serif;max-width:640px;margin:0 auto;background:#0F172A;color:#F8FAFC;border-radius:12px;overflow:hidden;border:1px solid #334155;">' +
          '<div style="background:linear-gradient(135deg,#4338CA,#6366F1);padding:24px;text-align:center;">' +
            '<h1 style="margin:0;font-size:22px;color:#FFFFFF;letter-spacing:0.5px;">NEXUS Executive Intelligence Summary</h1>' +
            '<p style="margin:6px 0 0 0;font-size:13px;color:#C7D2FE;">' + dateStr + '</p>' +
          '</div>' +

          '<div style="padding:24px;">' +
            '<p style="font-size:14px;color:#94A3B8;margin-top:0;">Berikut adalah ringkasan performa portofolio nasional dan indikator kesehatan stok terkini:</p>' +

            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:20px 0;">' +
              '<div style="background:#1E293B;padding:16px;border-radius:8px;border:1px solid #334155;">' +
                '<div style="font-size:11px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.5px;">National Stock Value</div>' +
                '<div style="font-size:20px;font-weight:700;color:#38BDF8;margin-top:4px;">' + (kpiData.salesFormatted || 'Rp 0') + '</div>' +
              '</div>' +

              '<div style="background:#1E293B;padding:16px;border-radius:8px;border:1px solid #334155;">' +
                '<div style="font-size:11px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.5px;">Total Stock Volume</div>' +
                '<div style="font-size:20px;font-weight:700;color:#34D399;margin-top:4px;">' + (kpiData.qtyFormatted || '0 units') + '</div>' +
              '</div>' +

              '<div style="background:#1E293B;padding:16px;border-radius:8px;border:1px solid #334155;">' +
                '<div style="font-size:11px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.5px;">Stock Health Index</div>' +
                '<div style="font-size:20px;font-weight:700;color:#FBBF24;margin-top:4px;">' + (kpiData.healthFormatted || '0%') + '</div>' +
              '</div>' +

              '<div style="background:#1E293B;padding:16px;border-radius:8px;border:1px solid #334155;">' +
                '<div style="font-size:11px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.5px;">Active SKUs Tracked</div>' +
                '<div style="font-size:20px;font-weight:700;color:#A78BFA;margin-top:4px;">' + (kpiData.skusFormatted || '0 SKUs') + '</div>' +
              '</div>' +
            '</div>' +

            '<div style="background:#1E293B;padding:16px;border-radius:8px;border:1px solid #334155;margin-bottom:20px;">' +
              '<div style="font-size:12px;font-weight:600;color:#F8FAFC;margin-bottom:8px;">Inventory Status Summary</div>' +
              '<table style="width:100%;font-size:12px;border-collapse:collapse;">' +
                '<tr>' +
                  '<td style="padding:6px 0;color:#94A3B8;">Low Stock Risk Items (&lt; 2 WKS WOI):</td>' +
                  '<td style="padding:6px 0;text-align:right;font-weight:600;color:#F87171;">' + (kpiData.alerts ? kpiData.alerts.lowStockCount : 0) + ' SKUs</td>' +
                '</tr>' +
                '<tr>' +
                  '<td style="padding:6px 0;color:#94A3B8;">Unmapped Catalog Items:</td>' +
                  '<td style="padding:6px 0;text-align:right;font-weight:600;color:#FBBF24;">' + (kpiData.alerts ? kpiData.alerts.unmappedCount : 0) + ' SKUs</td>' +
                '</tr>' +
              '</table>' +
            '</div>' +

            '<div style="text-align:center;margin-top:24px;">' +
              '<a href="https://script.google.com/macros/s/YOUR_APPS_SCRIPT_WEBAPP_ID/exec" style="background:#4F46E5;color:#FFFFFF;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600;font-size:13px;display:inline-block;">Buka NEXUS BI Workspace</a>' +
            '</div>' +
          '</div>' +

          '<div style="background:#020617;padding:14px;text-align:center;font-size:11px;color:#64748B;border-top:1px solid #1E293B;">' +
            'NEXUS BI Automated Decision Intelligence System &bull; Confidential' +
          '</div>' +
        '</div>';

      MailApp.sendEmail({
        to: recipient,
        subject: '[NEXUS BI] Executive Portfolio & Inventory Daily Summary - ' + dateStr,
        htmlBody: htmlBody
      });

      Logger.info('Daily summary email sent to: ' + recipient);

      return buildSuccessResponse({
        recipient: recipient,
        dispatchedAt: dateStr
      });
    } catch (e) {
      Logger.error('Failed to send daily summary email', e);
      return buildErrorResponse(500, e.toString());
    }
  },

  getDailyScheduledReportTriggers: function() {
    try {
      return ScriptApp.getProjectTriggers().filter(function(trigger) {
        return trigger.getHandlerFunction() === 'runDailyScheduledReportTrigger';
      });
    } catch (e) {
      console.warn('ScriptApp.getProjectTriggers unavailable: ' + e);
      return [];
    }
  },

  getDailyScheduledReportTriggerStatus: function() {
    var triggers = ScheduledReportService.getDailyScheduledReportTriggers();
    return buildSuccessResponse({ installed: triggers.length > 0, triggerCount: triggers.length });
  },

  installDailyScheduledReportTrigger: function() {
    var triggers = ScheduledReportService.getDailyScheduledReportTriggers();
    if (triggers.length > 0) {
      return buildSuccessResponse({ installed: true, created: false, triggerCount: triggers.length });
    }
    ScriptApp.newTrigger('runDailyScheduledReportTrigger').timeBased().everyDays(1).atHour(7).create();
    return buildSuccessResponse({ installed: true, created: true, triggerCount: 1 });
  },

  removeDailyScheduledReportTrigger: function() {
    var triggers = ScheduledReportService.getDailyScheduledReportTriggers();
    triggers.forEach(function(trigger) {
      ScriptApp.deleteTrigger(trigger);
    });
    return buildSuccessResponse({ installed: false, removed: triggers.length, triggerCount: 0 });
  }
};

/**
 * Apps Script Time-Driven Trigger entry point
 */
function runDailyScheduledReportTrigger() {
  ScheduledReportService.sendDailySummaryEmail();
}
