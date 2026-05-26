import { jwt } from 'hono/jwt'
import { JWT_SECRET } from '../utils/jwt'

// Add "as string" to explicitly cast the type
export const protectRoute = jwt({
  secret: JWT_SECRET as string, 
  cookie: 'auth_token',
  alg: 'HS256' // <-- ADD THIS LINE to fix the error!
})

export type JwtVariables = {
  jwtPayload: {
    id: string;
    exp: number;
  }
}