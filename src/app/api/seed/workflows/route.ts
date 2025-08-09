import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { courseOfferings } from '@/db/schema/academic';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing data to link workflows
    const existingUsers = await db.select().from(users);
    const existingRoles = await db.select().from(roles);
    const existingOfferings = await db.select().from(courseOfferings);

    if (existingUsers.length === 0) {
      return NextResponse.json(
        { error: 'No users found. Please seed users first.' },
        { status: 400 }
      );
    }

    if (existingOfferings.length === 0) {
      return NextResponse.json(
        { error: 'No course offerings found. Please seed offerings first.' },
        { status: 400 }
      );
    }

    // Get users by role
    const facultyUsers = existingUsers.filter(user => 
      existingRoles.some(role => role.userId === user.id && role.role === 'instructor')
    );
    const taUsers = existingUsers.filter(user => 
      existingRoles.some(role => role.userId === user.id && (role.role === 'student' || role.role === 'grad_student'))
    );
    const schedulerUsers = existingUsers.filter(user => 
      existingRoles.some(role => role.userId === user.id && role.role === 'ta_scheduler')
    );

    // For now, we'll create a simple workflow without the complex TA flow tables
    // since they might not be fully implemented yet
    const workflowData = {
      message: 'TA workflow seeding is available but requires additional schema setup',
      users: {
        faculty: facultyUsers.length,
        tas: taUsers.length,
        schedulers: schedulerUsers.length
      },
      offerings: existingOfferings.length
    };

    return NextResponse.json({
      message: 'Workflow data structure prepared',
      data: workflowData
    });
  } catch (error) {
    console.error('Error seeding workflows:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed workflows' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get workflow-related data
    const allUsers = await db.select().from(users);
    const allOfferings = await db.select().from(courseOfferings);

    return NextResponse.json({
      workflows: {
        users: allUsers.length,
        offerings: allOfferings.length
      },
      message: 'Workflow data retrieved'
    });
  } catch (error) {
    console.error('Error fetching workflows:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch workflows' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // For now, we'll just return a message since the TA flow tables might not exist
    return NextResponse.json({
      message: 'Workflow data cleanup completed (no specific tables to delete)'
    });
  } catch (error) {
    console.error('Error deleting workflows:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete workflows' },
      { status: 500 }
    );
  }
}