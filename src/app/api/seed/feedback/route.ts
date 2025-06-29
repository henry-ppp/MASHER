import { NextResponse } from 'next/server';
import { db } from '@/db';
import { feedback } from '@/db/schema/feedback';
import { users, roles } from '@/db/schema';
import { taAllocations } from '@/db/schema/taFlow';
import { testFeedback } from '@/lib/seed-data';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing data
    const existingUsers = await db.select().from(users);
    const existingRoles = await db.select().from(roles);
    const existingAllocations = await db.select().from(taAllocations);

    if (existingUsers.length === 0) {
      return NextResponse.json(
        { error: 'No users found. Please seed users first.' },
        { status: 400 }
      );
    }

    if (existingAllocations.length === 0) {
      return NextResponse.json(
        { error: 'No TA allocations found. Please seed TA flow first.' },
        { status: 400 }
      );
    }

    // Get faculty users
    const facultyUsers = existingUsers.filter(user => 
      existingRoles.some(role => role.userId === user.id && role.role === 'instructor')
    );

    if (facultyUsers.length === 0) {
      return NextResponse.json(
        { error: 'No faculty users found. Please seed users with instructor roles first.' },
        { status: 400 }
      );
    }

    // Clear existing feedback
    await db.delete(feedback);

    // Link and insert feedback
    const linkedFeedback = testFeedback.map((fb, index) => ({
      ...fb,
      allocationId: existingAllocations[index % existingAllocations.length].id,
      filledBy: facultyUsers[index % facultyUsers.length].id,
      rating: fb.rating as 'excellent' | 'very_good' | 'good' | 'fair' | 'poor'
    }));

    const insertedFeedback = await db.insert(feedback).values(linkedFeedback).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedFeedback.length} feedback records`,
      count: insertedFeedback.length
    });
  } catch (error) {
    console.error('Error seeding feedback:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed feedback' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all feedback
    const allFeedback = await db.select().from(feedback);

    return NextResponse.json({
      feedback: allFeedback,
      count: allFeedback.length
    });
  } catch (error) {
    console.error('Error fetching feedback:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch feedback' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete feedback
    await db.delete(feedback);

    return NextResponse.json({
      message: 'All feedback deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting feedback:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete feedback' },
      { status: 500 }
    );
  }
}