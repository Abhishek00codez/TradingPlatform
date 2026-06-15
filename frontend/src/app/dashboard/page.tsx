'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getPortfolio, getOverview } from '@/lib/api'
type Market = {
  nifty: { price: number; change: number; changePercent: number }
  sensex: { price: number; change: number; changePercent: number }
}

type Stock = {
  id: string
  symbol: string
  quantity: number
  avgPrice: number
}

export default function DashboardPage() {
  const router = useRouter()

  const [portfolio, setPortfolio] = useState<Stock[]>([])
  const [market, setMarket] = useState<Market | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      router.push('/login?redirect=/dashboard')
      return
    }

    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // fetch both APIs together
      const [portfolioData, marketData] = await Promise.all([
        getPortfolio(),
        getOverview()
      ])

      setPortfolio(portfolioData)
      setMarket(marketData)

    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-emerald-400">
          Dashboard
        </h1>

        <button
          onClick={() => {
            localStorage.removeItem('token')
            router.push('/login')
          }}
          className="bg-red-500 px-4 py-2 rounded-lg text-sm"
        >
          Logout
        </button>
      </div>

      {/* Market Overview */}
      {market && (
        <div className="grid grid-cols-2 gap-4 mb-8">

          <div className="bg-gray-900 p-4 rounded-xl">
            <p className="text-gray-400 text-sm">
              Nifty 50
            </p>

            <p className="text-2xl font-bold">
              ₹{market.nifty.price?.toFixed(2)}
            </p>

            <p
              className={
                market.nifty.change >= 0
                  ? 'text-emerald-400'
                  : 'text-red-400'
              }
            >
              {market.nifty.change?.toFixed(2)} (
              {market.nifty.changePercent?.toFixed(2)}%)
            </p>
          </div>

          <div className="bg-gray-900 p-4 rounded-xl">
            <p className="text-gray-400 text-sm">
              Sensex
            </p>

            <p className="text-2xl font-bold">
              ₹{market.sensex.price?.toFixed(2)}
            </p>

            <p
              className={
                market.sensex.change >= 0
                  ? 'text-emerald-400'
                  : 'text-red-400'
              }
            >
              {market.sensex.change?.toFixed(2)} (
              {market.sensex.changePercent?.toFixed(2)}%)
            </p>
          </div>

        </div>
      )}

      {/* Portfolio */}
      <div className="bg-gray-900 rounded-xl p-6">

        <h2 className="text-lg font-bold mb-4">
          Your Portfolio
        </h2>

        {portfolio.length === 0 ? (

          <p className="text-gray-400">
            No stocks yet. Start trading!
          </p>

        ) : (

          <table className="w-full text-sm">

            <thead>
              <tr className="text-gray-400 text-left border-b border-gray-800">
                <th className="pb-3">Symbol</th>
                <th className="pb-3">Quantity</th>
                <th className="pb-3">Avg Price</th>
              </tr>
            </thead>

            <tbody>
              {portfolio.map((stock) => (
                <tr
                  key={stock.id}
                  className="border-b border-gray-800"
                >
                  <td className="py-3 font-medium">
                    {stock.symbol}
                  </td>

                  <td className="py-3">
                    {stock.quantity}
                  </td>

                  <td className="py-3">
                    ₹{stock.avgPrice?.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        )}

      </div>

    </div>
  )
}