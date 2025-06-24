import React from "react";

const TermAvailabilitySection: React.FC = () => {
  const terms = [
    "Term 1",
    "Term 2"
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Availability for Term</h3>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Select Term</label>
        <select className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
          <option value="">Select term</option>
          {terms.map((term, index) => (
            <option key={index} value={term}>{term}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TermAvailabilitySection;