import React, { useState } from "react";

interface TimeSlot {
  id: string;
  day: string;
  time: string;
  selected: boolean;
}

interface WeeklyAvailabilityFormProps {
  data?: Record<string, any>;
  onChange?: (data: Record<string, any>) => void;
}

const WeeklyAvailabilityForm: React.FC<WeeklyAvailabilityFormProps> = ({ data, onChange }) => {
  const timeSlots: TimeSlot[] = [
    // Monday
    { id: "monday-9am", day: "Monday", time: "9:00 AM - 10:00 AM", selected: false },
    { id: "monday-10am", day: "Monday", time: "10:00 AM - 11:00 AM", selected: false },
    { id: "monday-11am", day: "Monday", time: "11:00 AM - 12:00 PM", selected: false },
    { id: "monday-12pm", day: "Monday", time: "12:00 PM - 1:00 PM", selected: false },
    { id: "monday-1pm", day: "Monday", time: "1:00 PM - 2:00 PM", selected: false },
    { id: "monday-2pm", day: "Monday", time: "2:00 PM - 3:00 PM", selected: false },
    { id: "monday-3pm", day: "Monday", time: "3:00 PM - 4:00 PM", selected: false },
    { id: "monday-4pm", day: "Monday", time: "4:00 PM - 5:00 PM", selected: false },
    
    // Tuesday
    { id: "tuesday-9am", day: "Tuesday", time: "9:00 AM - 10:00 AM", selected: false },
    { id: "tuesday-10am", day: "Tuesday", time: "10:00 AM - 11:00 AM", selected: false },
    { id: "tuesday-11am", day: "Tuesday", time: "11:00 AM - 12:00 PM", selected: false },
    { id: "tuesday-12pm", day: "Tuesday", time: "12:00 PM - 1:00 PM", selected: false },
    { id: "tuesday-1pm", day: "Tuesday", time: "1:00 PM - 2:00 PM", selected: false },
    { id: "tuesday-2pm", day: "Tuesday", time: "2:00 PM - 3:00 PM", selected: false },
    { id: "tuesday-3pm", day: "Tuesday", time: "3:00 PM - 4:00 PM", selected: false },
    { id: "tuesday-4pm", day: "Tuesday", time: "4:00 PM - 5:00 PM", selected: false },
    
    // Wednesday
    { id: "wednesday-9am", day: "Wednesday", time: "9:00 AM - 10:00 AM", selected: false },
    { id: "wednesday-10am", day: "Wednesday", time: "10:00 AM - 11:00 AM", selected: false },
    { id: "wednesday-11am", day: "Wednesday", time: "11:00 AM - 12:00 PM", selected: false },
    { id: "wednesday-12pm", day: "Wednesday", time: "12:00 PM - 1:00 PM", selected: false },
    { id: "wednesday-1pm", day: "Wednesday", time: "1:00 PM - 2:00 PM", selected: false },
    { id: "wednesday-2pm", day: "Wednesday", time: "2:00 PM - 3:00 PM", selected: false },
    { id: "wednesday-3pm", day: "Wednesday", time: "3:00 PM - 4:00 PM", selected: false },
    { id: "wednesday-4pm", day: "Wednesday", time: "4:00 PM - 5:00 PM", selected: false },
    
    // Thursday
    { id: "thursday-9am", day: "Thursday", time: "9:00 AM - 10:00 AM", selected: false },
    { id: "thursday-10am", day: "Thursday", time: "10:00 AM - 11:00 AM", selected: false },
    { id: "thursday-11am", day: "Thursday", time: "11:00 AM - 12:00 PM", selected: false },
    { id: "thursday-12pm", day: "Thursday", time: "12:00 PM - 1:00 PM", selected: false },
    { id: "thursday-1pm", day: "Thursday", time: "1:00 PM - 2:00 PM", selected: false },
    { id: "thursday-2pm", day: "Thursday", time: "2:00 PM - 3:00 PM", selected: false },
    { id: "thursday-3pm", day: "Thursday", time: "3:00 PM - 4:00 PM", selected: false },
    { id: "thursday-4pm", day: "Thursday", time: "4:00 PM - 5:00 PM", selected: false },
    
    // Friday
    { id: "friday-9am", day: "Friday", time: "9:00 AM - 10:00 AM", selected: false },
    { id: "friday-10am", day: "Friday", time: "10:00 AM - 11:00 AM", selected: false },
    { id: "friday-11am", day: "Friday", time: "11:00 AM - 12:00 PM", selected: false },
    { id: "friday-12pm", day: "Friday", time: "12:00 PM - 1:00 PM", selected: false },
    { id: "friday-1pm", day: "Friday", time: "1:00 PM - 2:00 PM", selected: false },
    { id: "friday-2pm", day: "Friday", time: "2:00 PM - 3:00 PM", selected: false },
    { id: "friday-3pm", day: "Friday", time: "3:00 PM - 4:00 PM", selected: false },
    { id: "friday-4pm", day: "Friday", time: "4:00 PM - 5:00 PM", selected: false },
    
    // Saturday
    { id: "saturday-9am", day: "Saturday", time: "9:00 AM - 10:00 AM", selected: false },
    { id: "saturday-10am", day: "Saturday", time: "10:00 AM - 11:00 AM", selected: false },
    { id: "saturday-11am", day: "Saturday", time: "11:00 AM - 12:00 PM", selected: false },
    { id: "saturday-12pm", day: "Saturday", time: "12:00 PM - 1:00 PM", selected: false },
    { id: "saturday-1pm", day: "Saturday", time: "1:00 PM - 2:00 PM", selected: false },
    { id: "saturday-2pm", day: "Saturday", time: "2:00 PM - 3:00 PM", selected: false },
    { id: "saturday-3pm", day: "Saturday", time: "3:00 PM - 4:00 PM", selected: false },
    { id: "saturday-4pm", day: "Saturday", time: "4:00 PM - 5:00 PM", selected: false },
    
    // Sunday
    { id: "sunday-9am", day: "Sunday", time: "9:00 AM - 10:00 AM", selected: false },
    { id: "sunday-10am", day: "Sunday", time: "10:00 AM - 11:00 AM", selected: false },
    { id: "sunday-11am", day: "Sunday", time: "11:00 AM - 12:00 PM", selected: false },
    { id: "sunday-12pm", day: "Sunday", time: "12:00 PM - 1:00 PM", selected: false },
    { id: "sunday-1pm", day: "Sunday", time: "1:00 PM - 2:00 PM", selected: false },
    { id: "sunday-2pm", day: "Sunday", time: "2:00 PM - 3:00 PM", selected: false },
    { id: "sunday-3pm", day: "Sunday", time: "3:00 PM - 4:00 PM", selected: false },
    { id: "sunday-4pm", day: "Sunday", time: "4:00 PM - 5:00 PM", selected: false },
  ];

  const [availability, setAvailability] = useState<TimeSlot[]>(() => {
    let selectedMap: Record<string, boolean> = {};
    if (Array.isArray(data?.availability)) {
      selectedMap = Object.fromEntries(
        data.availability.map((slot: any) => [slot.id, !!slot.selected])
      );
    } else if (data?.availability && typeof data.availability === 'object') {
      selectedMap = Object.fromEntries(
        Object.entries(data.availability).map(([id, slot]) => [
          id,
          typeof slot === 'object' && slot !== null && 'selected' in slot && typeof (slot as any).selected === 'boolean'
            ? (slot as any).selected
            : false
        ])
      );
    }
    return timeSlots.map(slot => ({
      ...slot,
      selected: !!selectedMap[slot.id]
    }));
  });

  const handleTimeSlotChange = (slotId: string) => {
    const updatedAvailability = availability.map(slot =>
      slot.id === slotId ? { ...slot, selected: !slot.selected } : slot
    );
    
    setAvailability(updatedAvailability);
    
    if (onChange) {
      const selectedSlots = updatedAvailability
        .filter(slot => slot.selected)
        .reduce((acc, slot) => {
          acc[slot.id] = slot;
          return acc;
        }, {} as Record<string, TimeSlot>);
      
      onChange({ availability: selectedSlots });
    }
  };

  const getTimeSlotsByDay = (day: string) => {
    return availability.filter(slot => slot.day === day);
  };

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Weekly Availability</h2>
        <p className="text-gray-600">
          Select the time slots when you are available for TA positions. You can select multiple time slots per day.
        </p>
      </div>

      <div className="space-y-6">
        {days.map(day => (
          <div key={day} className="border border-gray-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-4">{day}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {getTimeSlotsByDay(day).map(slot => (
                <label
                  key={slot.id}
                  className="flex items-center space-x-2 p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={slot.selected}
                    onChange={() => handleTimeSlotChange(slot.id)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    aria-label={`${slot.day} ${slot.time}`}
                  />
                  <span className="text-sm text-gray-700">{slot.time}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Selected Time Slots</h4>
        <div className="text-sm text-blue-700">
          {availability.filter(slot => slot.selected).length === 0 ? (
            <p>No time slots selected yet. Please select your available times above.</p>
          ) : (
            <div className="space-y-1">
              {availability
                .filter(slot => slot.selected)
                .map(slot => (
                  <div key={slot.id} className="flex justify-between">
                    <span>{slot.day}</span>
                    <span>{slot.time}</span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WeeklyAvailabilityForm; 