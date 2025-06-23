import React from "react";
import ApplicationTypeSection from "./ApplicationTypeSection";
import DomainPreferencesSection from "./DomainPreferencesSection";
import TermAvailabilitySection from "../previous-experience/TermAvailabilitySection";

const ApplicationPreferencesForm: React.FC = () => {
  return (
    <div>
      <h2>Application Preferences</h2>
      <ApplicationTypeSection />
      <DomainPreferencesSection />
      <TermAvailabilitySection />
    </div>
  );
};

export default ApplicationPreferencesForm;
