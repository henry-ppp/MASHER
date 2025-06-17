import { NextResponse } from 'next/server';
import { db } from '@/db';
import { courseMeetings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

function getTokenFromHeader(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const id = params.id;
    if (!id) {
      return new NextResponse('Meeting ID is required', { status: 400 });
    }

    // Delete the meeting
    const [deletedMeeting] = await db
      .delete(courseMeetings)
      .where(eq(courseMeetings.id, id))
      .returning();

    if (!deletedMeeting) {
      return new NextResponse('Meeting not found', { status: 404 });
    }

    // Convert times to strings
    const formattedMeeting = {
      ...deletedMeeting,
      startTime: deletedMeeting.startTime.toString(),
      endTime: deletedMeeting.endTime.toString(),
    };

    return NextResponse.json(formattedMeeting);
  } catch (error) {
    console.error('Error deleting meeting:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 