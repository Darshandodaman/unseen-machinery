const express = require('express');
const router = express.Router();
const { getBottlenecks } = require('../controllers/analyticsController');

router.get('/bottlenecks', getBottlenecks);

module.exports = router;