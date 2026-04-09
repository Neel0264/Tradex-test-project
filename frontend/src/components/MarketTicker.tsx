import { useEffect, useState, useRef } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import PriceChart from './PriceChart';

interface MarketData {
symbol: string;
name: string;
price: number;
change24h: number;
type: string;}

const MarketTicker = () => {
const [tickerData, setTickerData] = useState<MarketData[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);
const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
const mountedRef = useRef(true);
const wsRef = useRef<WebSocket | null>(null);

useEffect(() => {
mountedRef.current = true;

const connectWebSocket = () => {
const ws = new WebSocket('ws://localhost:3001/ws');

ws.onopen = () => {
console.log('✅ WebSocket connected');
setError(null);};

ws.onmessage = (event) => {
try {
const message = JSON.parse(event.data);
if (message.type === 'prices' && mountedRef.current) {
const dataArray = Object.values(message.data) as MarketData[];
setTickerData(dataArray);
setLoading(false);}
} catch (err) {
console.error('WebSocket message error:', err);}
};

ws.onerror = (error) => {
console.error('WebSocket error:', error);
if (mountedRef.current) {
setError('Connection error');}
};

ws.onclose = () => {
console.log('WebSocket disconnected, reconnecting...');
if (mountedRef.current) {
setTimeout(connectWebSocket, 3000);
}
};

wsRef.current = ws;
};

connectWebSocket();

return () => {
mountedRef.current = false;
if (wsRef.current) {
wsRef.current.close();
}
};
}, []);

const handleMouseEnter = (e: React.MouseEvent, symbol: string) => {
setMousePosition({ x: e.clientX, y: e.clientY });
setHoveredSymbol(symbol);
};

const handleMouseLeave = () => {
setHoveredSymbol(null);
};

if (loading) {
return (
<div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 py-3">
<div className="flex items-center justify-center">
<div className="animate-pulse text-slate-400 text-sm">Loading market data...</div>
</div>
</div>
);}

if (error && tickerData.length === 0) {
return (
<div className="bg-gradient-to-r from-red-900/20 via-red-800/20 to-red-900/20 border-b border-red-700/50 py-3">
<div className="flex items-center justify-center">
<div className="text-red-400 text-sm">⚠️ {error}</div>
</div>
</div>
);}

const tickerItems = tickerData.filter(item => item && item.symbol);
const duplicatedItems = [...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems];

return (
<>
<div className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 overflow-hidden">
<div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5 animate-pulse"></div>

<div className="relative overflow-hidden py-3">
<div className="flex gap-8 animate-scroll-ticker">
{duplicatedItems.map((item, index) => (
<div
key={`${item.symbol}-${index}`}
className="flex items-center gap-3 px-4 py-1.5 rounded-lg hover:bg-slate-700/30 transition-all duration-200 cursor-pointer group min-w-fit"
onMouseEnter={(e) => handleMouseEnter(e, item.symbol)}
onMouseLeave={handleMouseLeave}>
<div className="flex items-center gap-2">
<span className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors">
{item.symbol}
</span>
</div>

<span className="font-mono font-semibold text-slate-200 text-sm">
${item.price.toLocaleString(undefined, {
minimumFractionDigits: 2,
maximumFractionDigits: item.price < 10 ? 4 : 2
})}
</span>

<div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
item.change24h >= 0
? 'bg-green-500/20 text-green-400'
: 'bg-red-500/20 text-red-400'
}`}>
{item.change24h >= 0 ? (
<TrendingUp className="w-3 h-3" />
) : (
<TrendingDown className="w-3 h-3" />
)}
<span>
{item.change24h >= 0 ? '+' : ''}
{item.change24h.toFixed(2)}%
</span>
</div>
</div>
))}
</div>
</div>

<div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-slate-900 to-transparent pointer-events-none"></div>
<div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-slate-900 to-transparent pointer-events-none"></div>
</div>

{hoveredSymbol && (
<PriceChart 
symbol={hoveredSymbol}
currentData={tickerData.find(item => item.symbol === hoveredSymbol)}
position={mousePosition}
onClose={() => setHoveredSymbol(null)}
/>
)}

<style>{`
@keyframes scroll-ticker {
0% {
transform: translateX(0%);
}
100% {
transform: translateX(-500.666666%);
}
}

.animate-scroll-ticker {
animation: scroll-ticker 180s linear infinite;
will-change: transform;
}

.animate-scroll-ticker:hover {
animation-play-state: paused;
}
`}</style>
</>
);
};

export default MarketTicker;