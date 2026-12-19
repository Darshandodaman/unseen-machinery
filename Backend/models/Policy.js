const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  policyCode: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  category: { type: String, enum: ['BUDGET', 'VENDOR', 'SECURITY', 'APPROVAL'], required: true },
  description: { type: String, required: true },
  rule: {
    minAmount: { type: Number, default: 0 },
    maxAmount: { type: Number, default: 999999999 },
    requiresApprovedVendor: { type: Boolean, default: false },
    requiredApproverRole: { type: String, required: true },
    slaHours: { type: Number, default: 24 },
    escalationRole: { type: String, default: 'VP Operations' },
  },
});

module.exports = mongoose.model('Policy', policySchema);