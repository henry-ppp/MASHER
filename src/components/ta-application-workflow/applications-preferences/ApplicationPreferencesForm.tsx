import React, { useState, useEffect } from "react";
import DomainPreferencesSection from "./DomainPreferencesSection";
import TermAvailabilitySection from "../previous-experience/TermAvailabilitySection";
import ApplicationTypeSection from "./ApplicationTypeSection";

interface ApplicationPreferencesFormProps {
  domains?: string[];
  data?: {
    domains: string[];
    applicationType: string;
    preferredTerms: string[];
  };
  onChange?: (data: any) => void;
}

const ApplicationPreferencesForm: React.FC<ApplicationPreferencesFormProps> = ({ domains, data, onChange }) => {
  const [formData, setFormData] = useState({
    domains: [],
    applicationType: "",
    preferredTerms: [],
  });

  useEffect(() => {
    if (data) {
      setFormData(data);
    }
  }, [data]);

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
        <ApplicationTypeSection value={formData.applicationType} onChange={handleApplicationTypeChange} />
        <DomainPreferencesSection domains={domains} value={formData.domains} onChange={handleDomainChange} />
        <TermAvailabilitySection value={formData.preferredTerms} onChange={handleTermChange} />
      </div>
    </div>
  );
};

export default ApplicationPreferencesForm;
