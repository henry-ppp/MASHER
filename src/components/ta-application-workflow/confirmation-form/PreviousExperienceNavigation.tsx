import React from "react";

interface PreviousExperienceNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const PreviousExperienceNavigation: React.FC<PreviousExperienceNavigationProps> = ({ 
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

export default PreviousExperienceNavigation; 