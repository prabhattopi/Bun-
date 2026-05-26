import { OpenAPIHono } from '@hono/zod-openapi' // <-- 1. Upgraded router!
import { swaggerUI } from '@hono/swagger-ui'   // <-- 2. Swagger UI
import { logger } from 'hono/logger'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import mongoose from 'mongoose'

// Import Routes
import authRoute from './routes/auth'
import notesRoute from './routes/notes'

// 3. Initialize OpenAPIHono instead of Hono
const app = new OpenAPIHono()

// --- DATABASE CONNECTION ---
const mongoURI = process.env.MONGO_URI || ''
mongoose.connect(mongoURI)
  .then(() => console.log('🟢 Connected to MongoDB!'))
  .catch((err) => console.error('🔴 DB Error:', err))

// --- GLOBAL MIDDLEWARES ---
app.use('*', logger())
app.use('*', secureHeaders())
app.use('*', cors({
  origin: 'http://localhost:5173',
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE'],
}))

// --- RATE LIMITER MIDDLEWARE ---
const rateLimitMap = new Map<string, { count: number, startTime: number }>()
app.use('*', async (c, next) => {
  const ip = c.req.header('x-forwarded-for') || 'unknown'
  const now = Date.now()
  const WINDOW_MS = 60 * 1000
  const MAX_REQUESTS = 100

  if (!rateLimitMap.has(ip) || now - rateLimitMap.get(ip)!.startTime > WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, startTime: now })
  } else {
    const record = rateLimitMap.get(ip)!
    record.count++
    if (record.count > MAX_REQUESTS) {
      return c.json({ error: "Too many requests. Please slow down!" }, 429)
    }
  }
  await next()
})

// --- ROUTES ---
app.route('/auth', authRoute)
app.route('/notes', notesRoute)

app.get('/', (c) => c.text('API is running securely with Rate Limiting and Swagger!'))


// --- SWAGGER DOCUMENTATION ---

// 4. Generate the openapi.json file
app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: { 
    title: 'Secure Notes API', 
    version: '1.0.0',
    description: 'A production-ready API built with Bun, Hono, and MongoDB.'
  }
})

// 5. Serve the Swagger UI at the /docs endpoint
app.get('/docs', swaggerUI({ url: '/openapi.json' }))


export default app