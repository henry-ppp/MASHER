export interface CourseMeeting {
  id: string;
  offeringId: string;
  dayOfWeek: number; // 0=Sunday, 1=Monday, ..., 6=Saturday
  startTime: string; // HH:MM:SS format
  endTime: string;   // HH:MM:SS format
  courseId: string;
  courseSubject: string;
  courseNumber: string;
  courseTitle: string;
  offeringSection: string;
  termCode: string;
  termName: string;
  termStartDate: string;
  termEndDate: string;
}

export interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
  isTemporary?: boolean;
  assignedTAs?: string[];
  description?: string;
  type?: string;
  location?: string;
  status?: string;
  instructor?: string;
  createdBy?: string;
  notes?: string;
  isCourseMeeting?: boolean;
  meetingId?: string;
  offeringId?: string;
  dayOfWeek?: number;
}

/**
 * Converts course meetings into calendar events for a given date range
 * @param meetings Array of course meetings
 * @param startDate Start date for the range
 * @param endDate End date for the range
 * @returns Array of calendar events
 */
export function convertMeetingsToEvents(
  meetings: CourseMeeting[],
  startDate: Date,
  endDate: Date
): CalendarEvent[] {
  console.log('Converting meetings to events:', {
    meetingsCount: meetings.length,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString()
  });
  
  const events: CalendarEvent[] = [];
  
  // Create a date for each day in the range
  const currentDate = new Date(startDate);
  currentDate.setHours(0, 0, 0, 0);
  
  const rangeEnd = new Date(endDate);
  rangeEnd.setHours(23, 59, 59, 999);
  
  while (currentDate <= rangeEnd) {
    const dayOfWeek = currentDate.getDay(); // 0=Sunday, 1=Monday, etc.
    
    // Find meetings that occur on this day of the week
    const dayMeetings = meetings.filter(meeting => meeting.dayOfWeek === dayOfWeek);
    
    for (const meeting of dayMeetings) {
      // Check if this date falls within the term dates
      const termStart = new Date(meeting.termStartDate);
      const termEnd = new Date(meeting.termEndDate);
      
      if (currentDate >= termStart && currentDate <= termEnd) {
        // Parse the time strings
        const [startHour, startMinute] = meeting.startTime.split(':').map(Number);
        const [endHour, endMinute] = meeting.endTime.split(':').map(Number);
        
        // Create start and end dates for this meeting
        const eventStart = new Date(currentDate);
        eventStart.setHours(startHour, startMinute, 0, 0);
        
        const eventEnd = new Date(currentDate);
        eventEnd.setHours(endHour, endMinute, 0, 0);
        
        // Determine meeting type based on time
        let meetingType = 'lecture';
        if (startHour >= 13 && startHour < 16) {
          meetingType = 'lab';
        } else if (startHour >= 14 && startHour < 16) {
          meetingType = 'tutorial';
        }
        
        const event: CalendarEvent = {
          id: `meeting-${meeting.id}-${currentDate.toISOString().split('T')[0]}`,
          title: `${meeting.courseSubject} ${meeting.courseNumber} - ${meetingType.charAt(0).toUpperCase() + meetingType.slice(1)}`,
          start: eventStart,
          end: eventEnd,
          description: `${meeting.courseTitle} - Section ${meeting.offeringSection}`,
          type: meetingType,
          location: `Section ${meeting.offeringSection}`,
          status: 'scheduled',
          instructor: 'Course Instructor',
          isCourseMeeting: true,
          meetingId: meeting.id,
          offeringId: meeting.offeringId,
          dayOfWeek: meeting.dayOfWeek,
        };
        
        events.push(event);
        console.log('Created meeting event:', event.title, 'on', currentDate.toDateString());
      }
    }
    
    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  console.log('Total meeting events created:', events.length);
  return events;
}

/**
 * Gets the day name from day of week number
 * @param dayOfWeek 0=Sunday, 1=Monday, etc.
 * @returns Day name
 */
export function getDayName(dayOfWeek: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek] || 'Unknown';
}

/**
 * Formats time string to readable format
 * @param timeString Time in HH:MM:SS format
 * @returns Formatted time string
 */
export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
} 