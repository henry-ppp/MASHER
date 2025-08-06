import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { taAllocations, taApplications, taRequests, courseOfferings, courses, terms, instructors, users, applicationData } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('instructor')) {
      return NextResponse.json({ error: 'Access denied. Instructor role required.' }, { status: 403 });
    }

    // Get term filter from query parameters
    const { searchParams } = new URL(request.url);
    const termId = searchParams.get('termId');

    // Build where conditions
    const whereConditions = [
      eq(instructors.userId, payload.userId),
      eq(taAllocations.status, 'accepted'), // Only finalized assignments
      eq(courseOfferings.isDeleted, false)
    ];

    // Add term filter if provided
    if (termId) {
      whereConditions.push(eq(terms.id, termId));
    }

    // Get instructor's courses with finalized TA assignments
    const instructorAssignments = await db
      .select({
        // Course information
        courseId: courses.id,
        courseCode: courses.subject,
        courseNumber: courses.number,
        courseTitle: courses.title,
        offeringId: courseOfferings.id,
        section: courseOfferings.section,
        termCode: terms.code,
        termName: terms.name,
        termId: terms.id,
        
        // TA assignment information
        allocationId: taAllocations.id,
        allocationStatus: taAllocations.status,
        assignedHours: taAllocations.assignedHours,
        dutyName: taAllocations.dutyName,
        assignedAt: taAllocations.assignedAt,
        
        // TA user information
        taId: users.id,
        taFirstName: users.legalFirst,
        taLastName: users.legalLast,
        taEmail: users.ubcEmail,
        
        // TA application information
        applicationId: taApplications.id,
        applicationStatus: taApplications.status,
        
        // Application data for skills and experience
        studentNumber: applicationData.studentNumber,
        programLevel: applicationData.programLevel,
        yearStanding: applicationData.yearStanding,
        major: applicationData.major,
        gpa: applicationData.gpa,
        percentage: applicationData.percentage,
        department: applicationData.department,
        taSummary: applicationData.taSummary,
        skills: applicationData.skills,
        qualifications: applicationData.qualifications,
        relevantCourses: applicationData.relevantCourses,
        teachingExperience: applicationData.teachingExperience,
      })
      .from(courses)
      .innerJoin(courseOfferings, eq(courses.id, courseOfferings.courseId))
      .innerJoin(terms, eq(courseOfferings.termId, terms.id))
      .innerJoin(instructors, eq(courseOfferings.id, instructors.courseOfferingId))
      .leftJoin(taRequests, eq(courseOfferings.id, taRequests.offeringId))
      .leftJoin(taAllocations, eq(taRequests.id, taAllocations.requestId))
      .leftJoin(taApplications, eq(taAllocations.applicationId, taApplications.id))
      .leftJoin(users, eq(taApplications.applicantId, users.id))
      .leftJoin(applicationData, eq(taApplications.id, applicationData.taApplicationId))
      .where(and(...whereConditions))
      .orderBy(desc(terms.startDate), courses.subject, courses.number);

    // Group assignments by course
    const courseAssignments = instructorAssignments.reduce((acc, assignment) => {
      const courseKey = `${assignment.courseCode} ${assignment.courseNumber}`;
      
      if (!acc[courseKey]) {
        acc[courseKey] = {
          course: {
            id: assignment.courseId,
            code: courseKey,
            title: assignment.courseTitle,
          },
          offering: {
            id: assignment.offeringId,
            section: assignment.section,
            term: {
              code: assignment.termCode,
              name: assignment.termName,
              id: assignment.termId,
            },
          },
          tas: [],
        };
      }
      
      // Add TA assignment if not already present
      const existingTA = acc[courseKey].tas.find(ta => ta.id === assignment.taId);
      if (!existingTA && assignment.taId) {
        acc[courseKey].tas.push({
          id: assignment.taId,
          name: `${assignment.taFirstName} ${assignment.taLastName}`,
          email: assignment.taEmail,
          studentNumber: assignment.studentNumber,
          programLevel: assignment.programLevel,
          yearStanding: assignment.yearStanding,
          major: assignment.major,
          gpa: assignment.gpa,
          percentage: assignment.percentage,
          department: assignment.department,
          taSummary: assignment.taSummary,
          skills: assignment.skills || [],
          qualifications: assignment.qualifications || [],
          relevantCourses: assignment.relevantCourses || [],
          teachingExperience: assignment.teachingExperience,
          assignments: [{
            id: assignment.allocationId,
            status: assignment.allocationStatus,
            assignedHours: assignment.assignedHours,
            dutyName: assignment.dutyName,
            assignedAt: assignment.assignedAt,
          }],
        });
      } else if (existingTA && assignment.allocationId) {
        // Add additional assignment to existing TA
        existingTA.assignments.push({
          id: assignment.allocationId,
          status: assignment.allocationStatus,
          assignedHours: assignment.assignedHours,
          dutyName: assignment.dutyName,
          assignedAt: assignment.assignedAt,
        });
      }
      
      return acc;
    }, {} as Record<string, any>);

    const assignments = Object.values(courseAssignments);

    return NextResponse.json({
      assignments,
      summary: {
        totalCourses: assignments.length,
        totalTAs: assignments.reduce((sum, course) => sum + course.tas.length, 0),
        totalAssignments: assignments.reduce((sum, course) => 
          sum + course.tas.reduce((taSum, ta) => taSum + ta.assignments.length, 0), 0
        ),
      }
    });
  } catch (error) {
    console.error('Error fetching instructor TA assignments:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 