/** User-scoped Explore saved queries. */
var SavedQueriesService = {
  propertyKey: 'NEXUS_SAVED_QUERIES_V1',
  maxRecords: 50,

  readAll: function() {
    var raw = PropertiesService.getUserProperties().getProperty(SavedQueriesService.propertyKey);
    if (!raw) return [];
    try { return JSON.parse(raw) || []; } catch (err) { return []; }
  },

  writeAll: function(records) {
    PropertiesService.getUserProperties().setProperty(
      SavedQueriesService.propertyKey,
      JSON.stringify(records.slice(0, SavedQueriesService.maxRecords))
    );
  },

  list: function() {
    PermissionService.assertPermission('analysis.view');
    return SavedQueriesService.readAll().map(function(record) {
      return { id: record.id, name: record.name, updatedAt: record.updatedAt };
    });
  },

  get: function(payload) {
    PermissionService.assertPermission('analysis.view');
    var id = payload && String(payload.queryId || '');
    var record = SavedQueriesService.readAll().filter(function(item) { return item.id === id; })[0];
    if (!record) throw 'SAVED_QUERY_NOT_FOUND';
    return record;
  },

  save: function(payload) {
    PermissionService.assertPermission('analysis.create');
    var name = payload && typeof payload.name === 'string' ? payload.name.trim().slice(0, 100) : '';
    if (!name || !payload.query || typeof payload.query !== 'object') throw 'INVALID_SAVED_QUERY';
    var id = payload.queryId ? String(payload.queryId) : Utilities.getUuid();
    var records = SavedQueriesService.readAll().filter(function(item) { return item.id !== id; });
    var record = { id: id, name: name, query: payload.query, updatedAt: new Date().toISOString() };
    records.unshift(record);
    SavedQueriesService.writeAll(records);
    return record;
  },

  delete: function(payload) {
    PermissionService.assertPermission('analysis.create');
    var id = payload && String(payload.queryId || '');
    var records = SavedQueriesService.readAll();
    var retained = records.filter(function(item) { return item.id !== id; });
    SavedQueriesService.writeAll(retained);
    return { deleted: retained.length !== records.length };
  }
};
