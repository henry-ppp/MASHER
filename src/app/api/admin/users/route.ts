import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { eq } from 'drizzle-orm';
import { roleEnum } from '@/db/schema/enums';
import { withSimpleAuditLog } from '@/utils/withAuditLog';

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
  // Declare variables at function scope for access in catch block
  let body: any;
  
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    body = await request.json();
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

    // Create user with audit logging
    const auditResult = await withSimpleAuditLog(
      async () => {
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

        return {
          ...newUser,
          roles: userRoles,
        };
      },
      {
        id: payload.id,
        email: payload.email,
        roles: payload.roles,
        preferredName: payload.email.split('@')[0] || 'Unknown User',
        legalFirstName: payload.email.split('@')[0] || 'Unknown User'
      },
      "USER_CREATED",
      "user_management",
      {
        newUserId: null, // Will be set after user creation
        newUserEmail: ubcEmail,
        newUsername: username,
        newUserFirstName: legalFirst,
        newUserLastName: legalLast,
        assignedRoles: userRoles,
        createdBy: payload.email
      }
    );

    if (!auditResult.success) {
      console.warn('Audit logging failed for user creation:', auditResult.error);
    }

    return NextResponse.json(auditResult.data);
  } catch (error) {
    console.error('Error creating user:', error);
    
    // Log audit event for failed user creation
    try {
      await withSimpleAuditLog(
        async () => ({ error: error instanceof Error ? error.message : 'Unknown error' }),
        {
          id: 'system',
          email: 'system@masher.ubc.ca',
          roles: ['system'],
          preferredName: 'System',
          legalFirstName: 'System'
        },
        "USER_CREATION_FAILED",
        "user_management",
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          attemptedUserEmail: body?.ubcEmail || 'unknown',
          attemptedUsername: body?.username || 'unknown',
          attemptedRoles: body?.roles || []
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event for failed user creation:", auditError);
    }
    
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  // Declare variables at function scope for access in catch block
  let searchParams: URLSearchParams;
  
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    searchParams = new URL(request.url).searchParams;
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

    // Get existing user data for audit logging
    const existingUser = await db.query.users.findFirst({
      where: eq(users.id, id)
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get existing roles for audit logging
    const existingRoles = await db.query.roles.findMany({
      where: eq(roles.userId, id)
    });

    // Update user with audit logging
    const auditResult = await withSimpleAuditLog(
      async () => {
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

        return {
          ...updatedUser,
          roles: userRoles,
        };
      },
      {
        id: payload.id,
        email: payload.email,
        roles: payload.roles,
        preferredName: payload.email.split('@')[0] || 'Unknown User',
        legalFirstName: payload.email.split('@')[0] || 'Unknown User'
      },
      "USER_UPDATED",
      "user_management",
      {
        userId: id,
        userEmail: existingUser.ubcEmail,
        beforeState: {
          email: existingUser.ubcEmail,
          username: existingUser.username,
          firstName: existingUser.legalFirst,
          lastName: existingUser.legalLast,
          preferredName: existingUser.preferredName,
          phone: existingUser.phone,
          roles: existingRoles.map(r => r.role)
        },
        afterState: {
          email: ubcEmail,
          username,
          firstName: legalFirst,
          lastName: legalLast,
          preferredName,
          phone,
          roles: userRoles
        },
        updatedBy: payload.email
      }
    );

    if (!auditResult.success) {
      console.warn('Audit logging failed for user update:', auditResult.error);
    }

    return NextResponse.json(auditResult.data);
  } catch (error) {
    console.error('Error updating user:', error);
    
    // Log audit event for failed user update
    try {
      await withSimpleAuditLog(
        async () => ({ error: error instanceof Error ? error.message : 'Unknown error' }),
        {
          id: 'system',
          email: 'system@masher.ubc.ca',
          roles: ['system'],
          preferredName: 'System',
          legalFirstName: 'System'
        },
        "USER_UPDATE_FAILED",
        "user_management",
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          userId: searchParams.get('id') || 'unknown'
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event for failed user update:", auditError);
    }
    
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  // Declare variables at function scope for access in catch block
  let searchParams: URLSearchParams;
  
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    searchParams = new URL(request.url).searchParams;
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get existing user data for audit logging
    const existingUser = await db.query.users.findFirst({
      where: eq(users.id, id)
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get existing roles for audit logging
    const existingRoles = await db.query.roles.findMany({
      where: eq(roles.userId, id)
    });

    // Deactivate user with audit logging
    const auditResult = await withSimpleAuditLog(
      async () => {
        const [deletedUser] = await db
          .update(users)
          .set({ isDeleted: true, deletedAt: new Date() })
          .where(eq(users.id, id))
          .returning();

        return deletedUser;
      },
      {
        id: payload.id,
        email: payload.email,
        roles: payload.roles,
        preferredName: payload.email.split('@')[0] || 'Unknown User',
        legalFirstName: payload.email.split('@')[0] || 'Unknown User'
      },
      "USER_DEACTIVATED",
      "user_management",
      {
        userId: id,
        userEmail: existingUser.ubcEmail,
        userName: existingUser.username,
        userFirstName: existingUser.legalFirst,
        userLastName: existingUser.legalLast,
        userRoles: existingRoles.map(r => r.role),
        deactivatedBy: payload.email,
        deactivationReason: 'admin_action'
      }
    );

    if (!auditResult.success) {
      console.warn('Audit logging failed for user deactivation:', auditResult.error);
    }

    return NextResponse.json(auditResult.data);
  } catch (error) {
    console.error('Error deleting user:', error);
    
    // Log audit event for failed user deactivation
    try {
      await withSimpleAuditLog(
        async () => ({ error: error instanceof Error ? error.message : 'Unknown error' }),
        {
          id: 'system',
          email: 'system@masher.ubc.ca',
          roles: ['system'],
          preferredName: 'System',
          legalFirstName: 'System'
        },
        "USER_DEACTIVATION_FAILED",
        "user_management",
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          userId: searchParams?.get('id') || 'unknown'
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event for failed user deactivation:", auditError);
    }
    
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  // Declare variables at function scope for access in catch block
  let searchParams: URLSearchParams;
  
  try {
    const token = request.headers.get('Authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    searchParams = new URL(request.url).searchParams;
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get existing user data for audit logging
    const existingUser = await db.query.users.findFirst({
      where: eq(users.id, id)
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get existing roles for audit logging
    const existingRoles = await db.query.roles.findMany({
      where: eq(roles.userId, id)
    });

    // Reactivate user with audit logging
    const auditResult = await withSimpleAuditLog(
      async () => {
        const [reactivatedUser] = await db
          .update(users)
          .set({ isDeleted: false, deletedAt: null })
          .where(eq(users.id, id))
          .returning();

        return {
          ...reactivatedUser,
          roles: existingRoles.map(r => r.role),
        };
      },
      {
        id: payload.id,
        email: payload.email,
        roles: payload.roles,
        preferredName: payload.email.split('@')[0] || 'Unknown User',
        legalFirstName: payload.email.split('@')[0] || 'Unknown User'
      },
      "USER_REACTIVATED",
      "user_management",
      {
        userId: id,
        userEmail: existingUser.ubcEmail,
        userName: existingUser.username,
        userFirstName: existingUser.legalFirst,
        userLastName: existingUser.legalLast,
        userRoles: existingRoles.map(r => r.role),
        reactivatedBy: payload.email,
        reactivationReason: 'admin_action'
      }
    );

    if (!auditResult.success) {
      console.warn('Audit logging failed for user reactivation:', auditResult.error);
    }

    return NextResponse.json(auditResult.data);
  } catch (error) {
    console.error('Error reactivating user:', error);
    
    // Log audit event for failed user reactivation
    try {
      await withSimpleAuditLog(
        async () => ({ error: error instanceof Error ? error.message : 'Unknown error' }),
        {
          id: 'system',
          email: 'system@masher.ubc.ca',
          roles: ['system'],
          preferredName: 'System',
          legalFirstName: 'System'
        },
        "USER_REACTIVATION_FAILED",
        "user_management",
        {
          error: error instanceof Error ? error.message : 'Unknown error',
          userId: searchParams?.get('id') || 'unknown'
        }
      );
    } catch (auditError) {
      console.error("Failed to log audit event for failed user reactivation:", auditError);
    }
    
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 