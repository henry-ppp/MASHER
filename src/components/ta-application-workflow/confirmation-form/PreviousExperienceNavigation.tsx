import React from "react";

interface PreviousExperienceNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const PreviousExperienceNavigation: React.FC<PreviousExperienceNavigationProps> = ({ 
  onNavigate, 
  isEditing = false 
}) => {
  const handleClick = () => {
    if (onNavigate) {
      onNavigate("/ta-application/previous-experience");
    }
  };

  const buttonText = isEditing ? "Edit Previous Experience" : "View Previous Experience";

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
          d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" 
        />
      </svg>
      <span>{buttonText}</span>
    </button>
  );
};

export default PreviousExperienceNavigation; 