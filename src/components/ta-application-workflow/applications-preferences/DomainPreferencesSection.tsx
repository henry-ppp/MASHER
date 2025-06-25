import React from "react";

interface DomainPreferencesSectionProps {
  domains?: string[];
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

const DomainPreferencesSection: React.FC<DomainPreferencesSectionProps> = ({ domains }) => {
  const domainList = domains || defaultDomains;

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Top 3 Domain Preferences</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">1st Preference</label>
          <select className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">Select domain</option>
            {domainList.map((domain, index) => (
              <option key={index} value={domain}>{domain}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">2nd Preference</label>
          <select className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">Select domain</option>
            {domainList.map((domain, index) => (
              <option key={index} value={domain}>{domain}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">3rd Preference</label>
          <select className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">Select domain</option>
            {domainList.map((domain, index) => (
              <option key={index} value={domain}>{domain}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default DomainPreferencesSection;
