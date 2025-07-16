import React from "react";

interface AcademicProfileNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const AcademicProfileNavigation: React.FC<AcademicProfileNavigationProps> = ({ 
  onNavigate, 
  isEditing = false 
}) => {
  const handleClick = () => {
    if (onNavigate) {
      onNavigate("/ta-application/academic-profile");
    }
  };

  const buttonText = isEditing ? "Edit Academic Profile" : "View Academic Profile";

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
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" 
        />
      </svg>
      <span>{buttonText}</span>
    </button>
  );
};

export default AcademicProfileNavigation; 