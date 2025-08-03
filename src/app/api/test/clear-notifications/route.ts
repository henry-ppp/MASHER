import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';

export async function POST(request: NextRequest) {
  try {
    console.log('🧹 Clearing all notifications from database...');
    
    // Delete all notifications
    const result = await db.delete(notifications);
    
    console.log('✅ All notifications cleared successfully');
    
    return NextResponse.json({
      message: 'All notifications cleared successfully',
      timestamp: new Date().toISOString(),
      data: {
        clearedCount: 'all'
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error clearing notifications:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 