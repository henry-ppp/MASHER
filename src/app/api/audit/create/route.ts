import { NextRequest, NextResponse } from 'next/server';
import { logAuditEvent } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    const { actor, role, action, target, details } = await req.json();
    
    // Validate required fields
    if (!actor || !role || !action || !target) {
      return NextResponse.json(
        { error: 'Missing required fields: actor, role, action, and target are required' },
        { status: 400 }
      );
    }
    
    // Log the audit event
    await logAuditEvent({
      actor,
      role,
      action,
      target,
      details: details || ''
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error creating audit log:', error);
    return NextResponse.json(
      { error: 'Failed to create audit log' },
      { status: 500 }
    );
  }
}