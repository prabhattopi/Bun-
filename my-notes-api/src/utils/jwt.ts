import { sign } from 'hono/jwt'

// Centralize our secret key
export const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret'

export const generateAuthToken = async (userId: string) => {
  // Token expires in 24 hours
  const expiry = Math.floor(Date.now() / 1000) + 60 * 60 * 24 
  
  return await sign({ id: userId, exp: expiry }, JWT_SECRET)
}