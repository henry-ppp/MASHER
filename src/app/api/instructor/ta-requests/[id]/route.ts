import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { taRequests } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('instructor')) {
      return NextResponse.json({ error: 'Access denied. Instructor role required.' }, { status: 403 });
    }

    const { id } = params;
    const body = await request.json();
    const { 
      status, 
      numberOfTAs, 
      totalHours, 
      requiredSkills
    } = body;

    // Check if request exists and belongs to the instructor
    const existingRequest = await db
      .select()
      .from(taRequests)
      .where(
        and(
          eq(taRequests.id, id),
          eq(taRequests.requestedBy, payload.userId),
          eq(taRequests.isDeleted, false)
        )
      );

    if (existingRequest.length === 0) {
      return NextResponse.json(
        { error: 'TA request not found or access denied' },
        { status: 404 }
      );
    }

    const currentRequest = existingRequest[0];

    // Prepare update data
    const updateData: any = {
      updatedAt: new Date(),
    };

    // Handle status-only updates
    if (status && !numberOfTAs && !totalHours && !requiredSkills) {
      // Validate status
      const validStatuses = ['draft', 'submitted', 'partially_filled', 'filled', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status. Must be one of: draft, submitted, partially_filled, filled, cancelled' },
          { status: 400 }
        );
      }

      // Validate status transitions
      const allowedTransitions: Record<string, string[]> = {
        draft: ['submitted', 'cancelled'],
        submitted: ['partially_filled', 'filled', 'cancelled'],
        partially_filled: ['filled', 'cancelled'],
        filled: ['cancelled'],
        cancelled: []
      };

      const allowedNextStatuses = allowedTransitions[currentRequest.status];
      if (!allowedNextStatuses.includes(status)) {
        return NextResponse.json(
          { error: `Cannot transition from ${currentRequest.status} to ${status}` },
          { status: 400 }
        );
      }

      updateData.status = status;
    } 
    // Handle full request data updates (only for draft requests)
    else if (numberOfTAs || totalHours || requiredSkills) {
      // Only allow editing draft requests
      if (currentRequest.status !== 'draft') {
        return NextResponse.json(
          { error: 'Can only edit draft requests' },
          { status: 400 }
        );
      }

      // Validate required fields if provided
      if (numberOfTAs !== undefined) {
        if (numberOfTAs < 1 || numberOfTAs > 10) {
          return NextResponse.json(
            { error: 'Number of TAs must be between 1 and 10' },
            { status: 400 }
          );
        }
        updateData.numberOfTAs = numberOfTAs;
      }

      if (totalHours !== undefined) {
        if (totalHours < 1 || totalHours > 200) {
          return NextResponse.json(
            { error: 'Total hours must be between 1 and 200' },
            { status: 400 }
          );
        }
        updateData.totalHours = totalHours;
      }

      if (requiredSkills !== undefined) {
        if (requiredSkills.length === 0) {
          return NextResponse.json(
            { error: 'At least one required skill must be specified' },
            { status: 400 }
          );
        }
        updateData.requiredSkills = requiredSkills;
      }


    } else {
      return NextResponse.json(
        { error: 'No valid update data provided' },
        { status: 400 }
      );
    }

    // Update the request
    const [updatedRequest] = await db
      .update(taRequests)
      .set(updateData)
      .where(eq(taRequests.id, id))
      .returning({
        id: taRequests.id,
        offeringId: taRequests.offeringId,
        status: taRequests.status,
        numberOfTAs: taRequests.numberOfTAs,
        totalHours: taRequests.totalHours,
        requiredSkills: taRequests.requiredSkills,
        requestedAt: taRequests.requestedAt,
        updatedAt: taRequests.updatedAt,
        isDeleted: taRequests.isDeleted,
        deletedAt: taRequests.deletedAt,
      });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error('Error updating TA request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('instructor')) {
      return NextResponse.json({ error: 'Access denied. Instructor role required.' }, { status: 403 });
    }

    const { id } = params;

    // Check if request exists and belongs to the instructor
    const existingRequest = await db
      .select()
      .from(taRequests)
      .where(
        and(
          eq(taRequests.id, id),
          eq(taRequests.requestedBy, payload.userId),
          eq(taRequests.isDeleted, false)
        )
      );

    if (existingRequest.length === 0) {
      return NextResponse.json(
        { error: 'TA request not found or access denied' },
        { status: 404 }
      );
    }

    const currentRequest = existingRequest[0];

    // Only allow deletion of draft, submitted, partially_filled, or cancelled requests
    if (currentRequest.status !== 'draft' && currentRequest.status !== 'submitted' && currentRequest.status !== 'partially_filled' && currentRequest.status !== 'cancelled') {
      return NextResponse.json(
        { error: 'Can only delete draft, submitted, partially_filled, or cancelled requests' },
        { status: 400 }
      );
    }

    // Soft delete the request
    await db
      .update(taRequests)
      .set({
        isDeleted: true,
        deletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(taRequests.id, id));

    return NextResponse.json({ message: 'TA request deleted successfully' });
  } catch (error) {
    console.error('Error deleting TA request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 