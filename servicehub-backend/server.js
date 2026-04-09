require('dotenv').config()

const express    = require('express')
const cors       = require('cors')
const helmet     = require('helmet')
const morgan     = require('morgan')
const rateLimit  = require('express-rate-limit')

const connectDB                    = require('./config/db')
const { errorHandler, notFound }   = require('./middleware/errorHandler')

// ─── Route imports ────────────────────────────────────────
const authRoutes      = require('./routes/auth')
const categoryRoutes  = require('./routes/categories')
const serviceRoutes   = require('./routes/services')
const reviewRoutes    = require('./routes/reviews')
const bookingRoutes   = require('./routes/bookings')
const providerRoutes  = require('./routes/providers')

// ─── Connect DB ───────────────────────────────────────────
connectDB()

const app = express()

// ─── Security & parsing ───────────────────────────────────
app.use(helmet())
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true }))

// ─── CORS ─────────────────────────────────────────────────
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim())

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (Postman, curl, mobile apps)
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
    cb(new Error(`CORS policy: origin ${origin} not allowed`))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// ─── Logging ──────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'))
}

// ─── Rate limiting ────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 min
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
})

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts, please wait 15 minutes.' },
})

app.use('/api', globalLimiter)
app.use('/api/auth/login',    authLimiter)
app.use('/api/auth/register', authLimiter)

// ─── Health check ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ServiceHub API is running',
    env:     process.env.NODE_ENV,
    time:    new Date().toISOString(),
  })
})

// ─── Routes ───────────────────────────────────────────────
app.use('/api/auth',       authRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/services',   serviceRoutes)
app.use('/api/reviews',    reviewRoutes)
app.use('/api/bookings',   bookingRoutes)
app.use('/api/providers',  providerRoutes)

// ─── 404 & Error handlers ─────────────────────────────────
app.use(notFound)
app.use(errorHandler)

// ─── Start server ─────────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`\n🚀  ServiceHub API running in ${process.env.NODE_ENV || 'development'} mode`)
  console.log(`🌐  http://localhost:${PORT}/api/health\n`)
})

module.exports = app
