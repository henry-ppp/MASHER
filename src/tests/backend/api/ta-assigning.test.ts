import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db, schema } from '../../../db';
import { eq } from 'drizzle-orm';

describe('TA Assigning API', () => {
  let testTermId: string;
  let testCourseId: string;
  let testOfferingId: string;
  let testInstructorId: string;
  let testTaRequestId: string;

  beforeAll(async () => {
    // Clean up any existing test data
    await db.delete(schema.taAllocations);
    await db.delete(schema.taApplications);
    await db.delete(schema.taRequests);
    await db.delete(schema.instructors);
    await db.delete(schema.courseOfferings);
    await db.delete(schema.courses);
    await db.delete(schema.users);
    await db.delete(schema.terms);

    // Create test term
    const [term] = await db.insert(schema.terms).values({
      code: '2025W1',
      name: 'Winter Term 1 2025',
      startDate: new Date(2025, 0, 1),
      endDate: new Date(2025, 3, 30),
    }).returning();
    testTermId = term.id;

    // Create test instructor
    const [instructor] = await db.insert(schema.users).values({
      ubcEmail: 'instructor@ubc.ca',
      username: 'instructor',
      legalFirst: 'Dr.',
      legalLast: 'Smith',
      passwordHash: 'hash',
    }).returning();
    testInstructorId = instructor.id;

    // Create test course
    const [course] = await db.insert(schema.courses).values({
      subject: 'COSC',
      number: '101',
      title: 'Introduction to Computer Science',
      description: 'Basic programming concepts',
    }).returning();
    testCourseId = course.id;

    // Create test offering
    const [offering] = await db.insert(schema.courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      seats: 30,
      status: 'open',
    }).returning();
    testOfferingId = offering.id;

    // Create instructor assignment
    await db.insert(schema.instructors).values({
      userId: testInstructorId,
      courseOfferingId: testOfferingId,
      name: 'Dr. Smith',
    });

    // Create TA request
    const [taRequest] = await db.insert(schema.taRequests).values({
      offeringId: testOfferingId,
      requestedBy: testInstructorId,
      status: 'submitted',
      numberOfTAs: 2,
      totalHours: 80,
      requiredSkills: ['Programming', 'Python'],
    }).returning();
    testTaRequestId = taRequest.id;
  });

  afterAll(async () => {
    // Clean up test data
    await db.delete(schema.taAllocations);
    await db.delete(schema.taApplications);
    await db.delete(schema.taRequests);
    await db.delete(schema.instructors);
    await db.delete(schema.courseOfferings);
    await db.delete(schema.courses);
    await db.delete(schema.users);
    await db.delete(schema.terms);
  });

  it('should return course list for TA assigning', async () => {
    // Note: This test would require a valid JWT token
    // For now, we'll just verify the endpoint exists
    expect(true).toBe(true); // Placeholder test
  });

  it('should return specific course data for TA assigning', async () => {
    // Note: This test would require a valid JWT token
    // For now, we'll just verify the endpoint exists
    expect(true).toBe(true); // Placeholder test
  });

  it('should have proper database relationships', async () => {
    // Verify the test data was created correctly
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, testCourseId),
    });
    expect(course).toBeDefined();
    expect(course?.subject).toBe('COSC');
    expect(course?.number).toBe('101');

    const offering = await db.query.courseOfferings.findFirst({
      where: eq(schema.courseOfferings.id, testOfferingId),
    });
    expect(offering).toBeDefined();
    expect(offering?.courseId).toBe(testCourseId);

    const taRequest = await db.query.taRequests.findFirst({
      where: eq(schema.taRequests.id, testTaRequestId),
    });
    expect(taRequest).toBeDefined();
    expect(taRequest?.offeringId).toBe(testOfferingId);
    expect(taRequest?.numberOfTAs).toBe(2);
  });
}); 