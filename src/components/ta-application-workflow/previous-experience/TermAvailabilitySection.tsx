import React, { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";

interface TermAvailabilitySectionProps {
  value?: string[];
  onChange?: (data: any) => void;
}

const TermAvailabilitySection: React.FC<TermAvailabilitySectionProps> = ({ value = [], onChange }) => {
  const terms = [
    "Winter Term 1",
    "Winter Term 2", 
    "Summer Term 1",
    "Summer Term 2"
  ];

  const [selectedTerms, setSelectedTerms] = useState<string[]>(value);

  useEffect(() => {
    setSelectedTerms(value);
  }, [value]);

  const handleTermChange = (term: string, checked: boolean) => {
    let newSelectedTerms: string[];
    
    if (checked) {
      newSelectedTerms = [...selectedTerms, term];
    } else {
      newSelectedTerms = selectedTerms.filter(t => t !== term);
    }
    
    setSelectedTerms(newSelectedTerms);
    
    // Notify parent component of the change
    if (onChange) {
      onChange({ preferredTerms: newSelectedTerms });
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Term Availability</h3>
      <p className="text-sm text-gray-600 mb-4">
        Select all terms you are available to work as a TA. You can select multiple terms.
      </p>
      <div className="space-y-3">
        {terms.map((term, index) => (
          <div key={index} className="flex items-center space-x-3">
            <Checkbox
              id={`term-${index}`}
              checked={selectedTerms.includes(term)}
              onCheckedChange={(checked) => handleTermChange(term, checked as boolean)}
            />
            <label
              htmlFor={`term-${index}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
            >
              {term}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TermAvailabilitySection;