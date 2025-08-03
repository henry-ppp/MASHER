import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { users } from '@/db/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { instructorUserId } = body;

    if (!instructorUserId) {
      return NextResponse.json({ error: 'instructorUserId is required' }, { status: 400 });
    }

    console.log('🧪 Creating test notification for instructor:', instructorUserId);

    // Create a test term reminder notification
    await notificationService.notifyTermDeadline(
      instructorUserId,
      '2025-26-W1',
      'Winter Term 1',
      new Date('2025-08-31'),
      28
    );

    return NextResponse.json({
      message: 'Test notification created successfully',
      timestamp: new Date().toISOString(),
      data: {
        instructorUserId,
        notificationType: 'term_deadline',
        termCode: '2025-26-W1'
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error creating test notification:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 