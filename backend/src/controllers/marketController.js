const axios = require('axios');

let priceCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 25000;

const getCurrentPrices = async (req, res) => {
try {
const now = Date.now();

if (priceCache && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
return res.json(priceCache);}

const cryptoSymbols = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'];

const cryptoRequests = cryptoSymbols.map(symbol =>
axios.get(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`, {
timeout: 5000}));
const eurusdRequest = axios.get('https://api.binance.com/api/v3/ticker/24hr?symbol=EURUSDT', {
timeout: 5000});
const spxRequest = axios.get('https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC', {
timeout: 5000});
const goldRequest = axios.get('https://query1.finance.yahoo.com/v8/finance/chart/GC%3DF', {
timeout: 5000});

const [cryptoResponses, eurusdResponse, spxResponse, goldResponse] = await Promise.all([
Promise.all(cryptoRequests),
eurusdRequest,
spxRequest,
goldRequest]);

const eurusdPrice = parseFloat(eurusdResponse.data.lastPrice);
const eurusdChange = parseFloat(eurusdResponse.data.priceChangePercent);
const spxMeta = spxResponse.data.chart.result[0].meta;
const spxPrice = spxMeta.regularMarketPrice;
const spxChange = ((spxPrice - spxMeta.previousClose) / spxMeta.previousClose) * 100;

const goldMeta = goldResponse.data.chart.result[0].meta;
const goldPrice = goldMeta.regularMarketPrice;
const goldChange = ((goldPrice - goldMeta.previousClose) / goldMeta.previousClose) * 100;

const allData = {
        BTC: {
symbol: 'BTC',
name: 'Bitcoin',
price: parseFloat(cryptoResponses[0].data.lastPrice),
change24h: parseFloat(cryptoResponses[0].data.priceChangePercent),
type: 'crypto'},
        ETH: {
symbol: 'ETH',
name: 'Ethereum',
price: parseFloat(cryptoResponses[1].data.lastPrice),
change24h: parseFloat(cryptoResponses[1].data.priceChangePercent),
type: 'crypto'},
        SOL: {
symbol: 'SOL',
name: 'Solana',
price: parseFloat(cryptoResponses[2].data.lastPrice),
change24h: parseFloat(cryptoResponses[2].data.priceChangePercent),
type: 'crypto'},
        BNB: {
symbol: 'BNB',
name: 'Binance Coin',
price: parseFloat(cryptoResponses[3].data.lastPrice),
change24h: parseFloat(cryptoResponses[3].data.priceChangePercent),
type: 'crypto'},
        XRP: {
symbol: 'XRP',
name: 'Ripple',
price: parseFloat(cryptoResponses[4].data.lastPrice),
change24h: parseFloat(cryptoResponses[4].data.priceChangePercent),
type: 'crypto'},
        'S&P 500': {
symbol: 'S&P 500',
name: 'S&P 500',
price: spxPrice,
change24h: spxChange,
type: 'index'},
            'GOLD': {
symbol: 'GOLD',
name: 'Gold',
price: goldPrice,
change24h: goldChange,
type: 'commodity'},
            'EUR/USD': {
symbol: 'EUR/USD',
name: 'Euro/Dollar',
price: eurusdPrice,
change24h: eurusdChange,
type: 'forex'}};
priceCache = allData;
cacheTimestamp = now;

        console.log(`✅ EUR/USD: $${eurusdPrice.toFixed(4)}, S&P: $${spxPrice.toFixed(2)}, Gold: $${goldPrice.toFixed(2)}`);
res.json(allData);

} catch (error) {
console.error('❌ Error:', error.message);

if (priceCache) {
return res.json(priceCache);}
res.status(500).json({ error: 'Failed to fetch market data' });}
};

const getHistoryData = async (req, res) => {
try {
const { symbol } = req.params;
const symbolUpper = symbol.toUpperCase();

const binanceMap = {
'BTC': 'BTCUSDT',
'ETH': 'ETHUSDT',
'SOL': 'SOLUSDT',
'BNB': 'BNBUSDT',
'XRP': 'XRPUSDT'};

const binanceSymbol = binanceMap[symbolUpper];

if (!binanceSymbol) {
return res.status(400).json({ error: 'Chart not available for this asset' });}

const response = await axios.get(
`https://api.binance.com/api/v3/klines?symbol=${binanceSymbol}&interval=15m&limit=96`,
{ timeout: 10000 });

const formattedData = response.data.map(candle => ({
timestamp: candle[0],
price: parseFloat(candle[4]),
time: new Date(candle[0]).toLocaleTimeString('en-US', { 
hour: '2-digit', 
minute: '2-digit'})}));

console.log(`✅ Chart for ${symbolUpper}: ${formattedData.length} points`);
res.json({ symbol: symbolUpper, data: formattedData });

} catch (error) {
console.error(`❌ Error fetching ${req.params.symbol} history:`, error.message);
res.status(500).json({ error: 'Failed to fetch chart data' });}
};

const healthCheck = (req, res) => {
res.json({ 
status: 'ok',
service: 'Market Data API',
timestamp: new Date().toISOString()});
};

// websocket data
const getCurrentPricesData = async () => {
try {
const now = Date.now();
if (priceCache && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
return priceCache;}

const cryptoSymbols = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'];

const cryptoRequests = cryptoSymbols.map(symbol =>
axios.get(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`, {
timeout: 5000}));

const eurusdRequest = axios.get('https://api.binance.com/api/v3/ticker/24hr?symbol=EURUSDT', {
timeout: 5000});
const spxRequest = axios.get('https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC', {
timeout: 5000});

const goldRequest = axios.get('https://query1.finance.yahoo.com/v8/finance/chart/GC%3DF', {
timeout: 5000});

const [cryptoResponses, eurusdResponse, spxResponse, goldResponse] = await Promise.all([
Promise.all(cryptoRequests),
eurusdRequest,
spxRequest,
goldRequest]);

const eurusdPrice = parseFloat(eurusdResponse.data.lastPrice);
const eurusdChange = parseFloat(eurusdResponse.data.priceChangePercent);

const spxMeta = spxResponse.data.chart.result[0].meta;
const spxPrice = spxMeta.regularMarketPrice;
const spxChange = ((spxPrice - spxMeta.previousClose) / spxMeta.previousClose) * 100;

const goldMeta = goldResponse.data.chart.result[0].meta;
const goldPrice = goldMeta.regularMarketPrice;
const goldChange = ((goldPrice - goldMeta.previousClose) / goldMeta.previousClose) * 100;

const allData = {
BTC: {
symbol: 'BTC',
name: 'Bitcoin',
price: parseFloat(cryptoResponses[0].data.lastPrice),
change24h: parseFloat(cryptoResponses[0].data.priceChangePercent),
type: 'crypto'},
ETH: {
symbol: 'ETH',
name: 'Ethereum',
price: parseFloat(cryptoResponses[1].data.lastPrice),
change24h: parseFloat(cryptoResponses[1].data.priceChangePercent),
type: 'crypto'},
SOL: {
symbol: 'SOL',
name: 'Solana',
price: parseFloat(cryptoResponses[2].data.lastPrice),
change24h: parseFloat(cryptoResponses[2].data.priceChangePercent),
type: 'crypto'},
BNB: {
symbol: 'BNB',
name: 'Binance Coin',
price: parseFloat(cryptoResponses[3].data.lastPrice),
change24h: parseFloat(cryptoResponses[3].data.priceChangePercent),
type: 'crypto'},
XRP: {
symbol: 'XRP',
name: 'Ripple',
price: parseFloat(cryptoResponses[4].data.lastPrice),
change24h: parseFloat(cryptoResponses[4].data.priceChangePercent),
type: 'crypto'},
'S&P 500': {
symbol: 'S&P 500',
name: 'S&P 500',
price: spxPrice,
change24h: spxChange,
type: 'index'},
'GOLD': {
symbol: 'GOLD',
name: 'Gold',
price: goldPrice,
change24h: goldChange,
type: 'commodity'},
'EUR/USD': {
symbol: 'EUR/USD',
name: 'Euro/Dollar',
price: eurusdPrice,
change24h: eurusdChange,
type: 'forex'}};

priceCache = allData;
cacheTimestamp = now;

console.log(`✅ Fetched via WebSocket - EUR/USD: $${eurusdPrice.toFixed(4)}, S&P: $${spxPrice.toFixed(2)}, Gold: $${goldPrice.toFixed(2)}`);
return allData;
} catch (error) {
console.error('Error fetching prices for WebSocket:', error.message);
return priceCache || {};}
};

module.exports = {
getCurrentPrices,
getHistoryData,
healthCheck,
getCurrentPricesData};