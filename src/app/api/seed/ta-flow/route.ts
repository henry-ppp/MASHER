import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { taRequests, taApplications, taAllocations, users, courseOfferings, roles } from '@/db/schema';
import { testTARequests, testTAApplications, testTAAllocations } from '@/lib/seed-data';
import { eq, and, or } from 'drizzle-orm';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function GET() {
  try {
    checkEnvironment();
    
    const requestCount = await db.select().from(taRequests);
    const applicationCount = await db.select().from(taApplications);
    const allocationCount = await db.select().from(taAllocations);
    
    const totalCount = requestCount.length + applicationCount.length + allocationCount.length;
    return NextResponse.json({ count: totalCount });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get TA flow count' }, { status: 500 });
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing data for linking
    const existingOfferings = await db.select().from(courseOfferings);
    
    // Get users by role through the roles table
    const facultyUsers = await db
      .select()
      .from(users)
      .innerJoin(roles, and(eq(users.id, roles.userId), eq(roles.role, 'instructor')));
    
    const taUsers = await db
      .select()
      .from(users)
      .innerJoin(roles, and(eq(users.id, roles.userId), or(eq(roles.role, 'student'), eq(roles.role, 'grad_student'))));

    if (existingOfferings.length === 0) {
      return NextResponse.json(
        { error: 'No course offerings found. Please seed offerings first.' },
        { status: 400 }
      );
    }

    if (facultyUsers.length === 0) {
      return NextResponse.json(
        { error: 'No faculty users found. Please seed users first.' },
        { status: 400 }
      );
    }

    if (taUsers.length === 0) {
      return NextResponse.json(
        { error: 'No TA users found. Please seed users first.' },
        { status: 400 }
      );
    }

    // Clear existing TA flow data
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);

    // Link test data with existing IDs and insert requests first
    const linkedRequests = testTARequests.map((request, index) => ({
      offeringId: existingOfferings[index % existingOfferings.length].id,
      requestedBy: facultyUsers[index % facultyUsers.length].users.id,
      status: request.status as 'draft' | 'submitted' | 'partially_filled' | 'filled' | 'cancelled',
      numberOfTAs: request.numberOfTAs,
      totalHours: request.totalHours,
      requiredSkills: request.requiredSkills,
      requestedAt: request.requestedAt,
      isDeleted: request.isDeleted,
    }));

    // Insert requests first
    const insertedRequests = await db.insert(taRequests).values(linkedRequests).returning();

    // Now link applications using the actual inserted request IDs
    const linkedApplications = testTAApplications.map((application, index) => ({
      applicantId: taUsers[index % taUsers.length].users.id,
      cvUrl: application.cvUrl,
      coverLetter: application.coverLetter,
      status: application.status as 'pending' | 'interview' | 'offered' | 'rejected' | 'withdrawn',
      reviewedBy: application.reviewedBy ? facultyUsers[index % facultyUsers.length].users.id : null,
      reviewedAt: application.reviewedAt,
      appliedAt: application.appliedAt,
    }));

    // Insert applications
    const insertedApplications = await db.insert(taApplications).values(linkedApplications).returning();

    // Now link allocations using the actual inserted application and request IDs
    const linkedAllocations = testTAAllocations.map((allocation, index) => ({
      applicationId: insertedApplications[index % insertedApplications.length].id,
      requestId: insertedRequests[index % insertedRequests.length].id,
      assignedHours: allocation.assignedHours,
      status: allocation.status as 'pending' | 'accepted' | 'declined',
      assignedBy: facultyUsers[index % facultyUsers.length].users.id,
      conflictChecked: allocation.conflictChecked,
      assignedAt: allocation.assignedAt,
    }));

    // Insert allocations
    const insertedAllocations = await db.insert(taAllocations).values(linkedAllocations).returning();

    const totalCount = insertedRequests.length + insertedApplications.length + insertedAllocations.length;

    return NextResponse.json({
      message: `Successfully seeded TA flow data: ${insertedRequests.length} requests, ${insertedApplications.length} applications, ${insertedAllocations.length} allocations`,
      count: totalCount,
    });
  } catch (error) {
    console.error('Error seeding TA flow data:', error);
    return NextResponse.json(
      { error: `Failed to seed TA flow data: ${error}` },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete in reverse order due to foreign key constraints
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);

    return NextResponse.json({
      message: 'All TA flow data deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting TA flow data:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete TA flow data' },
      { status: 500 }
    );
  }
}