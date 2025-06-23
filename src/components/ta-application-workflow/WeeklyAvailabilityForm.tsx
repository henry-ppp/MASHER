import React from "react";

const WeeklyAvailabilityForm: React.FC = () => {
  return (
    <div>
      <h2>Weekly Availability</h2>
      <div data-testid="availability-grid">
        <div>Monday</div>
        <div>Tuesday</div>
        <div>Wednesday</div>
        <div>Thursday</div>
        <div>Friday</div>
      </div>
    </div>
  );
};

export default WeeklyAvailabilityForm; 