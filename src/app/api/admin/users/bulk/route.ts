import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import { v4 as uuidv4 } from 'uuid';
import { hash } from 'bcrypt';
import { eq, inArray } from 'drizzle-orm';

// In-memory storage for import history
const importHistory = new Map<string, { userIds: string[] }>();

export async function POST(request: Request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { users: userData } = await request.json();
    if (!Array.isArray(userData)) {
      return NextResponse.json(
        { error: 'Invalid data format' },
        { status: 400 }
      );
    }

    const importId = uuidv4();
    const userIds: string[] = [];

    for (const user of userData) {
      const {
        ubc_email,
        username,
        legal_first_name,
        legal_last_name,
        preferred_name,
        phone_number,
      } = user;

      // Generate a random password for each user
      const tempPassword = Math.random().toString(36).slice(-8);
      const passwordHash = await hash(tempPassword, 10);

      const [newUser] = await db
        .insert(users)
        .values({
          ubcEmail: ubc_email,
          username,
          legalFirst: legal_first_name,
          legalLast: legal_last_name,
          preferredName: preferred_name || null,
          phone: phone_number || null,
          passwordHash,
          isVerified: false,
        })
        .returning();

      userIds.push(newUser.id);
    }

    // Store import history
    importHistory.set(importId, { userIds });

    return NextResponse.json({ importId });
  } catch (error) {
    console.error('Error importing users:', error);
    return NextResponse.json(
      { error: 'Failed to import users' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { importId: string } }
) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const importData = importHistory.get(params.importId);
    if (!importData) {
      return NextResponse.json(
        { error: 'Import not found' },
        { status: 404 }
      );
    }

    // Soft delete all users from this import
    await db
      .update(users)
      .set({
        isDeleted: true,
        deletedAt: new Date(),
      })
      .where(inArray(users.id, importData.userIds));

    // Remove from import history
    importHistory.delete(params.importId);

    return NextResponse.json({ message: 'Import reverted successfully' });
  } catch (error) {
    console.error('Error reverting import:', error);
    return NextResponse.json(
      { error: 'Failed to revert import' },
      { status: 500 }
    );
  }
} 