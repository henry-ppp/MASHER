import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { roleEnum } from '@/db/schema/enums';
import { eq, inArray } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { hash } from 'bcrypt';
import type { InferModel } from 'drizzle-orm';
import { generatePassword } from '@/lib/utils';

type Role = typeof roleEnum.enumValues[number];
type NewRole = InferModel<typeof roles, 'insert'>;

// In-memory storage for import history
const importHistory = new Map<string, string[]>();

export async function POST(request: Request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 }
      );
    }

    const data = await request.json();
    if (!Array.isArray(data)) {
      return NextResponse.json(
        { message: 'Data must be an array' },
        { status: 400 }
      );
    }

    const importId = crypto.randomUUID();
    const userIds: string[] = [];
    const errors: { email: string; error: string }[] = [];

    for (const userData of data) {
      try {
        const {
          ubc_email,
          username,
          legal_first_name,
          legal_last_name,
          preferred_name,
          phone_number,
          roles: userRoles,
        } = userData;

        // Check if user already exists
        const existingUser = await db.query.users.findFirst({
          where: eq(users.ubcEmail, ubc_email)
        });

        if (existingUser && !existingUser.isDeleted) {
          errors.push({ email: ubc_email, error: 'User already exists' });
          continue;
        }

        // If user exists but is deleted, update them instead of creating new
        if (existingUser?.isDeleted) {
          const [user] = await db
            .update(users)
            .set({
              username,
              legalFirst: legal_first_name,
              legalLast: legal_last_name,
              preferredName: preferred_name,
              phone: phone_number,
              isDeleted: false,
              deletedAt: null,
            })
            .where(eq(users.id, existingUser.id))
            .returning();

          // Create roles
          const userRoleList = userRoles?.split(',').map((r: string) => r.trim()) || [];
          for (const role of userRoleList) {
            if (!roleEnum.enumValues.includes(role as any)) {
              throw new Error(`Invalid role: ${role}`);
            }
            await db.insert(roles).values({
              userId: user.id,
              role: role as any,
              assignedBy: payload.id,
            });
          }

          userIds.push(user.id);
          continue;
        }

        // Generate temporary password for new users
        const tempPassword = generatePassword();
        const passwordHash = await hash(tempPassword, 10);

        const [user] = await db
          .insert(users)
          .values({
            ubcEmail: ubc_email,
            username,
            legalFirst: legal_first_name,
            legalLast: legal_last_name,
            preferredName: preferred_name,
            phone: phone_number,
            passwordHash,
          })
          .returning();

        // Create roles
        const userRoleList = userRoles?.split(',').map((r: string) => r.trim()) || [];
        for (const role of userRoleList) {
          if (!roleEnum.enumValues.includes(role as any)) {
            throw new Error(`Invalid role: ${role}`);
          }
          await db.insert(roles).values({
            userId: user.id,
            role: role as any,
            assignedBy: payload.id,
          });
        }

        userIds.push(user.id);
      } catch (error) {
        errors.push({ 
          email: userData.ubc_email, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }

    // Store import history
    importHistory.set(importId, userIds);

    return NextResponse.json({ 
      importId,
      imported: userIds.length,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Error importing users:', error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Failed to import users' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const importId = searchParams.get('importId');
    if (!importId) {
      return NextResponse.json(
        { message: 'Import ID is required' },
        { status: 400 }
      );
    }

    const userIds = importHistory.get(importId);
    if (!userIds) {
      return NextResponse.json(
        { message: 'Import not found' },
        { status: 404 }
      );
    }

    await db
      .update(users)
      .set({
        isDeleted: true,
        deletedAt: new Date(),
      })
      .where(inArray(users.id, userIds));

    importHistory.delete(importId);

    return NextResponse.json({ message: 'Import reverted successfully' });
  } catch (error) {
    console.error('Error reverting import:', error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Failed to revert import' },
      { status: 500 }
    );
  }
} 