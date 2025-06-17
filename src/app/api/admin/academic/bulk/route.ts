import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { courses, terms, courseOfferings, courseMeetings } from '@/db/schema/academic';
import { v4 as uuidv4 } from 'uuid';
import { eq, and, inArray } from 'drizzle-orm';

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
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { academicData } = await request.json();
    if (!Array.isArray(academicData)) {
      return NextResponse.json(
        { error: 'Invalid data format' },
        { status: 400 }
      );
    }

    const importId = uuidv4();
    const courseIds: string[] = [];
    const termIds: string[] = [];
    const offeringIds: string[] = [];
    const meetingIds: string[] = [];

    // Process each row based on its type
    for (const row of academicData) {
      switch (row.type) {
        case 'course': {
          const [course] = await db
            .insert(courses)
            .values({
              subject: row.subject,
              number: row.number,
              title: row.title,
              description: row.description || null,
            })
            .returning();
          courseIds.push(course.id);
          break;
        }
        case 'term': {
          const [term] = await db
            .insert(terms)
            .values({
              code: row.term_code,
              name: row.term_name,
              startDate: new Date(row.start_date),
              endDate: new Date(row.end_date),
            })
            .returning();
          termIds.push(term.id);
          break;
        }
        case 'offering': {
          // Find the course and term IDs
          const [course] = await db
            .select()
            .from(courses)
            .where(
              and(
                eq(courses.subject, row.subject),
                eq(courses.number, row.number)
              )
            );
          const [term] = await db
            .select()
            .from(terms)
            .where(eq(terms.code, row.term_code));

          if (!course || !term) {
            throw new Error(
              `Course ${row.subject} ${row.number} or term ${row.term_code} not found`
            );
          }

          const [offering] = await db
            .insert(courseOfferings)
            .values({
              courseId: course.id,
              termId: term.id,
              section: row.section,
              seats: parseInt(row.seats) || 0,
              status: row.status || "draft",
              startDate: row.start_date ? new Date(row.start_date) : null,
              endDate: row.end_date ? new Date(row.end_date) : null,
              isDeleted: false,
            } as any)
            .returning();
          offeringIds.push(offering.id);
          break;
        }
        case 'meeting': {
          // Find the offering ID
          const [offering] = await db
            .select()
            .from(courseOfferings)
            .where(eq(courseOfferings.section, row.section));

          if (!offering) {
            throw new Error(`Offering with section ${row.section} not found`);
          }

          const [meeting] = await db
            .insert(courseMeetings)
            .values({
              offeringId: offering.id,
              dayOfWeek: parseInt(row.day_of_week),
              startTime: row.start_time,
              endTime: row.end_time,
            })
            .returning();
          meetingIds.push(meeting.id);
          break;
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

    return NextResponse.json({ importId });
  } catch (error) {
    console.error('Error importing academic data:', error);
    return NextResponse.json(
      { error: 'Failed to import academic data' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { importId: string } }
) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const importData = importHistory.get(params.importId);
    if (!importData) {
      return NextResponse.json(
        { error: 'Import not found' },
        { status: 404 }
      );
    }

    // Delete in reverse order to handle dependencies
    if (importData.meetingIds.length > 0) {
      await db
        .delete(courseMeetings)
        .where(inArray(courseMeetings.id, importData.meetingIds));
    }

    if (importData.offeringIds.length > 0) {
      await db
        .update(courseOfferings)
        .set({
          isDeleted: true,
          deletedAt: new Date(),
        })
        .where(inArray(courseOfferings.id, importData.offeringIds));
    }

    if (importData.termIds.length > 0) {
      await db
        .delete(terms)
        .where(inArray(terms.id, importData.termIds));
    }

    if (importData.courseIds.length > 0) {
      await db
        .delete(courses)
        .where(inArray(courses.id, importData.courseIds));
    }

    // Remove from import history
    importHistory.delete(params.importId);

    return NextResponse.json({ message: 'Import reverted successfully' });
  } catch (error) {
    console.error('Error reverting import:', error);
    return NextResponse.json(
      { error: 'Failed to revert import' },
      { status: 500 }
    );
  }
} 