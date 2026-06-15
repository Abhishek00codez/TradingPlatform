const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance();

// convert range to start date
function getStartDate(range) {
  const now = new Date()
  switch(range) {
    case '1d':  return new Date(now - 1 * 24 * 60 * 60 * 1000)
    case '1wk': return new Date(now - 7 * 24 * 60 * 60 * 1000)
    case '1mo': return new Date(now - 30 * 24 * 60 * 60 * 1000)
    case '6mo': return new Date(now - 180 * 24 * 60 * 60 * 1000)
    case '1y':  return new Date(now - 365 * 24 * 60 * 60 * 1000)
    default:    return new Date(now - 30 * 24 * 60 * 60 * 1000)
  }
}

exports.getOverview = async (req, res) => {
    try {
        const nifty= await yahooFinance.quote('^NSEI');
        const sensex= await yahooFinance.quote('^BSESN');
        res.json({ nifty:{
            price: nifty.regularMarketPrice,
            change: nifty.regularMarketChange,
            changePercent: nifty.regularMarketChangePercent
        },
             sensex :{
            price: sensex.regularMarketPrice,
            change: sensex.regularMarketChange,
            changePercent: sensex.regularMarketChangePercent
         }  
    });
    } catch (error) {
        console.error('Error fetching market data:', error);
        res.status(500).json({ message: 'Failed to fetch market data' });
    }};

exports.getStock = async (req, res) => {
    try{
        const { symbol } = req.params;
        const stockData = await yahooFinance.quote(symbol);
        if (!stockData) {
            return res.status(404).json({ message: 'Stock not found' });
        }
        res.json({
            symbol: stockData.symbol,
            name: stockData.longName,           // company full name
            price: stockData.regularMarketPrice,
            change: stockData.regularMarketChange,
            changePercent: stockData.regularMarketChangePercent,
            high: stockData.regularMarketDayHigh,
            low: stockData.regularMarketDayLow,
            volume: stockData.regularMarketVolume,
        });
    } catch (error) {
        console.error('Error fetching stock data:', error);
        res.status(500).json({ message: 'Failed to fetch stock data' });
    }
};

exports.getChart = async (req, res) => {
    try {
        const { symbol } = req.params;
        const {interval='1d',range='1mo'} = req.query;
        const chartData = await yahooFinance.chart(symbol, {
            period1: getStartDate(range),
            period2: new Date(),
            interval: interval
        });
        if (!chartData || !chartData.quotes || chartData.quotes.length === 0){
            return res.status(404).json({ message: 'No chart data found for this stock' });
        }
        res.json(chartData.quotes);
    } catch (error) {
        console.error('Error fetching chart data:', error);
        res.status(500).json({ message: 'Failed to fetch chart data' });
    }
};

exports.getSignal = async (req, res) => {
  try {
    const { symbol } = req.params
    const response = await fetch(`http://localhost:8000/signal/${symbol}`)
    const data = await response.json()
    res.json(data)
  } catch (error) {
    console.error('Error fetching signal:', error)
    res.status(500).json({ message: 'Failed to fetch signal' })
  }
}
