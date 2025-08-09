import { NextRequest, NextResponse } from "next/server";
import { AuditService, AuditLogFilters, AuditLogOptions } from "@/lib/audit-service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const actor = searchParams.get('actor') || undefined;
    const role = searchParams.get('role') || undefined;
    const action = searchParams.get('action') || undefined;
    const target = searchParams.get('target') || undefined;
    const tableName = searchParams.get('tableName') || undefined;
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50;
    const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0;
    const orderBy = (searchParams.get('orderBy') as 'asc' | 'desc') || 'desc';
    const orderByField = (searchParams.get('orderByField') as 'timestamp' | 'actor' | 'action' | 'target') || 'timestamp';

    // Build filters
    const filters: AuditLogFilters = {
      startDate,
      endDate,
      actor,
      role,
      action,
      target,
      tableName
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
    
    // Process logs to extract basic details (minimal processing for general API)
    const processedLogs = basicLogs.map(log => {
      const details: any = {
        beforeState: log.beforeState,
        afterState: log.afterState,
        action: log.action,
        actor: log.actor,
        role: log.role,
        target: log.target,
        timestamp: log.timestamp
      };

      // Extract only essential information from afterState for general view
      if (log.afterState && typeof log.afterState === 'object') {
        const appData = log.afterState.additionalDetails || log.afterState;
        if (appData.applicantName) {
          details.Applicant = appData.applicantName;
        }
        if (appData.preferredTerms && Array.isArray(appData.preferredTerms) && appData.preferredTerms.length > 0) {
          details.Term = appData.preferredTerms[0];
        }
        if (appData.studentNumber) {
          details.StudentNumber = appData.studentNumber;
        }
      }

      return {
        ...log,
        details
      };
    });
    
    // Get total count for pagination
    const totalCount = await AuditService.getTotalCount(filters);
    
    // Format response
    const response = AuditService.formatResponse(processedLogs, totalCount);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}

export async function auditHandler(req: NextRequest) {
  return GET(req);
}