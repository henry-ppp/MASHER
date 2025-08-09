import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

// GET /api/admin/instructors/available - Get all users with instructor role
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get all users with instructor role
    const instructorUsers = await db
      .select({
        id: users.id,
        ubcEmail: users.ubcEmail,
        username: users.username,
        legalFirst: users.legalFirst,
        legalLast: users.legalLast,
        preferredName: users.preferredName,
        phone: users.phone,
        avatarUrl: users.avatarUrl,
      })
      .from(users)
      .innerJoin(roles, eq(users.id, roles.userId))
      .where(eq(roles.role, 'instructor'))
      .orderBy(users.legalFirst, users.legalLast);

    return NextResponse.json(instructorUsers);
  } catch (error) {
    console.error('Error fetching available instructors:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 