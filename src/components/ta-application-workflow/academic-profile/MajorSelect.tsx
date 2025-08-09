import React, { useState, useEffect } from "react";

interface MajorSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const MajorSelect: React.FC<MajorSelectProps> = ({ value, onChange }) => {
  const [userRoles, setUserRoles] = useState<string[]>([]);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);
  
  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    focusRing: "focus:ring-emerald-500",
    focusBorder: "focus:border-emerald-500"
  } : {
    focusRing: "focus:ring-cyan-500",
    focusBorder: "focus:border-cyan-500"
  };

  const majors = [
    "Computer Science",
    "Mathematics",
    "Statistics",
    "Physics"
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
        className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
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