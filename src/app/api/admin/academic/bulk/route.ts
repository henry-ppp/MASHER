import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { courses, terms, courseOfferings, courseMeetings } from '@/db/schema/academic';
import { v4 as uuidv4 } from 'uuid';
import { eq, and, inArray } from 'drizzle-orm';
import { offeringStatusEnum } from '@/db/schema/enums';
import type { InferModel } from 'drizzle-orm';
import { validateXSS } from '@/lib/xss-validator';

// Interface for bulk upload data
export interface BulkUploadRecord {
  type: 'course' | 'term' | 'offering' | 'meeting';
  // Course fields
  subject?: string;
  number?: string;
  title?: string;
  description?: string;
  // Term fields
  code?: string;
  name?: string;
  start_date?: string;
  end_date?: string;
  // Offering fields
  course_id?: string;
  term_id?: string;
  section?: string;
  seats?: number;
  status?: string;
  syllabus_url?: string;
  // Meeting fields
  offering_id?: string;
  day_of_week?: number | string;
  start_time?: string;
  end_time?: string;
}

export interface BulkUploadResponse {
  importId: string;
  imported: {
    courses: number;
    terms: number;
    offerings: number;
    meetings: number;
  };
  errors?: Array<{
    type: string;
    error: string;
  }>;
}

type NewCourse = typeof courses.$inferInsert;
type NewTerm = typeof terms.$inferInsert;
type NewOffering = typeof courseOfferings.$inferInsert;
type NewMeeting = typeof courseMeetings.$inferInsert;

// In-memory storage for import history
const importHistory = new Map<
  string,
  {
    courseIds: string[];
    termIds: string[];
    offeringIds: string[];
    meetingIds: string[];
  }
>();

export async function POST(request: Request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    const data = await request.json();
    if (!Array.isArray(data)) {
      return NextResponse.json(
        { message: 'Data must be an array' },
        { status: 400 }
      );
    }

    // Validate all data for XSS threats
    const validationErrors: string[] = [];
    for (let i = 0; i < data.length; i++) {
      const record = data[i];
      const recordValidation = validateXSS(record);
      if (!recordValidation.isValid) {
        validationErrors.push(`Record ${i + 1}: ${recordValidation.threats.join(', ')}`);
      }
    }

    if (validationErrors.length > 0) {
      return NextResponse.json(
        { 
          message: 'Security threats detected in import data',
          details: validationErrors
        },
        { status: 400 }
      );
    }

    const importId = uuidv4();
    const courseIds: string[] = [];
    const termIds: string[] = [];
    const offeringIds: string[] = [];
    const meetingIds: string[] = [];
    const newlyCreatedCourses: string[] = [];
    const newlyCreatedTerms: string[] = [];
    const newlyCreatedOfferings: string[] = [];
    const newlyCreatedMeetings: string[] = [];
    const errors: { type: string; error: string }[] = [];

    // First pass: Create courses and terms
    for (const record of data) {
      try {
        switch (record.type) {
          case 'course': {
            // Validate individual fields for XSS
            const subjectValidation = validateXSS(record.subject);
            const numberValidation = validateXSS(record.number);
            const titleValidation = validateXSS(record.title);
            const descriptionValidation = validateXSS(record.description);

            if (!subjectValidation.isValid || !numberValidation.isValid || 
                !titleValidation.isValid || !descriptionValidation.isValid) {
              const threats = [
                ...subjectValidation.threats.map(t => `subject: ${t}`),
                ...numberValidation.threats.map(t => `number: ${t}`),
                ...titleValidation.threats.map(t => `title: ${t}`),
                ...descriptionValidation.threats.map(t => `description: ${t}`)
              ];
              errors.push({
                type: 'course',
                error: `XSS threats detected: ${threats.join(', ')}`
              });
              continue;
            }

            // Check if course already exists
            const existingCourse = await db.query.courses.findFirst({
              where: and(
                eq(courses.subject, record.subject),
                eq(courses.number, record.number)
              ),
            });

            if (existingCourse) {
              // Course already exists, use its ID
              courseIds.push(existingCourse.id);
            } else {
              // Create new course
              const newCourse: NewCourse = {
                subject: record.subject,
                number: record.number,
                title: record.title,
                description: record.description,
              };
              const [course] = await db
                .insert(courses)
                .values(newCourse)
                .returning();
              courseIds.push(course.id);
              newlyCreatedCourses.push(course.id);
            }
            break;
          }
          case 'term': {
            // Validate individual fields for XSS
            const codeValidation = validateXSS(record.code);
            const nameValidation = validateXSS(record.name);

            if (!codeValidation.isValid || !nameValidation.isValid) {
              const threats = [
                ...codeValidation.threats.map(t => `code: ${t}`),
                ...nameValidation.threats.map(t => `name: ${t}`)
              ];
              errors.push({
                type: 'term',
                error: `XSS threats detected: ${threats.join(', ')}`
              });
              continue;
            }

            // Check if term already exists
            const existingTerm = await db.query.terms.findFirst({
              where: eq(terms.code, record.code),
            });

            if (existingTerm) {
              // Term already exists, use its ID
              termIds.push(existingTerm.id);
            } else {
              // Create new term
              const newTerm: NewTerm = {
                code: record.code,
                name: record.name,
                startDate: record.start_date ? new Date(record.start_date) : new Date(),
                endDate: record.end_date ? new Date(record.end_date) : new Date(),
              };
              const [term] = await db
                .insert(terms)
                .values(newTerm)
                .returning();
              termIds.push(term.id);
              newlyCreatedTerms.push(term.id);
            }
            break;
          }
        }
      } catch (error) {
        errors.push({
          type: record.type,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    // Second pass: Create offerings
    for (const record of data) {
      if (record.type === 'offering') {
        try {
          // Find course by subject and number
          const [subject, number] = record.course_id.split('-');
          const course = await db.query.courses.findFirst({
            where: and(
              eq(courses.subject, subject),
              eq(courses.number, number)
            ),
          });
          if (!course) {
            throw new Error(`Course not found: ${record.course_id}`);
          }

          // Find term by code
          const term = await db.query.terms.findFirst({
            where: eq(terms.code, record.term_id),
          });
          if (!term) {
            throw new Error(`Term not found: ${record.term_id}`);
          }

          // Check if offering already exists
          const existingOffering = await db.query.courseOfferings.findFirst({
            where: and(
              eq(courseOfferings.courseId, course.id),
              eq(courseOfferings.termId, term.id),
              eq(courseOfferings.section, record.section)
            ),
          });

          if (existingOffering) {
            // Offering already exists, use its ID
            offeringIds.push(existingOffering.id);
          } else {
            // Create new offering
            const newOffering: NewOffering = {
              courseId: course.id,
              termId: term.id,
              section: record.section,
              seats: parseInt(record.seats),
              status: record.status || 'draft',
              startDate: record.start_date ? new Date(record.start_date).toISOString().split('T')[0] : null,
              endDate: record.end_date ? new Date(record.end_date).toISOString().split('T')[0] : null,
              syllabusUrl: record.syllabus_url,
            };
            const [offering] = await db
              .insert(courseOfferings)
              .values(newOffering)
              .returning();
            offeringIds.push(offering.id);
            newlyCreatedOfferings.push(offering.id);
          }
        } catch (error) {
          errors.push({
            type: 'offering',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
    }

    // Third pass: Create meetings
    for (const record of data) {
      if (record.type === 'meeting') {
        try {
          // Find offering by course-term-section
          const [subject, number, termCode, section] = record.offering_id.split('-');
          
          // Find course
          const course = await db.query.courses.findFirst({
            where: and(
              eq(courses.subject, subject),
              eq(courses.number, number)
            ),
          });
          if (!course) {
            throw new Error(`Course not found: ${subject}-${number}`);
          }

          // Find term
          const term = await db.query.terms.findFirst({
            where: eq(terms.code, termCode),
          });
          if (!term) {
            throw new Error(`Term not found: ${termCode}`);
          }

          // Find offering
          const offering = await db.query.courseOfferings.findFirst({
            where: and(
              eq(courseOfferings.courseId, course.id),
              eq(courseOfferings.termId, term.id),
              eq(courseOfferings.section, section)
            ),
          });
          if (!offering) {
            throw new Error(`Offering not found: ${record.offering_id}`);
          }

          // Parse day_of_week - handle both string and number formats
          let dayOfWeek: number;
          if (typeof record.day_of_week === 'string') {
            // Try to parse as number first
            dayOfWeek = parseInt(record.day_of_week);
            if (isNaN(dayOfWeek)) {
              // If not a number, try to match day name
              const dayMap: { [key: string]: number } = {
                'monday': 1, 'mon': 1,
                'tuesday': 2, 'tue': 2,
                'wednesday': 3, 'wed': 3,
                'thursday': 4, 'thu': 4,
                'friday': 5, 'fri': 5,
                'saturday': 6, 'sat': 6,
                'sunday': 7, 'sun': 7
              };
              const dayName = record.day_of_week.toLowerCase();
              dayOfWeek = dayMap[dayName];
              if (!dayOfWeek) {
                throw new Error(`Invalid day of week: ${record.day_of_week}`);
              }
            }
          } else {
            dayOfWeek = record.day_of_week;
          }

          // Ensure day is between 1 and 7
          if (dayOfWeek < 1 || dayOfWeek > 7) {
            throw new Error(`Day of week must be between 1 and 7: ${record.day_of_week}`);
          }

          const newMeeting: NewMeeting = {
            offeringId: offering.id,
            dayOfWeek,
            startTime: record.start_time,
            endTime: record.end_time,
          };
          const [meeting] = await db
            .insert(courseMeetings)
            .values(newMeeting)
            .returning();
          meetingIds.push(meeting.id);
          newlyCreatedMeetings.push(meeting.id);
        } catch (error) {
          errors.push({
            type: 'meeting',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
    }

    // Store import history
    importHistory.set(importId, {
      courseIds,
      termIds,
      offeringIds,
      meetingIds,
    });

    return NextResponse.json({ 
      importId,
      imported: {
        courses: newlyCreatedCourses.length,
        terms: newlyCreatedTerms.length,
        offerings: newlyCreatedOfferings.length,
        meetings: newlyCreatedMeetings.length
      },
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Error importing academic data:', error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Failed to import academic data' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    // Get import ID from query params
    const { searchParams } = new URL(request.url);
    const importId = searchParams.get('importId');
    if (!importId) {
      return NextResponse.json(
        { message: 'Import ID is required' },
        { status: 400 }
      );
    }

    // Get IDs from import history
    const importData = importHistory.get(importId);
    if (!importData) {
      return NextResponse.json(
        { message: 'Import not found' },
        { status: 404 }
      );
    }

    // Delete in reverse order to maintain referential integrity
    if (importData.meetingIds.length > 0) {
      await db
        .delete(courseMeetings)
        .where(inArray(courseMeetings.id, importData.meetingIds));
    }

    if (importData.offeringIds.length > 0) {
      await db
        .delete(courseOfferings)
        .where(inArray(courseOfferings.id, importData.offeringIds));
    }

    if (importData.courseIds.length > 0) {
      await db
        .delete(courses)
        .where(inArray(courses.id, importData.courseIds));
    }

    if (importData.termIds.length > 0) {
      await db
        .delete(terms)
        .where(inArray(terms.id, importData.termIds));
    }

    // Remove from import history
    importHistory.delete(importId);

    return NextResponse.json({ message: 'Import reverted successfully' });
  } catch (error) {
    console.error('Error reverting import:', error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Failed to revert import' },
      { status: 500 }
    );
  }
} 