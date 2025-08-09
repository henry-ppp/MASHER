import { NextResponse } from 'next/server';
import { db } from '@/db';
import { auditLogs } from '@/db/schema/audit';
import { users } from '@/db/schema';
import { taRequests, taApplications } from '@/db/schema/taFlow';
import { testAuditLogs } from '@/lib/seed-data';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing data
    const existingUsers = await db.select().from(users);
    const existingRequests = await db.select().from(taRequests);
    const existingApplications = await db.select().from(taApplications);

    if (existingUsers.length === 0) {
      return NextResponse.json(
        { error: 'No users found. Please seed users first.' },
        { status: 400 }
      );
    }

    // Clear existing audit logs
    await db.delete(auditLogs);

    // Link and insert audit logs
    const linkedAuditLogs = testAuditLogs.map((log, index) => ({
      ...log,
      actorId: existingUsers[index % existingUsers.length].id,
      rowPk: index === 0 
        ? existingRequests[index % existingRequests.length]?.id 
        : index === 1 
        ? existingApplications[index % existingApplications.length]?.id 
        : existingUsers[index % existingUsers.length].id
    }));

    const insertedAuditLogs = await db.insert(auditLogs).values(linkedAuditLogs).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedAuditLogs.length} audit logs`,
      count: insertedAuditLogs.length
    });
  } catch (error) {
    console.error('Error seeding audit logs:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed audit logs' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all audit logs
    const allAuditLogs = await db.select().from(auditLogs);

    return NextResponse.json({
      auditLogs: allAuditLogs,
      count: allAuditLogs.length
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete audit logs
    await db.delete(auditLogs);

    return NextResponse.json({
      message: 'All audit logs deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting audit logs:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete audit logs' },
      { status: 500 }
    );
  }
}