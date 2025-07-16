import { describe, it, expect } from 'vitest';
import { db } from '@/db/db';
import { courses, terms, courseOfferings, courseMeetings } from '@/db/schema/academic';
import { offeringStatusEnum } from '@/db/schema/enums';
import { eq } from 'drizzle-orm';
// import { createTestToken } from '../setup/auth';
import type { InferModel } from 'drizzle-orm';
import { schema } from '@/db';

type Course = InferModel<typeof courses>;
type Term = InferModel<typeof terms>;
type CourseOffering = InferModel<typeof courseOfferings>;
type CourseMeeting = InferModel<typeof courseMeetings>;
type NewCourseOffering = typeof courseOfferings.$inferInsert;
type NewCourseMeeting = typeof courseMeetings.$inferInsert;

describe('Meetings API', () => {
  let testToken: string;
  let testCourse: Course;
  let testTerm: Term;
  let testOffering: CourseOffering;
  let testMeeting: CourseMeeting;

  it('creates a test meeting', async () => {
    // Create test course
    const [course] = await db
      .insert(courses)
      .values({
        subject: 'TEST',
        number: '101',
        title: 'Test Course',
        description: 'Test Description',
      })
      .returning();
    testCourse = course;

    await db.delete(schema.terms); // Clean up before inserting
    // Create test term
    const [term] = await db
      .insert(terms)
      .values({
        code: '2024W1',
        name: 'Winter 2024',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-04-30'),
      })
      .returning();
    testTerm = term;

    // Create test offering
    const newOffering: NewCourseOffering = {
      courseId: testCourse.id,
      termId: testTerm.id,
      section: '001',
      seats: 30,
      status: offeringStatusEnum.enumValues[0], // 'draft'
      startDate: '2024-01-01',
      endDate: '2024-04-30',
      isDeleted: false,
    };

    const [offering] = await db
      .insert(courseOfferings)
      .values(newOffering)
      .returning();
    testOffering = offering;

    // Create test meeting
    const newMeeting: NewCourseMeeting = {
      offeringId: testOffering.id,
      dayOfWeek: 1, // Monday
      startTime: '09:00:00',
      endTime: '10:30:00',
    };

    const [meeting] = await db
      .insert(courseMeetings)
      .values(newMeeting)
      .returning();
    testMeeting = meeting;

    expect(testMeeting).toBeDefined();
    expect(testMeeting.offeringId).toBe(testOffering.id);
    expect(testMeeting.dayOfWeek).toBe(1);
    expect(testMeeting.startTime).toBe('09:00:00');
    expect(testMeeting.endTime).toBe('10:30:00');

    // Clean up test data
    await db.delete(courseMeetings).where(eq(courseMeetings.id, testMeeting.id));
    await db.delete(courseOfferings).where(eq(courseOfferings.id, testOffering.id));
    await db.delete(terms).where(eq(terms.id, testTerm.id));
    await db.delete(courses).where(eq(courses.id, testCourse.id));
  });
}); 