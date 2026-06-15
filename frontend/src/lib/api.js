const BACKEND_URL = 'http://localhost:5000'

// get token from localStorage
const getToken = () => localStorage.getItem('token')

const authHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
})

// Auth
export const registerUser = async (name, email, password) => {
  const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  })
  return res.json()
}

export const loginUser = async (email, password) => {
  const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  return res.json()
}

// Market
export const getOverview = async () => {
  const res = await fetch(`${BACKEND_URL}/api/market/overview`)
  return res.json()
}

// Market - protected
export const getStock = async (symbol) => {
  const res = await fetch(`${BACKEND_URL}/api/market/stocks/${symbol}`, {
    headers: authHeaders()
  })
  return res.json()
}

export const getSignal = async (symbol) => {
  const res = await fetch(`${BACKEND_URL}/api/market/signal/${symbol}`, {
    headers: authHeaders()
    })
    return res.json()
}

// Trades - protected

export const buyStock = async (symbol, quantity) => {
    const res =await fetch(`${BACKEND_URL}/api/trade/buy`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ symbol, quantity })
    })
    return res.json()
}

export const sellStock = async (symbol, quantity) => {
    const res = await fetch(`${BACKEND_URL}/api/trade/sell`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ symbol, quantity })
    })
    return res.json()
}

export const getPortfolio = async () => {
    const res = await fetch(`${BACKEND_URL}/api/trade/portfolio`, {
        headers: authHeaders()
    })
    return res.json()
}

export const getOrders = async () => {
    const res = await fetch(`${BACKEND_URL}/api/trade/orders`, {
        headers: authHeaders()
    })
    return res.json()
}