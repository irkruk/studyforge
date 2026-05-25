import { useState, useEffect } from 'react'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [plans, setPlans] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  // fetch plans whenever we have a token
  useEffect(() => {
    if (!token) return
    fetch('/api/plans', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setPlans(data))
  }, [token])

  async function register() {
    setError('')
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (!res.ok) return setError(data.error)
    localStorage.setItem('token', data.token)
    setToken(data.token)
  }

  async function login() {
    setError('')
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (!res.ok) return setError(data.error)
    localStorage.setItem('token', data.token)
    setToken(data.token)
  }

  function logout() {
    localStorage.removeItem('token')
    setToken(null)
    setPlans(null)
  }

  // not logged in — show the form
  if (!token) {
    return (
      <div>
        <h1>StudyForge</h1>
        <input placeholder="email" value={email} onChange={e => setEmail(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <button onClick={register}>Register</button>
        <button onClick={login}>Login</button>
        {error && <p style={{ color: 'red' }}>{error}</p>}
      </div>
    )
  }

  // logged in — show plans
  return (
    <div>
      <h1>StudyForge</h1>
      <button onClick={logout}>Logout</button>
      <p>Plans: {JSON.stringify(plans)}</p>
    </div>
  )
}

export default App
