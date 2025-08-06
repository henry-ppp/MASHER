import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { courses } from '@/db/schema/academic';
import { courseOfferings } from '@/db/schema/academic';
import { taAllocations, taApplications, taRequests } from '@/db/schema/taFlow';
import { verifyToken } from '@/lib/auth/jwt';
import { eq, and, gte, desc, inArray } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const termId = searchParams.get('termId');
    const userRoles = payload.roles || [];
    const userId = payload.id || payload.userId;

    // Check if user is a scheduler/admin who can see all TAs
    const canViewAllTAs = userRoles.includes('ta_scheduler') || userRoles.includes('admin') || userRoles.includes('super_admin');
    const isStudent = userRoles.includes('student') || userRoles.includes('grad_student');

    // Get all terms (current, past, and future)
    const allTerms = await db.select().from(terms).orderBy(desc(terms.startDate));
    
    // Format terms for frontend
    const formattedTerms = allTerms.map(term => ({
      id: term.id,
      name: term.name,
      code: term.code,
      startDate: term.startDate,
      endDate: term.endDate,
      isCurrent: term.startDate <= new Date() && term.endDate >= new Date()
    }));

    let coursesData = [];
    let tasData = [];

    // If a specific term is requested, get courses for that term
    if (termId) {
      if (canViewAllTAs) {
        // For schedulers/admins: get all courses for the term
        const offerings = await db.select().from(courseOfferings).where(eq(courseOfferings.termId, termId));
        const allCourses = await db.select().from(courses);
        
        coursesData = offerings.map(offering => {
          const course = allCourses.find(c => c.id === offering.courseId);
          if (!course) {
            console.error('Missing course for offering:', offering);
            return null;
          }
          
          return {
            id: offering.id,
            code: `${course.subject} ${course.number}`,
            name: course.title,
            section: offering.section,
            termId: offering.termId
          };
        }).filter(Boolean);
      } else if (isStudent && userId) {
        // For students: only get courses they're assigned to as TAs
        const studentAssignments = await db
          .select({
            offeringId: courseOfferings.id,
            courseId: courses.id,
            subject: courses.subject,
            number: courses.number,
            title: courses.title,
            section: courseOfferings.section,
            termId: courseOfferings.termId,
            allocationStatus: taAllocations.status,
            assignedHours: taAllocations.assignedHours
          })
          .from(taAllocations)
          .innerJoin(taApplications, eq(taAllocations.applicationId, taApplications.id))
          .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
          .innerJoin(courseOfferings, eq(taRequests.offeringId, courseOfferings.id))
          .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
          .where(
            and(
              eq(taApplications.applicantId, userId),
              eq(courseOfferings.termId, termId),
              eq(taAllocations.status, 'accepted') // Only show accepted assignments
            )
          );

        coursesData = studentAssignments.map(assignment => ({
          id: assignment.offeringId,
          code: `${assignment.subject} ${assignment.number}`,
          name: assignment.title,
          section: assignment.section,
          termId: assignment.termId,
          assignedHours: assignment.assignedHours,
          allocationStatus: assignment.allocationStatus
        }));
      } else {
        // For instructors and other roles: get all courses for the term
        const offerings = await db.select().from(courseOfferings).where(eq(courseOfferings.termId, termId));
        const allCourses = await db.select().from(courses);
        
        coursesData = offerings.map(offering => {
          const course = allCourses.find(c => c.id === offering.courseId);
          if (!course) {
            console.error('Missing course for offering:', offering);
            return null;
          }
          
          return {
            id: offering.id,
            code: `${course.subject} ${course.number}`,
            name: course.title,
            section: offering.section,
            termId: offering.termId
          };
        }).filter(Boolean);
      }

      // If user can view all TAs, get TA data for the term
      if (canViewAllTAs) {
        // This would need to be implemented based on your TA assignment schema
        // For now, returning empty array
        tasData = [];
      }
    }

    return NextResponse.json({
      terms: formattedTerms,
      courses: coursesData,
      tas: tasData,
      currentTerm: formattedTerms.find(term => term.isCurrent) || null,
      canViewAllTAs
    });

  } catch (error) {
    console.error('Error fetching dashboard filters:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 