const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  allocatedBudget: { type: Number, required: true },
  spentBudget: { type: Number, default: 0 },
  headName: { type: String, required: true },
});

module.exports = mongoose.model('Department', departmentSchema);