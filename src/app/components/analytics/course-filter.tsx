'use client';

import { useState, useEffect } from 'react';

interface Course {
  code: string;
  isSelected: boolean;
}

export default function CourseFilter() {
  const [searchTerm, setSearchTerm] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch courses from backend
  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/courses');
        if (!response.ok) throw new Error('Failed to fetch courses');
        
        const data = await response.json();
        setCourses(data.map((code: string) => ({ code, isSelected: false })));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load courses');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Handle course selection
  const handleCourseToggle = (courseCode: string) => {
    setCourses(courses.map(course => 
      course.code === courseCode 
        ? { ...course, isSelected: !course.isSelected }
        : course
    ));
  };

  // Handle filter application
  const handleApplyFilter = async () => {
    const selectedCodes = courses
      .filter(course => course.isSelected)
      .map(course => course.code);

    try {
      const response = await fetch('/api/courses/filter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courses: selectedCodes }),
      });

      if (!response.ok) throw new Error('Failed to apply filters');
      
      // Emit selected courses to parent component
      // You'll need to add an onFilterApply prop to receive this
      // onFilterApply(selectedCodes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply filters');
    }
  };

  // Handle reset
  const handleReset = () => {
    setCourses(courses.map(course => ({ ...course, isSelected: false })));
    setSearchTerm('');
    // onFilterApply([]); // Clear filters in parent component
  };

  // Filter courses based on search term
  const filteredCourses = courses.filter(course =>
    course.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <div className="w-64 bg-white p-4 rounded-lg shadow">Loading...</div>;
  if (error) return <div className="w-64 bg-white p-4 rounded-lg shadow text-red-500">{error}</div>;

  return (
    <div className="w-64 bg-white p-4 rounded-lg shadow">
      <div className="mb-4">
        <label className="text-sm text-gray-600 mb-2">Filter courses</label>
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search courses"
            className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <svg
            className="absolute left-2 top-2.5 h-5 w-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        {filteredCourses.map((course) => (
          <label key={course.code} className="flex items-center space-x-3 cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                checked={course.isSelected}
                onChange={() => handleCourseToggle(course.code)}
                className="peer sr-only"
              />
              <div className="h-5 w-5 border border-[#A1A1AA] rounded-[6px] bg-white peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-colors" />
              <div className="absolute hidden peer-checked:block top-[3px] left-[3px] text-white">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M11.6666 3.5L5.24992 9.91667L2.33325 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <span className="text-sm text-gray-700">{course.code}</span>
          </label>
        ))}
      </div>

      <div className="flex space-x-2">
        <button 
          onClick={handleApplyFilter}
          className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Apply
        </button>
        <button 
          onClick={handleReset}
          className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
}