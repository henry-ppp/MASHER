import React, { useState, useEffect } from "react";

interface GPAInputProps {
  value: string;
  onChange: (gpa: string, percentage: string) => void;
}

const GPA_MIN = 0.0;
const GPA_MAX = 4.3;
const PERCENTAGE_MIN = 0;
const PERCENTAGE_MAX = 100;
const GPA_REGEX = /^\d{1}(\.\d{0,2})?$/; // 0, 0.0, 0.00, 4.3, etc.
const PERCENTAGE_REGEX = /^\d{1,3}(\.\d{0,2})?$/; // 0-100 with up to 2 decimals

const GPAInput: React.FC<GPAInputProps> = ({ value, onChange }) => {
  const [error, setError] = useState("");
  const [percentage, setPercentage] = useState("");
  const [userRoles, setUserRoles] = useState<string[]>([]);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  // Initialize percentage from GPA if not already set
  useEffect(() => {
    if (value && !percentage) {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        const convertedPercentage = convertGPAToPercentage(num);
        setPercentage(convertedPercentage.toString());
      }
    }
  }, [value, percentage]);

  // Convert percentage to GPA (4.3 scale)
  const convertPercentageToGPA = (percent: number): number => {
    if (percent >= 90) return 4.3;
    if (percent >= 85) return 4.0;
    if (percent >= 80) return 3.7;
    if (percent >= 77) return 3.3;
    if (percent >= 73) return 3.0;
    if (percent >= 70) return 2.7;
    if (percent >= 67) return 2.3;
    if (percent >= 63) return 2.0;
    if (percent >= 60) return 1.7;
    if (percent >= 57) return 1.3;
    if (percent >= 53) return 1.0;
    if (percent >= 50) return 0.7;
    return 0.0;
  };

  // Convert GPA to percentage (approximate)
  const convertGPAToPercentage = (gpa: number): number => {
    if (gpa >= 4.3) return 90;
    if (gpa >= 4.0) return 85;
    if (gpa >= 3.7) return 80;
    if (gpa >= 3.3) return 77;
    if (gpa >= 3.0) return 73;
    if (gpa >= 2.7) return 70;
    if (gpa >= 2.3) return 67;
    if (gpa >= 2.0) return 63;
    if (gpa >= 1.7) return 60;
    if (gpa >= 1.3) return 57;
    if (gpa >= 1.0) return 53;
    if (gpa >= 0.7) return 50;
    return 0;
  };
  
  // Determine color scheme based on user role
  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    focusRing: "focus:ring-emerald-500",
    focusBorder: "focus:border-emerald-500"
  } : {
    focusRing: "focus:ring-cyan-500",
    focusBorder: "focus:border-cyan-500"
  };

  const handlePercentageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    
    // Only allow numbers and decimal point
    const sanitized = raw.replace(/[^0-9.]/g, "");
    
    // Prevent multiple decimal points
    const parts = sanitized.split('.');
    if (parts.length > 2) {
      return; // Don't update if multiple decimal points
    }
    
    // Limit decimal places to 2
    if (parts.length === 2 && parts[1].length > 2) {
      return; // Don't update if more than 2 decimal places
    }
    
    setPercentage(sanitized);
    
    // Allow empty for now (let parent handle required)
    if (sanitized === "") {
      setError("");
      onChange("", "");
      return;
    }
    
    // Validate numeric and format
    if (!PERCENTAGE_REGEX.test(sanitized)) {
      setError("Percentage must be a number between 0-100 (max 2 decimals).");
      onChange("", "");
      return;
    }
    
    const num = parseFloat(sanitized);
    if (isNaN(num)) {
      setError("Percentage must be a number.");
      onChange("", "");
      return;
    }
    
    if (num < PERCENTAGE_MIN || num > PERCENTAGE_MAX) {
      setError(`Percentage must be between ${PERCENTAGE_MIN} and ${PERCENTAGE_MAX}.`);
      onChange("", "");
      return;
    }
    
    setError("");
    const convertedGPA = convertPercentageToGPA(num);
    
    // Update both GPA and percentage
    onChange(convertedGPA.toFixed(1), sanitized);
  };

  const handleGPAChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    
    // Only allow numbers and decimal point
    const sanitized = raw.replace(/[^0-9.]/g, "");
    
    // Prevent multiple decimal points
    const parts = sanitized.split('.');
    if (parts.length > 2) {
      return; // Don't update if multiple decimal points
    }
    
    // Limit decimal places to 2
    if (parts.length === 2 && parts[1].length > 2) {
      return; // Don't update if more than 2 decimal places
    }
    
    // Allow empty for now (let parent handle required)
    if (sanitized === "") {
      setError("");
      onChange(sanitized, "");
      return;
    }
    
    // Validate numeric and format
    if (!GPA_REGEX.test(sanitized)) {
      setError("GPA must be a number (max 2 decimals).");
      onChange(sanitized, "");
      return;
    }
    
    const num = parseFloat(sanitized);
    if (isNaN(num)) {
      setError("GPA must be a number.");
      onChange(sanitized, "");
      return;
    }
    
    if (num < GPA_MIN || num > GPA_MAX) {
      setError(`GPA must be between ${GPA_MIN} and ${GPA_MAX}.`);
      onChange(sanitized, "");
      return;
    }
    
    setError("");
    
    // Update percentage field
    const convertedPercentage = convertGPAToPercentage(num);
    setPercentage(convertedPercentage.toString());
    
    // Update both GPA and percentage
    onChange(sanitized, convertedPercentage.toString());
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Overall Percentage & GPA (4.3 Scale)
      </label>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="percentage" className="block text-xs font-medium text-gray-400 mb-1">
            Overall Percentage
          </label>
          <input
            id="percentage"
            type="text"
            value={percentage}
            onChange={handlePercentageChange}
            className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
            placeholder="e.g., 85.5"
            inputMode="decimal"
            autoComplete="off"
          />
        </div>
        <div>
          <label htmlFor="gpa" className="block text-xs font-medium text-gray-400 mb-1">
            GPA (4.3 Scale)
          </label>
          <input
            id="gpa"
            type="text"
            value={value}
            onChange={handleGPAChange}
            className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder} sm:text-sm`}
            placeholder="e.g., 4.0"
            inputMode="decimal"
            autoComplete="off"
          />
        </div>
      </div>
      {error && <div className="text-xs text-red-600" data-testid="gpa-error">{error}</div>}
    </div>
  );
};

export default GPAInput; 