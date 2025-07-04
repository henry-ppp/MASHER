import { NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { testTerms } from '@/lib/seed-data';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function GET() {
  try {
    checkEnvironment();
    
    const termCount = await db.select().from(terms);
    return NextResponse.json({ count: termCount.length });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get term count' }, { status: 500 });
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Clear existing terms
    await db.delete(terms);

    // Insert terms
    const insertedTerms = await db.insert(terms).values(testTerms).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedTerms.length} academic terms`,
      count: insertedTerms.length
    });
  } catch (error) {
    console.error('Error seeding terms:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed terms' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete terms
    await db.delete(terms);

    return NextResponse.json({
      message: 'All academic terms deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting terms:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete terms' },
      { status: 500 }
    );
  }
}