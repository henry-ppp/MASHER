import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { taAllocations, taApplications, users, taRequests } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// GET: List all duties for an offeringId
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const offeringId = searchParams.get('offeringId');
  if (!offeringId) {
    return NextResponse.json({ error: 'Missing offeringId' }, { status: 400 });
  }

  // Find all allocations for this offering
  const allocations = await db
    .select()
    .from(taAllocations)
    .innerJoin(taApplications, eq(taAllocations.applicationId, taApplications.id))
    .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
    .innerJoin(users, eq(taApplications.applicantId, users.id))
    .where(eq(taRequests.offeringId, offeringId));

  const result = allocations.map(row => ({
    id: row.ta_allocations.id,
    dutyName: row.ta_allocations.dutyName,
    assignedHours: row.ta_allocations.assignedHours,
    useCourseMeetingTime: row.ta_allocations.useCourseMeetingTime,
    ta: {
      id: row.users.id,
      name: row.users.legalFirst + ' ' + row.users.legalLast,
      email: row.users.ubcEmail,
    },
    status: row.ta_allocations.status,
  }));

  return NextResponse.json(result);
}

// POST: Add a new duty
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { applicationId, requestId, dutyName, assignedHours, useCourseMeetingTime, offeringId } = body;
  
  // Support both requestId (legacy) and offeringId (new)
  let finalRequestId = requestId;
  
  if (offeringId && !requestId) {
    // Find existing ta_request for this offering
    const existingRequest = await db
      .select()
      .from(taRequests)
      .where(eq(taRequests.offeringId, offeringId))
      .limit(1);
    
    if (existingRequest.length > 0) {
      finalRequestId = existingRequest[0].id;
    } else {
      // Create a new ta_request for this offering
      const [newRequest] = await db.insert(taRequests).values({
        offeringId,
        requestedBy: null, // We don't have user context here, could be made optional
        status: 'submitted',
        numberOfTAs: 1,
        totalHours: assignedHours || 0,
        requiredSkills: ['General TA Skills'],
        requestedAt: new Date(),
        updatedAt: new Date(),
      }).returning();
      finalRequestId = newRequest.id;
    }
  }
  
  if (!applicationId || !finalRequestId || !dutyName || !assignedHours) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  
  const [allocation] = await db.insert(taAllocations).values({
    applicationId,
    requestId: finalRequestId,
    dutyName,
    assignedHours,
    useCourseMeetingTime: useCourseMeetingTime ?? true,
    status: 'pending',
    conflictChecked: true,
    assignedAt: new Date(),
  }).returning();
  return NextResponse.json(allocation);
}

// PATCH: Edit a duty
export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, dutyName, assignedHours, useCourseMeetingTime } = body;
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  const [allocation] = await db.update(taAllocations)
    .set({
      ...(dutyName !== undefined ? { dutyName } : {}),
      ...(assignedHours !== undefined ? { assignedHours } : {}),
      ...(useCourseMeetingTime !== undefined ? { useCourseMeetingTime } : {}),
    })
    .where(eq(taAllocations.id, id))
    .returning();
  return NextResponse.json(allocation);
}

// DELETE: Remove a duty
export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  await db.delete(taAllocations).where(eq(taAllocations.id, id));
  return NextResponse.json({ success: true });
} 