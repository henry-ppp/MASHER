import React from "react";

interface WeeklyAvailabilityNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const WeeklyAvailabilityNavigation: React.FC<WeeklyAvailabilityNavigationProps> = ({ 
  onNavigate, 
  isEditing = false 
}) => {
  // Empty function to make tests fail
  const handleClick = () => {
    // This will be implemented later
  };

  return (
    <div>
      {/* Empty component to make tests fail */}
    </div>
  );
};

export default WeeklyAvailabilityNavigation; 