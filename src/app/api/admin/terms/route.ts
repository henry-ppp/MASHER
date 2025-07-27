import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

function getTokenFromHeader(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export async function GET(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const termsData = await db.select().from(terms);
    // Convert dates to ISO strings
    const formattedTerms = termsData.map(term => ({
      ...term,
      startDate: term.startDate.toISOString(),
      endDate: term.endDate.toISOString(),
      applicationDeadline: term.applicationDeadline?.toISOString() || null,
    }));
    return NextResponse.json(formattedTerms);
  } catch (error) {
    console.error('Error fetching terms:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const body = await request.json();
    const { code, name, startDate, endDate } = body;
    if (!code || !name || !startDate || !endDate) {
      return new NextResponse('Missing required fields', { status: 400 });
    }
    const newTerm = await db.insert(terms).values({
      code,
      name,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    }).returning();
    // Convert dates to ISO strings
    const formattedTerm = {
      ...newTerm[0],
      startDate: newTerm[0].startDate.toISOString(),
      endDate: newTerm[0].endDate.toISOString(),
    };
    return NextResponse.json(formattedTerm);
  } catch (error) {
    console.error('Error creating term:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return new NextResponse('Term ID is required', { status: 400 });
    }
    const body = await request.json();
    const { code, name, startDate, endDate } = body;
    if (!code || !name || !startDate || !endDate) {
      return new NextResponse('Missing required fields', { status: 400 });
    }
    const updatedTerm = await db.update(terms)
      .set({
        code,
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      })
      .where(eq(terms.id, id))
      .returning();
    if (!updatedTerm.length) {
      return new NextResponse('Term not found', { status: 404 });
    }
    // Convert dates to ISO strings
    const formattedTerm = {
      ...updatedTerm[0],
      startDate: updatedTerm[0].startDate.toISOString(),
      endDate: updatedTerm[0].endDate.toISOString(),
    };
    return NextResponse.json(formattedTerm);
  } catch (error) {
    console.error('Error updating term:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return new NextResponse('Term ID is required', { status: 400 });
    }
    const deletedTerm = await db.delete(terms)
      .where(eq(terms.id, id))
      .returning();
    if (!deletedTerm.length) {
      return new NextResponse('Term not found', { status: 404 });
    }
    // Convert dates to ISO strings
    const formattedTerm = {
      ...deletedTerm[0],
      startDate: deletedTerm[0].startDate.toISOString(),
      endDate: deletedTerm[0].endDate.toISOString(),
    };
    return NextResponse.json(formattedTerm);
  } catch (error) {
    console.error('Error deleting term:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 