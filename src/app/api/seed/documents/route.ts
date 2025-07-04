import { NextResponse } from 'next/server';
import { db } from '@/db';
import { documents } from '@/db/schema/documents';
import { users } from '@/db/schema';
import { taApplications } from '@/db/schema/taFlow';
import { courseOfferings } from '@/db/schema/academic';
import { testDocuments } from '@/lib/seed-data';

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
    const existingApplications = await db.select().from(taApplications);
    const existingOfferings = await db.select().from(courseOfferings);

    if (existingUsers.length === 0) {
      return NextResponse.json(
        { error: 'No users found. Please seed users first.' },
        { status: 400 }
      );
    }

    // Clear existing documents
    await db.delete(documents);

    // Link and insert documents
    const linkedDocuments = testDocuments.map((doc, index) => ({
      ...doc,
      uploadedBy: existingUsers[index % existingUsers.length].id,
      entityId: doc.relatedEntity === 'ta_application' 
        ? existingApplications[index % existingApplications.length]?.id 
        : existingOfferings[index % existingOfferings.length].id
    }));

    const insertedDocuments = await db.insert(documents).values(linkedDocuments).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedDocuments.length} documents`,
      count: insertedDocuments.length
    });
  } catch (error) {
    console.error('Error seeding documents:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed documents' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all documents
    const allDocuments = await db.select().from(documents);

    return NextResponse.json({
      documents: allDocuments,
      count: allDocuments.length
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete documents
    await db.delete(documents);

    return NextResponse.json({
      message: 'All documents deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting documents:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete documents' },
      { status: 500 }
    );
  }
}