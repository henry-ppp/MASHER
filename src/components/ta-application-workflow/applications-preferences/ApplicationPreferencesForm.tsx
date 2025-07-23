import React, { useState, useEffect } from "react";
import DomainPreferencesSection from "./DomainPreferencesSection";
import TermAvailabilitySection from "../previous-experience/TermAvailabilitySection";

interface ApplicationPreferencesFormProps {
  domains?: string[];
  data?: {
    domains: string[];
    preferredTerms: string[];
  };
  onChange?: (data: any) => void;
}

const ApplicationPreferencesForm: React.FC<ApplicationPreferencesFormProps> = ({ domains, data, onChange }) => {
  const [formData, setFormData] = useState({
    domains: [],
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

  return (
    <div className="space-y-8">
      <TermAvailabilitySection value={formData.preferredTerms} onChange={handleTermChange} />
      <DomainPreferencesSection domains={domains} value={formData.domains} onChange={handleDomainChange} />
    </div>
  );
};

export default ApplicationPreferencesForm;
