import React from "react";
import TASummarySection from "./TASummarySection";
import SkillsSection from "./SkillsSection";
import QualificationsSection from "./QualificationsSection";

interface PreviousExperienceFormProps {
  data?: {
    taSummary: string;
    skills: string[];
    qualifications: string[];
    relevantCourses: string[];
  };
  onChange?: (data: any) => void;
}

export default function PreviousExperienceForm({ data, onChange }: PreviousExperienceFormProps) {
  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold">Previous TA Experience</h2>
      <TASummarySection data={data} onChange={onChange} />
      <SkillsSection data={data} onChange={onChange} />
      <QualificationsSection data={data} onChange={onChange} />
    </form>
  );
}