import { useEffect, useRef, useState } from 'react'; // 1. Import useState
import { createChart, ColorType, CandlestickSeries } from 'lightweight-charts';

export const ChartComponent = ({ symbol = 'btcusdt', color = '#26a69a' }) => {
    const chartContainerRef = useRef();
    
    // 2. NEW STATE: Store the live price
    const [currentPrice, setCurrentPrice] = useState(0); 
    const [prevPrice, setPrevPrice] = useState(0); // Optional: To track color (Green/Red)

    const formatPrice = (price) => {
        if (!price) return '--';
        return parseFloat(price).toFixed(symbol.includes('usdt') && price < 10 ? 4 : 2);
    };

    useEffect(() => {
        if (!chartContainerRef.current) return;

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: '#1E1E1E' },
                textColor: '#DDD',
            },
            grid: {
                vertLines: { color: '#2B2B43' },
                horzLines: { color: '#2B2B43' },
            },
            width: chartContainerRef.current.clientWidth,
            height: 300,
        });

        const newSeries = chart.addSeries(CandlestickSeries, {
            upColor: color,
            downColor: '#ef5350', 
            borderVisible: false, 
            wickUpColor: color, 
            wickDownColor: '#ef5350',
        });

        const ws = new WebSocket('ws://localhost:8080');

        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            
            if (message.symbol && message.symbol.toLowerCase() !== symbol.toLowerCase()) {
                return;
            }

            if (message.type === 'HISTORY') {
                newSeries.setData(message.data);
                // Set initial price from the last candle in history
                if (message.data.length > 0) {
                    setCurrentPrice(message.data[message.data.length - 1].close);
                }
            }

            if (message.type === 'UPDATE') {
                const candle = message.data;
                newSeries.update(candle);
                
                // 3. UPDATE STATE: Update the React UI
                // We use the functional update to keep access to the previous value
                setCurrentPrice(prev => {
                    setPrevPrice(prev); // Store old price to compare later
                    return candle.close;
                });
            }
        };

        const handleResize = () => {
            if (chartContainerRef.current) {
                chart.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
            ws.close();
        };
    }, [symbol, color]);

    // Calculate text color based on price movement
    const priceColor = currentPrice > prevPrice ? '#26a69a' : '#ef5350';

    return (
        <div style={{ position: 'relative', border: '1px solid #333', borderRadius: '8px', overflow: 'hidden' }}>
            
            {/* 4. UPGRADED HEADER */}
            <div style={{ 
                position: 'absolute', 
                top: 10, 
                left: 10, 
                zIndex: 20, 
                background: 'rgba(0,0,0,0.6)',
                padding: '8px 12px',
                borderRadius: '6px',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
            }}>
                {/* Symbol Name */}
                <span style={{ color: 'white', fontWeight: 'bold', textTransform: 'uppercase' }}>
                    {symbol}
                </span>
                
                {/* Live Price */}
                <span style={{ 
                    color: priceColor, // Dynamically changes green/red
                    fontFamily: 'monospace', 
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    transition: 'color 0.3s ease'
                }}>
                    ${formatPrice(currentPrice)}
                </span>
            </div>
            
            <div 
                ref={chartContainerRef} 
                style={{ width: '100%', height: '300px' }} 
            />
        </div>
    );
};