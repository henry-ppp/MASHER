import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courseOfferings, courses } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  req: NextRequest,
  { params }: { params: { offeringId: string } }
) {
  try {
    const { offeringId } = params;

    if (!offeringId) {
      return NextResponse.json({ error: 'Offering ID is required' }, { status: 400 });
    }

    console.log('🔍 Fetching offering with ID:', offeringId);

    // Get the offering first
    const offering = await db.query.courseOfferings.findFirst({
      where: eq(courseOfferings.id, offeringId),
    });

    if (!offering) {
      console.log('❌ Offering not found for ID:', offeringId);
      return NextResponse.json({ error: 'Offering not found' }, { status: 404 });
    }

    console.log('✅ Found offering:', offering);

    // Get the course information
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, offering.courseId),
    });

    if (!course) {
      console.log('❌ Course not found for ID:', offering.courseId);
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    console.log('✅ Found course:', course);

    const result = {
      offeringId: offering.id,
      courseId: offering.courseId,
      course: course,
      section: offering.section,
    };

    console.log('📤 Returning result:', result);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching offering:', error);
    return NextResponse.json(
      { error: 'Failed to fetch offering' },
      { status: 500 }
    );
  }
} 