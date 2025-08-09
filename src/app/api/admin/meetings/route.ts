import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courseMeetings, courseOfferings, courses, terms } from '@/db/schema/academic';
import { eq, gte } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    console.log('🔥 GET /api/admin/meetings handler loaded');
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const currentDate = new Date();
    
    const meetings = await db.select().from(courseMeetings);
    const offerings = await db.select().from(courseOfferings);
    const coursesData = await db.select().from(courses);
    const termsData = await db
      .select()
      .from(terms)
      .where(gte(terms.endDate, currentDate));

    const meetingsWithRelations = meetings.map(m => {
      const o = offerings.find(o => o.id === m.offeringId);
      if (!o) return null; // Skip meetings without offerings
      
      const c = coursesData.find(c => c.id === o.courseId);
      const t = termsData.find(t => t.id === o.termId);
      if (!c || !t) return null; // Skip meetings from ended terms

      return { ...m, offering: { ...o, course: c, term: t } };
    }).filter(Boolean); // Remove null entries

    return NextResponse.json(meetingsWithRelations, { status: 200 });
  } catch (err) {
    console.error('GET /api/admin/meetings error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    console.log('🔥 POST /api/admin/meetings handler loaded');
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    console.log('Received meeting data:', body);
    const { offeringId, dayOfWeek, startTime, endTime } = body;

    // Validate required fields
    if (!offeringId || dayOfWeek === undefined || !startTime || !endTime) {
      console.error('Missing required fields:', { offeringId, dayOfWeek, startTime, endTime });
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    console.log('Creating meeting with data:', { offeringId, dayOfWeek, startTime, endTime });
    const [newMeeting] = await db
      .insert(courseMeetings)
      .values({ offeringId, dayOfWeek, startTime, endTime })
      .returning();

    console.log('Meeting created successfully:', newMeeting);
    return NextResponse.json(newMeeting, { status: 200 });
  } catch (err) {
    console.error('POST /api/admin/meetings error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
