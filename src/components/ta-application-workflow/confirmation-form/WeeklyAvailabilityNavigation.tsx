import React from "react";

interface WeeklyAvailabilityNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const WeeklyAvailabilityNavigation: React.FC<WeeklyAvailabilityNavigationProps> = ({ 
  onNavigate, 
  isEditing = false 
}) => {
  const handleClick = () => {
    if (onNavigate) {
      onNavigate("/ta-application/weekly-availability");
    }
  };

  const buttonText = isEditing ? "Edit Weekly Availability" : "View Weekly Availability";

  return (
    <button
      type="button"
      onClick={handleClick}
      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2 w-full justify-center"
    >
      <svg 
        className="w-4 h-4" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" 
        />
      </svg>
      <span>{buttonText}</span>
    </button>
  );
};

export default WeeklyAvailabilityNavigation; 