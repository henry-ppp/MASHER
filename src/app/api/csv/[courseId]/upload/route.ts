import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, documents } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { writeFile, mkdir, unlink, access } from 'fs/promises';
import path from 'path';
import { validateFileContent, validateXSS } from '@/lib/xss-validator';

export async function POST(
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

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return NextResponse.json({ error: 'Only CSV files are allowed' }, { status: 400 });
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be less than 10MB' }, { status: 400 });
    }

    // Validate filename for XSS
    const filenameValidation = validateXSS(file.name);
    if (!filenameValidation.isValid) {
      return NextResponse.json({ 
        error: 'Invalid filename detected', 
        details: filenameValidation.threats 
      }, { status: 400 });
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'uploads', 'docs');
    const courseDataDir = path.join(process.cwd(), 'uploads', 'docs', 'course-data');
    await mkdir(uploadsDir, { recursive: true });
    await mkdir(courseDataDir, { recursive: true });

    // Generate unique filename
    const originalName = file.name.replace(/\.csv$/i, '');
    let filename = `${originalName}.csv`;
    let filePath = path.join(courseDataDir, filename);
    let counter = 1;
    
    // Check if file already exists and generate unique name if needed
    while (true) {
      try {
        await access(filePath);
        // File exists, try with counter
        filename = `${originalName} (${counter}).csv`;
        filePath = path.join(courseDataDir, filename);
        counter++;
      } catch {
        // File doesn't exist, we can use this name
        break;
      }
    }

    // Convert file to buffer and validate content
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Validate file content for security threats
    const contentValidation = validateFileContent(buffer, file.name);
    if (!contentValidation.isValid) {
      // Clean up any created files
      try {
        await unlink(filePath);
      } catch (cleanupError) {
        console.error('Error cleaning up file after validation failure:', cleanupError);
      }
      
      return NextResponse.json({ 
        error: 'Security threat detected in file content', 
        details: contentValidation.threats 
      }, { status: 400 });
    }
    
    // Save the validated file
    await writeFile(filePath, buffer);

    // Save document metadata to database
    const [newDocument] = await db.insert(documents).values({
      uploadedBy: null, // TODO: Get from auth context
      relatedEntity: 'course_data',
      entityId: courseId,
      fileName: filename,
      mimeType: 'text/csv',
      fileSize: file.size,
      storageUrl: `uploads/docs/course-data/${filename}`,
      version: 1,
      isCurrent: true,
    }).returning();

    return NextResponse.json({
      success: true,
      documentId: newDocument.id,
      filename: newDocument.fileName,
      size: newDocument.fileSize,
      uploadedAt: newDocument.uploadedAt?.toISOString(),
    });

  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}