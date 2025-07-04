import React, { useState } from "react";

interface TASummarySectionProps {
  data?: {
    taSummary: string;
    skills: string[];
    qualifications: string[];
    relevantCourses: string[];
  };
  onChange?: (data: any) => void;
}

const MAX_LENGTH = 250;
const allowedTextRegex = /^[a-zA-Z0-9 .,'\-@()!?:;\n]*$/;
const sanitizeInput = (input: string): string => input.replace(/<[^>]*>/g, "");

const TASummarySection: React.FC<TASummarySectionProps> = ({ data, onChange }) => {
  const [error, setError] = useState("");
  const value = data?.taSummary || "";

  const handleChange = (rawValue: string) => {
    const sanitized = sanitizeInput(rawValue);
    if (sanitized.length > MAX_LENGTH) {
      setError(`Summary must be at most ${MAX_LENGTH} characters.`);
      return;
    }
    if (!allowedTextRegex.test(sanitized)) {
      setError("Summary contains invalid characters.");
      return;
    }
    setError("");
    if (onChange) {
      onChange({
        ...data,
        taSummary: sanitized
      });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const sanitized = sanitizeInput(value);
    if (!allowedTextRegex.test(sanitized)) {
      setError("Summary contains invalid characters.");
      return;
    }
    if (sanitized.length > MAX_LENGTH) {
      setError(`Summary must be at most ${MAX_LENGTH} characters.`);
      return;
    }
    setError("");
    handleChange(value);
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
        maxLength={MAX_LENGTH}
        placeholder="Summarize your previous TA experience..."
        value={value}
        onChange={handleInputChange}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{value.length}/{MAX_LENGTH} characters</span>
      </div>
      {error && <div className="text-xs text-red-600" data-testid="summary-error">{error}</div>}
    </div>
  );
};

export default TASummarySection;
