import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/index';
import { documents } from '@/db/schema/documents';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';


export async function POST(request: NextRequest) {
  try {
    // Get user from request headers or try to get from localStorage pattern
    let user = null;
    
    // Try to get user from authorization header
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      // In a real app, you'd verify the JWT token here
      // For now, we'll try to get user info from the request
    }
    
    // Try to get user from custom header
    const userHeader = request.headers.get('user');
    if (userHeader) {
      try {
        user = JSON.parse(userHeader);
      } catch (e) {
        console.error('Failed to parse user header:', e);
      }
    }
    
    // For now, we'll allow the upload and use a placeholder user ID
    // In production, you should implement proper authentication
    const userId = user?.id || 'temp-user-id';

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const documentType = formData.get('documentType') as string;
    const applicationId = formData.get('applicationId') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!documentType || !['resume', 'transcript'].includes(documentType)) {
      return NextResponse.json({ error: 'Invalid document type' }, { status: 400 });
    }

    if (!applicationId) {
      return NextResponse.json({ error: 'Application ID is required' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Only PDF, JPEG, or PNG files are allowed' }, { status: 400 });
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be less than 5MB' }, { status: 400 });
    }

    // Basic filename validation
    if (file.name.length > 255) {
      return NextResponse.json({ 
        error: 'Filename too long' 
      }, { status: 400 });
    }
    
    // Check for dangerous characters in filename
    if (/[<>:"/\\|?*]/.test(file.name)) {
      return NextResponse.json({ 
        error: 'Filename contains invalid characters' 
      }, { status: 400 });
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'uploads', 'docs');
    const taApplicationDir = path.join(process.cwd(), 'uploads', 'docs', 'ta-application');
    await mkdir(uploadsDir, { recursive: true });
    await mkdir(taApplicationDir, { recursive: true });

    // Generate unique filename
    const timestamp = Date.now();
    const fileExtension = path.extname(file.name);
    const originalName = path.basename(file.name, fileExtension);
    const filename = `${documentType}_${userId}_${originalName}_${timestamp}${fileExtension}`;
    const filePath = path.join(taApplicationDir, filename);

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // For document uploads, we only need basic validation
    // PDFs and images are binary files, so XSS validation is not appropriate
    const fileType = file.name.toLowerCase().split('.').pop();
    
    // Basic security checks for document files
    if (fileType === 'exe' || fileType === 'bat' || fileType === 'cmd' || fileType === 'ps1') {
      return NextResponse.json({ 
        error: 'Executable files are not allowed' 
      }, { status: 400 });
    }
    
    // Save the file
    await writeFile(filePath, buffer);

    // Save document metadata to database
    const [newDocument] = await db.insert(documents).values({
      uploadedBy: userId,
      relatedEntity: 'ta_application',
      entityId: applicationId, // Using application ID as entity ID
      fileName: filename,
      mimeType: file.type,
      fileSize: file.size,
      storageUrl: `uploads/docs/ta-application/${filename}`,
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
    console.error('Error uploading document:', error);
    return NextResponse.json(
      { error: 'Failed to upload document' },
      { status: 500 }
    );
  }
} 