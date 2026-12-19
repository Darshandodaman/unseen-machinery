const WorkflowRequest = require('../models/WorkflowRequest');

async function getBottleneckAnalytics() {
  const requests = await WorkflowRequest.find({});
  const stepStats = {};

  for (const req of requests) {
    for (const step of req.steps) {
      if (!stepStats[step.name]) {
        stepStats[step.name] = {
          name: step.name,
          slaMinutes: (step.slaHours || 24) * 60,
          totalMinutes: 0,
          count: 0,
          delayedCount: 0,
        };
      }
      if (step.durationMinutes) {
        stepStats[step.name].totalMinutes += step.durationMinutes;
        stepStats[step.name].count += 1;
        if (step.durationMinutes > stepStats[step.name].slaMinutes) {
          stepStats[step.name].delayedCount += 1;
        }
      }
    }
  }

  const chartData = Object.values(stepStats).map((s) => ({
    step: s.name,
    avgMinutes: s.count ? Math.round(s.totalMinutes / s.count) : 0,
    slaMinutes: s.slaMinutes,
    delayedCount: s.delayedCount,
  }));

  let bottleneck = null;
  if (chartData.length > 0) {
    bottleneck = chartData.reduce((prev, curr) =>
      curr.avgMinutes > prev.avgMinutes ? curr : prev
    );
  }

  return {
    totalRequests: requests.length,
    completedRequests: requests.filter((r) => r.overallStatus === 'COMPLETED').length,
    pendingApproval: requests.filter((r) => r.overallStatus === 'AWAITING_APPROVAL').length,
    chartData,
    bottleneck: bottleneck
      ? {
          step: bottleneck.step,
          avgMinutes: bottleneck.avgMinutes,
          suggestion:
            bottleneck.step.includes('Vendor')
              ? 'Pre-approve recurring vendors in the Vendor Master list to eliminate manual risk review delays.'
              : 'Automate reminders and escalate approvals earlier when SLA reaches 75%.',
        }
      : null,
  };
}

module.exports = { getBottleneckAnalytics };