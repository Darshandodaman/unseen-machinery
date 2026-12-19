const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  requestId: { type: String, required: true },
  actor: { type: String, required: true },
  action: { type: String, required: true },
  policyCode: { type: String, default: 'SYS-AUTO-001' },
  details: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('AuditLog', auditLogSchema);