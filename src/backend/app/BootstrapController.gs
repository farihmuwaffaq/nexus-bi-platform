/**
 * NEXUS - Business Intelligence & Decision Platform
 * Backend Bootstrapper and Router Controller
 */

/**
 * Handles HTTP GET requests for the Web App deployment.
 * Serves the SPA frontend index shell.
 * 
 * @param {Object} e Request parameters.
 * @return {HtmlOutput} Rendered web app page.
 */
function doGet(e) {
  var template = HtmlService.createTemplateFromFile('frontend/index');
  
  // Set execution environment constants for the client bootstrap
  template.appName = 'NEXUS';
  template.appVersion = '1.0.0';
  template.appEnv = getAppEnvironment();
  
  var htmlOutput = template.evaluate();
  htmlOutput
    .setTitle('NEXUS â€” BI & Decision Platform')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, shrink-to-fit=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    
  return htmlOutput;
}

/**
 * Evaluates and includes sub-template HTML/JS/CSS files in the index shell.
 * Used for modular file partitioning inside HtmlService.
 * 
 * @param {string} filename File path relative to root src folder (without .html extension).
 * @return {string} Raw HTML content of the target file.
 */
function include(filename) {
  try {
    return HtmlService.createHtmlOutputFromFile(filename).getContent();
  } catch (error) {
    try {
      // Fallback for Windows clasp pushes where path separators are backslashes
      var winFilename = filename.replace(/\//g, '\\');
      return HtmlService.createHtmlOutputFromFile(winFilename).getContent();
    } catch (winError) {
      Logger.log('Error including file: ' + filename + '. ' + winError.toString());
      return '<!-- Error including file "' + filename + '": ' + winError.toString() + ' -->';
    }
  }
}

/**
 * Resolves active application environment based on script properties or defaults.
 * 
 * @return {string} 'DEV' | 'STAGING' | 'PROD'
 */
function getAppEnvironment() {
  try {
    var env = PropertiesService.getScriptProperties().getProperty('APP_ENV');
    return env ? env.toUpperCase() : 'DEV';
  } catch (e) {
    return 'DEV';
  }
}

/**
 * ONE-TIME SETUP: Run this once from the Apps Script editor to connect
 * the config spreadsheet and configure the application environment.
 * 
 * After running, verify in Apps Script > Project Settings > Script Properties.
 */
function setupConfiguration() {
  var props = PropertiesService.getScriptProperties();
  
  // Connect the config spreadsheet
  props.setProperty('CONFIG_SPREADSHEET_ID', 'YOUR_SPREADSHEET_ID');
  
  // Set environment to production
  props.setProperty('APP_ENV', 'PROD');
  
  // Log confirmation
  var allProps = props.getProperties();
  Logger.log('=== NEXUS Configuration Setup Complete ===');
  Logger.log('CONFIG_SPREADSHEET_ID: ' + allProps['CONFIG_SPREADSHEET_ID']);
  Logger.log('APP_ENV: ' + allProps['APP_ENV']);
  Logger.log('NEXUS_EXTRAPOLATION_RULES set: ' + (allProps['NEXUS_EXTRAPOLATION_RULES'] ? 'YES' : 'NO (will read from spreadsheet)'));
  Logger.log('==========================================');
  
  // Verify spreadsheet is accessible
  try {
    var ss = SpreadsheetApp.openById('YOUR_SPREADSHEET_ID');
    Logger.log('Spreadsheet accessible: "' + ss.getName() + '"');
    Logger.log('Available sheets: ' + ss.getSheets().map(function(s) { return s.getName(); }).join(', '));
  } catch (e) {
    Logger.log('ERROR: Cannot access spreadsheet - ' + e.toString());
    Logger.log('Make sure this Apps Script has access to the spreadsheet.');
  }
}
