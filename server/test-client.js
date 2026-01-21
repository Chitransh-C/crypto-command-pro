
// This is just a simple test client to connect to our WebSocket server to test receiving data.js





import WebSocket from 'ws';

// Connect to OUR server (The Hub), not Binance directly
const ws = new WebSocket('ws://localhost:8080');

ws.on('open', () => {
    console.log('✅ Connected to Local Hub');
});

ws.on('message', (data) => {
    const parsed = JSON.parse(data);
    
    // Check if it's our "Standard Contract" candle
    if (parsed.close) {
        console.log('📉 New Candle Received:', parsed);
        console.log(`   Price: $${parsed.close} | Time: ${parsed.timestamp}`);
    } else {
        console.log('📩 Message:', parsed);
    }
});

ws.on('error', (err) => {
    console.error('❌ Connection Error:', err.message);
});