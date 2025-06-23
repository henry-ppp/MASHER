import React from "react";

export default function SkillsSection() {
  return (
    <div>
      <label htmlFor="skills" className="block font-medium">
        Skills
      </label>
      <input
        type="text"
        id="skills"
        name="skills"
        className="mt-1 w-full border border-gray-300 rounded-md p-2"
        placeholder="e.g., Python, Communication, Grading"
      />
    </div>
  );
}
