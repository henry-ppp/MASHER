import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { courseOfferings, courses, terms, instructors } from '@/db/schema/academic';
import { taRequests } from '@/db/schema/taFlow';
import { eq, and, isNull } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    // Verify authentication (only super admin, admin or ta_scheduler can send notifications)
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    const payload = await verifyToken(token);
    
    if (!payload?.roles?.includes('admin') && !payload?.roles?.includes('ta_scheduler') && !payload?.roles?.includes('super_admin')) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    const { courseId, termCode } = body;

    if (!courseId || !termCode) {
      return NextResponse.json({ error: 'Course ID and Term Code are required' }, { status: 400 });
    }

    console.log(`🔔 Sending TA request reminder for course ${courseId} in term ${termCode}`);

    // Get course details
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId)
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Get term details
    const term = await db.query.terms.findFirst({
      where: eq(terms.code, termCode)
    });

    if (!term) {
      return NextResponse.json({ error: 'Term not found' }, { status: 404 });
    }

    // Get all offerings for this course in this term
    const offerings = await db
      .select()
      .from(courseOfferings)
      .where(
        and(
          eq(courseOfferings.courseId, courseId),
          eq(courseOfferings.termId, term.id),
          eq(courseOfferings.isDeleted, false)
        )
      );

    if (offerings.length === 0) {
      return NextResponse.json({ error: 'No offerings found for this course and term' }, { status: 404 });
    }

    // Get all instructor assignments
    const instructorAssignmentsData = await db
      .select()
      .from(instructors);

    // Filter instructors to only those assigned to offerings for this course and term
    const relevantInstructors = instructorAssignmentsData.filter(assignment => {
      const offering = offerings.find(o => o.id === assignment.courseOfferingId);
      return offering && offering.courseId === courseId && offering.termId === term.id;
    });

    if (relevantInstructors.length === 0) {
      return NextResponse.json({ error: 'No instructor assignments found for this course and term' }, { status: 404 });
    }

    // Check which instructors haven't submitted TA requests
    const instructorsWithoutRequests: string[] = [];

    for (const assignment of relevantInstructors) {
      // Check if there's a TA request for this instructor and course offering
      const existingRequest = await db
        .select()
        .from(taRequests)
        .where(
          and(
            eq(taRequests.requestedBy, assignment.userId),
            eq(taRequests.offeringId, assignment.courseOfferingId)
          )
        )
        .limit(1);

      if (existingRequest.length === 0) {
        instructorsWithoutRequests.push(assignment.userId);
      }
    }

    if (instructorsWithoutRequests.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: 'All instructors have already submitted TA requests for this course' 
      });
    }

    // Send notifications to instructors who haven't submitted TA requests
    const courseName = `${course.subject} ${course.number}`;
    const notificationPromises = instructorsWithoutRequests.map(instructorId =>
      notificationService.createDualNotification({
        recipientId: instructorId,
        title: 'TA Request Reminder',
        body: `You have been assigned to teach ${courseName} (${term.code}) but have not yet submitted your TA request. Please log into the system and submit your TA requirements as soon as possible.`,
        metadata: {
          type: 'ta_request_reminder',
          courseId,
          courseName,
          termCode,
          termName: term.name,
        },
      })
    );

    await Promise.all(notificationPromises);

    console.log(`✅ Sent TA request reminders to ${instructorsWithoutRequests.length} instructors for ${courseName} (${termCode})`);

    return NextResponse.json({ 
      success: true, 
      message: `Sent TA request reminders to ${instructorsWithoutRequests.length} instructor(s)`,
      instructorsNotified: instructorsWithoutRequests.length,
      courseName,
      termCode
    });

  } catch (error) {
    console.error('Error sending instructor TA reminders:', error);
    return NextResponse.json({ 
      error: 'Failed to send instructor TA reminders',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
