const WorkflowRequest = require('../models/WorkflowRequest');
const AuditLog = require('../models/AuditLog');
const { advanceWorkflow } = require('../services/workflowEngine');

exports.submitDecision = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { stepNumber, decision, approverName, comment } = req.body;

    const workflow = await WorkflowRequest.findOne({ requestId });
    if (!workflow) {
      return res.status(404).json({ message: 'Workflow not found' });
    }

    const step = workflow.steps.find((s) => s.stepNumber === Number(stepNumber));
    if (!step) {
      return res.status(404).json({ message: 'Step not found' });
    }

    const now = new Date();
    const start = step.startedAt ? new Date(step.startedAt) : now;
    const durationMinutes = Math.max(1, Math.round((now - start) / 60000));

    step.completedAt = now;
    step.durationMinutes = durationMinutes;

    if (decision === 'REJECTED') {
      step.status = 'REJECTED';
      step.actionOutput = `Rejected by ${approverName || 'Approver'}: ${comment || 'No reason provided'}`;
      workflow.overallStatus = 'REJECTED';
      await workflow.save();

      await AuditLog.create({
        requestId,
        actor: approverName || 'Approver',
        action: 'STEP_REJECTED',
        policyCode: step.triggeredByPolicy,
        details: step.actionOutput,
      });

      return res.json(workflow);
    }

    step.status = 'COMPLETED';
    step.actionOutput = `Approved by ${approverName || 'Approver'}${comment ? ` — "${comment}"` : ''}`;

    await AuditLog.create({
      requestId,
      actor: approverName || 'Approver',
      action: 'STEP_APPROVED',
      policyCode: step.triggeredByPolicy,
      details: step.actionOutput,
    });

    const updated = await advanceWorkflow(workflow);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};