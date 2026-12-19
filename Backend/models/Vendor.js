const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  isApproved: { type: Boolean, default: false },
  riskScore: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
});

module.exports = mongoose.model('Vendor', vendorSchema);