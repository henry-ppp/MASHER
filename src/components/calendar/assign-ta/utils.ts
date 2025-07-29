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
 */
export function isTAAvailableForPeriod(
  requiredStart: Date | string,
  requiredEnd: Date | string,
  blocks: AvailabilityBlock[]
): boolean {
  if (!requiredStart || !requiredEnd || !blocks || blocks.length === 0) return false;
  const start = requiredStart instanceof Date ? requiredStart : new Date(requiredStart);
  const end = requiredEnd instanceof Date ? requiredEnd : new Date(requiredEnd);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return false;
  const dayOfWeek = start.getDay();
  // Find all blocks for the required day
  const dayBlocks = blocks.filter(b => b.dayOfWeek === dayOfWeek);
  if (dayBlocks.length === 0) return false;
  // Check if any block fully covers the required period
  for (const block of dayBlocks) {
    // Convert block times to Date objects on the same day as requiredStart
    const blockStart = new Date(start);
    const [bsH, bsM, bsS] = block.startTime.split(':').map(Number);
    blockStart.setHours(bsH, bsM, bsS || 0, 0);
    const blockEnd = new Date(start);
    const [beH, beM, beS] = block.endTime.split(':').map(Number);
    blockEnd.setHours(beH, beM, beS || 0, 0);
    // If block covers the required period
    if (blockStart <= start && blockEnd >= end) {
      return true;
    }
  }
  return false;
} 