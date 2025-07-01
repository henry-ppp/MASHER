import React from "react";

interface TASummarySectionProps {
  data?: {
    taSummary: string;
    skills: string[];
    qualifications: string[];
    relevantCourses: string[];
  };
  onChange?: (data: any) => void;
}

const TASummarySection: React.FC<TASummarySectionProps> = ({ data, onChange }) => {
  const handleChange = (value: string) => {
    if (onChange) {
      onChange({
        ...data,
        taSummary: value
      });
    }
  };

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
        value={data?.taSummary || ""}
        onChange={(e) => handleChange(e.target.value)}
      />
    </div>
  );
};

export default TASummarySection;
