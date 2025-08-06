import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { termReminderHistory } from '@/db/schema/notifications';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Checking if term_reminder_history table exists...');

    try {
      // Try to query the table
      const result = await db.select().from(termReminderHistory).limit(1);
      console.log('✅ term_reminder_history table exists and is accessible');
      
      return NextResponse.json({
        message: 'term_reminder_history table exists',
        timestamp: new Date().toISOString(),
        data: {
          tableExists: true,
          recordCount: result.length,
          sampleRecord: result[0] || null
        }
      }, { status: 200 });

    } catch (tableError) {
      console.error('❌ term_reminder_history table error:', tableError);
      
      return NextResponse.json({
        message: 'term_reminder_history table does not exist or is not accessible',
        timestamp: new Date().toISOString(),
        data: {
          tableExists: false,
          error: tableError instanceof Error ? tableError.message : 'Unknown error'
        }
      }, { status: 404 });
    }

  } catch (error) {
    console.error('❌ Error checking term_reminder_history table:', error);
    return NextResponse.json({
      error: 'Failed to check term_reminder_history table',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 