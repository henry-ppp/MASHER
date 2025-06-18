import { describe, it, expect } from 'vitest';
import { db } from '../../db/db';
import { courses, terms, courseOfferings } from '../../db/schema/academic';
import { offeringStatusEnum } from '../../db/schema/enums';
import { eq } from 'drizzle-orm';
import { createTestToken } from '../setup/auth';
import type { InferModel } from 'drizzle-orm';

type Course = InferModel<typeof courses>;
type Term = InferModel<typeof terms>;
type CourseOffering = InferModel<typeof courseOfferings>;
type NewCourseOffering = typeof courseOfferings.$inferInsert;

describe('Offerings API', () => {
  let testToken: string;
  let testCourse: Course;
  let testTerm: Term;
  let testOffering: CourseOffering;

  it('creates a test offering', async () => {
    // Create test course with unique values
    const uniqueId = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const [course] = await db
      .insert(courses)
      .values({
        subject: `TEST${uniqueId}`,
        number: `101`,
        title: 'Test Course',
        description: 'Test Description',
      })
      .returning();
    testCourse = course;

    // Create test term
    const [term] = await db
      .insert(terms)
      .values({
        code: `2024W${uniqueId}`,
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

    expect(testOffering).toBeDefined();
    expect(testOffering.courseId).toBe(testCourse.id);
    expect(testOffering.termId).toBe(testTerm.id);
    expect(testOffering.section).toBe('001');

    // Clean up test data
    await db.delete(courseOfferings).where(eq(courseOfferings.id, testOffering.id));
    await db.delete(terms).where(eq(terms.id, testTerm.id));
    await db.delete(courses).where(eq(courses.id, testCourse.id));
  });
}); 