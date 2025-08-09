import React, { useState, useEffect, useRef } from "react";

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
  const [selectedCourses, setSelectedCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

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

  // Get user roles for color scheme
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  // Initialize selected courses from value prop
  useEffect(() => {
    if (value && value.length > 0) {
      const courses = value.map(displayName => 
        availableCourses.find(course => course.displayName === displayName)
      ).filter(Boolean) as Course[];
      setSelectedCourses(courses);
    }
  }, [value, availableCourses]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isGraduate = userRoles.includes('grad_student');
  const colorScheme = isGraduate ? {
    primary: "bg-emerald-600",
    secondary: "bg-emerald-100",
    text: "text-emerald-800",
    border: "border-emerald-200",
    focusRing: "focus:ring-emerald-500 focus:ring-2",
    focusBorder: "focus:border-emerald-500"
  } : {
    primary: "bg-cyan-600",
    secondary: "bg-cyan-100", 
    text: "text-cyan-800",
    border: "border-cyan-200",
    focusRing: "focus:ring-cyan-500 focus:ring-2",
    focusBorder: "focus:border-cyan-500"
  };

  const handleCourseSelect = (course: Course) => {
    if (selectedCourses.length < 3 && !selectedCourses.find(c => c.id === course.id)) {
      const newSelectedCourses = [...selectedCourses, course];
      setSelectedCourses(newSelectedCourses);
      
      // Notify parent component of the change with both IDs and display names
      if (onChange) {
        onChange({ 
          domains: newSelectedCourses.map(c => c.displayName),
          preferredCourses: newSelectedCourses.map(c => c.id),
          courseDisplayNames: newSelectedCourses.map(c => c.displayName),
          coursePriorities: newSelectedCourses.map((_, index) => (index + 1).toString())
        });
      }
    }
    setSearchTerm("");
    setShowDropdown(false);
  };

  const handleCourseRemove = (courseId: string) => {
    const newSelectedCourses = selectedCourses.filter(c => c.id !== courseId);
    setSelectedCourses(newSelectedCourses);
    
    // Notify parent component of the change with both IDs and display names
    if (onChange) {
      onChange({ 
        domains: newSelectedCourses.map(c => c.displayName),
        preferredCourses: newSelectedCourses.map(c => c.id),
        courseDisplayNames: newSelectedCourses.map(c => c.displayName),
        coursePriorities: newSelectedCourses.map((_, index) => (index + 1).toString())
      });
    }
  };

  const handleCourseReorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    
    const newSelectedCourses = [...selectedCourses];
    const [movedCourse] = newSelectedCourses.splice(fromIndex, 1);
    newSelectedCourses.splice(toIndex, 0, movedCourse);
    
    setSelectedCourses(newSelectedCourses);
    
    // Notify parent component of the change with both IDs and display names
    if (onChange) {
      onChange({ 
        domains: newSelectedCourses.map(c => c.displayName),
        preferredCourses: newSelectedCourses.map(c => c.id),
        courseDisplayNames: newSelectedCourses.map(c => c.displayName),
        coursePriorities: newSelectedCourses.map((_, index) => (index + 1).toString())
      });
    }
  };



  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.currentTarget.classList.add('opacity-50');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add('bg-gray-100');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('bg-gray-100');
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-gray-100');
    
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
    if (dragIndex !== dropIndex) {
      handleCourseReorder(dragIndex, dropIndex);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('opacity-50');
  };

  // Filter courses based on search term
  const filteredCourses = availableCourses.filter(course => {
    const searchLower = searchTerm.toLowerCase();
    return (
      course.code.toLowerCase().includes(searchLower) ||
      course.title.toLowerCase().includes(searchLower) ||
      course.description.toLowerCase().includes(searchLower) ||
      course.displayName.toLowerCase().includes(searchLower)
    ) && !selectedCourses.find(c => c.id === course.id);
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Course Preferences (Optional)</h3>
        <p className="text-sm text-gray-600 mb-4">
          Please rank your top 3 preferred courses for TA positions. This helps us match you with the most suitable opportunities. You can skip this section if you don't have specific course preferences.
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
        <h3 className="text-xl font-semibold text-gray-800">Course Preferences (Optional)</h3>
        <p className="text-sm text-gray-600 mb-4">
          Please rank your top 3 preferred courses for TA positions. This helps us match you with the most suitable opportunities. You can skip this section if you don't have specific course preferences.
        </p>
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-600">Error loading courses: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Course Preferences (Optional)</h3>
      <p className="text-sm text-gray-600 mb-4">
        Search and select your top 3 preferred courses for TA positions. This helps us match you with the most suitable opportunities. You can skip this section if you don't have specific course preferences.
      </p>
      
      {/* Selected Courses with Ranking */}
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Course Preferences - Ranked by Priority ({selectedCourses.length}/3)
          </label>
          {selectedCourses.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              Drag and drop to reorder your course preferences
            </p>
          )}
        </div>
        
        {/* Selected Course Tags with Ranking Controls */}
        <div className="space-y-2">
          {selectedCourses.map((course, index) => (
            <div
              key={course.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={`flex items-center gap-3 p-3 rounded-lg border ${colorScheme.border} ${colorScheme.secondary} ${colorScheme.text} cursor-move hover:shadow-md transition-all duration-200`}
            >
              {/* Drag Handle */}
              <div className="flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-move">
                ⋮⋮
              </div>
              
              {/* Priority Number */}
              <div className={`flex-shrink-0 w-8 h-8 rounded-full ${colorScheme.primary} text-white flex items-center justify-center text-sm font-bold`}>
                {index + 1}
              </div>
              
              {/* Course Info */}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900">{course.code}</div>
                <div className="text-sm text-gray-600 truncate">{course.title}</div>
              </div>
              
              {/* Remove Button */}
              <div className="flex items-center">
                <button
                  onClick={() => handleCourseRemove(course.id)}
                  className="p-1 rounded text-red-500 hover:bg-red-100 transition-colors"
                  title="Remove course"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Search Bar */}
        {selectedCourses.length < 3 && (
          <div ref={searchRef} className="relative">
            <input
              type="text"
              placeholder="Search for courses by code, title, or description..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className={`w-full p-3 border border-gray-300 rounded-md focus:outline-none ${colorScheme.focusRing} ${colorScheme.focusBorder}`}
            />
            
            {/* Dropdown */}
            {showDropdown && searchTerm && (
              <div className="absolute z-10 w-full bottom-full mb-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                {filteredCourses.length > 0 ? (
                  filteredCourses.map((course) => (
                    <div
                      key={course.id}
                      onClick={() => handleCourseSelect(course)}
                      className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">{course.code}</div>
                      <div className="text-sm text-gray-600">{course.title}</div>
                      {course.description && (
                        <div className="text-xs text-gray-500 mt-1 truncate">{course.description}</div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-gray-500 text-sm">No courses found matching "{searchTerm}"</div>
                )}
              </div>
            )}
          </div>
        )}

        {selectedCourses.length >= 3 && (
          <div className="text-sm text-gray-500">
            Maximum 3 courses selected. Remove a course to add another.
          </div>
        )}
      </div>
    </div>
  );
});

DomainPreferencesSection.displayName = "DomainPreferencesSection";

export default DomainPreferencesSection;
