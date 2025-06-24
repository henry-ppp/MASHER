import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '../../../db/db';
import { users } from '../../../db/schema/users';
import { courses, courseOfferings, terms, instructors } from '../../../db/schema/academic';
import { taRequests, taApplications, taAllocations } from '../../../db/schema/taFlow';
import { eq } from 'drizzle-orm';

describe('TA Scheduler API', () => {
  let testTermId: string;
  let testCourseIds: string[];
  let testOfferingIds: string[];
  let testTaIds: string[];
  let testInstructorIds: string[];

  beforeAll(async () => {
    // Clean up any existing test data
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);
    await db.delete(instructors);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(users);
    await db.delete(terms);

    // Create test term
    const [term] = await db.insert(terms).values({
      code: '2024W1',
      name: 'Winter Term 1 2024',
      startDate: new Date(2024, 8, 1),
      endDate: new Date(2024, 11, 31),
    }).returning();
    testTermId = term.id;

    // Create test users (TAs and Instructors)
    const taUsers = await db.insert(users).values([
      { ubcEmail: 'ta1@ubc.ca', username: 'ta1', legalFirst: 'TA', legalLast: 'One', passwordHash: 'hash1' },
      { ubcEmail: 'ta2@ubc.ca', username: 'ta2', legalFirst: 'TA', legalLast: 'Two', passwordHash: 'hash2' },
    ]).returning();
    testTaIds = taUsers.map(u => u.id);

    const instructorUsers = await db.insert(users).values([
      { ubcEmail: 'instructor1@ubc.ca', username: 'instructor1', legalFirst: 'Dr.', legalLast: 'Smith', passwordHash: 'hash3' },
    ]).returning();
    testInstructorIds = instructorUsers.map(u => u.id);

    // Create test courses
    const courseRows = await db.insert(courses).values([
      { subject: 'COSC', number: '101', title: 'Intro to CS', description: '...' },
      { subject: 'COSC', number: '221', title: 'Discrete Math', description: '...' },
    ]).returning();
    testCourseIds = courseRows.map(c => c.id);

    // Create test offerings
    const offeringRows = await db.insert(courseOfferings).values([
      { courseId: testCourseIds[0], termId: testTermId, section: '001', seats: 30, status: 'open' },
      { courseId: testCourseIds[1], termId: testTermId, section: '001', seats: 25, status: 'open' },
    ]).returning();
    testOfferingIds = offeringRows.map(o => o.id);

    // Create instructors for offerings
    await db.insert(instructors).values([
      { userId: testInstructorIds[0], courseOfferingId: testOfferingIds[0], name: 'Dr. Smith' },
      { userId: testInstructorIds[0], courseOfferingId: testOfferingIds[1], name: 'Dr. Smith' },
    ]);

    // Create TA requests
    const requestRows = await db.insert(taRequests).values([
      { offeringId: testOfferingIds[0], requestedBy: testInstructorIds[0], status: 'filled', numberOfTAs: 2, totalHours: 80, requiredSkills: ['SkillA'] },
      { offeringId: testOfferingIds[1], requestedBy: testInstructorIds[0], status: 'filled', numberOfTAs: 1, totalHours: 40, requiredSkills: ['SkillB'] },
    ]).returning();

    // Create applications and allocations
    for (const request of requestRows) {
      const appRows = await db.insert(taApplications).values(
        testTaIds.map(taId => ({
          applicantId: taId,
          requestId: request.id,
          status: 'offered',
        }))
      ).returning();

      // Allocate first TA to each course
      await db.insert(taAllocations).values({
        applicationId: appRows[0].id,
        assignedHours: 40,
        status: 'accepted',
        assignedBy: testInstructorIds[0],
        conflictChecked: true,
      });
    }
  });

  afterAll(async () => {
    // Clean up test data
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);
    await db.delete(instructors);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(users);
    await db.delete(terms);
  });

  it('should return correct summary data', async () => {
    const response = await fetch('http://localhost:3000/api/ta-scheduler/data');
    const data = await response.json();

    expect(data.summary).toBeDefined();
    expect(data.summary.totalTAs).toBe(1); // Only 1 TA is assigned (accepted)
    expect(data.summary.avgAssign).toBe('2.0'); // 2 assignments / 1 TA
    expect(data.summary.unassigned).toBe(0); // Both courses have TAs assigned
    expect(data.summary.heavy).toBe(1); // 1 TA has > 1 assignment
  });

  it('should return correct course data', async () => {
    const response = await fetch('http://localhost:3000/api/ta-scheduler/data');
    const data = await response.json();

    expect(data.courseData).toBeDefined();
    expect(data.courseData).toHaveLength(2);

    const course1 = data.courseData.find((c: any) => c.course === 'COSC101');
    expect(course1).toBeDefined();
    expect(course1.instructor).toBe('Dr. Smith');
    expect(course1.tas).toBe('1');
    expect(course1.courseStatus).toBe('Partially Assigned'); // 1 TA assigned, 2 requested
    expect(course1.weeklyHours).toBe(40);

    const course2 = data.courseData.find((c: any) => c.course === 'COSC221');
    expect(course2).toBeDefined();
    expect(course2.instructor).toBe('Dr. Smith');
    expect(course2.tas).toBe('1');
    expect(course2.courseStatus).toBe('Assigned'); // 1 TA assigned, 1 requested
    expect(course2.weeklyHours).toBe(40);
  });

  it('should handle empty data gracefully', async () => {
    // Clean up data temporarily
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);
    await db.delete(instructors);
    await db.delete(courseOfferings);

    const response = await fetch('http://localhost:3000/api/ta-scheduler/data');
    const data = await response.json();

    expect(data.summary.totalTAs).toBe(0);
    expect(data.summary.avgAssign).toBe('0');
    expect(data.summary.unassigned).toBe(0);
    expect(data.summary.heavy).toBe(0);
    expect(data.courseData).toHaveLength(0);

    // Restore data
    // (This would need to be done in a more sophisticated way in a real test)
  });
}); 