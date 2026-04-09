import { useEffect, useState, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { X } from 'lucide-react';

interface Props {
symbol: string;
currentData?: MarketData;
position: { x: number; y: number };
onClose: () => void;}

interface MarketData {
symbol: string;
name: string;
price: number;
change24h: number;
type: string;}

interface ChartDataPoint {
timestamp: number;
price: number;
time: string;}

const PriceChart = ({ symbol, currentData, position, onClose }: Props) => {
const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
const [currentPrice, setCurrentPrice] = useState<number>(0);
const [change24h, setChange24h] = useState<number>(0);
const [loading, setLoading] = useState(true);
const mountedRef = useRef(true);

useEffect(() => {
mountedRef.current = true;

const fetchData = async () => {
try {
if (currentData && mountedRef.current) {
setCurrentPrice(currentData.price);
setChange24h(currentData.change24h);}

const chartRes = await fetch(`http://localhost:3001/api/market/history/${symbol}`);
const chartJson = await chartRes.json();

if (mountedRef.current) {
setChartData(chartJson.data || []);
setLoading(false);}
} catch (err) {
if (mountedRef.current) {
setLoading(false);}
}
};

fetchData();

return () => {
mountedRef.current = false;
};
}, [symbol, currentData]);

const width = 280;
const height = 320;

let left = position.x + 20;
let top = position.y + 20;

if (left + width > window.innerWidth) {
left = position.x - width - 20;}
if (top + height > window.innerHeight) {
top = position.y - height - 20;}

left = Math.max(20, Math.min(left, window.innerWidth - width - 20));
top = Math.max(20, Math.min(top, window.innerHeight - height - 20));

const isPositive = change24h >= 0;
const high24h = chartData.length > 0 ? Math.max(...chartData.map(d => d.price)) : 0;
const low24h = chartData.length > 0 ? Math.min(...chartData.map(d => d.price)) : 0;

const formatPrice = (price: number) => {
if (price === 0) return '0.0000';
if (price < 10) return price.toFixed(4);
return price.toFixed(2);
};

return (
<div
className="fixed z-50 bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
style={{ left: `${left}px`, top: `${top}px`, width: `${width}px` }}>
<div className="absolute top-3 right-3 z-10">
<button onClick={onClose} className="p-1 hover:bg-slate-700/50 rounded-lg transition">
<X className="w-4 h-4 text-slate-400" />
</button>
</div>

<div className="p-5">
{loading ? (
<div className="h-64 flex items-center justify-center">
<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
</div>
) : (
<>
<div className="mb-1">
<h3 className="text-white font-bold text-lg">
{symbol === 'BTC' ? 'Bitcoin' : 
symbol === 'ETH' ? 'Ethereum' : 
symbol === 'SOL' ? 'Solana' : 
symbol === 'BNB' ? 'Binance Coin' : 
symbol === 'XRP' ? 'Ripple' : 
symbol === 'S&P 500' ? 'S&P 500' : 
symbol === 'GOLD' ? 'Gold' : 
symbol === 'EUR/USD' ? 'Euro/Dollar' : symbol}
</h3>
<p className="text-slate-400 text-xs">
{symbol === 'EUR/USD' ? 'EUR/USD' : 
symbol === 'S&P 500' ? 'SPX' : 
symbol === 'GOLD' ? 'XAU/USD' : 
`${symbol}/USD`}
</p>
</div>

<div className="mb-1">
<div className="text-white font-bold text-3xl">
${formatPrice(currentPrice)}
</div>
<div className={`text-sm font-semibold ${isPositive ? 'text-red-400' : 'text-red-400'}`}>
{change24h >= 0 ? '+' : ''}{change24h.toFixed(2)}% 24h
</div>
</div>

{chartData.length > 0 ? (
<div className="my-4">
<ResponsiveContainer width="100%" height={140}>
<AreaChart data={chartData}>
<defs>
<linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
<stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
<stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
</linearGradient>
</defs>
<XAxis dataKey="time" hide />
<YAxis domain={['auto', 'auto']} hide />
<Tooltip
contentStyle={{
backgroundColor: '#1e293b',
border: '1px solid #334155',
borderRadius: '8px',
fontSize: '11px'}}
formatter={(value: any) => [`$${formatPrice(parseFloat(value))}`, '']}
/>
<Area
type="monotone"
dataKey="price"
stroke="#ef4444"
strokeWidth={2}
fill="url(#colorPrice)"
/>
</AreaChart>
</ResponsiveContainer>
</div>
) : (
<div className="h-32 flex items-center justify-center">
<p className="text-slate-500 text-sm">No chart data</p>
</div>
)}

<div className="flex items-center justify-between text-xs pt-2 border-t border-slate-700">
<div>
<p className="text-slate-500">24h Low</p>
<p className="text-white font-semibold">
${formatPrice(low24h)}
</p>
</div>
<div className="text-right">
<p className="text-slate-500">24h High</p>
<p className="text-white font-semibold">
${formatPrice(high24h)}
</p>
</div>
</div>
</>
)}
</div>
</div>
);
};

export default PriceChart;