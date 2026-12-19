require('dotenv').config();
const mongoose = require('mongoose');
const Policy = require('../models/Policy');
const Vendor = require('../models/Vendor');
const Department = require('../models/Department');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Policy.deleteMany({});
    await Vendor.deleteMany({});
    await Department.deleteMany({});

    await Department.insertMany([
      { name: 'Engineering', allocatedBudget: 50000, spentBudget: 32000, headName: 'Priya Nair' },
      { name: 'Marketing', allocatedBudget: 20000, spentBudget: 18500, headName: 'Rohan Mehta' },
      { name: 'Operations', allocatedBudget: 30000, spentBudget: 10000, headName: 'Anita Verma' },
    ]);

    await Vendor.insertMany([
      { name: 'Dell Enterprise', category: 'Hardware', isApproved: true, riskScore: 'LOW' },
      { name: 'AWS', category: 'Cloud', isApproved: true, riskScore: 'LOW' },
      { name: 'Figma', category: 'Software', isApproved: true, riskScore: 'LOW' },
      { name: 'QuickTech Supplies', category: 'Hardware', isApproved: false, riskScore: 'HIGH' },
    ]);

    await Policy.insertMany([
      {
        policyCode: 'POL-PROC-001',
        title: 'Standard Purchase Approval',
        category: 'APPROVAL',
        description: 'Purchases under $5,000 require Department Head approval.',
        rule: { minAmount: 0, maxAmount: 4999, requiredApproverRole: 'Department Head', slaHours: 12, escalationRole: 'VP Operations' },
      },
      {
        policyCode: 'POL-PROC-002',
        title: 'High-Value Purchase Dual Approval',
        category: 'APPROVAL',
        description: 'Purchases of $5,000 or more require both Department Head and Finance Director approval.',
        rule: { minAmount: 5000, maxAmount: 999999999, requiredApproverRole: 'Finance Director', slaHours: 24, escalationRole: 'CFO' },
      },
      {
        policyCode: 'POL-VEND-001',
        title: 'Unapproved Vendor Risk Review',
        category: 'VENDOR',
        description: 'Any request involving an unapproved vendor requires Legal/Procurement risk review before PO creation.',
        rule: { requiresApprovedVendor: true, requiredApproverRole: 'Vendor Risk Analyst', slaHours: 48, escalationRole: 'VP Procurement' },
      },
      {
        policyCode: 'POL-BUDG-001',
        title: 'Budget Overrun Escalation',
        category: 'BUDGET',
        description: 'Requests exceeding remaining department budget must be flagged for CFO escalation.',
        rule: { requiredApproverRole: 'CFO', slaHours: 24, escalationRole: 'CFO' },
      },
    ]);

    console.log('Seed data inserted successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed Error:', err.message);
    process.exit(1);
  }
};

seedData();