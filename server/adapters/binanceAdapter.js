import WebSocket from 'ws';
import EventEmitter from 'events';

/**
 * BinanceAdapter
 * * Responsibility: 
 * 1. Connect to external Binance WebSocket.
 * 2. Handle connection logic (reconnecting, errors - kept simple for now).
 * 3. TRANSFORM raw data into our project's Standard Contract.
 */
export class BinanceAdapter extends EventEmitter {
    constructor(symbol = 'btcusdt') {
        super();
        this.symbol = symbol.toLowerCase();
        this.streamUrl = `wss://stream.binance.com:9443/ws/${this.symbol}@kline_1m`;
        this.apiUrl = `https://api.binance.com/api/v3/klines?symbol=${this.symbol.toUpperCase()}&interval=1m&limit=100`;
        this.ws = null;
    }
    async fetchHistory() {
        try {
            console.log(`[Adapter] Fetching history for ${this.symbol}...`);
            const response = await fetch(this.apiUrl);
            const data = await response.json();

            // Binance REST API returns an array of arrays:
            // [ [time, open, high, low, close, volume...], [...] ]
            // We need to map this to our "Standard Contract"
            return data.map(candle => ({
                symbol: this.symbol,
                time: Math.floor(candle[0] / 1000), // Timestamp in seconds
                open: parseFloat(candle[1]),
                high: parseFloat(candle[2]),
                low: parseFloat(candle[3]),
                close: parseFloat(candle[4])
            }));

        } catch (error) {
            console.error('[Adapter] History Fetch Error:', error);
            return [];
        }
    }
    connect() {
        console.log(`[Adapter] Connecting to Binance stream for ${this.symbol}...`);
        this.ws = new WebSocket(this.streamUrl);

        this.ws.on('open', () => {
            console.log('[Adapter] Connected to source.');
        });

        this.ws.on('message', (data) => {
            try {
                const message = JSON.parse(data);
                
                // Binance specific payload structure
                // 'k' represents the candlestick data
                if (message.k) {
                    const candle = message.k;

                    // THE NORMALIZATION STEP
                    // We transform dirty external data into our clean "Standard Contract"
                    const standardizedData = {
                        symbol: message.s,
                        // TradingView expects timestamp in seconds, Binance gives milliseconds
                        time: Math.floor(candle.t / 1000), 
                        open: parseFloat(candle.o),
                        high: parseFloat(candle.h),
                        low: parseFloat(candle.l),
                        close: parseFloat(candle.c),
                    };

                    // Emit to our internal server
                    this.emit('candle', standardizedData);
                }
            } catch (error) {
                console.error('[Adapter] Parse Error:', error);
            }
        });

        this.ws.on('error', (err) => {
            console.error('[Adapter] Connection Error:', err);
        });
    }
}