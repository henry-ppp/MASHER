import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { terms } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';
import { withUpdateAuditLog, withDeleteAuditLog, UserContext } from '@/utils/withAuditLog';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { applicationDeadline } = await req.json();
    if (!applicationDeadline) {
      return NextResponse.json({ error: 'Application deadline is required' }, { status: 400 });
    }

    // Create user context for audit logging
    const userContext: UserContext = {
      id: user.userId,
      email: user.email || 'unknown@example.com',
      roles: user.roles
    };

    // Wrap the operation with audit logging
    const result = await withUpdateAuditLog(
      async () => {
        // Get the term to validate against
        const term = await db.query.terms.findFirst({
          where: eq(terms.id, params.id)
        });

        if (!term) {
          throw new Error('Term not found');
        }

        // Validate deadline
        const deadlineDate = new Date(applicationDeadline);
        const now = new Date();
        const termEndDate = new Date(term.endDate);

        // Validation checks
        if (deadlineDate <= now) {
          throw new Error('Application deadline must be in the future');
        }

        if (deadlineDate >= termEndDate) {
          throw new Error('Application deadline cannot be on or after the term end date');
        }

        const updated = await db
          .update(terms)
          .set({
            applicationDeadline: deadlineDate,
          })
          .where(eq(terms.id, params.id))
          .returning();

        if (updated.length === 0) {
          throw new Error('Term not found');
        }

        return {
          success: true,
          term: {
            ...updated[0],
            applicationDeadline: updated[0].applicationDeadline?.toISOString()
          }
        };
      },
      userContext,
      'Application_Deadline',
      {
        applicationDeadline,
        termId: params.id
      },
      // Before state - get the existing term
      async () => {
        const existingTerm = await db.query.terms.findFirst({
          where: eq(terms.id, params.id)
        });
        return existingTerm || null;
      }
    );

    if (!result.success) {
      const errorMessage = result.error || 'Internal server error';
      
      if (errorMessage.includes('Term not found')) {
        return NextResponse.json({ error: 'Term not found' }, { status: 404 });
      }
      
      if (errorMessage.includes('Application deadline must be in the future')) {
        return NextResponse.json({ error: 'Application deadline must be in the future' }, { status: 400 });
      }
      
      if (errorMessage.includes('Application deadline cannot be on or after the term end date')) {
        return NextResponse.json({ error: 'Application deadline cannot be on or after the term end date' }, { status: 400 });
      }
      
      return NextResponse.json({ error: errorMessage }, { status: 500 });
    }

    return NextResponse.json(result.data);
  } catch (err) {
    console.error(`PUT /api/admin/terms/${params.id}/deadline error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Create user context for audit logging
    const userContext: UserContext = {
      id: user.userId,
      email: user.email || 'unknown@example.com',
      roles: user.roles
    };

    // Wrap the operation with audit logging
    const result = await withDeleteAuditLog(
      async () => {
        const updated = await db
          .update(terms)
          .set({
            applicationDeadline: null,
          })
          .where(eq(terms.id, params.id))
          .returning();

        if (updated.length === 0) {
          throw new Error('Term not found');
        }

        return {
          success: true,
          term: {
            ...updated[0],
            applicationDeadline: null
          }
        };
      },
      userContext,
      'Application_Deadline',
      // Before state - get the existing term
      async () => {
        const existingTerm = await db.query.terms.findFirst({
          where: eq(terms.id, params.id)
        });
        return existingTerm || null;
      }
    );

    if (!result.success) {
      const errorMessage = result.error || 'Internal server error';
      
      if (errorMessage.includes('Term not found')) {
        return NextResponse.json({ error: 'Term not found' }, { status: 404 });
      }
      
      return NextResponse.json({ error: errorMessage }, { status: 500 });
    }

    return NextResponse.json(result.data);
  } catch (err) {
    console.error(`DELETE /api/admin/terms/${params.id}/deadline error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
} 