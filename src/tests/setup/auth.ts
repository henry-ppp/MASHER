import { sign } from 'jsonwebtoken';

export function createTestToken(payload: { roles: string[] }) {
  return sign(
    {
      userId: 'test-user-id',
      email: 'test@example.com',
      username: 'test-user',
      roles: payload.roles
    },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
} 