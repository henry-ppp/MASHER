import { NextRequest, NextResponse } from "next/server";
import { AuditService, AuditLogFilters, AuditLogOptions } from "@/lib/audit-service";
import { TAAssignmentProcessor } from "@/lib/audit-processors/ta-assignment-processor";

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

    // Build filters - always filter for TA assignments
    const filters: AuditLogFilters = {
      target: 'Ta_Assignment', // Always filter for TA assignments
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
    
    // Process TA assignment specific data
    const taAssignmentLogs = TAAssignmentProcessor.processTAAssignmentLogs(basicLogs);
    
    // Format for display
    const formattedLogs = TAAssignmentProcessor.formatTAAssignmentLogs(taAssignmentLogs);
    
    // Get total count for pagination
    const totalCount = await AuditService.getTotalCount(filters);
    
    // Format response
    const response = AuditService.formatResponse(formattedLogs, totalCount);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching TA assignment audit logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch TA assignment audit logs' },
      { status: 500 }
    );
  }
} 