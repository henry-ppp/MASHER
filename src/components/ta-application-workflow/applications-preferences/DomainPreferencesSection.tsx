import React, { useState, useEffect } from "react";

interface DomainPreferencesSectionProps {
  domains?: string[];
  value?: string[];
  onChange?: (data: any) => void;
}

const defaultDomains = [
  "Artificial Intelligence (AI) / Machine Learning",
  "Software Engineering",
  "Human-Computer Interaction (HCI)",
  "Cybersecurity",
  "Databases",
  "Systems / Operating Systems",
  "Computer Networks",
  "Theory of Computation",
  "Graphics / Visualization"
];

const DomainPreferencesSection: React.FC<DomainPreferencesSectionProps> = React.memo(({ domains, value = [], onChange }) => {
  const domainList = domains || defaultDomains;
  const [selectedDomains, setSelectedDomains] = useState({
    first: value[0] || "",
    second: value[1] || "",
    third: value[2] || ""
  });

  useEffect(() => {
    setSelectedDomains({
      first: value[0] || "",
      second: value[1] || "",
      third: value[2] || ""
    });
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDomainChange = (preference: string, value: string) => {
    const newSelectedDomains = { ...selectedDomains, [preference]: value };
    setSelectedDomains(newSelectedDomains);
    
    if (onChange) {
      onChange({ domains: [newSelectedDomains.first, newSelectedDomains.second, newSelectedDomains.third].filter(Boolean) });
    }
  };

  // Helper to get available domains for each dropdown
  const getAvailableDomains = (currentKey: 'first' | 'second' | 'third') => {
    // Exclude all selected domains except the one for the current dropdown
    const exclude = Object.entries(selectedDomains)
      .filter(([key]) => key !== currentKey)
      .map(([, value]) => value)
      .filter(Boolean);
    return domainList.filter((domain) => !exclude.includes(domain));
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Top 3 Domain Preferences</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">1st Preference</label>
          <select 
            key={selectedDomains.first + '-first'}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={selectedDomains.first}
            onChange={(e) => handleDomainChange('first', e.target.value)}
          >
            <option value="">Select domain</option>
            {getAvailableDomains('first').map((domain, index) => (
              <option key={index} value={domain}>{domain}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">2nd Preference</label>
          <select 
            key={selectedDomains.second + '-second'}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={selectedDomains.second}
            onChange={(e) => handleDomainChange('second', e.target.value)}
          >
            <option value="">Select domain</option>
            {getAvailableDomains('second').map((domain, index) => (
              <option key={index} value={domain}>{domain}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">3rd Preference</label>
          <select 
            key={selectedDomains.third + '-third'}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={selectedDomains.third}
            onChange={(e) => handleDomainChange('third', e.target.value)}
          >
            <option value="">Select domain</option>
            {getAvailableDomains('third').map((domain, index) => (
              <option key={index} value={domain}>{domain}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
});

DomainPreferencesSection.displayName = "DomainPreferencesSection";

export default DomainPreferencesSection;
