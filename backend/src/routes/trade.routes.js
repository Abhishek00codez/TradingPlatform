const express = require('express');
const authMiddleware = require('../middleware/auth');
const { buyStock, sellStock,getPortfolio,getOrders } = require('../controllers/trade.controller');

const router = express.Router();

router.post('/buy', authMiddleware, buyStock);
router.post('/sell', authMiddleware, sellStock);
router.get('/portfolio', authMiddleware, getPortfolio);
router.get('/orders', authMiddleware, getOrders);
module.exports = router;
