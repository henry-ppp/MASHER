import React from "react";

const TASummarySection: React.FC = () => {
  return (
    <div className="space-y-2">
      <label htmlFor="taSummary" className="block text-sm font-medium text-gray-700">
        Summary of Previous TA Work
      </label>
      <textarea
        id="taSummary"
        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
        rows={4}
        placeholder="Summarize your previous TA experience..."
      />
    </div>
  );
};

export default TASummarySection;
