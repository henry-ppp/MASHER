import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const redis = new Redis(redisUrl);

export default redis;

// OTP related functions
export async function storeOTP(email: string, otp: string): Promise<void> {
  await redis.set(`otp:${email}`, otp, 'EX', 300); // 5 minutes expiry
}

export async function getOTP(email: string): Promise<string | null> {
  return await redis.get(`otp:${email}`);
}

export async function deleteOTP(email: string): Promise<void> {
  await redis.del(`otp:${email}`);
}

// Rate limiting functions
export async function incrementAttempts(email: string): Promise<number> {
  const key = `attempts:${email}`;
  const attempts = await redis.incr(key);
  if (attempts === 1) {
    await redis.expire(key, 300); // 5 minutes expiry
  }
  return attempts;
}

export async function getAttempts(email: string): Promise<number> {
  const attempts = await redis.get(`attempts:${email}`);
  return attempts ? parseInt(attempts) : 0;
}

export async function clearAttempts(email: string): Promise<void> {
  await redis.del(`attempts:${email}`);
} 