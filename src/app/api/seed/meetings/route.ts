import { NextResponse } from 'next/server';
import { db } from '@/db';
import { courseMeetings, courseOfferings } from '@/db/schema/academic';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing offerings to link meetings
    const existingOfferings = await db.select().from(courseOfferings);

    if (existingOfferings.length === 0) {
      return NextResponse.json(
        { error: 'No course offerings found. Please seed offerings first.' },
        { status: 400 }
      );
    }

    // Clear existing meetings
    await db.delete(courseMeetings);

    // Create sample course meetings for each offering
    const meetingData = existingOfferings.flatMap((offering, index) => {
      const baseMeetings = [
        // Lecture
        {
          offeringId: offering.id,
          dayOfWeek: 1, // Monday
          startTime: '09:00:00',
          endTime: '10:30:00',
        },
        // Tutorial
        {
          offeringId: offering.id,
          dayOfWeek: 3, // Wednesday
          startTime: '14:00:00',
          endTime: '15:00:00',
        },
        // Lab (for some courses)
        ...(index % 2 === 0 ? [{
          offeringId: offering.id,
          dayOfWeek: 5, // Friday
          startTime: '13:00:00',
          endTime: '16:00:00',
        }] : []),
      ];

      // Add some variation based on offering index
      if (index % 3 === 0) {
        baseMeetings.push({
          offeringId: offering.id,
          dayOfWeek: 2, // Tuesday
          startTime: '11:00:00',
          endTime: '12:30:00',
        });
      }

      return baseMeetings;
    });

    // Insert meetings
    const insertedMeetings = await db.insert(courseMeetings).values(meetingData).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedMeetings.length} course meetings`,
      count: insertedMeetings.length
    });
  } catch (error) {
    console.error('Error seeding course meetings:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed course meetings' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all meetings with offering details
    const allMeetings = await db.select().from(courseMeetings);

    return NextResponse.json({
      meetings: allMeetings,
      count: allMeetings.length
    });
  } catch (error) {
    console.error('Error fetching meetings:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch meetings' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete all meetings
    await db.delete(courseMeetings);

    return NextResponse.json({
      message: 'All course meetings deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting meetings:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete meetings' },
      { status: 500 }
    );
  }
}