import { NextRequest, NextResponse } from "next/server";
import { AuditService, AuditLogFilters, AuditLogOptions } from "@/lib/audit-service";
import { InstructorAssignmentProcessor } from "@/lib/audit-processors/instructor-assignment-processor";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const action = searchParams.get('action') || undefined;
    const actor = searchParams.get('actor') || undefined;
    const role = searchParams.get('role') || undefined;
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const orderBy = (searchParams.get('orderBy') as 'asc' | 'desc') || 'desc';
    const orderByField = (searchParams.get('orderByField') as 'timestamp' | 'actor' | 'action') || 'timestamp';

    // Build filters
    const filters: AuditLogFilters = {
      target: 'Instructor_Assignment',
      action,
      actor,
      role,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    };

    // Build options
    const options: AuditLogOptions = {
      limit,
      offset: (page - 1) * limit,
      orderBy,
      orderByField,
    };

    // Fetch and process logs
    const rawLogs = await AuditService.fetchAuditLogs(filters, options);
    const basicLogs = AuditService.processBasicLogs(rawLogs);
    const instructorAssignmentLogs = InstructorAssignmentProcessor.processInstructorAssignmentLogs(basicLogs);
    const formattedLogs = InstructorAssignmentProcessor.formatInstructorAssignmentLogs(instructorAssignmentLogs);
    
    // Get total count for pagination
    const totalCount = await AuditService.getTotalCount(filters);
    
    // Format response
    const response = AuditService.formatResponse(formattedLogs, totalCount);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching instructor assignment audit logs:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 