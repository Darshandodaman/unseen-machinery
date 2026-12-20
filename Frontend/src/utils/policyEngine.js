export const HOSPITAL_POLICIES = [
  {
    id: "MED-SLA-01",
    name: "Critical Equipment & Ventilator Policy",
    keywords: ["ventilator", "oxygen", "defibrillator", "icu", "monitor", "scanner", "ct", "mri"],
    intent: "Emergency Equipment Dispatch",
    department: "ICU & Biomedical Engineering",
    approver: "On-Duty Critical Care Doctor",
    slaMinutes: 15,
    escalation: "Department Head → Partner Hospital Transfer (/partners)",
    priority: "Critical",
  },
  {
    id: "MED-PHARM-02",
    name: "Life-Saving Drug & Stock Policy",
    keywords: ["epinephrine", "adrenaline", "insulin", "heparin", "medicine", "drug", "stock", "expiry", "pharmacy"],
    intent: "Pharmacy & Stock Procurement",
    department: "Central Pharmacy & Procurement",
    approver: "Chief Pharmacist / Admin",
    slaMinutes: 20,
    escalation: "Auto-Generate PO (/detection) → Approved Vendor Dispatch",
    priority: "High",
  },
  {
    id: "MED-BLOOD-03",
    name: "Blood Bank Reserve Policy",
    keywords: ["blood", "o-", "o−", "ab-", "ab−", "plasma", "platelet", "transfusion"],
    intent: "Emergency Blood Bank Dispatch",
    department: "Transfusion Medicine / Blood Bank",
    approver: "Blood Bank Officer & Duty Doctor",
    slaMinutes: 10,
    escalation: "Regional Partner Hospital Alert (/partners)",
    priority: "Critical",
  },
  {
    id: "MED-LAB-04",
    name: "Urgent Diagnostic & Lab Report Policy",
    keywords: ["lab", "report", "scan", "blood test", "ecg", "troponin", "x-ray", "biopsy"],
    intent: "Diagnostic Report Turnaround",
    department: "Radiology & Pathology Lab",
    approver: "Senior Lab Specialist",
    slaMinutes: 20,
    escalation: "Duty Doctor Callback → Shift Handover Flag (/handover)",
    priority: "High",
  },
];

export const analyzeRequestIntent = (rawText = "") => {
  const lower = rawText.toLowerCase();

  const matched =
    HOSPITAL_POLICIES.find((policy) =>
      policy.keywords.some((kw) => lower.includes(kw))
    ) || {
      id: "MED-GEN-05",
      name: "Standard Clinical Operations Policy",
      intent: "General Operational Request",
      department: "Hospital Operations Desk",
      approver: "Hospital Admin",
      slaMinutes: 30,
      escalation: "Admin Queue → Next Shift Lead (/handover)",
      priority: "Medium",
    };

  const isUrgent =
    lower.includes("urgent") ||
    lower.includes("critical") ||
    lower.includes("immediately") ||
    lower.includes("emergency") ||
    lower.includes("failed");

  return {
    policyId: matched.id,
    policyName: matched.name,
    intent: matched.intent,
    department: matched.department,
    approver: matched.approver,
    slaMinutes: matched.slaMinutes,
    escalation: matched.escalation,
    priority: isUrgent ? "Critical" : matched.priority,
    humanApprovalRequired: true,
    reason: `Matched policy ${matched.id} (${matched.name}) based on request keywords and operational urgency.`,
  };
};