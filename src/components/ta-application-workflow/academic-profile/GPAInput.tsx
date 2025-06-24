import React from "react";

interface GPAInputProps {
  value: string;
  onChange: (value: string) => void;
}

const GPAInput: React.FC<GPAInputProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-2">
      <label htmlFor="gpa" className="block text-sm font-medium text-gray-700">
        Cumulative Average
      </label>
      <input
        id="gpa"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        placeholder="Enter your GPA"
      />
    </div>
  );
};

export default GPAInput; 