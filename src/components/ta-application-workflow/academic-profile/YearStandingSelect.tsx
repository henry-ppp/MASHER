import React from "react";

interface YearStandingSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const YearStandingSelect: React.FC<YearStandingSelectProps> = ({ value, onChange }) => {
  const yearStandings = [
    "1st Year",
    "2nd Year", 
    "3rd Year",
    "4th Year",
    "5th Year",
    "Graduate Student"
  ];

  return (
    <div className="space-y-2">
      <label htmlFor="yearStanding" className="block text-sm font-medium text-gray-700">
        Year Standing
      </label>
      <select
        id="yearStanding"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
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