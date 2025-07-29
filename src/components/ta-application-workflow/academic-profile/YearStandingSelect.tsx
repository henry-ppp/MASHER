import React, { useState, useEffect } from "react";

interface YearStandingSelectProps {
  value: string;
  onChange: (value: string) => void;
  programLevel?: string;
}

const YearStandingSelect: React.FC<YearStandingSelectProps> = ({ value, onChange, programLevel }) => {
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

  // Different year standings based on program level
  const undergraduateStandings = [
    "1st Year",
    "2nd Year", 
    "3rd Year",
    "4th Year",
    "5th Year"
  ];

  const graduateStandings = [
    "1st Year (Master's)",
    "2nd Year (Master's)",
    "3rd Year (Master's)",
    "1st Year (PhD)",
    "2nd Year (PhD)",
    "3rd Year (PhD)",
    "4th Year (PhD)",
    "5th Year (PhD)",
    "6th Year (PhD)"
  ];

  // Use program level to determine which standings to show
  const isGraduateProgram = programLevel === 'masters' || isGraduate;
  const yearStandings = isGraduateProgram ? graduateStandings : undergraduateStandings;

  return (
    <div className="space-y-2">
      <label htmlFor="yearStanding" className="block text-sm font-medium text-gray-700">
        Year Standing
      </label>
      <select
        id="yearStanding"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
      >
        <option value="">Select year standing</option>
        {yearStandings.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
};

export default YearStandingSelect; 