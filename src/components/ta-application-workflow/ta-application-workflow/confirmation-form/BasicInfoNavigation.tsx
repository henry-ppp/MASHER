import React from "react";

interface BasicInfoNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const BasicInfoNavigation: React.FC<BasicInfoNavigationProps> = ({ 
  onNavigate, 
  isEditing = false 
}) => {
  const handleClick = () => {
    if (onNavigate) {
      onNavigate("/ta-application/basic-info");
    }
  };

  const buttonText = isEditing ? "Edit Basic Information" : "View Basic Information";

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
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" 
        />
      </svg>
      <span>{buttonText}</span>
    </button>
  );
};

export default BasicInfoNavigation; 