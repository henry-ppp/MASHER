import React from "react";

const QualificationsSection: React.FC = () => {
  return (
    <div className="space-y-2">
      <label htmlFor="qualifications" className="block text-sm font-medium text-gray-700">
        Qualifications
      </label>
      <textarea
        id="qualifications"
        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
        rows={4}
        placeholder="List your qualifications..."
      />
    </div>
  );
};

export default QualificationsSection;
