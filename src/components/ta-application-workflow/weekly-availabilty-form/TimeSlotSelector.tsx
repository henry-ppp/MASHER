import React from "react";

interface TimeSlotSelectorProps {
  day: string;
  onChange: () => void;
}

const TimeSlotSelector: React.FC<TimeSlotSelectorProps> = ({ day, onChange }) => {
  return (
    <div>
      <h3>{day}</h3>
      <label>
        <input type="checkbox" onChange={onChange} />
        9-10am
      </label>
    </div>
  );
};

export default TimeSlotSelector; 