const express = require('express');
const router = express.Router();
const { createRequest, getAllRequests, getRequestById } = require('../controllers/requestController');

router.post('/', createRequest);
router.get('/', getAllRequests);
router.get('/:id', getRequestById);

module.exports = router;