import { ChartComponent } from './ChartComponent';

function App() {
  return (
    <div style={{ 
      backgroundColor: '#0f0f0f', 
      minHeight: '100vh', 
      padding: '20px', 
      fontFamily: 'sans-serif' 
    }}>
      
      {/* Header Section */}
      <header style={{ marginBottom: '30px', borderBottom: '1px solid #333', paddingBottom: '20px' }}>
        <h1 style={{ color: '#fff', margin: 0 }}>CryptoCommand <sup>PRO</sup></h1>
        <p style={{ color: '#666', margin: '5px 0 0 0' }}>Real-time Institutional Dashboard</p>
      </header>
      
      {/* 2x2 Grid Layout */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', // Responsive Grid
        gap: '20px' 
      }}>
        
        {/* Chart 1: Bitcoin */}
        <ChartComponent symbol="btcusdt" color="#F7931A" />
        
        {/* Chart 2: Ethereum */}
        <ChartComponent symbol="ethusdt" color="#627EEA" />
        
        {/* Chart 3: Solana */}
        <ChartComponent symbol="solusdt" color="#14F195" />
        
        {/* Chart 4: Cardano */}
        <ChartComponent symbol="adausdt" color="#0033AD" />
        
      </div>

    </div>
  )
}

export default App