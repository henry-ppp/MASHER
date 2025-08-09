import React, { useState, useEffect } from "react";

interface Term {
  id: string;
  code: string;
  name: string;
  displayName: string;
  startDate: string;
  endDate: string;
  applicationDeadline?: string;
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
  const [existingApplications, setExistingApplications] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');

  // Get user ID from localStorage
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setUserId(user.id || '');
    } catch (error) {
      console.error('Failed to load user data from localStorage:', error);
    }
  }, []);

  // Fetch user's existing applications
  useEffect(() => {
    const fetchExistingApplications = async () => {
      if (!userId) return;
      
      try {
        const response = await fetch(`/api/ta-workflow/load-all-applications?userId=${userId}`);
        if (response.ok) {
          const data = await response.json();
          setExistingApplications(data.applications || []);
        }
      } catch (error) {
        console.error('Failed to fetch existing applications:', error);
      }
    };

    fetchExistingApplications();
  }, [userId]);

  // Helper function to find term by code with fallback
  const findTermByCode = (termCode: string): Term | null => {
    // First try exact match on code
    let foundTerm = availableTerms.find(term => term.code === termCode);
    
    if (foundTerm) return foundTerm;
    
    // Try matching by display name
    foundTerm = availableTerms.find(term => term.displayName === termCode);
    
    if (foundTerm) {
      console.log(`Found term by display name match: ${termCode} -> ${foundTerm.code}`);
      return foundTerm;
    }
    
    // Try partial match on display name
    foundTerm = availableTerms.find(term => 
      term.displayName.toLowerCase().includes(termCode.toLowerCase()) ||
      termCode.toLowerCase().includes(term.displayName.toLowerCase())
    );
    
    if (foundTerm) {
      console.log(`Found term by partial match: ${termCode} -> ${foundTerm.code}`);
      return foundTerm;
    }
    
    return null;
  };

  // Update selectedTerm when value prop changes
  useEffect(() => {
    if (value && value.length > 0 && availableTerms.length > 0) {
      const termCode = value[0];
      const foundTerm = findTermByCode(termCode);
      
      if (foundTerm) {
        setSelectedTerm(foundTerm.code);
      } else {
        console.warn(`Term not found in available terms: ${termCode}`);
        console.log('Available terms:', availableTerms.map(t => ({ code: t.code, displayName: t.displayName })));
        console.log('Stored values:', value);
        setSelectedTerm("");
      }
    } else if (value && value.length > 0 && availableTerms.length === 0) {
      // If we have stored values but no available terms yet, wait for terms to load
      console.log('Waiting for available terms to load before initializing selected term');
    } else if (value && value.length === 0) {
      setSelectedTerm("");
    }
  }, [value, availableTerms]);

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
    // If clicking the same term, deselect it
    if (selectedTerm === termCode) {
      setSelectedTerm("");
      if (onChange) {
        onChange({ preferredTerms: [] });
      }
    } else {
      setSelectedTerm(termCode);
      if (onChange) {
        onChange({ preferredTerms: [termCode] });
      }
    }
  };

  // Check if a term already has an application
  const hasApplicationForTerm = (termCode: string) => {
    return existingApplications.some(app => app.term === termCode && app.status === 'submitted');
  };

  // Check if a term's deadline has passed
  const hasDeadlinePassed = (term: Term) => {
    if (!term.applicationDeadline) return false;
    const deadline = new Date(term.applicationDeadline);
    const now = new Date();
    return deadline < now;
  };

  // Check if a term is disabled (either applied for or deadline passed)
  const isTermDisabled = (term: Term) => {
    return hasApplicationForTerm(term.code) || hasDeadlinePassed(term);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-gray-800">Select the term you would like to apply for TA positions <span className="text-red-500">*</span></h3>
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center space-x-3 text-gray-500">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span>Loading available terms...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-gray-800">Select the term you would like to apply for TA positions <span className="text-red-500">*</span></h3>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="text-red-700 font-medium">Error loading terms: {error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800">Select the term you would like to apply for TA positions <span className="text-red-500">*</span></h3>
      
      <div className="grid gap-4">
        {availableTerms.map((term) => {
          const hasExistingApplication = hasApplicationForTerm(term.code);
          const isSelected = selectedTerm === term.code;
          const isTermDisabled = hasApplicationForTerm(term.code) || hasDeadlinePassed(term);
          
          return (
            <label
              key={term.id}
              htmlFor={`term-${term.id}`}
              className={`block relative group transition-all duration-200 select-none ${
                isTermDisabled
                  ? 'cursor-not-allowed' 
                  : 'cursor-pointer hover:scale-[1.02]'
              }`}
              tabIndex={isTermDisabled ? -1 : 0}
              onKeyDown={e => {
                if (!isTermDisabled && (e.key === 'Enter' || e.key === ' ')) {
                  handleTermChange(term.code);
                }
              }}
              onClick={e => {
                if (isTermDisabled) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              {/* Background Card */}
              <div
                className={`relative overflow-hidden rounded-2xl border-2 transition-all duration-200 ${
                  isTermDisabled
                    ? 'bg-gray-50 border-gray-300 shadow-gray-200 shadow-lg'
                    : isSelected
                    ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-300 shadow-lg'
                    : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
                }`}
              >
                {/* Applied Badge */}
                {hasExistingApplication && (
                  <div className="absolute top-4 right-4 z-10 group/applied">
                    <div
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-600 border border-gray-300 shadow-sm cursor-help"
                      title="You've already applied for this term!"
                    >
                      <svg className="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="8" y1="8" x2="16" y2="16" />
                      </svg>
                      Applied
                    </div>
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg p-2 text-xs text-gray-700 opacity-0 group-hover/applied:opacity-100 transition-opacity duration-200 pointer-events-none">
                      You've already submitted an application for this term!
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="p-3">
                  <div className="flex items-center space-x-4">
                    {/* Radio Button */}
                    <div className="flex-shrink-0">
                        <input
                          type="radio"
                          id={`term-${term.id}`}
                          name="term-selection"
                          value={term.code}
                          checked={isSelected}
                          onChange={(e) => handleTermChange(e.target.value)}
                          disabled={isTermDisabled}
                          className="sr-only"
                        />
                        <span
                          className={`block w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                            isTermDisabled
                              ? 'border-gray-400 bg-gray-300 cursor-not-allowed opacity-60'
                              : isSelected
                              ? 'border-blue-500 bg-blue-500 cursor-pointer'
                              : 'border-gray-300 bg-white cursor-pointer hover:border-blue-400'
                          }`}
                        >
                          {isSelected && !hasExistingApplication && (
                            <span className="w-full h-full flex items-center justify-center">
                              <span className="w-1 h-1 bg-white rounded-full"></span>
                            </span>
                          )}
                        </span>
                      </div>

                    {/* Term Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className={`text-sm font-semibold transition-colors duration-200 ${
                            hasExistingApplication
                              ? 'text-gray-500'
                              : isSelected
                              ? 'text-blue-900'
                              : 'text-gray-900'
                          }`}>
                            {term.name}
                          </h4>
                        </div>
                        
                        {/* Term Code Badge - Hidden if disabled */}
                        {!isTermDisabled && (
                          <div className={`px-1.5 py-0.5 rounded text-xs font-mono font-medium ${
                            isSelected
                              ? 'bg-blue-200 text-blue-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {term.code}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Deadline Passed Badge */}
                  {hasDeadlinePassed(term) && (
                    <div className="absolute top-4 right-4 z-10 group/deadline">
                      <div
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-200 text-red-600 border border-red-300 shadow-sm cursor-help"
                        title="Application deadline has passed!"
                      >
                        <svg className="w-4 h-4 mr-1 text-red-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Deadline Passed
                      </div>
                      <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg p-2 text-xs text-gray-700 opacity-0 group-hover/deadline:opacity-100 transition-opacity duration-200 pointer-events-none">
                        The application deadline for this term has passed.
                      </div>
                    </div>
                  )}

                  {/* Applied Message */}
                  {hasExistingApplication && (
                    <div className="mt-2 inline-flex p-1.5 bg-gray-100 border border-gray-200 rounded items-center space-x-1.5">
                      <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-700 font-medium text-xs">You have already submitted an application for this term</span>
                    </div>
                  )}

                  {/* Deadline Passed Message */}
                  {hasDeadlinePassed(term) && (
                    <div className="mt-2 inline-flex p-1.5 bg-red-100 border border-red-200 rounded items-center space-x-1.5">
                      <svg className="w-3 h-3 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <span className="text-red-700 font-medium text-xs">Application deadline has passed for this term</span>
                    </div>
                  )}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {/* Help Text */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
        <div className="flex items-start space-x-3">
          <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Term Selection Guide</p>
            <p>Choose the term you'd like to apply for TA positions. Terms with existing applications or passed deadlines are marked and cannot be selected.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermAvailabilitySection;