import React from "react";

interface AcademicProfileNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const AcademicProfileNavigation: React.FC<AcademicProfileNavigationProps> = ({ 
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

export default AcademicProfileNavigation; 