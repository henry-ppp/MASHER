import React from "react";
import ApplicationTypeSection from "./ApplicationTypeSection";
import DomainPreferencesSection from "./DomainPreferencesSection";
import TermAvailabilitySection from "../previous-experience/TermAvailabilitySection";

const ApplicationPreferencesForm: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Application Preferences</h2>
        <p className="text-gray-600">
          Configure your application preferences to help us match you with the right opportunities.
        </p>
      </div>
      
      <div className="space-y-8">
        <ApplicationTypeSection />
        <DomainPreferencesSection />
        <TermAvailabilitySection />
      </div>
    </div>
  );
};

export default ApplicationPreferencesForm;
