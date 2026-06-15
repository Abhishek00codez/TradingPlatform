'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { loginUser } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setLoading(true)
    setError('')

    const data = await loginUser(email, password)

    if (data.token) {
      localStorage.setItem('token', data.token)
      router.push('/dashboard')
    } else {
      setError(data.message || 'Login failed')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="bg-gray-900 p-8 rounded-xl w-full max-w-md">
        <h1 className="text-2xl font-bold text-white mb-6">Login</h1>

        {error && <p className="text-red-400 mb-4">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-gray-800 text-white p-3 rounded-lg mb-4"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-gray-800 text-white p-3 rounded-lg mb-6"
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-green-500 text-white p-3 rounded-lg font-bold"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p className="text-gray-400 mt-4 text-center">
          No account?{' '}
          <Link href="/register" className="text-green-400">Register</Link>
        </p>
      </div>
    </div>
  )
}