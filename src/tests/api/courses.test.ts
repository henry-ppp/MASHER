import { describe, it, expect } from 'vitest';
import { db } from '../../db/db';
import { courses } from '../../db/schema/academic';
import { eq } from 'drizzle-orm';
import type { InferModel } from 'drizzle-orm';

type Course = InferModel<typeof courses>;
type NewCourse = typeof courses.$inferInsert;

describe('Courses API', () => {
  let testCourse: Course;

  it('creates a test course', async () => {
    const newCourse: NewCourse = {
      subject: 'TEST',
      number: '101',
      title: 'Test Course',
      description: 'Test Description',
    };

    const [course] = await db
      .insert(courses)
      .values(newCourse)
      .returning();
    testCourse = course;

    expect(testCourse).toBeDefined();
    expect(testCourse.subject).toBe('TEST');
    expect(testCourse.number).toBe('101');
    expect(testCourse.title).toBe('Test Course');

    // Clean up test data
    await db.delete(courses).where(eq(courses.id, testCourse.id));
  });
}); 