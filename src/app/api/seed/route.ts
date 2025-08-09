import { NextResponse } from 'next/server';

export async function GET() {
  // Only allow in development
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Seed endpoints are not available in production' },
      { status: 403 }
    );
  }

  const seedInfo = {
    available: [
      {
        name: 'users',
        endpoint: '/api/seed/users',
        description: 'Test users with different roles',
        estimatedCount: 15
      },
      {
        name: 'terms',
        endpoint: '/api/seed/terms',
        description: 'Academic terms',
        estimatedCount: 4
      },
      {
        name: 'courses',
        endpoint: '/api/seed/courses',
        description: 'Sample courses',
        estimatedCount: 25
      },
      {
        name: 'offerings',
        endpoint: '/api/seed/offerings',
        description: 'Course offerings',
        estimatedCount: 50
      },
      {
        name: 'assignments',
        endpoint: '/api/seed/assignments',
        description: 'Instructor and TA assignments',
        estimatedCount: 10
      },
      {
        name: 'workflows',
        endpoint: '/api/seed/workflows',
        description: 'TA workflows',
        estimatedCount: 30
      }
    ],
    message: 'Seed management system is active'
  };

  return NextResponse.json(seedInfo);
}