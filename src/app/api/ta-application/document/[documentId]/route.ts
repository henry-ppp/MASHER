import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/index';
import { documents } from '@/db/schema/documents';
import { eq } from 'drizzle-orm';
import { readFile } from 'fs/promises';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { documentId: string } }
) {
  try {
    const { documentId } = params;

    // Get document from database
    const document = await db.select().from(documents).where(
      eq(documents.id, documentId)
    ).limit(1);

    if (!document || document.length === 0) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const doc = document[0];

    // Check if document is related to TA application
    if (doc.relatedEntity !== 'ta_application') {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Construct file path
    const filePath = path.join(process.cwd(), doc.storageUrl);

    try {
      // Read the file
      const fileBuffer = await readFile(filePath);

      // Determine content type
      const contentType = doc.mimeType || 'application/octet-stream';

      // Return the file with appropriate headers
      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `inline; filename="${doc.fileName}"`,
          'Cache-Control': 'no-cache',
        },
      });
    } catch (fileError) {
      console.error('Error reading file:', fileError);
      return NextResponse.json({ error: 'File not found on server' }, { status: 404 });
    }

  } catch (error) {
    console.error('Error serving document:', error);
    return NextResponse.json(
      { error: 'Failed to serve document' },
      { status: 500 }
    );
  }
} 