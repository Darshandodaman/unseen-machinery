const Vendor = require('../models/Vendor');
const Department = require('../models/Department');

async function evaluateAndBuildWorkflow(extracted) {
  const dept = (await Department.findOne({ name: extracted.department })) || {
    allocatedBudget: 50000,
    spentBudget: 0,
  };
  const remainingBudget = dept.allocatedBudget - dept.spentBudget;
  const vendor = await Vendor.findOne({ name: new RegExp(extracted.vendorName, 'i') });
  const isApprovedVendor = vendor ? vendor.isApproved : false;

  const matchedPolicies = [];
  const steps = [];
  let stepNum = 1;

  // Step 1: Automated AI Intake
  steps.push({
    stepNumber: stepNum++,
    name: 'AI Intent Extraction & Policy Validation',
    department: 'AI Orchestrator',
    assignedRole: 'System',
    type: 'AUTOMATED',
    status: 'COMPLETED',
    slaHours: 1,
    startedAt: new Date(),
    completedAt: new Date(),
    durationMinutes: 1,
    triggeredByPolicy: 'SYS-AUTO-001',
    explanation: `Parsed request for ${extracted.item} ($${extracted.estimatedCost}) from ${extracted.department}.`,
    actionOutput: 'JSON schema validated against Policy Knowledge Base.',
  });

  // Budget Guardrail
  const budgetOk = remainingBudget >= extracted.estimatedCost;
  if (!budgetOk) {
    matchedPolicies.push({
      policyCode: 'POL-BUDG-001',
      title: 'Budget Overrun Escalation',
      reason: `Estimated cost ($${extracted.estimatedCost}) exceeds remaining ${extracted.department} budget ($${remainingBudget}).`,
    });
  }

  // Vendor Approval Check
  if (!isApprovedVendor) {
    matchedPolicies.push({
      policyCode: 'POL-VEND-001',
      title: 'Unapproved Vendor Risk Review',
      reason: `Vendor "${extracted.vendorName}" is not in the pre-approved vendor master list.`,
    });
    steps.push({
      stepNumber: stepNum++,
      name: 'Vendor Security & Compliance Review',
      department: 'Legal & Procurement',
      assignedRole: 'Vendor Risk Analyst',
      type: 'HUMAN_APPROVAL',
      status: 'PENDING',
      slaHours: 48,
      escalationPath: 'VP Procurement',
      triggeredByPolicy: 'POL-VEND-001',
      explanation: `Mandatory human review because "${extracted.vendorName}" is unapproved.`,
    });
  }

  // Approval Tier Rules
  if (extracted.estimatedCost < 5000) {
    matchedPolicies.push({
      policyCode: 'POL-PROC-001',
      title: 'Standard Purchase Approval',
      reason: `Cost ($${extracted.estimatedCost}) is under the $5,000 threshold.`,
    });
    steps.push({
      stepNumber: stepNum++,
      name: 'Department Head Approval',
      department: extracted.department,
      assignedRole: 'Department Head',
      type: 'HUMAN_APPROVAL',
      status: 'PENDING',
      slaHours: 12,
      escalationPath: 'VP Operations',
      triggeredByPolicy: 'POL-PROC-001',
      explanation: 'Financial commitment under $5,000 requires Department Head sign-off.',
    });
  } else {
    matchedPolicies.push({
      policyCode: 'POL-PROC-002',
      title: 'High-Value Purchase Dual Approval',
      reason: `Cost ($${extracted.estimatedCost}) meets/exceeds $5,000 threshold.`,
    });
    steps.push({
      stepNumber: stepNum++,
      name: 'Department Head Approval',
      department: extracted.department,
      assignedRole: 'Department Head',
      type: 'HUMAN_APPROVAL',
      status: 'PENDING',
      slaHours: 12,
      escalationPath: 'VP Operations',
      triggeredByPolicy: 'POL-PROC-002',
      explanation: 'First tier sign-off for high-value procurement.',
    });
    steps.push({
      stepNumber: stepNum++,
      name: 'Finance Director Authorisation',
      department: 'Finance',
      assignedRole: 'Finance Director',
      type: 'HUMAN_APPROVAL',
      status: 'PENDING',
      slaHours: 24,
      escalationPath: 'CFO',
      triggeredByPolicy: 'POL-PROC-002',
      explanation: 'Financial commitments >= $5,000 require explicit human authorisation from Finance.',
    });
  }

  // Final Automated Execution Step
  steps.push({
    stepNumber: stepNum++,
    name: 'Generate Purchase Order & Notify Vendor',
    department: 'Procurement Ops',
    assignedRole: 'System (Mock ERP)',
    type: 'EXECUTION',
    status: 'PENDING',
    slaHours: 2,
    triggeredByPolicy: 'SYS-EXEC-001',
    explanation: 'Automatically triggered once all human approvals are granted.',
  });

  return {
    policyEvaluation: {
      passed: budgetOk,
      budgetCheck: {
        available: remainingBudget,
        status: budgetOk ? 'WITHIN_BUDGET' : 'OVER_BUDGET',
        note: `Remaining: $${remainingBudget}`,
      },
      vendorCheck: {
        approved: isApprovedVendor,
        status: isApprovedVendor ? 'APPROVED' : 'UNAPPROVED',
        note: isApprovedVendor ? 'Trusted Vendor' : 'Requires Risk Review',
      },
      matchedPolicies,
    },
    steps,
  };
}

module.exports = { evaluateAndBuildWorkflow };