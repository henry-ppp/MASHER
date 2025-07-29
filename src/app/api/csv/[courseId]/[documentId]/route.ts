import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, documents } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { readFile, unlink } from 'fs/promises';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string; documentId: string } }
) {
  try {
    const { courseId, documentId } = params;

    if (!courseId || !documentId) {
      return NextResponse.json({ error: 'Course ID and Document ID are required' }, { status: 400 });
    }

    // Verify the course exists
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Fetch the document from database
    const document = await db.select().from(documents).where(
      and(
        eq(documents.id, documentId),
        eq(documents.relatedEntity, 'course_data'),
        eq(documents.entityId, courseId),
        eq(documents.isCurrent, true)
      )
    ).limit(1);

    if (!document || document.length === 0) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const doc = document[0];

    // Read the file from storage
    try {
      let filePath: string;
      
      // Check if the storageUrl contains a path or just a filename
      if (doc.storageUrl && doc.storageUrl.includes('/')) {
        // Use the storageUrl path if it exists
        filePath = path.join(process.cwd(), doc.storageUrl);
      } else {
        // Fallback to the old path structure
        filePath = path.join(process.cwd(), 'uploads', 'docs', doc.fileName);
      }
      
      const fileContent = await readFile(filePath, 'utf-8');

      return new Response(fileContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="${doc.fileName}"`,
        },
      });
    } catch (fileError) {
      console.error('Error reading file:', fileError);
      
      // Try alternative path for seeded documents
      try {
        const alternativePath = path.join(process.cwd(), 'uploads', 'docs', doc.fileName);
        const fileContent = await readFile(alternativePath, 'utf-8');
        
        return new Response(fileContent, {
          status: 200,
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="${doc.fileName}"`,
          },
        });
      } catch (secondError) {
        console.error('Error reading file from alternative path:', secondError);
        return NextResponse.json(
          { error: 'File not found on disk' },
          { status: 404 }
        );
      }
    }

  } catch (error) {
    console.error('Error downloading file:', error);
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    );
  }
}
// Delete button
export async function DELETE(
  request: NextRequest,
  { params }: { params: { courseId: string; documentId: string } }
) {
  try {
    const { courseId, documentId } = params;

    if (!courseId || !documentId) {
      return NextResponse.json({ error: 'Course ID and Document ID are required' }, { status: 400 });
    }

    // Verify the course exists
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Fetch the document from database
    const document = await db.select().from(documents).where(
      and(
        eq(documents.id, documentId),
        eq(documents.relatedEntity, 'course_data'),
        eq(documents.entityId, courseId),
        eq(documents.isCurrent, true)
      )
    ).limit(1);

    if (!document || document.length === 0) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const doc = document[0];

    // Delete from database
    await db.delete(documents).where(eq(documents.id, documentId));

    // Delete file from storage
    try {
      let filePath: string;
      
      // Check if the storageUrl contains a path or just a filename
      if (doc.storageUrl && doc.storageUrl.includes('/')) {
        // Use the storageUrl path if it exists
        filePath = path.join(process.cwd(), doc.storageUrl);
      } else {
        // Fallback to the old path structure
        filePath = path.join(process.cwd(), 'uploads', 'docs', doc.fileName);
      }
      
      await unlink(filePath);
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
      // Continue even if file deletion fails
    }

    return NextResponse.json({
      success: true,
      message: 'Document deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting document:', error);
    return NextResponse.json(
      { error: 'Failed to delete document' },
      { status: 500 }
    );
  }
}