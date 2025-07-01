import React, { useState, useEffect } from "react";

interface ApplicationTypeSectionProps {
  value?: string;
  onChange?: (applicationType: string) => void;
}

const ApplicationTypeSection: React.FC<ApplicationTypeSectionProps> = ({ value = "", onChange }) => {
  const [selectedType, setSelectedType] = useState<string>(value);

  useEffect(() => {
    setSelectedType(value);
  }, [value]);

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    if (onChange) {
      onChange(type);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Application Type</h3>
      <div className="space-y-3">
        <div className="flex items-center space-x-3">
          <input 
            type="radio" 
            id="uta" 
            name="type" 
            value="UTA" 
            checked={selectedType === "UTA"}
            onChange={(e) => handleTypeChange(e.target.value)}
            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
          />
          <label htmlFor="uta" className="text-gray-700 font-medium">Undergraduate Teaching Assistant (UTA)</label>
        </div>
        <div className="flex items-center space-x-3">
          <input 
            type="radio" 
            id="gta" 
            name="type" 
            value="GTA" 
            checked={selectedType === "GTA"}
            onChange={(e) => handleTypeChange(e.target.value)}
            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
          />
          <label htmlFor="gta" className="text-gray-700 font-medium">Graduate Teaching Assistant (GTA)</label>
        </div>
      </div>
    </div>
  );
};

export default ApplicationTypeSection;
