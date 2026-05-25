const express = require('express')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

const app = express()
const PORT = 3001
const JWT_SECRET = 'studyforge-secret' // hardcoded for now, will move to .env later

app.use(express.json())

// --- temporary in-memory user store (will be replaced by a real DB in step 4) ---
const users = []

// --- auth middleware ---
// runs before a route handler, checks the token, attaches userId to the request
function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1] // expects: "Bearer <token>"
  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.userId = payload.userId // now every protected route knows who's asking
    next() // move on to the actual route handler
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
}

// --- public routes ---

app.get('/', (req, res) => {
  res.send('StudyForge API is running')
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body

  const existing = users.find(u => u.email === email)
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = { id: users.length + 1, email, passwordHash }
  users.push(user)

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
  res.status(201).json({ token, user: { id: user.id, email: user.email } })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body

  const user = users.find(u => u.email === email)
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
  res.json({ token, user: { id: user.id, email: user.email } })
})

// --- protected routes (requireAuth runs first) ---

app.get('/api/plans', requireAuth, (req, res) => {
  res.json([])
})

// --- start ---

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
