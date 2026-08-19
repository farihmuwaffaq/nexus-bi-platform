/**
 * NEXUS - Business Intelligence & Decision Platform
 * Query Region Guard Service
 */

var RegionGuard = {
  /**
   * Asserts that a list of models can be queried without cross-region conflicts.
   * Region US and asia-southeast2 (Jakarta) cannot be queried together in real time.
   * 
   * @param {Array<string>} modelIds List of requested models.
   * @throws {string} 'REGION_CONFLICT'
   */
  assertRegionSafe: function(modelIds) {
    if (!modelIds || modelIds.length <= 1) return; // Single model queries are always safe
    
    var regionsFound = [];
    
    for (var i = 0; i < modelIds.length; i++) {
      var model = ModelRegistry.getModel(modelIds[i]);
      if (model && model.region) {
        var r = model.region.toUpperCase().trim();
        if (regionsFound.indexOf(r) === -1) {
          regionsFound.push(r);
        }
      }
    }
    
    // If query spans across multiple regions, block it immediately
    if (regionsFound.length > 1) {
      console.warn('Cross-region join attempt detected: ' + regionsFound.join(' & '));
      throw 'REGION_CONFLICT';
    }
  }
};
