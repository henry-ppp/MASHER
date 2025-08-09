import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    console.log('🧪 Force creating notification for upcoming term...');
    
    // Get the upcoming term (2025-26-W1)
    const upcomingTerm = await db
      .select()
      .from(terms)
      .where(eq(terms.code, '2025-26-W1'))
      .limit(1);
    
    if (upcomingTerm.length === 0) {
      return NextResponse.json({
        error: 'Term 2025-26-W1 not found'
      }, { status: 404 });
    }
    
    const term = upcomingTerm[0];
    console.log('📅 Found term:', term);
    
    // Get instructor user IDs
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    const instructorIds = instructorRoles.map(r => r.userId);
    console.log('👨‍🏫 Instructor IDs:', instructorIds);
    
    if (instructorIds.length === 0) {
      return NextResponse.json({
        error: 'No instructors found'
      }, { status: 404 });
    }
    
    // Calculate days until start
    const now = new Date();
    const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    console.log(`📅 Days until term starts: ${daysUntilStart}`);
    
    // Force create notification for first instructor
    const firstInstructorId = instructorIds[0];
    console.log(`🔔 Creating notification for instructor: ${firstInstructorId}`);
    
    await notificationService.notifyTermDeadline(
      firstInstructorId,
      term.code,
      term.name,
      term.startDate,
      daysUntilStart
    );
    
    console.log('✅ Notification created successfully');
    
    return NextResponse.json({
      message: 'Notification created successfully',
      data: {
        termCode: term.code,
        termName: term.name,
        daysUntilStart,
        instructorId: firstInstructorId,
        startDate: term.startDate.toISOString()
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 