const express = require('express');
const cors = require('cors');
const marketRoutes = require('./routes/market');
const { WebSocketServer } = require('ws');
const http = require('http');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: 'http://localhost:8080',
  credentials: true }));
app.use(express.json());

app.use('/api/market', marketRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() }); });

const server = http.createServer(app);

const wss = new WebSocketServer({ server, path: '/ws' });

const { getCurrentPricesData } = require('./controllers/marketController');

// websocket connection
wss.on('connection', (ws) => {
  console.log('✅ WebSocket client connected');

  getCurrentPricesData().then(data => {
    ws.send(JSON.stringify({ type: 'prices', data })); });

  // send updates every 30 sec
  const interval = setInterval(async () => {
    try {
      const data = await getCurrentPricesData();
      if (ws.readyState === 1) { 
        ws.send(JSON.stringify({ type: 'prices', data })); }
    } catch (error) {
      console.error('Error sending WebSocket data:', error); }
  }, 30000);

  ws.on('close', () => {
    console.log('❌ WebSocket client disconnected');
    clearInterval(interval); });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clearInterval(interval); });});

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket server running on ws://localhost:${PORT}/ws`); });