import React, { useState, useEffect } from "react";

interface TASummarySectionProps {
  data?: {
    taSummary: string;
    skills: string[];
    qualifications: string[];
    relevantCourses: string[];
  };
  onChange?: (data: any) => void;
}

const MIN_LENGTH = 20;
const MAX_LENGTH = 250;
const allowedTextRegex = /^[a-zA-Z0-9 .,'\-@()!?:;\n]*$/;
const sanitizeInput = (input: string): string => input.replace(/<[^>]*>/g, "");

const TASummarySection: React.FC<TASummarySectionProps> = ({ data, onChange }) => {
  const [error, setError] = useState("");
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const value = data?.taSummary || "";

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    focusRing: "focus:ring-2 focus:ring-emerald-500 focus:outline-none",
    focusBorder: "focus:border-emerald-500"
  } : {
    focusRing: "focus:ring-2 focus:ring-cyan-500 focus:outline-none",
    focusBorder: "focus:border-cyan-500"
  };

  const handleChange = (rawValue: string) => {
    const sanitized = sanitizeInput(rawValue);
    
    // Don't validate minimum length while typing - only check max length and characters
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
    
    // Only show character validation errors while typing
    if (!allowedTextRegex.test(sanitized)) {
      setError("Summary contains invalid characters.");
      return;
    }
    if (sanitized.length > MAX_LENGTH) {
      setError(`Summary must be at most ${MAX_LENGTH} characters.`);
      return;
    }
    
    // Clear error if input is valid
    setError("");
    handleChange(value);
  };

  const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const sanitized = sanitizeInput(value);
    
    // Validate minimum length when user finishes typing
    if (sanitized.length > 0 && sanitized.length < MIN_LENGTH) {
      setError(`Summary must be at least ${MIN_LENGTH} characters.`);
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor="taSummary" className="block text-sm font-medium text-gray-700">
        Summary <span className="text-red-500">*</span>
      </label>
      <textarea
        id="taSummary"
        className={`mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 ${colorScheme.focusRing} ${colorScheme.focusBorder}`}
        rows={4}
        maxLength={MAX_LENGTH}
        placeholder="Summarize your previous TA experience..."
        value={value}
        onChange={handleInputChange}
        onBlur={handleBlur}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{value.length}/{MAX_LENGTH} characters (minimum {MIN_LENGTH})</span>
      </div>
      {error && <div className="text-xs text-red-600" data-testid="summary-error">{error}</div>}
    </div>
  );
};

export default TASummarySection;
