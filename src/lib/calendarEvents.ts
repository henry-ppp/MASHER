// src/lib/calendarEvents.ts
import { parseMeetingString, getMeetingColor, CourseMeeting, MeetingType } from "./parseCourseMeetings";

// Helper to get the next date for a given dayOfWeek (0=Sunday, 1=Monday, ...)
function getNextDateForDay(dayOfWeek: number, baseDate = new Date(2025, 0, 6)) {
  // baseDate: Monday Jan 6, 2025 (0=Sunday, 1=Monday, ...)
  const result = new Date(baseDate);
  const diff = (dayOfWeek + 7 - result.getDay()) % 7;
  result.setDate(result.getDate() + diff);
  return result;
}

export interface CalendarEvent {
  title: string;
  start: Date;
  end: Date;
  color: string;
  type: MeetingType;
}

export function generateCourseCalendarEvents(courseInfo: {
  lectures?: string;
  lab?: string;
  [key: string]: any;
}): CalendarEvent[] {
  const meetings: CourseMeeting[] = [];
  if (courseInfo.lectures) {
    meetings.push(...parseMeetingString(courseInfo.lectures, "lecture"));
  }
  if (courseInfo.lab) {
    meetings.push(...parseMeetingString(courseInfo.lab, "lab"));
  }
  // Add more types if needed

  return meetings.map(meeting => {
    const date = getNextDateForDay(meeting.dayOfWeek);
    const [startHour, startMin] = meeting.startTime.split(":").map(Number);
    const [endHour, endMin] = meeting.endTime.split(":").map(Number);
    const start = new Date(date);
    start.setHours(startHour, startMin, 0, 0);
    const end = new Date(date);
    end.setHours(endHour, endMin, 0, 0);
    return {
      title: meeting.type.charAt(0).toUpperCase() + meeting.type.slice(1),
      start,
      end,
      color: getMeetingColor(meeting.type),
      type: meeting.type,
    };
  });
}
