const express = require('express');
const router = express.Router();
const { submitDecision } = require('../controllers/approvalController');

router.post('/:requestId/decision', submitDecision);

module.exports = router;