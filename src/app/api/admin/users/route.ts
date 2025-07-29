import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { eq } from 'drizzle-orm';
import { roleEnum } from '@/db/schema/enums';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const allUsers = await db.select().from(users);
    const allUserRoles = await db.select().from(roles);

    // Combine user data with roles
    const usersWithRoles = allUsers.map(user => ({
      ...user,
      roles: allUserRoles
        .filter(ur => ur.userId === user.id)
        .map(ur => ur.role),
    }));

    return NextResponse.json(usersWithRoles);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const { ubcEmail, username, legalFirst, legalLast, preferredName, phone, roles: userRoles } = body;

    if (!ubcEmail || !username || !legalFirst || !legalLast) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate roles
    if (!Array.isArray(userRoles) || !userRoles.every(role => roleEnum.enumValues.includes(role))) {
      return NextResponse.json(
        { error: 'Invalid roles' },
        { status: 400 }
      );
    }

    // Create user
    const [newUser] = await db.insert(users).values({
      ubcEmail,
      username,
      legalFirst,
      legalLast,
      preferredName,
      phone,
      passwordHash: '', // TODO: Generate a temporary password
      isVerified: false,
      isDeleted: false,
    }).returning();

    // Create user roles
    if (userRoles.length > 0) {
      await db.insert(roles).values(
        userRoles.map(role => ({
          userId: newUser.id,
          role,
          assignedBy: payload.id,
        }))
      );
    }

    return NextResponse.json({
      ...newUser,
      roles: userRoles,
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { ubcEmail, username, legalFirst, legalLast, preferredName, phone, roles: userRoles } = body;

    if (!ubcEmail || !username || !legalFirst || !legalLast) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate roles
    if (!Array.isArray(userRoles) || !userRoles.every(role => roleEnum.enumValues.includes(role))) {
      return NextResponse.json(
        { error: 'Invalid roles' },
        { status: 400 }
      );
    }

    // Update user
    const [updatedUser] = await db
      .update(users)
      .set({
        ubcEmail,
        username,
        legalFirst,
        legalLast,
        preferredName,
        phone,
      })
      .where(eq(users.id, id))
      .returning();

    if (!updatedUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Update user roles
    await db.delete(roles).where(eq(roles.userId, id));
    if (userRoles.length > 0) {
      await db.insert(roles).values(
        userRoles.map(role => ({
          userId: id,
          role,
          assignedBy: payload.id,
        }))
      );
    }

    return NextResponse.json({
      ...updatedUser,
      roles: userRoles,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Delete user roles first (cascade will handle this automatically)
    const [deletedUser] = await db
      .update(users)
      .set({ isDeleted: true, deletedAt: new Date() })
      .where(eq(users.id, id))
      .returning();

    if (!deletedUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(deletedUser);
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Reactivate user by setting isDeleted to false
    const [reactivatedUser] = await db
      .update(users)
      .set({ isDeleted: false, deletedAt: null })
      .where(eq(users.id, id))
      .returning();

    if (!reactivatedUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch user roles
    const userRoles = await db.query.roles.findMany({
      where: eq(roles.userId, id)
    });

    return NextResponse.json({
      ...reactivatedUser,
      roles: userRoles.map(r => r.role),
    });
  } catch (error) {
    console.error('Error reactivating user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 