import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { auditLogs } from '@/db/schema/audit';
import { availabilityBlocks } from '@/db/schema/availability';
import { documents } from '@/db/schema/documents';
import { feedback } from '@/db/schema/feedback';
import { notificationPreferences, notifications } from '@/db/schema/notifications';
import { taAllocations, taApplications, taRequests } from '@/db/schema/taFlow';
import { testUsers, hashPasswords } from '@/lib/seed-data';
import { eq } from 'drizzle-orm';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function GET() {
  try {
    checkEnvironment();
    
    const userCount = await db.select().from(users);
    return NextResponse.json({ count: userCount.length });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get user count' }, { status: 500 });
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Hash passwords for all users
    const hashedUsers = await hashPasswords();

    // Clear existing data in correct order (due to foreign key constraints)
    // Delete in reverse dependency order
    await db.delete(auditLogs);
    await db.delete(availabilityBlocks);
    await db.delete(documents);
    await db.delete(feedback);
    await db.delete(notificationPreferences);
    await db.delete(notifications);
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);
    await db.delete(roles);
    await db.delete(users);

    // Insert users
    const insertedUsers = await db.insert(users).values(hashedUsers).returning();

    // Insert roles for each user
    const rolesData = testUsers.flatMap((user, index) => 
      user.roles.map(role => ({
        userId: insertedUsers[index].id,
        role: role as 'super_admin' | 'admin' | 'instructor' | 'grad_student' | 'student' | 'ta_scheduler',
      }))
    );

    await db.insert(roles).values(rolesData);

    return NextResponse.json({
      message: `Successfully seeded ${insertedUsers.length} users`,
      count: insertedUsers.length,
    });
  } catch (error) {
    console.error('Error seeding users:', error);
    return NextResponse.json(
      { error: `Failed to seed users: ${error}` },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete in reverse dependency order
    await db.delete(auditLogs);
    await db.delete(feedback);
    await db.delete(documents);
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);
    await db.delete(notificationPreferences);
    await db.delete(notifications);
    await db.delete(availabilityBlocks);
    await db.delete(roles);
    await db.delete(users);

    return NextResponse.json({
      message: 'All users and related data deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting users:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete users' },
      { status: 500 }
    );
  }
}