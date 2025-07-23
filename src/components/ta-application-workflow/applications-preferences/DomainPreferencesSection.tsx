import React, { useState, useEffect } from "react";

interface Course {
  id: string;
  code: string;
  title: string;
  description: string;
  displayName: string;
}

interface DomainPreferencesSectionProps {
  domains?: string[];
  value?: string[];
  onChange?: (data: any) => void;
}

const DomainPreferencesSection: React.FC<DomainPreferencesSectionProps> = React.memo(({ domains, value = [], onChange }) => {
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDomains, setSelectedDomains] = useState({
    first: value[0] || "",
    second: value[1] || "",
    third: value[2] || ""
  });

  // Fetch available courses from the API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/courses/available');
        if (!response.ok) {
          throw new Error('Failed to fetch courses');
        }
        const courses = await response.json();
        setAvailableCourses(courses);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch courses');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleDomainChange = (preference: string, value: string) => {
    const newSelectedDomains = { ...selectedDomains, [preference]: value };
    setSelectedDomains(newSelectedDomains);
    
    if (onChange) {
      onChange({ domains: [newSelectedDomains.first, newSelectedDomains.second, newSelectedDomains.third].filter(Boolean) });
    }
  };

  // Helper to get available courses for each dropdown
  const getAvailableCourses = (currentKey: 'first' | 'second' | 'third') => {
    // Exclude all selected courses except the one for the current dropdown
    const exclude = Object.entries(selectedDomains)
      .filter(([key]) => key !== currentKey)
      .map(([, value]) => value)
      .filter(Boolean);
    return availableCourses.filter((course) => !exclude.includes(course.displayName));
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Course Preferences</h3>
        <p className="text-sm text-gray-600 mb-4">
          Please rank your top 3 preferred courses for TA positions. This helps us match you with the most suitable opportunities.
        </p>
        <div className="flex items-center justify-center py-8">
          <div className="text-gray-500">Loading available courses...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Course Preferences</h3>
        <p className="text-sm text-gray-600 mb-4">
          Please rank your top 3 preferred courses for TA positions. This helps us match you with the most suitable opportunities.
        </p>
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-600">Error loading courses: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Course Preferences</h3>
      <p className="text-sm text-gray-600 mb-4">
        Please rank your top 3 preferred courses for TA positions. This helps us match you with the most suitable opportunities.
      </p>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">1st Preference (Most Preferred)</label>
          <select 
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={selectedDomains.first}
            onChange={(e) => handleDomainChange('first', e.target.value)}
          >
            <option value="">Select course</option>
            {getAvailableCourses('first').map((course) => (
              <option key={course.id} value={course.displayName}>{course.displayName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">2nd Preference</label>
          <select 
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={selectedDomains.second}
            onChange={(e) => handleDomainChange('second', e.target.value)}
          >
            <option value="">Select course</option>
            {getAvailableCourses('second').map((course) => (
              <option key={course.id} value={course.displayName}>{course.displayName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">3rd Preference</label>
          <select 
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={selectedDomains.third}
            onChange={(e) => handleDomainChange('third', e.target.value)}
          >
            <option value="">Select course</option>
            {getAvailableCourses('third').map((course) => (
              <option key={course.id} value={course.displayName}>{course.displayName}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
});

DomainPreferencesSection.displayName = "DomainPreferencesSection";

export default DomainPreferencesSection;
