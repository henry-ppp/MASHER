import { NextRequest, NextResponse } from 'next/server';
import { AuditService, AuditLogFilters, AuditLogOptions } from "@/lib/audit-service";
import { CourseProcessor } from "@/lib/audit-processors/course-processor";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters for filtering and pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = (page - 1) * limit;
    
    // Build filters
    const filters: AuditLogFilters = {
      target: 'courses',
      action: searchParams.get('action') || undefined,
      actor: searchParams.get('actor') || undefined,
      role: searchParams.get('role') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
    };

    // Build options
    const options: AuditLogOptions = {
      limit,
      offset,
      orderBy: (searchParams.get('orderBy') as 'asc' | 'desc') || 'desc',
      orderByField: (searchParams.get('orderByField') as 'timestamp' | 'actor' | 'action') || 'timestamp',
    };

    // Fetch audit logs using the base service
    const rawLogs = await AuditService.fetchAuditLogs(filters, options);
    
    // Process logs using the course processor
    const processedLogs = CourseProcessor.processCourseLogs(rawLogs);
    const formattedLogs = CourseProcessor.formatCourseLogs(processedLogs);
    
    // Get total count for pagination
    const totalCount = await AuditService.getTotalCount(filters);
    
    // Format response
    const response = AuditService.formatResponse(formattedLogs, totalCount);
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching course audit logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch course audit logs' },
      { status: 500 }
    );
  }
} 