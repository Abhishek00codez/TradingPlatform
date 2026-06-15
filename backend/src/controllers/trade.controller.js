const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance();
const prisma=require('../lib/prisma')

exports.buyStock = async (req, res) => {
    try {
        const { symbol, quantity } = req.body;
        const userId = req.user.userId; // assuming user ID is available in the request (after authentication)
            const stockData = await yahooFinance.quote(symbol);
            if(!stockData) {
                return res.status(404).json({ message: 'Stock not found' });
            }
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            const userBalance = user.balance;
            const totalCost = stockData.regularMarketPrice * quantity;
            if (totalCost > userBalance) { // example limit
                return res.status(400).json({ message: 'Insufficient funds to complete purchase' });
            }
            await prisma.order.create({
                data: {
                    userId,
                    symbol,
                    quantity,
                    price: stockData.regularMarketPrice,
                    type: 'BUY',
                    status: 'Executed'
                }           })
            await prisma.user.update({
                where: { id: userId },
                data: { balance: userBalance - totalCost }
            })
            const existing = await prisma.portfolio.findFirst({
                where: { userId, symbol }
            })
            await prisma.$transaction([
                prisma.order.create({
                    data: { userId, symbol, quantity, price: stockData.regularMarketPrice, type: 'BUY', status: 'Executed' }
                }),
                prisma.user.update({
                    where: { id: userId },
                    data: { balance: userBalance - totalCost }
                }),
                existing
                    ? prisma.portfolio.update({
                        where: { id: existing.id },
                        data: {
                        quantity: existing.quantity + quantity,
                        avgPrice: (existing.avgPrice * existing.quantity + totalCost) / (existing.quantity + quantity)
                        }
                    })
                    : prisma.portfolio.create({
                        data: { userId, symbol, quantity, avgPrice: stockData.regularMarketPrice }
                    })
            ])
        res.json({ message: `Bought ${quantity} shares of ${symbol}` });
    } catch (error) {
        console.error('Error processing buy order:', error);
        res.status(500).json({ message: 'Failed to process buy order' });
    }   
};

exports.sellStock = async (req, res) => {
    try {
        const { symbol, quantity } = req.body;
        const userId = req.user.userId; // assuming user ID is available in the request (after authentication)
            const stockData = await yahooFinance.quote(symbol);
            if(!stockData) {
                return res.status(404).json({ message: 'Stock not found' });
            }
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            const existing = await prisma.portfolio.findFirst({
                where: { userId, symbol }
            });
            if (!existing) {
                return res.status(404).json({ message: 'Stock not found in portfolio' });
            }
            if (quantity > existing.quantity) {
                return res.status(400).json({ message: 'Not enough shares to sell' });
            }
            const totalProceeds = stockData.regularMarketPrice * quantity;
            await prisma.$transaction([
            prisma.order.create({
                data: {
                userId, symbol, quantity,
                price: stockData.regularMarketPrice,
                type: 'SELL',
                status: 'Executed'
                }
            }),
            prisma.user.update({
                where: { id: userId },
                data: { balance: user.balance + totalProceeds }
            }),
            quantity === existing.quantity
                ? prisma.portfolio.delete({ where: { id: existing.id } })
                : prisma.portfolio.update({
                    where: { id: existing.id },
                    data: { quantity: existing.quantity - quantity }
                })
            ])
        res.json({ message: `Sold ${quantity} shares of ${symbol}` });
    } catch (error) {
        console.error('Error processing sell order:', error);
        res.status(500).json({ message: 'Failed to process sell order' });
    }   
};

exports.getPortfolio = async (req, res) => {
    try {
        const userId = req.user.userId;
        const portfolio = await prisma.portfolio.findMany({
            where: { userId }
        });
        res.json(portfolio);
    } catch (error) {
        console.error('Error fetching portfolio:', error);
        res.status(500).json({ message: 'Failed to fetch portfolio' });
    }
};

exports.getOrders = async (req, res) => {   
    try {
        const userId = req.user.userId;
        const orders = await prisma.order.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Failed to fetch orders' });
    }   
};