import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, documents } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    const { courseId } = params;

    if (!courseId) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    // Verify the course exists
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Fetch course data documents from the database
    const courseDocuments = await db.select().from(documents).where(
      and(
        eq(documents.relatedEntity, 'course_data'),
        eq(documents.entityId, courseId),
        eq(documents.isCurrent, true)
      )
    ).orderBy(documents.uploadedAt);

    // Transform the data to match the expected format
    const documentsList = courseDocuments.map(doc => ({
      id: doc.id,
      filename: doc.fileName,
      uploadedAt: doc.uploadedAt?.toISOString(),
      size: doc.fileSize,
      mimeType: doc.mimeType,
      version: doc.version,
    }));

    return NextResponse.json({
      courseId,
      courseCode: `${course.subject} ${course.number}`,
      documents: documentsList,
    });

  } catch (error) {
    console.error('Error fetching documents:', error);
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}