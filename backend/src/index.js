require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const marketRoutes = require('./routes/market.routes');
const tradeRoutes = require('./routes/trade.routes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the Trading Platform API' });   
});
app.use('/api/auth', authRoutes);
app.use('/api/market',marketRoutes);
app.use('/api/trade', tradeRoutes);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});