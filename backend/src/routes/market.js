const express = require('express');
const router = express.Router();
const marketController = require('../controllers/marketController');

router.get('/prices', marketController.getCurrentPrices);
router.get('/history/:symbol', marketController.getHistoryData);
router.get('/health', marketController.healthCheck);

module.exports = router;