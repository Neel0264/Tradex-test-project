const WebSocket = require('ws');
const axios = require('axios');

class MarketWebSocketServer {
constructor(server) {
this.wss = new WebSocket.Server({ server, path: '/ws/market' });
this.clients = new Set();
this.updateInterval = null;

this.init();}

init() {
this.wss.on('connection', (ws) => {
console.log('📡 WebSocket client connected');
this.clients.add(ws);

this.sendMarketData(ws);

ws.on('close', () => {
console.log('📡 WebSocket client disconnected');
this.clients.delete(ws);});

ws.on('error', (error) => {
console.error('WebSocket error:', error);
this.clients.delete(ws);});
});

this.startBroadcast();}

startBroadcast() {
this.updateInterval = setInterval(() => {
this.broadcastMarketData();
}, 30000);

console.log('📡 WebSocket broadcasting every 30 seconds');}

async fetchMarketData() {
try {
const response = await axios.get('http://localhost:3001/api/market/prices', {
timeout: 5000});
return response.data;
} catch (error) {
console.error('WebSocket fetch error:', error.message);
return null;}
}

async sendMarketData(ws) {
const data = await this.fetchMarketData();
if (data && ws.readyState === WebSocket.OPEN) {
ws.send(JSON.stringify({
type: 'market_update',
data,
timestamp: new Date().toISOString()}));}
}

async broadcastMarketData() {
const data = await this.fetchMarketData();
if (!data) return;

const message = JSON.stringify({
type: 'market_update',
data,
timestamp: new Date().toISOString()});

this.clients.forEach((client) => {
if (client.readyState === WebSocket.OPEN) {
client.send(message);}
});

console.log(`📡 Broadcast to ${this.clients.size} client(s)`);}

stop() {
if (this.updateInterval) {
clearInterval(this.updateInterval);}
this.wss.close();}
}

module.exports = MarketWebSocketServer;