const express = require('express');
const { getOverview,getStock,getChart,getSignal } = require('../controllers/market.controller');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/overview', getOverview);
router.get('/stocks/:symbol', getStock);
router.get('/stocks/:symbol/chart', getChart);
router.get('/signal/:symbol', getSignal);
router.get('/signal/:symbol', authMiddleware, getSignal);
module.exports = router;