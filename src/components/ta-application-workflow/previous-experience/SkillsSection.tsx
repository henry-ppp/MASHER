import React, { useState } from "react";

interface SkillsSectionProps {
  data?: {
    taSummary: string;
    skills: string[];
    qualifications: string[];
    relevantCourses: string[];
  };
  onChange?: (data: any) => void;
}

const MAX_LENGTH = 100;
const allowedTextRegex = /^[a-zA-Z0-9 .,'\-@()!?:;]*$/;
const sanitizeInput = (input: string): string => input.replace(/<[^>]*>/g, "");

export default function SkillsSection({ data, onChange }: SkillsSectionProps) {
  const [newSkill, setNewSkill] = useState("");
  const [error, setError] = useState("");
  const skills = data?.skills || [];

  const handleAddSkill = () => {
    const sanitized = sanitizeInput(newSkill.trim());
    if (!sanitized) {
      setError("");
      return;
    }
    if (sanitized.length > MAX_LENGTH) {
      setError(`Skill must be at most ${MAX_LENGTH} characters.`);
      return;
    }
    if (!allowedTextRegex.test(sanitized)) {
      setError("Skill contains invalid characters.");
      return;
    }
    if (skills.includes(sanitized)) {
      setError("Skill already added.");
      return;
    }
    setError("");
    const updatedSkills = [...skills, sanitized];
    if (onChange) {
      onChange({
        ...data,
        skills: updatedSkills
      });
    }
    setNewSkill("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewSkill(value);
    const sanitized = sanitizeInput(value.trim());
    if (!allowedTextRegex.test(sanitized)) {
      setError("Skill contains invalid characters.");
      return;
    }
    if (sanitized.length > MAX_LENGTH) {
      setError(`Skill must be at most ${MAX_LENGTH} characters.`);
      return;
    }
    setError("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    const updatedSkills = skills.filter(skill => skill !== skillToRemove);
    if (onChange) {
      onChange({
        ...data,
        skills: updatedSkills
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  return (
    <div className="space-y-4">
      <label htmlFor="skills" className="block text-sm font-medium text-gray-700">
        Skills
      </label>
      
      <div className="flex gap-2">
        <input
          type="text"
          id="skills"
          name="skills"
          className="flex-1 border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="e.g., Python, Communication, Grading"
          value={newSkill}
          maxLength={MAX_LENGTH}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={handleAddSkill}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
        >
          Add
        </button>
      </div>
      {error && <div className="text-xs text-red-600" data-testid="skills-error">{error}</div>}
      {skills.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Added Skills:</h4>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="ml-2 text-blue-600 hover:text-blue-800"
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
}
