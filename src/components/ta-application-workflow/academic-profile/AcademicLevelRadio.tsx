import React from "react";

interface AcademicLevelRadioProps {
  value: string;
  onChange: (value: string) => void;
}

const AcademicLevelRadio: React.FC<AcademicLevelRadioProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-2">
      <label htmlFor="undergrad" className="flex items-center space-x-2 cursor-pointer">
        <input
          id="undergrad"
          type="radio"
          name="academicLevel"
          value="undergrad"
          checked={value === "undergrad"}
          onChange={(e) => onChange(e.target.value)}
          className="text-cyan-600 focus:ring-cyan-500"
        />
        <span>Undergraduate</span>
      </label>
      
      <label htmlFor="masters" className="flex items-center space-x-2 cursor-pointer">
        <input
          id="masters"
          type="radio"
          name="academicLevel"
          value="masters"
          checked={value === "masters"}
          onChange={(e) => onChange(e.target.value)}
          className="text-emerald-600 focus:ring-emerald-500"
        />
        <span>Graduate</span>
      </label>
    </div>
  );
};

export default AcademicLevelRadio; 