import React, { useState, useEffect } from "react";

interface Term {
  id: string;
  code: string;
  name: string;
  displayName: string;
  startDate: string;
  endDate: string;
}

interface TermAvailabilitySectionProps {
  value?: string[];
  onChange?: (data: any) => void;
}

const TermAvailabilitySection: React.FC<TermAvailabilitySectionProps> = ({ value = [], onChange }) => {
  const [availableTerms, setAvailableTerms] = useState<Term[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<string>(value[0] || "");

  // Fetch available terms from the API
  useEffect(() => {
    const fetchTerms = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/terms/available');
        if (!response.ok) {
          throw new Error('Failed to fetch terms');
        }
        const terms = await response.json();
        setAvailableTerms(terms);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch terms');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTerms();
  }, []);

  const handleTermChange = (termCode: string) => {
    setSelectedTerm(termCode);
    
    // Notify parent component of the change
    if (onChange) {
      onChange({ preferredTerms: [termCode] });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Apply to which term specifically</h3>
        <p className="text-sm text-gray-600 mb-4">
          Select the term you would like to apply for TA positions.
        </p>
        <div className="flex items-center justify-center py-8">
          <div className="text-gray-500">Loading available terms...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Apply to which term specifically</h3>
        <p className="text-sm text-gray-600 mb-4">
          Select the term you would like to apply for TA positions.
        </p>
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-600">Error loading terms: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Apply to which term specifically</h3>
      <p className="text-sm text-gray-600 mb-4">
        Select the term you would like to apply for TA positions.
      </p>
      <div className="space-y-3">
        {availableTerms.map((term) => (
          <div key={term.id} className="flex items-center space-x-3">
            <input
              type="radio"
              id={`term-${term.id}`}
              name="term-selection"
              value={term.code}
              checked={selectedTerm === term.code}
              onChange={(e) => handleTermChange(e.target.value)}
              className="text-blue-600 focus:ring-blue-500"
            />
            <label
              htmlFor={`term-${term.id}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
            >
              {term.displayName}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TermAvailabilitySection;