import React from "react";

interface BasicInfoNavigationProps {
  onNavigate?: (path: string) => void;
  isEditing?: boolean;
}

const BasicInfoNavigation: React.FC<BasicInfoNavigationProps> = ({ 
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

export default BasicInfoNavigation; 