import React, { useState, useEffect } from "react";

interface SkillsSectionProps {
  data?: {
    taSummary: string;
    skills: string[];
    qualifications: string[];
    relevantCourses: string[];
  };
  onChange?: (data: any) => void;
}

const MAX_LENGTH = 50;
const allowedTextRegex = /^[a-zA-Z\s\-(),]+$/;
const sanitizeInput = (input: string): string => input.replace(/<[^>]*>/g, "");

export default function SkillsSection({ data, onChange }: SkillsSectionProps) {
  const [newSkill, setNewSkill] = useState("");
  const [error, setError] = useState("");
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const skills = data?.skills || [];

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
      setError("Skill can only contain letters, spaces, hyphens, parentheses, and commas.");
      return;
    }
    
    // Split by comma and process each skill
    const skillList = sanitized.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0);
    const validSkills = [];
    const invalidSkills = [];
    const newSkillSet = new Set(); // Track new skills to check for duplicates within the same input
    
    for (const skill of skillList) {
      if (skill.length > MAX_LENGTH) {
        invalidSkills.push(`${skill} (too long)`);
      } else if (!/^[a-zA-Z\s\-()]+$/.test(skill)) {
        invalidSkills.push(`${skill} (invalid characters)`);
      } else if (skills.includes(skill)) {
        invalidSkills.push(`${skill} (already added)`);
      } else if (newSkillSet.has(skill)) {
        invalidSkills.push(`${skill} (duplicate in input)`);
      } else {
        validSkills.push(skill);
        newSkillSet.add(skill);
      }
    }
    
    if (invalidSkills.length > 0) {
      setError(`Invalid skills: ${invalidSkills.join(', ')}`);
      return;
    }
    
    if (validSkills.length === 0) {
      setError("No valid skills to add.");
      return;
    }
    
    setError("");
    const updatedSkills = [...skills, ...validSkills];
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
      setError("Skill can only contain letters, spaces, hyphens, parentheses, and commas.");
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
    if (e.key === 'Enter' || e.key === 'Tab') {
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
          className={`flex-1 border border-gray-300 rounded-md p-2 ${colorScheme.focusRing} ${colorScheme.focusBorder}`}
          placeholder="e.g., Python Programming, Communication Skills, Problem Solving"
          value={newSkill}
          maxLength={MAX_LENGTH}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={handleAddSkill}
          className={`px-4 py-2 ${colorScheme.primary} text-white rounded-md ${colorScheme.hover} focus:ring-2 focus:ring-offset-2 ${colorScheme.focusRing}`}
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
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${colorScheme.tagBg} ${colorScheme.tagText}`}
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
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
}
