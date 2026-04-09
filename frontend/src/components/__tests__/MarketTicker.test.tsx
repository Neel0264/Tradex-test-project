import { render } from '@testing-library/react';
import { screen, waitFor } from '@testing-library/dom';
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import MarketTicker from '../MarketTicker';

describe('MarketTicker', () => {
beforeEach(() => {
global.fetch = vi.fn(() =>
Promise.resolve({
ok: true,
json: () => Promise.resolve({
BTC: { symbol: 'BTC', name: 'Bitcoin', price: 71000, change24h: -0.75, type: 'crypto' },
ETH: { symbol: 'ETH', name: 'Ethereum', price: 2184, change24h: -2.99, type: 'crypto' },
SOL: { symbol: 'SOL', name: 'Solana', price: 82, change24h: -2.41, type: 'crypto' }})
})
) as any;});

afterEach(() => {
vi.restoreAllMocks();});

test('renders ticker with market data', async () => {
render(<MarketTicker />);

await waitFor(() => {
expect(screen.getAllByText('BTC').length).toBeGreaterThan(0);
expect(screen.getAllByText('ETH').length).toBeGreaterThan(0);});
});

test('displays loading state initially', () => {
render(<MarketTicker />);
expect(screen.getByText('Loading market data...')).toBeInTheDocument();});

test('fetches data from correct endpoint', async () => {
render(<MarketTicker />);

await waitFor(() => {
expect(global.fetch).toHaveBeenCalledWith(
'http://localhost:3001/api/market/prices',
expect.any(Object)
);});
});
});