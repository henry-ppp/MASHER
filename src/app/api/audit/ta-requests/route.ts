import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { AuditService } from '@/lib/audit-service';
import { TARequestProcessor } from '@/lib/audit-processors/ta-request-processor';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('admin')) {
      return NextResponse.json({ error: 'Access denied. Admin role required.' }, { status: 403 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const actor = searchParams.get('actor') || undefined;
    const role = searchParams.get('role') || undefined;
    const action = searchParams.get('action') || undefined;
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const orderBy = (searchParams.get('orderBy') as 'asc' | 'desc') || 'desc';
    const orderByField = (searchParams.get('orderByField') as 'timestamp' | 'actor' | 'action' | 'target') || 'timestamp';

    // Build filters
    const filters = {
      startDate,
      endDate,
      actor,
      role,
      action,
      target: 'Ta_Request', // Filter specifically for TA requests
      tableName: 'ta_requests'
    };

    const options = {
      limit,
      offset,
      orderBy,
      orderByField
    };

    // Fetch audit logs
    const logs = await AuditService.fetchAuditLogs(filters, options);
    
    // Get total count for pagination
    const totalCount = await AuditService.getTotalCount(filters);

    // Process logs using TA request processor
    const processedLogs = TARequestProcessor.processTARequestLogs(logs);
    const formattedLogs = TARequestProcessor.formatTARequestLogs(processedLogs);

    // Format response
    const response = AuditService.formatResponse(formattedLogs, totalCount);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching TA request audit logs:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 