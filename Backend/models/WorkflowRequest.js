const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  stepNumber: Number,
  name: String,
  department: String,
  assignedRole: String,
  type: { type: String, enum: ['AUTOMATED', 'HUMAN_APPROVAL', 'NOTIFICATION', 'EXECUTION'] },
  status: {
    type: String,
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'DELAYED'],
    default: 'PENDING',
  },
  slaHours: Number,
  escalationPath: String,
  startedAt: Date,
  completedAt: Date,
  durationMinutes: Number,
  triggeredByPolicy: String,
  explanation: String,
  actionOutput: String,
});

const workflowRequestSchema = new mongoose.Schema({
  requestId: { type: String, required: true, unique: true },
  rawInput: { type: String, required: true },
  requesterName: { type: String, default: 'Employee' },
  extractedIntent: {
    intentType: String,
    item: String,
    quantity: Number,
    estimatedCost: Number,
    vendorName: String,
    department: String,
    urgency: String,
    justification: String,
  },
  policyEvaluation: {
    passed: Boolean,
    budgetCheck: { available: Number, status: String, note: String },
    vendorCheck: { approved: Boolean, status: String, note: String },
    matchedPolicies: [{ policyCode: String, title: String, reason: String }],
  },
  steps: [stepSchema],
  currentStepIndex: { type: Number, default: 0 },
  overallStatus: {
    type: String,
    enum: ['PROCESSING', 'AWAITING_APPROVAL', 'COMPLETED', 'REJECTED', 'ESCALATED'],
    default: 'PROCESSING',
  },
  createdAt: { type: Date, default: Date.now },
  completedAt: Date,
});

module.exports = mongoose.model('WorkflowRequest', workflowRequestSchema);