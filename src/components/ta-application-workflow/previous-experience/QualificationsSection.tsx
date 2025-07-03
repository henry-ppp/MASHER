import React, { useState } from "react";

interface QualificationsSectionProps {
  data?: {
    taSummary: string;
    skills: string[];
    qualifications: string[];
    relevantCourses: string[];
  };
  onChange?: (data: any) => void;
}

const MAX_LENGTH = 150;
const allowedTextRegex = /^[a-zA-Z0-9 .,'\-@()!?:;]*$/;
const sanitizeInput = (input: string): string => input.replace(/<[^>]*>/g, "");

const QualificationsSection: React.FC<QualificationsSectionProps> = ({ data, onChange }) => {
  const [newQualification, setNewQualification] = useState("");
  const [error, setError] = useState("");
  const qualifications = data?.qualifications || [];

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
      setError("Qualification contains invalid characters.");
      return;
    }
    if (qualifications.includes(sanitized)) {
      setError("Qualification already added.");
      return;
    }
    setError("");
    const updatedQualifications = [...qualifications, sanitized];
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
      setError("Qualification contains invalid characters.");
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
    if (e.key === 'Enter') {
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
          className="flex-1 border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="e.g., Teaching Certificate, Programming Course, etc."
          value={newQualification}
          maxLength={MAX_LENGTH}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={handleAddQualification}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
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
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800"
              >
                {qualification}
                <button
                  type="button"
                  onClick={() => handleRemoveQualification(qualification)}
                  className="ml-2 text-green-600 hover:text-green-800"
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
