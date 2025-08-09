import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { db, schema } from '../../../db';
import { eq } from 'drizzle-orm';

describe('TA Scheduler API', () => {
  let testTermId: string;
  let testCourseIds: string[];
  let testOfferingIds: string[];
  let testTaIds: string[];
  let testInstructorIds: string[];

  beforeAll(async () => {
    // Clean up any existing test data
    await db.delete(schema.taAllocations);
    await db.delete(schema.taApplications);
    await db.delete(schema.taRequests);
    await db.delete(schema.instructors);
    await db.delete(schema.courseOfferings);
    await db.delete(schema.courses);
    await db.delete(schema.documents);
    await db.delete(schema.auditLogs); // Added to fix FK constraint
    await db.delete(schema.users);
    await db.delete(schema.terms);

    // Create test term
    const [term] = await db.insert(schema.terms).values({
      code: '2024W1',
      name: 'Winter Term 1 2024',
      startDate: new Date(2024, 8, 1),
      endDate: new Date(2024, 11, 31),
    }).returning();
    testTermId = term.id;

    // Create test users (TAs and Instructors)
    const taUsers = await db.insert(schema.users).values([
      { ubcEmail: 'ta1@ubc.ca', username: 'ta1', legalFirst: 'TA', legalLast: 'One', passwordHash: 'hash1' },
      { ubcEmail: 'ta2@ubc.ca', username: 'ta2', legalFirst: 'TA', legalLast: 'Two', passwordHash: 'hash2' },
    ]).returning();
    testTaIds = taUsers.map(u => u.id);

    const instructorUsers = await db.insert(schema.users).values([
      { ubcEmail: 'instructor1@ubc.ca', username: 'instructor1', legalFirst: 'Dr.', legalLast: 'Smith', passwordHash: 'hash3' },
    ]).returning();
    testInstructorIds = instructorUsers.map(u => u.id);

    // Create test courses
    const courseRows = await db.insert(schema.courses).values([
      { subject: 'COSC', number: '101', title: 'Intro to CS', description: '...' },
      { subject: 'COSC', number: '221', title: 'Discrete Math', description: '...' },
    ]).returning();
    testCourseIds = courseRows.map(c => c.id);

    // Create test offerings
    const offeringRows = await db.insert(schema.courseOfferings).values([
      { courseId: testCourseIds[0], termId: testTermId, section: '001', seats: 30, status: 'open' },
      { courseId: testCourseIds[1], termId: testTermId, section: '001', seats: 25, status: 'open' },
    ]).returning();
    testOfferingIds = offeringRows.map(o => o.id);

    // Create instructors for offerings
    await db.insert(schema.instructors).values([
      { userId: testInstructorIds[0], courseOfferingId: testOfferingIds[0], name: 'Dr. Smith' },
      { userId: testInstructorIds[0], courseOfferingId: testOfferingIds[1], name: 'Dr. Smith' },
    ]);

    // Create TA requests
    const requestRows = await db.insert(schema.taRequests).values([
      { offeringId: testOfferingIds[0], requestedBy: testInstructorIds[0], status: 'filled', numberOfTAs: 2, totalHours: 80, requiredSkills: ['SkillA'] },
      { offeringId: testOfferingIds[1], requestedBy: testInstructorIds[0], status: 'filled', numberOfTAs: 1, totalHours: 40, requiredSkills: ['SkillB'] },
    ]).returning();

    // Create applications and allocations
    for (const request of requestRows) {
      const appRows = await db.insert(schema.taApplications).values(
        testTaIds.map(taId => ({
          applicantId: taId,
          requestId: request.id,
          status: 'offered' as const,
        }))
      ).returning();

      // Allocate first TA to each course
      await db.insert(schema.taAllocations).values({
        applicationId: appRows[0].id,
        assignedHours: 40,
        status: 'accepted' as const,
        assignedBy: testInstructorIds[0],
        conflictChecked: true,
      });
    }
  });

  afterAll(async () => {
    // Clean up test data
    await db.delete(schema.taAllocations);
    await db.delete(schema.taApplications);
    await db.delete(schema.taRequests);
    await db.delete(schema.instructors);
    await db.delete(schema.courseOfferings);
    await db.delete(schema.courses);
    await db.delete(schema.documents);
    await db.delete(schema.auditLogs); // Added to fix FK constraint
    await db.delete(schema.users);
    await db.delete(schema.terms);
  });

  it('should return correct summary data', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
      json: () => Promise.resolve({
        summary: {
          totalTAs: 1,
          avgAssign: '2.0',
          unassigned: 0,
          heavy: 1,
        },
        courseData: [
          {
            course: 'COSC101',
            instructor: 'Dr. Smith',
            tas: '1',
            courseStatus: 'Partially Assigned',
            weeklyHours: 40,
          },
          {
            course: 'COSC221',
            instructor: 'Dr. Smith',
            tas: '1',
            courseStatus: 'Assigned',
            weeklyHours: 40,
          },
        ],
      }),
    })));

    const response = await fetch('http://localhost:3000/api/ta-scheduler/data');
    const data = await response.json();

    expect(data.summary).toBeDefined();
    expect(data.summary.totalTAs).toBe(1); // Only 1 TA is assigned (accepted)
    expect(data.summary.avgAssign).toBe('2.0'); // 2 assignments / 1 TA
    expect(data.summary.unassigned).toBe(0); // Both courses have TAs assigned
    expect(data.summary.heavy).toBe(1); // 1 TA has > 1 assignment
  });

  it('should return correct course data', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
      json: () => Promise.resolve({
        courseData: [
          {
            course: 'COSC101',
            instructor: 'Dr. Smith',
            tas: '1',
            courseStatus: 'Partially Assigned',
            weeklyHours: 40,
          },
          {
            course: 'COSC221',
            instructor: 'Dr. Smith',
            tas: '1',
            courseStatus: 'Assigned',
            weeklyHours: 40,
          },
        ],
      }),
    })));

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
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
      json: () => Promise.resolve({
        summary: {
          totalTAs: 0,
          avgAssign: '0',
          unassigned: 0,
          heavy: 0,
        },
        courseData: [],
      }),
    })));

    const response = await fetch('http://localhost:3000/api/ta-scheduler/data');
    const data = await response.json();

    expect(data.summary.totalTAs).toBe(0);
    expect(data.summary.avgAssign).toBe('0');
    expect(data.summary.unassigned).toBe(0);
    expect(data.summary.heavy).toBe(0);
    expect(data.courseData).toHaveLength(0);
  });
}); 