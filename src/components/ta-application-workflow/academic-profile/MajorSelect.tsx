import React from "react";

interface MajorSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const MajorSelect: React.FC<MajorSelectProps> = ({ value, onChange }) => {
  const majors = [
    "Computer Science",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Engineering",
    "Psychology",
    "Economics",
    "English",
    "History"
  ];

  return (
    <div className="space-y-2">
      <label htmlFor="major" className="block text-sm font-medium text-gray-700">
        Major
      </label>
      <select
        id="major"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
      >
        <option value="">Select a major</option>
        {majors.map((major) => (
          <option key={major} value={major}>
            {major}
          </option>
        ))}
      </select>
    </div>
  );
};

export default MajorSelect; 