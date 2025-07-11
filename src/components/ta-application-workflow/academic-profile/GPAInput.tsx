import React, { useState } from "react";

interface GPAInputProps {
  value: string;
  onChange: (value: string) => void;
}

const GPA_MIN = 0.0;
const GPA_MAX = 4.3;
const GPA_REGEX = /^\d{1}(\.\d{0,2})?$/; // 0, 0.0, 0.00, 4.3, etc.

const GPAInput: React.FC<GPAInputProps> = ({ value, onChange }) => {
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow empty for now (let parent handle required) small change
    if (raw === "") {
      setError("");
      onChange(raw);
      return;
    }
    // Sanitize: remove HTML tags
    const sanitized = raw.replace(/<[^>]*>/g, "");
    // Validate numeric and format
    if (!GPA_REGEX.test(sanitized)) {
      setError("GPA must be a number (max 2 decimals).");
      onChange(sanitized);
      return;
    }
    const num = parseFloat(sanitized);
    if (isNaN(num)) {
      setError("GPA must be a number.");
      onChange(sanitized);
      return;
    }
    if (num < GPA_MIN || num > GPA_MAX) {
      setError(`GPA must be between ${GPA_MIN} and ${GPA_MAX}.`);
      onChange(sanitized);
      return;
    }
    setError("");
    onChange(sanitized);
  };

  return (
    <div className="space-y-2">
      <label htmlFor="gpa" className="block text-sm font-medium text-gray-700">
        Cumulative Average
      </label>
      <input
        id="gpa"
        type="text"
        value={value}
        onChange={handleChange}
        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        placeholder="Enter your GPA"
        inputMode="decimal"
        autoComplete="off"
      />
      {error && <div className="text-xs text-red-600" data-testid="gpa-error">{error}</div>}
    </div>
  );
};

export default GPAInput; 