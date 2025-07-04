// src/lib/parseCourseMeetings.ts
// Utility to parse human-readable meeting strings into structured meeting objects

export type MeetingType = 'lecture' | 'lab' | 'seminar' | 'other';

export interface CourseMeeting {
  type: MeetingType;
  dayOfWeek: number; // 0=Sunday, 1=Monday, ...
  startTime: string; // 'HH:mm'
  endTime: string;   // 'HH:mm'
}

const dayMap: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function to24Hour(time: string): string {
  // e.g. '9:00AM' or '12:30PM' => '09:00' or '12:30'
  const match = time.match(/(\d{1,2}):(\d{2})(AM|PM)/i);
  if (!match) return time;
  let [_, hour, min, period] = match;
  let h = parseInt(hour, 10);
  if (period.toUpperCase() === 'PM' && h !== 12) h += 12;
  if (period.toUpperCase() === 'AM' && h === 12) h = 0;
  return `${h.toString().padStart(2, '0')}:${min}`;
}

export function parseMeetingString(input: string, type: MeetingType): CourseMeeting[] {
  // Example: 'Tuesday & Friday, 9:00AM–12:30PM'
  const [daysPart, timePart] = input.split(',').map(s => s.trim());
  if (!daysPart || !timePart) return [];
  const days = daysPart.split(/&|,|\band\b/i).map(d => d.trim().toLowerCase());
  const [start, end] = timePart.split(/[–-]/).map(s => s.trim());
  if (!start || !end) return [];
  const startTime = to24Hour(start);
  const endTime = to24Hour(end);
  return days.map(day => {
    const dayOfWeek = dayMap[day];
    if (dayOfWeek === undefined) return null;
    return { type, dayOfWeek, startTime, endTime };
  }).filter(Boolean) as CourseMeeting[];
}

// Example color coding utility
export function getMeetingColor(type: MeetingType): string {
  switch (type) {
    case 'lecture': return '#2563eb'; // blue
    case 'lab': return '#16a34a'; // green
    case 'seminar': return '#f59e42'; // orange
    default: return '#64748b'; // gray
  }
}
