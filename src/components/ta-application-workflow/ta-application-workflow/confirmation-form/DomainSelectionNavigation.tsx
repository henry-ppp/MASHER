import React from "react";

interface DomainSelectionNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const DomainSelectionNavigation: React.FC<DomainSelectionNavigationProps> = ({ 
  onNavigate, 
  isEditing = false 
}) => {
  const handleClick = () => {
    if (onNavigate) {
      onNavigate("/ta-application/domain-selection/computer-science");
    }
  };

  const buttonText = isEditing ? "Edit Domain & Term Preferences" : "View Domain & Term Preferences";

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
          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" 
        />
      </svg>
      <span>{buttonText}</span>
    </button>
  );
};

export default DomainSelectionNavigation; 