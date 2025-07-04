import React from "react";

interface TimeSlotCellProps {
  selected: boolean;
  onChange: () => void;
}

const TimeSlotCell: React.FC<TimeSlotCellProps> = ({ selected, onChange }) => {
  return (
    <button
      onClick={onChange}
      className={selected ? "bg-blue-500" : ""}
    >
      Time Slot
    </button>
  );
};

export default TimeSlotCell;
