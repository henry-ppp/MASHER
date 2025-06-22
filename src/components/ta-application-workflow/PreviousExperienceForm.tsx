import React from "react";
import TASummarySection from "./TASummarySection";
import SkillsSection from "./SkillsSection";
import QualificationsSection from "./QualificationsSection";

export default function PreviousExperienceForm() {
  return (
    <form className="space-y-6">
      <h2 className="text-xl font-semibold">Previous TA Experience</h2>
      <TASummarySection />
      <SkillsSection />
      <QualificationsSection />
    </form>
  );
}
