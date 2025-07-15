import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export interface TokenPayload {
  id: string;
  userId: string;
  email: string;
  username: string;
  roles: string[];
}

export function generateToken(payload: TokenPayload, rememberMe: boolean = false): string {
  // If remember me is checked, token expires in 30 days, otherwise 24 hours
  const expiresIn = rememberMe ? '30d' : '24h';
  
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function verifyToken(token: string): TokenPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    throw new Error('Invalid token');
  }
} 