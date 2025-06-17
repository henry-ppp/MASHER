import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/db';
import { courseOfferings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return new NextResponse('Unauthorized', { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin')) return new NextResponse('Forbidden', { status: 403 });

    const id = params.id;
    const body = await req.json();

    // Create a new object to hold the update data
    const updateData: any = {};

    // Only include fields that are being updated
    const allowedFields = [
      'courseId',
      'termId',
      'section',
      'seats',
      'status',
      'startDate',
      'endDate',
      'syllabusUrl'
    ];

    // Copy only the fields that are being updated
    allowedFields.forEach(field => {
      if (field in body) {
        updateData[field] = body[field];
      }
    });

    // Handle date fields
    if ('startDate' in updateData) {
      if (updateData.startDate === '' || updateData.startDate === undefined) {
        updateData.startDate = null;
      } else if (typeof updateData.startDate === 'string') {
        // Keep the date in YYYY-MM-DD format for PostgreSQL date type
        updateData.startDate = updateData.startDate;
      }
    }

    if ('endDate' in updateData) {
      if (updateData.endDate === '' || updateData.endDate === undefined) {
        updateData.endDate = null;
      } else if (typeof updateData.endDate === 'string') {
        // Keep the date in YYYY-MM-DD format for PostgreSQL date type
        updateData.endDate = updateData.endDate;
      }
    }

    // Add updatedAt timestamp
    updateData.updatedAt = new Date();

    const result = await db
      .update(courseOfferings)
      .set(updateData)
      .where(eq(courseOfferings.id, id))
      .returning();

    if (result.length === 0) {
      return new NextResponse('Offering not found', { status: 404 });
    }
    return NextResponse.json(result[0]);
  } catch (err) {
    console.error('Error in PUT /offerings/[id]:', err);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return new NextResponse('Unauthorized', { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin')) return new NextResponse('Forbidden', { status: 403 });

    const id = params.id;
    const result = await db
      .delete(courseOfferings)
      .where(eq(courseOfferings.id, id))
      .returning();
    if (result.length === 0) {
      return new NextResponse('Offering not found', { status: 404 });
    }
    return NextResponse.json({ message: 'Offering deleted', id });
  } catch (err) {
    console.error('Error in DELETE /offerings/[id]:', err);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 