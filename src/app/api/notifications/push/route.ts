import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../../../lib/auth/jwt';
import { notificationService } from '../../../../lib/notifications/notificationService';

export async function POST(request: NextRequest) {
  try {
    // Verify authentication (only admin, ta_scheduler, or instructor can push notifications)
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    const payload = await verifyToken(token);
    
    if (!payload?.roles?.some(role => ['admin', 'ta_scheduler', 'instructor'].includes(role))) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    const { 
      type, 
      recipientId, 
      title, 
      body: messageBody, 
      metadata,
      courseCode,
      courseNumber,
      offeringSection,
      assignedHours,
      oldHours,
      newHours,
      changeType,
      instructorUserId,
      taUserId
    } = body;

    switch (type) {
      case 'ta_assignment':
        if (!taUserId || !courseCode || !courseNumber || !offeringSection || !assignedHours) {
          return NextResponse.json({ error: 'Missing required fields for TA assignment notification' }, { status: 400 });
        }
        
        await notificationService.notifyTAAssignment(
          taUserId,
          courseCode,
          courseNumber,
          assignedHours,
          offeringSection
        );
        break;

      case 'allocation_change':
        if (!taUserId || !courseCode || !courseNumber || !offeringSection || !changeType) {
          return NextResponse.json({ error: 'Missing required fields for allocation change notification' }, { status: 400 });
        }
        
        await notificationService.notifyAllocationChange(
          taUserId,
          courseCode,
          courseNumber,
          oldHours || 0,
          newHours || 0,
          offeringSection,
          changeType
        );
        break;

      case 'ta_application_status':
        if (!taUserId || !metadata?.status) {
          return NextResponse.json({ error: 'Missing required fields for TA application status notification' }, { status: 400 });
        }
        
        await notificationService.notifyTAApplicationStatus(
          taUserId,
          metadata.status,
          courseCode,
          courseNumber
        );
        break;

      case 'ta_schedule_update':
        if (!taUserId || !courseCode || !courseNumber || !offeringSection || !metadata?.updateType) {
          return NextResponse.json({ error: 'Missing required fields for TA schedule update notification' }, { status: 400 });
        }
        
        await notificationService.notifyTAScheduleUpdate(
          taUserId,
          courseCode,
          courseNumber,
          offeringSection,
          metadata.updateType
        );
        break;

      case 'ta_payment_update':
        if (!taUserId || !metadata?.updateType) {
          return NextResponse.json({ error: 'Missing required fields for TA payment update notification' }, { status: 400 });
        }
        
        await notificationService.notifyTAPaymentUpdate(
          taUserId,
          metadata.updateType
        );
        break;

      case 'deadline_reminder':
        if (!recipientId || !courseCode || !courseNumber || !offeringSection) {
          return NextResponse.json({ error: 'Missing required fields for deadline reminder' }, { status: 400 });
        }
        
        const deadlineDate = new Date(metadata?.deadlineDate || Date.now());
        const daysUntilDeadline = metadata?.daysUntilDeadline || 7;
        
        await notificationService.notifyDeadlineReminder(
          recipientId,
          courseCode,
          courseNumber,
          offeringSection,
          deadlineDate,
          daysUntilDeadline
        );
        break;

      case 'term_deadline':
        if (!recipientId || !metadata?.termCode || !metadata?.termName) {
          return NextResponse.json({ error: 'Missing required fields for term deadline' }, { status: 400 });
        }
        
        const startDate = new Date(metadata?.startDate || Date.now());
        const daysUntilTerm = metadata?.daysUntilTerm || 30;
        
        await notificationService.notifyTermDeadline(
          recipientId,
          metadata.termCode,
          metadata.termName,
          startDate,
          daysUntilTerm
        );
        break;

      case 'request_status_change':
        if (!recipientId || !courseCode || !courseNumber || !offeringSection || !metadata?.oldStatus || !metadata?.newStatus) {
          return NextResponse.json({ error: 'Missing required fields for request status change' }, { status: 400 });
        }
        
        await notificationService.notifyRequestStatusChange(
          recipientId,
          courseCode,
          courseNumber,
          offeringSection,
          metadata.oldStatus,
          metadata.newStatus
        );
        break;

      case 'system_announcement':
        if (!metadata?.role || !title || !messageBody) {
          return NextResponse.json({ error: 'Missing required fields for system announcement' }, { status: 400 });
        }
        
        await notificationService.notifySystemAnnouncement(
          metadata.role,
          title,
          messageBody,
          metadata
        );
        break;

      case 'custom':
        if (!recipientId || !title || !messageBody) {
          return NextResponse.json({ error: 'Missing required fields for custom notification' }, { status: 400 });
        }
        
        await notificationService.createNotification({
          recipientId,
          title,
          body: messageBody,
          channel: 'email',
          metadata,
        });
        break;

      default:
        return NextResponse.json({ error: 'Invalid notification type' }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Notification sent successfully' 
    });
  } catch (error) {
    console.error('Error pushing notification:', error);
    return NextResponse.json({ 
      error: 'Failed to push notification' 
    }, { status: 500 });
  }
} 