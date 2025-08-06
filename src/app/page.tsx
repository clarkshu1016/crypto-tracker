'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, RefreshCw, DollarSign } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface CryptoData {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
  total_volume: number
  image: string
  sparkline_in_7d?: {
    price: number[]
  }
}

interface PriceHistory {
  time: string
  price: number
}

export default function CryptoTracker() {
  const [cryptoData, setCryptoData] = useState<CryptoData[]>([])
  const [selectedCrypto, setSelectedCrypto] = useState<string>('bitcoin')
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  // Fetch crypto data
  const fetchCryptoData = async () => {
    try {
      const response = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=true&price_change_percentage=24h'
      )
      const data = await response.json()
      setCryptoData(data)
      setLastUpdate(new Date())
      setLoading(false)
    } catch (error) {
      console.error('Error fetching crypto data:', error)
      setLoading(false)
    }
  }

  // Fetch price history for selected crypto
  const fetchPriceHistory = async (coinId: string) => {
    try {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=1&interval=hourly`
      )
      const data = await response.json()
      const history = data.prices.map((price: [number, number], index: number) => ({
        time: new Date(price[0]).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        price: price[1]
      }))
      setPriceHistory(history)
    } catch (error) {
      console.error('Error fetching price history:', error)
    }
  }

  useEffect(() => {
    fetchCryptoData()
    const interval = setInterval(fetchCryptoData, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (selectedCrypto) {
      fetchPriceHistory(selectedCrypto)
      const interval = setInterval(() => fetchPriceHistory(selectedCrypto), 300000) // Update every 5 minutes
      return () => clearInterval(interval)
    }
  }, [selectedCrypto])

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: price < 1 ? 6 : 2,
      maximumFractionDigits: price < 1 ? 6 : 2,
    })
  }

  const formatMarketCap = (marketCap: number) => {
    return marketCap > 1e9 
      ? `$${(marketCap / 1e9).toFixed(2)}B` 
      : `$${(marketCap / 1e6).toFixed(2)}M`
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#0f2027] via-[#2c5364] to-[#232526]">
        <div className="backdrop-blur-lg bg-white/10 rounded-2xl p-10 shadow-2xl flex flex-col items-center">
          <RefreshCw className="w-16 h-16 animate-spin text-blue-400 mb-6" />
          <p className="text-2xl font-semibold text-gray-200 tracking-wide">Loading crypto data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2027] via-[#2c5364] to-[#232526] pb-10">
      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/10 backdrop-blur-lg shadow-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <DollarSign className="w-8 h-8 text-blue-400 drop-shadow-lg" />
            <span className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight drop-shadow">Crypto Real-time Tracker</span>
          </div>
          <div className="flex items-center gap-4 text-gray-300">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg"></div>
            <span className="text-sm">Last updated: {lastUpdate.toLocaleTimeString()}</span>
            <button 
              onClick={fetchCryptoData}
              className="ml-2 px-3 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full shadow-lg hover:scale-105 transition-transform focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-10">
        {/* Price Chart */}
        <section className="mb-12">
          <div className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/10 p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
              <h2 className="text-3xl font-bold text-white tracking-tight mb-2 md:mb-0">Price Chart</h2>
              <select 
                value={selectedCrypto}
                onChange={(e) => setSelectedCrypto(e.target.value)}
                className="bg-white/20 text-white px-6 py-3 rounded-full border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-md text-lg font-medium backdrop-blur-md"
              >
                {cryptoData.map((crypto) => (
                  <option key={crypto.id} value={crypto.id} className="text-black">
                    {crypto.name} ({crypto.symbol.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={priceHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="time" 
                    stroke="#9CA3AF"
                    tick={{ fontSize: 14 }}
                  />
                  <YAxis 
                    stroke="#9CA3AF"
                    tick={{ fontSize: 14 }}
                    tickFormatter={(value) => `$${value.toFixed(2)}`}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#232526',
                      border: '1px solid #374151',
                      borderRadius: '12px',
                      color: '#F3F4F6',
                      fontSize: '1rem',
                      fontWeight: 600
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#a78bfa" 
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 8, fill: '#a78bfa' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Crypto Grid */}
        <section>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {cryptoData.map((crypto) => (
              <div 
                key={crypto.id}
                className="bg-white/10 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 shadow-xl hover:shadow-2xl hover:border-blue-400 transition-all duration-300 cursor-pointer transform hover:scale-105 group relative overflow-hidden"
                onClick={() => setSelectedCrypto(crypto.id)}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <img 
                      src={crypto.image} 
                      alt={crypto.name}
                      className="w-14 h-14 rounded-full border-2 border-white/30 shadow-lg group-hover:scale-110 transition-transform"
                    />
                    <div>
                      <h3 className="font-bold text-xl text-white drop-shadow-lg">{crypto.name}</h3>
                      <p className="text-base text-gray-300 font-mono tracking-wide">{crypto.symbol.toUpperCase()}</p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-base font-semibold shadow-md ${
                    crypto.price_change_percentage_24h >= 0 
                      ? 'bg-green-500/20 text-green-300' 
                      : 'bg-red-500/20 text-red-300'
                  }`}>
                    {crypto.price_change_percentage_24h >= 0 ? 
                      <TrendingUp className="w-5 h-5" /> : 
                      <TrendingDown className="w-5 h-5" />
                    }
                    {Math.abs(crypto.price_change_percentage_24h).toFixed(2)}%
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-400">Current Price</p>
                    <p className="text-2xl font-extrabold text-white drop-shadow">{formatPrice(crypto.current_price)}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-6 text-base">
                    <div>
                      <p className="text-gray-400">Market Cap</p>
                      <p className="text-white font-semibold">{formatMarketCap(crypto.market_cap)}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">24h Volume</p>
                      <p className="text-white font-semibold">{formatMarketCap(crypto.total_volume)}</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-gradient-to-br from-blue-400/30 to-purple-400/20 rounded-full blur-2xl opacity-60 pointer-events-none z-0"></div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-white/10 pt-8 pb-4 text-center text-gray-400 max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-center gap-3">
          <DollarSign className="w-6 h-6" />
          <span className="font-medium tracking-wide">Powered by CoinGecko API</span>
        </div>
      </footer>
    </div>
  )
}
