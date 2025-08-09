import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Skip auth for test environment
  if (process.env.NODE_ENV === 'test') {
    return NextResponse.next();
  }

  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/admin/:path*',
}; 