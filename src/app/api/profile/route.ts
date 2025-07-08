import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { eq } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';
import { createHash, randomBytes } from 'crypto';

function sha256(str: string) {
  return createHash('sha256').update(str).digest('hex');
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '') || '';
    let userId = '';
    try {
      const payload = verifyToken(token);
      userId = payload.id || payload.userId;
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const userRoles = await db.query.roles.findMany({ where: eq(roles.userId, userId) });
    return NextResponse.json({
      id: user.id,
      ubcEmail: user.ubcEmail,
      username: user.username,
      legalFirst: user.legalFirst,
      legalLast: user.legalLast,
      preferredName: user.preferredName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      isVerified: user.isVerified,
      roles: userRoles.map(r => r.role),
      createdAt: user.createdAt,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '') || '';
    let userId = '';
    try {
      const payload = verifyToken(token);
      userId = payload.id || payload.userId;
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const updateData: any = {};
    if (body.preferredName !== undefined) updateData.preferredName = body.preferredName;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.avatarUrl !== undefined) updateData.avatarUrl = body.avatarUrl;
    if (body.newPassword) {
      // Hash password with salt
      const salt = randomBytes(16).toString('hex');
      const passwordHash = sha256(salt + body.newPassword);
      updateData.passwordHash = `${salt}:${passwordHash}`;
    }
    await db.update(users).set(updateData).where(eq(users.id, userId));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 