const express = require('express');
const router = express.Router();
const Policy = require('../models/Policy');

router.get('/', async (req, res) => {
  try {
    const policies = await Policy.find({});
    res.json(policies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;