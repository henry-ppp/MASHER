import { NextRequest, NextResponse } from 'next/server';
import { AuditService } from '@/lib/audit-service';
import { UserManagementProcessor } from '@/lib/audit-processors/user-management-processor';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters for filtering and pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const action = searchParams.get('action') || undefined;
    const actor = searchParams.get('actor') || undefined;
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;

    // Build filters
    const filters = {
      ...UserManagementProcessor.getUserManagementFilters(),
      ...(action && { action }),
      ...(actor && { actor }),
      ...(startDate && { startDate: new Date(startDate) }),
      ...(endDate && { endDate: new Date(endDate) }),
    };

    // Build options
    const options = {
      ...UserManagementProcessor.getUserManagementOptions(),
      page,
      limit,
    };

    // Fetch audit logs using the base service
    const logs = await AuditService.fetchAuditLogs(filters, options);
    const totalCount = await AuditService.getTotalCount(filters);

    // Process logs using the user management processor
    const processedLogs = UserManagementProcessor.processUserManagementLogs(logs);
    const formattedLogs = UserManagementProcessor.formatUserManagementLogs(processedLogs);

    // Format response
    const response = AuditService.formatResponse(formattedLogs, totalCount);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching user management audit logs:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 