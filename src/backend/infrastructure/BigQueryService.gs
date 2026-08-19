/**
 * NEXUS - Business Intelligence & Decision Platform
 * BigQuery Database Connector Service
 */

var BigQueryService = {
  /**
   * Runs a SQL query on BigQuery.
   * Leverages Advanced BigQuery service and maps schema columns.
   * 
   * @param {string} sql Compiled standard SQL query.
   * @param {string} projectId BigQuery billing project.
   * @return {Array<Object>} Extracted rows mapping column keys to values.
   */
  query: function(sql, projectId, queryParameters) {
    var targetProject = projectId || CONSTANTS.BIGQUERY_PROJECT;
    
    var request = {
      query: sql,
      useLegacySql: false,
      timeoutMs: 30000 // 30s timeout guard
    };
    
    // Support parameterized queries to prevent SQL injection
    if (queryParameters && queryParameters.length > 0) {
      request.queryParameters = queryParameters;
    }
    
    var queryResults;
    try {
      queryResults = BigQuery.Jobs.query(request, targetProject);
    } catch (e) {
      throw new Error('BigQuery Query Error: ' + (e.message || e));
    }
    
    var jobId = queryResults.jobReference.jobId;
    var jobProject = queryResults.jobReference.projectId || targetProject;
    
    // Wait for job completion if running async
    while (!queryResults.jobComplete) {
      Utilities.sleep(500);
      queryResults = BigQuery.Jobs.getQueryResults(jobProject, jobId);
    }
    
    if (queryResults.errors && queryResults.errors.length > 0) {
      throw 'BigQuery Error: ' + queryResults.errors[0].message;
    }
    
    var rows = [];
    if (queryResults.rows && queryResults.schema) {
      rows = this.parseSchemaRows(queryResults.rows, queryResults.schema);
    }
    
    return rows;
  },

  /**
   * Helper to map raw BigQuery field arrays to clean JSON record arrays.
   */
  parseSchemaRows: function(rawRows, schema) {
    var fields = schema.fields;
    var records = [];
    
    for (var r = 0; r < rawRows.length; r++) {
      var row = rawRows[r];
      var record = {};
      
      for (var f = 0; f < fields.length; f++) {
        var field = fields[f];
        var cell = row.f[f];
        var val = cell.v;
        
        // Cast values to native types
        if (val !== null && val !== undefined) {
          var type = field.type;
          if (type === 'INTEGER' || type === 'INT64') {
            val = parseInt(val, 10);
          } else if (type === 'FLOAT' || type === 'FLOAT64' || type === 'NUMERIC') {
            val = parseFloat(val);
          } else if (type === 'BOOLEAN' || type === 'BOOL') {
            val = (val === 'true' || val === true);
          }
        }
        
        record[field.name] = val;
      }
      
      records.push(record);
    }
    
    return records;
  }
};
