import React from "react";

interface TimeSlotGridProps {
  selectedSlots: Record<string, any>;
  onChange: () => void;
}

const TimeSlotGrid: React.FC<TimeSlotGridProps> = ({ selectedSlots, onChange }) => {
  return (
    <div>
      <div>Monday</div>
      <div>Tuesday</div>
      <div>Wednesday</div>
      <div>Thursday</div>
      <div>Friday</div>
      <div>Saturday</div>
      <div>Sunday</div>
    </div>
  );
};

export default TimeSlotGrid; 