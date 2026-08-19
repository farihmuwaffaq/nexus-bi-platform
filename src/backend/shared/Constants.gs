/**
 * NEXUS - Business Intelligence & Decision Platform
 * Global Application Constants
 */

var CONSTANTS = {
  APP_NAME: 'NEXUS',
  BIGQUERY_PROJECT: 'your-gcp-project-id',
  DEFAULT_REGION: 'US',
  
  // Script properties key mapping
  SCRIPT_PROP_CONFIG_SS: 'CONFIG_SPREADSHEET_ID',
  SCRIPT_PROP_ENV: 'APP_ENV',
  
  // Standard Error Envelopes mapping
  ERRORS: {
    AUTH_REQUIRED: { code: 'AUTH_REQUIRED', message: 'You must authenticate with a verified Google account.' },
    AUTH_IDENTITY_UNAVAILABLE: { code: 'AUTH_IDENTITY_UNAVAILABLE', message: 'Google identity verification failed.' },
    USER_NOT_REGISTERED: { code: 'USER_NOT_REGISTERED', message: 'Your Google identity is not registered in the user registry.' },
    USER_SUSPENDED: { code: 'USER_SUSPENDED', message: 'Your user profile has been suspended.' },
    PERMISSION_DENIED: { code: 'PERMISSION_DENIED', message: 'You do not have permission to execute this action.' },
    VALIDATION_ERROR: { code: 'VALIDATION_ERROR', message: 'The request payload is invalid.' },
    SCOPE_DENIED: { code: 'SCOPE_DENIED', message: 'You do not have access to the requested data scope.' },
    MODEL_NOT_FOUND: { code: 'MODEL_NOT_FOUND', message: 'The requested semantic data model was not found.' },
    FIELD_NOT_ALLOWED: { code: 'FIELD_NOT_ALLOWED', message: 'The request contains dimensions or metrics not allowed in this model.' },
    REGION_CONFLICT: { code: 'REGION_CONFLICT', message: 'These sources are stored in different BigQuery regions and cannot be queried together in real time.' },
    INTERNAL_ERROR: { code: 'INTERNAL_ERROR', message: 'An internal server error occurred.' }
  }
};

/**
 * Standard utility to build a success API response envelope.
 * 
 * @param {*} data Data payload to return.
 * @return {Object} Consistent success response structure.
 */
function buildSuccessResponse(data) {
  return {
    ok: true,
    data: data,
    meta: {
      requestId: 'req_' + Utilities.getUuid().substring(0, 8),
      serverTime: new Date().toISOString()
    },
    error: null
  };
}

/**
 * Standard utility to build an error API response envelope.
 * 
 * @param {Object} errorObj Member of CONSTANTS.ERRORS.
 * @param {string} [customMessage] Override error explanation.
 * @return {Object} Consistent error response structure.
 */
function buildErrorResponse(errorObj, customMessage) {
  return {
    ok: false,
    data: null,
    meta: {
      requestId: 'req_' + Utilities.getUuid().substring(0, 8),
      serverTime: new Date().toISOString()
    },
    error: {
      code: errorObj.code,
      message: customMessage || errorObj.message
    }
  };
}
