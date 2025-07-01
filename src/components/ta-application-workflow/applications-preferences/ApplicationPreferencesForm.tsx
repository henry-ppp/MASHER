import React, { useState, useEffect } from "react";
import DomainPreferencesSection from "./DomainPreferencesSection";
import TermAvailabilitySection from "../previous-experience/TermAvailabilitySection";
import ApplicationTypeSection from "./ApplicationTypeSection";

interface ApplicationPreferencesFormProps {
  domains?: string[];
  onChange?: (data: any) => void;
}

const ApplicationPreferencesForm: React.FC<ApplicationPreferencesFormProps> = ({ domains, onChange }) => {
  const [formData, setFormData] = useState({
    domains: [],
    applicationType: "",
    preferredTerms: [],
  });

  const handleDomainChange = (domainData: any) => {
    const newFormData = { ...formData, ...domainData };
    setFormData(newFormData);
    if (onChange) {
      onChange(newFormData);
    }
  };

  const handleTermChange = (termData: any) => {
    const newFormData = { ...formData, ...termData };
    setFormData(newFormData);
    if (onChange) {
      onChange(newFormData);
    }
  };

  const handleApplicationTypeChange = (applicationType: string) => {
    const newFormData = { ...formData, applicationType };
    setFormData(newFormData);
    if (onChange) {
      onChange(newFormData);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Application Preferences</h2>
        <p className="text-gray-600">
          Configure your application preferences to help us match you with the right opportunities.
        </p>
      </div>
      
      <div className="space-y-8">
        <ApplicationTypeSection onChange={handleApplicationTypeChange} />
        <DomainPreferencesSection domains={domains} onChange={handleDomainChange} />
        <TermAvailabilitySection onChange={handleTermChange} />
      </div>
    </div>
  );
};

export default ApplicationPreferencesForm;
