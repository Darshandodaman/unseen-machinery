const WorkflowRequest = require('../models/WorkflowRequest');
const AuditLog = require('../models/AuditLog');
const { extractProcurementIntent } = require('../services/aiService');
const { evaluateAndBuildWorkflow } = require('../services/policyEngine');
const { advanceWorkflow } = require('../services/workflowEngine');

exports.createRequest = async (req, res) => {
  try {
    const { rawInput, requesterName } = req.body;
    if (!rawInput) {
      return res.status(400).json({ message: 'Request text is required' });
    }

    const requestId = `REQ-${Date.now().toString().slice(-6)}`;
    const extractedIntent = await extractProcurementIntent(rawInput);
    const { policyEvaluation, steps } = await evaluateAndBuildWorkflow(extractedIntent);

    const workflow = new WorkflowRequest({
      requestId,
      rawInput,
      requesterName: requesterName || (req.user ? req.user.name : 'Employee'),
      extractedIntent,
      policyEvaluation,
      steps,
      overallStatus: 'PROCESSING',
    });

    await workflow.save();

    await AuditLog.create({
      requestId,
      actor: 'AI Orchestrator',
      action: 'WORKFLOW_CREATED',
      policyCode: 'SYS-AUTO-001',
      details: `Extracted intent for ${extractedIntent.vendorName} ($${extractedIntent.estimatedCost}). Matched ${policyEvaluation.matchedPolicies.length} policy rule(s).`,
    });

    const updatedWorkflow = await advanceWorkflow(workflow);
    res.status(201).json(updatedWorkflow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const requests = await WorkflowRequest.find({}).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRequestById = async (req, res) => {
  try {
    const workflow = await WorkflowRequest.findOne({ requestId: req.params.id });
    if (!workflow) {
      return res.status(404).json({ message: 'Workflow request not found' });
    }
    const auditLogs = await AuditLog.find({ requestId: req.params.id }).sort({ timestamp: 1 });
    res.json({ workflow, auditLogs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};