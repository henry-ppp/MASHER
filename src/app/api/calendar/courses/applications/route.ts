import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { taAllocations, taApplications, users, taRequests } from '@/db/schema';
import { eq, inArray } from 'drizzle-orm';

// GET: List all TA applications for an offeringId
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const offeringId = searchParams.get('offeringId');
  if (!offeringId) {
    return NextResponse.json({ error: 'Missing offeringId' }, { status: 400 });
  }

  // 1. Find all requests for this offering
  const requests = await db.select().from(taRequests).where(eq(taRequests.offeringId, offeringId));
  const requestIds = requests.map(r => r.id);
  if (requestIds.length === 0) {
    return NextResponse.json([]); // No requests, so no applications
  }

  // 2. Find all allocations for those requests
  const allocations = await db.select().from(taAllocations).where(inArray(taAllocations.requestId, requestIds));
  const applicationIds = allocations.map(a => a.applicationId);
  if (applicationIds.length === 0) {
    return NextResponse.json([]); // No allocations, so no applications
  }

  // 3. Get applications and join with users
  const applications = await db
    .select()
    .from(taApplications)
    .innerJoin(users, eq(taApplications.applicantId, users.id))
    .where(inArray(taApplications.id, applicationIds));

  const result = applications.map(row => ({
    applicationId: row.ta_applications.id,
    applicantId: row.users.id,
    name: row.users.legalFirst + ' ' + row.users.legalLast,
    email: row.users.ubcEmail,
    status: row.ta_applications.status,
  }));

  return NextResponse.json(result);
} 