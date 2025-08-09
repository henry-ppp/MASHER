// Utility functions for AssignTA modal components

// Helper function to get day name from day number
export const getDayName = (dayOfWeek: number): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek] || 'Unknown';
};

// Helper function to format time for input
export const formatTimeForInput = (date: Date | string): string => {
  if (!date) return '';
  
  try {
    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) {
      console.log('Invalid date:', date);
      return '';
    }
  
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  } catch (error) {
    console.error('Error formatting time:', error, 'Input:', date);
    return '';
  }
};

// Helper function to parse time input
export const parseTimeInput = (timeString: string, baseDate: Date | string): Date => {
  const d = baseDate ? new Date(baseDate) : new Date();
  const [hours, minutes] = timeString.split(':').map(Number);
  
  if (!isNaN(hours) && !isNaN(minutes)) {
    d.setHours(hours, minutes, 0, 0);
  }
  
  return d;
};

// Helper function to format time for display
export const formatTimeForDisplay = (time: string | Date): string => {
  if (!time) return '';
  
  try {
    let date: Date;
    
    if (typeof time === 'string') {
      // Handle time strings like "14:30" or "2:30 PM"
      if (time.includes(':')) {
        const [hours, minutes] = time.split(':').map(Number);
        date = new Date();
        date.setHours(hours, minutes, 0, 0);
      } else {
        date = new Date(time);
      }
    } else {
      date = time;
    }
    
    if (isNaN(date.getTime())) {
      console.log('Invalid time:', time);
      return '';
    }
    
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    });
  } catch (error) {
    console.error('Error formatting time for display:', error, 'Input:', time);
    return '';
  }
}; 

// Helper function to convert time string to minutes (e.g., "09:30:00" -> 570)
export const convertTimeToMinutes = (timeString: string): number => {
  if (!timeString) return 0;
  
  // Handle both "HH:MM:SS" and "HH:MM" formats
  const parts = timeString.split(':').map(Number);
  const hours = parts[0] || 0;
  const minutes = parts[1] || 0;
  const seconds = parts[2] || 0;
  
  return hours * 60 + minutes + Math.round(seconds / 60);
};

// Check if a TA is available for a required time period
export interface AvailabilityBlock {
  id: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  startTime: string; // "HH:MM:SS"
  endTime: string;   // "HH:MM:SS"
}

/**
 * Returns true if the TA is available for the entire required period.
 * @param requiredStart Date or string (ISO or time string)
 * @param requiredEnd Date or string (ISO or time string)
 * @param blocks Array of AvailabilityBlock
 * @param dayOfWeek Optional day of week (0=Sunday, 1=Monday, etc.) to override date calculation
 */
export function isTAAvailableForPeriod(
  requiredStart: Date | string,
  requiredEnd: Date | string,
  blocks: AvailabilityBlock[],
  dayOfWeek?: number
): boolean {
  if (!requiredStart || !requiredEnd || !blocks || blocks.length === 0) {
    return false;
  }

  // Parse dates, handling both full dates and time strings
  let start: Date, end: Date;
  
  // Use a consistent base date (today) for all time conversions to avoid timezone issues
  const baseDate = new Date();
  
  if (requiredStart instanceof Date) {
    start = requiredStart;
  } else if (requiredStart.includes('T') || requiredStart.includes('-')) {
    // Full date string (ISO format)
    start = new Date(requiredStart);
  } else {
    // Time string (e.g., '09:00:00') - convert to base date
    const [hours, minutes, seconds] = requiredStart.split(':').map(Number);
    start = new Date(baseDate);
    start.setHours(hours, minutes, seconds || 0, 0);
  }

  if (requiredEnd instanceof Date) {
    end = requiredEnd;
  } else if (requiredEnd.includes('T') || requiredEnd.includes('-')) {
    // Full date string (ISO format)
    end = new Date(requiredEnd);
  } else {
    // Time string (e.g., '10:30:00') - convert to base date
    const [hours, minutes, seconds] = requiredEnd.split(':').map(Number);
    end = new Date(baseDate);
    end.setHours(hours, minutes, seconds || 0, 0);
  }

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return false;
  }

  // Use provided dayOfWeek or calculate from start date
  const targetDayOfWeek = dayOfWeek !== undefined ? dayOfWeek : start.getDay();

  // Find all blocks for the required day
  const dayBlocks = blocks.filter(b => b.dayOfWeek === targetDayOfWeek);

  if (dayBlocks.length === 0) {
    return false;
  }

  // Sort blocks by start time
  dayBlocks.sort((a, b) => {
    const aMinutes = convertTimeToMinutes(a.startTime);
    const bMinutes = convertTimeToMinutes(b.startTime);
    return aMinutes - bMinutes;
  });

  // Combine consecutive blocks into continuous time ranges
  const continuousRanges: Array<{startTime: string, endTime: string}> = [];
  let currentRange: {startTime: string, endTime: string} | null = null;

  for (const block of dayBlocks) {
    if (!currentRange) {
      currentRange = { startTime: block.startTime, endTime: block.endTime };
    } else {
      // Check if this block is consecutive to the current range
      const currentEndMinutes = convertTimeToMinutes(currentRange.endTime);
      const nextStartMinutes = convertTimeToMinutes(block.startTime);
      
      if (nextStartMinutes === currentEndMinutes) {
        // Consecutive block, extend the range
        currentRange.endTime = block.endTime;
      } else {
        // Break in availability, save current range and start new one
        continuousRanges.push(currentRange);
        currentRange = { startTime: block.startTime, endTime: block.endTime };
      }
    }
  }

  // Don't forget to add the last range
  if (currentRange) {
    continuousRanges.push(currentRange);
  }

  // Check if any continuous range covers the required period
  const requiredStartTimeString = requiredStart instanceof Date ? 
    `${requiredStart.getHours().toString().padStart(2, '0')}:${requiredStart.getMinutes().toString().padStart(2, '0')}:${requiredStart.getSeconds().toString().padStart(2, '0')}` : 
    requiredStart;
  const requiredEndTimeString = requiredEnd instanceof Date ? 
    `${requiredEnd.getHours().toString().padStart(2, '0')}:${requiredEnd.getMinutes().toString().padStart(2, '0')}:${requiredEnd.getSeconds().toString().padStart(2, '0')}` : 
    requiredEnd;
  
  const requiredStartMinutes = convertTimeToMinutes(requiredStartTimeString);
  const requiredEndMinutes = convertTimeToMinutes(requiredEndTimeString);

  for (const range of continuousRanges) {
    const rangeStartMinutes = convertTimeToMinutes(range.startTime);
    const rangeEndMinutes = convertTimeToMinutes(range.endTime);

    // If range covers the required period
    if (rangeStartMinutes <= requiredStartMinutes && rangeEndMinutes >= requiredEndMinutes) {
      return true;
    }
  }

  return false;
} 