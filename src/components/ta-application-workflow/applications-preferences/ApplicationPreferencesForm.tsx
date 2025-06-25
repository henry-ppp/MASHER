import React from "react";
import ApplicationTypeSection from "./ApplicationTypeSection";
import DomainPreferencesSection from "./DomainPreferencesSection";
import TermAvailabilitySection from "../previous-experience/TermAvailabilitySection";

interface ApplicationPreferencesFormProps {
  domains?: string[];
}

const ApplicationPreferencesForm: React.FC<ApplicationPreferencesFormProps> = ({ domains }) => {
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
        <DomainPreferencesSection domains={domains} />
        <TermAvailabilitySection />
      </div>
    </div>
  );
};

export default ApplicationPreferencesForm;
