import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ email, password })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-ds-bg text-ds-text font-sans grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between p-10 border-r border-ds-border bg-ds-surface">
        <Link to="/" className="font-mono font-bold text-lg tracking-tight">
          dev<span className="text-ds-red">space</span>
        </Link>
        <div>
          <p className="font-mono text-xs text-ds-red mb-3 tracking-widest uppercase">Welcome back</p>
          <h2 className="text-2xl font-bold leading-snug mb-3">Pick up right where your team left off.</h2>
          <p className="text-ds-muted text-sm">Your projects, files, and collaborators are exactly as you left them.</p>
        </div>
        <p className="text-xs text-ds-muted font-mono">$ devspace login</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-5">
          <div>
            <h1 className="text-2xl font-bold mb-1">Log in</h1>
            <p className="text-ds-muted text-sm">Enter your details to access your workspace.</p>
          </div>

          {error && (
            <p className="text-ds-red text-sm bg-ds-red/10 border border-ds-red/30 rounded-lg px-3 py-2">{error}</p>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-ds-muted font-medium">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="bg-ds-surface border border-ds-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-ds-red transition"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-ds-muted font-medium">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="bg-ds-surface border border-ds-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-ds-red transition"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-white text-ds-bg font-semibold rounded-lg px-4 py-2.5 text-sm hover:bg-ds-red hover:text-white disabled:opacity-50 transition"
          >
            {submitting ? 'Logging in…' : 'Log in'}
          </button>

          <p className="text-sm text-ds-muted text-center">
            No account?{' '}
            <Link to="/register" className="text-ds-red hover:underline">
              Create one
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default LoginPage