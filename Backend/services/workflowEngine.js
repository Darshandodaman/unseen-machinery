const Department = require('../models/Department');
const AuditLog = require('../models/AuditLog');

async function advanceWorkflow(workflow) {
  for (let i = 0; i < workflow.steps.length; i++) {
    const step = workflow.steps[i];
    if (step.status === 'COMPLETED' || step.status === 'REJECTED') continue;

    workflow.currentStepIndex = i;

    if (step.type === 'HUMAN_APPROVAL') {
      step.status = 'IN_PROGRESS';
      if (!step.startedAt) step.startedAt = new Date();
      workflow.overallStatus = 'AWAITING_APPROVAL';
      await AuditLog.create({
        requestId: workflow.requestId,
        actor: 'Workflow Engine',
        action: 'AWAITING_HUMAN_APPROVAL',
        policyCode: step.triggeredByPolicy,
        details: `Paused at "${step.name}". Mock notification sent to ${step.assignedRole} (${step.department}).`,
      });
      await workflow.save();
      return workflow;
    }

    if (step.type === 'EXECUTION') {
      const poNumber = `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      step.startedAt = new Date();
      step.completedAt = new Date();
      step.durationMinutes = 1;
      step.status = 'COMPLETED';
      step.actionOutput = `Mock ERP Purchase Order ${poNumber} generated and sent to ${workflow.extractedIntent.vendorName}.`;

      await Department.findOneAndUpdate(
        { name: workflow.extractedIntent.department },
        { $inc: { spentBudget: workflow.extractedIntent.estimatedCost || 0 } }
      );

      await AuditLog.create({
        requestId: workflow.requestId,
        actor: 'System (Mock ERP)',
        action: 'PO_GENERATED',
        policyCode: step.triggeredByPolicy,
        details: step.actionOutput,
      });
    }
  }

  workflow.overallStatus = 'COMPLETED';
  workflow.completedAt = new Date();
  await workflow.save();
  return workflow;
}

module.exports = { advanceWorkflow };