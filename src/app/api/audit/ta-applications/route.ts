import { NextRequest, NextResponse } from "next/server";
import { AuditService, AuditLogFilters, AuditLogOptions } from "@/lib/audit-service";
import { TAApplicationProcessor } from "@/lib/audit-processors/ta-application-processor";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const actor = searchParams.get('actor') || undefined;
    const role = searchParams.get('role') || undefined;
    const action = searchParams.get('action') || undefined;
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50;
    const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0;
    const orderBy = (searchParams.get('orderBy') as 'asc' | 'desc') || 'desc';
    const orderByField = (searchParams.get('orderByField') as 'timestamp' | 'actor' | 'action' | 'target') || 'timestamp';

    // Build filters - always filter for TA applications
    const filters: AuditLogFilters = {
      target: 'Ta_Application', // Always filter for TA applications
      startDate,
      endDate,
      actor,
      role,
      action
    };

    // Build options
    const options: AuditLogOptions = {
      limit,
      offset,
      orderBy,
      orderByField
    };

    // Fetch audit logs using the base service
    const rawLogs = await AuditService.fetchAuditLogs(filters, options);
    
    // Process basic audit logs
    const basicLogs = AuditService.processBasicLogs(rawLogs);
    
    // Process TA application specific data
    const taApplicationLogs = TAApplicationProcessor.processTAApplicationLogs(basicLogs);
    
    // Format for display
    const formattedLogs = TAApplicationProcessor.formatTAApplicationLogs(taApplicationLogs);
    
    // Get total count for pagination
    const totalCount = await AuditService.getTotalCount(filters);
    
    // Format response
    const response = AuditService.formatResponse(formattedLogs, totalCount);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching TA application audit logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch TA application audit logs' },
      { status: 500 }
    );
  }
} 