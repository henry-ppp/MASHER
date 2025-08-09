import { NextResponse } from 'next/server';
import { db } from '@/db';
import { availabilityBlocks } from '@/db/schema/availability';
import { taApplications } from '@/db/schema/taFlow';
import { testAvailabilityBlocks } from '@/lib/seed-data';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing TA applications
    const existingApplications = await db.select().from(taApplications);

    if (existingApplications.length === 0) {
      return NextResponse.json(
        { error: 'No TA applications found. Please seed applications first.' },
        { status: 400 }
      );
    }

    // Clear existing availability blocks
    await db.delete(availabilityBlocks);

    // Link and insert availability blocks to applications
    const linkedBlocks = testAvailabilityBlocks.map((block, index) => {
      // First 7 blocks (Alice's 24/7 availability) go to Alice's application
      if (index < 7) {
        return {
          ...block,
          applicationId: existingApplications[0].id // Alice's application
        };
      }
      // Remaining blocks go to other TAs in rotation
      const taIndex = (index - 7) % (existingApplications.length - 1) + 1; // Skip Alice, start from Bob
      return {
        ...block,
        applicationId: existingApplications[taIndex].id
      };
    });

    const insertedBlocks = await db.insert(availabilityBlocks).values(linkedBlocks).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedBlocks.length} availability blocks`,
      count: insertedBlocks.length
    });
  } catch (error) {
    console.error('Error seeding availability blocks:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed availability blocks' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all availability blocks
    const allBlocks = await db.select().from(availabilityBlocks);

    return NextResponse.json({
      availabilityBlocks: allBlocks,
      count: allBlocks.length
    });
  } catch (error) {
    console.error('Error fetching availability blocks:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch availability blocks' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete availability blocks
    await db.delete(availabilityBlocks);

    return NextResponse.json({
      message: 'All availability blocks deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting availability blocks:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete availability blocks' },
      { status: 500 }
    );
  }
}