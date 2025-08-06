import React, { useState, useEffect } from "react";

interface QualificationsSectionProps {
  data?: {
    taSummary: string;
    skills: string[];
    qualifications: string[];
    relevantCourses: string[];
  };
  onChange?: (data: any) => void;
}

const MAX_LENGTH = 80;
const allowedTextRegex = /^[a-zA-Z\s\-(),]+$/;
const sanitizeInput = (input: string): string => input.replace(/<[^>]*>/g, "");

const QualificationsSection: React.FC<QualificationsSectionProps> = ({ data, onChange }) => {
  const [newQualification, setNewQualification] = useState("");
  const [error, setError] = useState("");
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const qualifications = data?.qualifications || [];

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    primary: "bg-emerald-600",
    hover: "hover:bg-emerald-700",
    focusRing: "focus:ring-2 focus:ring-emerald-500 focus:outline-none",
    focusBorder: "focus:border-emerald-500",
    tagBg: "bg-emerald-100",
    tagText: "text-emerald-800",
    tagRemove: "text-emerald-600 hover:text-emerald-800"
  } : {
    primary: "bg-cyan-600",
    hover: "hover:bg-cyan-700",
    focusRing: "focus:ring-2 focus:ring-cyan-500 focus:outline-none",
    focusBorder: "focus:border-cyan-500",
    tagBg: "bg-cyan-100",
    tagText: "text-cyan-800",
    tagRemove: "text-cyan-600 hover:text-cyan-800"
  };

  const handleAddQualification = () => {
    const sanitized = sanitizeInput(newQualification.trim());
    if (!sanitized) {
      setError("");
      return;
    }
    if (sanitized.length > MAX_LENGTH) {
      setError(`Qualification must be at most ${MAX_LENGTH} characters.`);
      return;
    }
    if (!allowedTextRegex.test(sanitized)) {
      setError("Qualification can only contain letters, spaces, hyphens, parentheses, and commas.");
      return;
    }
    
    // Split by comma and process each qualification
    const qualificationList = sanitized.split(',').map(qual => qual.trim()).filter(qual => qual.length > 0);
    const validQualifications = [];
    const invalidQualifications = [];
    const newQualificationSet = new Set(); // Track new qualifications to check for duplicates within the same input
    
    for (const qualification of qualificationList) {
      if (qualification.length > MAX_LENGTH) {
        invalidQualifications.push(`${qualification} (too long)`);
      } else if (!/^[a-zA-Z\s\-()]+$/.test(qualification)) {
        invalidQualifications.push(`${qualification} (invalid characters)`);
      } else if (qualifications.includes(qualification)) {
        invalidQualifications.push(`${qualification} (already added)`);
      } else if (newQualificationSet.has(qualification)) {
        invalidQualifications.push(`${qualification} (duplicate in input)`);
      } else {
        validQualifications.push(qualification);
        newQualificationSet.add(qualification);
      }
    }
    
    if (invalidQualifications.length > 0) {
      setError(`Invalid qualifications: ${invalidQualifications.join(', ')}`);
      return;
    }
    
    if (validQualifications.length === 0) {
      setError("No valid qualifications to add.");
      return;
    }
    
    setError("");
    const updatedQualifications = [...qualifications, ...validQualifications];
    if (onChange) {
      onChange({
        ...data,
        qualifications: updatedQualifications
      });
    }
    setNewQualification("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewQualification(value);
    const sanitized = sanitizeInput(value.trim());
    if (!allowedTextRegex.test(sanitized)) {
      setError("Qualification can only contain letters, spaces, hyphens, parentheses, and commas.");
      return;
    }
    if (sanitized.length > MAX_LENGTH) {
      setError(`Qualification must be at most ${MAX_LENGTH} characters.`);
      return;
    }
    setError("");
  };

  const handleRemoveQualification = (qualificationToRemove: string) => {
    const updatedQualifications = qualifications.filter(qual => qual !== qualificationToRemove);
    if (onChange) {
      onChange({
        ...data,
        qualifications: updatedQualifications
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      handleAddQualification();
    }
  };

  return (
    <div className="space-y-4">
      <label htmlFor="qualifications" className="block text-sm font-medium text-gray-700">
        Qualifications
      </label>
      
      <div className="flex gap-2">
        <input
          type="text"
          id="qualifications"
          name="qualifications"
          className={`flex-1 border border-gray-300 rounded-md p-2 ${colorScheme.focusRing} ${colorScheme.focusBorder}`}
          placeholder="e.g., Teaching Certificate, Programming Course, Online Training"
          value={newQualification}
          maxLength={MAX_LENGTH}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={handleAddQualification}
          className={`px-4 py-2 ${colorScheme.primary} text-white rounded-md ${colorScheme.hover} focus:ring-2 focus:ring-offset-2 ${colorScheme.focusRing}`}
        >
          Add
        </button>
      </div>
      {error && <div className="text-xs text-red-600" data-testid="qualifications-error">{error}</div>}
      {qualifications.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Added Qualifications:</h4>
          <div className="flex flex-wrap gap-2">
            {qualifications.map((qualification, index) => (
              <span
                key={index}
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${colorScheme.tagBg} ${colorScheme.tagText}`}
              >
                {qualification}
                <button
                  type="button"
                  onClick={() => handleRemoveQualification(qualification)}
                  className={`ml-2 ${colorScheme.tagRemove}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QualificationsSection;
