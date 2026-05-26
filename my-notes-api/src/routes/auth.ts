import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import { setCookie, deleteCookie } from 'hono/cookie'
import { UserModel } from '../models/User'
import { generateAuthToken } from '../utils/jwt'

const authRoute = new OpenAPIHono()

// --- SCHEMAS ---
const authValidation = z.object({
  username: z.string().min(3),
  password: z.string().min(6)
})

const messageResponse = z.object({ message: z.string() })

// --- ROUTE DEFINITIONS (The Swagger Contracts) ---

const registerRoute = createRoute({
  method: 'post',
  path: '/register',
  summary: 'Register a new user',
  request: {
    body: { content: { 'application/json': { schema: authValidation } } }
  },
  responses: {
    201: { description: 'User registered successfully', content: { 'application/json': { schema: messageResponse } } },
    400: { description: 'Username taken', content: { 'application/json': { schema: messageResponse } } }
  }
})

const loginRoute = createRoute({
  method: 'post',
  path: '/login',
  summary: 'Log in and receive an HttpOnly Cookie',
  request: {
    body: { content: { 'application/json': { schema: authValidation } } }
  },
  responses: {
    200: { description: 'Logged in successfully', content: { 'application/json': { schema: messageResponse } } },
    401: { description: 'Invalid credentials', content: { 'application/json': { schema: messageResponse } } }
  }
})

const logoutRoute = createRoute({
  method: 'post',
  path: '/logout',
  summary: 'Clear the authentication cookie',
  responses: {
    200: { description: 'Logged out successfully', content: { 'application/json': { schema: messageResponse } } }
  }
})


// --- ROUTE LOGIC ---

authRoute.openapi(registerRoute, async (c) => {
  const { username, password } = c.req.valid('json')

  const existingUser = await UserModel.findOne({ username })
  if (existingUser) return c.json({ message: "Username taken!" }, 400)

  const hashedPassword = await Bun.password.hash(password)
  await UserModel.create({ username, password: hashedPassword })
  
  return c.json({ message: "User registered successfully!" }, 201)
})

authRoute.openapi(loginRoute, async (c) => {
  const { username, password } = c.req.valid('json')

  const user = await UserModel.findOne({ username })
  if (!user) return c.json({ message: "Invalid credentials" }, 401)

  const isMatch = await Bun.password.verify(password, user.password)
  if (!isMatch) return c.json({ message: "Invalid credentials" }, 401)

  const token = await generateAuthToken(user._id.toString())

  setCookie(c, 'auth_token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
    maxAge: 60 * 60 * 24 
  })

  return c.json({ message: "Logged in successfully!" }, 200)
})

authRoute.openapi(logoutRoute, (c) => {
  deleteCookie(c, 'auth_token')
  return c.json({ message: "Logged out successfully!" }, 200)
})

export default authRoute