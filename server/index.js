import { WebSocketServer } from 'ws';
import { BinanceAdapter } from './adapters/binanceAdapter.js';

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

// 1. Define the portfolio we want to track
const COINS = ['btcusdt', 'ethusdt', 'solusdt', 'adausdt'];

// 2. Create an Adapter for EACH coin
const adapters = {};
COINS.forEach(symbol => {
    adapters[symbol] = new BinanceAdapter(symbol);
    adapters[symbol].connect();
});

console.log(`[Server] Dashboard Hub running on ws://localhost:${PORT}`);

wss.on('connection', async (ws) => {
    console.log('[Server] Client connected.');

    // 3. Send History for ALL coins immediately
    // We loop through our adapters and send history for each one
    for (const symbol of COINS) {
        const history = await adapters[symbol].fetchHistory();
        ws.send(JSON.stringify({ 
            type: 'HISTORY', 
            symbol: symbol, 
            data: history 
        }));
    }

    // 4. Listen for Live Updates from ALL coins
    const updateHandler = (candle) => {
        if (ws.readyState === 1) {
            // candle object already has 'symbol' inside it from our Adapter
            ws.send(JSON.stringify({ 
                type: 'UPDATE', 
                symbol: candle.symbol, 
                data: candle 
            }));
        }
    };

    // Attach the listener to every adapter
    COINS.forEach(symbol => {
        adapters[symbol].on('candle', updateHandler);
    });

    // Cleanup: Remove listeners when client disconnects
    ws.on('close', () => {
        COINS.forEach(symbol => {
            adapters[symbol].removeListener('candle', updateHandler);
        });
    });
});