'use client';

import React, { useState, useEffect } from 'react';
import { GraduationCap, BookOpen, Award, Clock, Mail, User, Calendar, Star } from 'lucide-react';
import { DetailedTAData } from './types';

interface TADetailsContentProps {
  taId: string | null;
}

const TADetailsContent: React.FC<TADetailsContentProps> = ({ taId }) => {
  const [taData, setTaData] = useState<DetailedTAData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (taId) {
      fetchTADetails();
    }
  }, [taId]);

  const fetchTADetails = async () => {
    if (!taId) return;
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/ta-assigning/details/${taId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch TA details');
      }
      const data = await response.json();
      setTaData(data);
    } catch (err) {
      console.error('Error fetching TA details:', err);
      setError('Failed to load TA details');
    } finally {
      setLoading(false);
    }
  };

  if (!taId) return null;

  return (
    <div className="space-y-6">
      {loading && (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}
      {error && (
        <div className="text-center text-red-600 p-4">{error}</div>
      )}
      {taData && (
        <>
          {/* Basic Information */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <User className="w-5 h-5" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Name</label>
                <p className="text-gray-900 font-medium">{taData.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Email</label>
                <p className="text-gray-900 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {taData.email}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Student Number</label>
                <p className="text-gray-900">{taData.applicationData?.studentNumber || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Current Load</label>
                <p className="text-gray-900 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {taData.currentLoad}h / 12h
                </p>
              </div>
            </div>
          </div>

          {/* Academic Profile */}
          {taData.applicationData ? (
            <div className="bg-green-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-900 mb-3 flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Academic Profile
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Program Level</label>
                  <p className="text-gray-900 capitalize">{taData.applicationData.programLevel}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Year Standing</label>
                  <p className="text-gray-900">{taData.applicationData.yearStanding}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Major</label>
                  <p className="text-gray-900">{taData.applicationData.major}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Department</label>
                  <p className="text-gray-900">{taData.applicationData.department}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">GPA</label>
                  <p className="text-gray-900 flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    {taData.applicationData.gpa || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Percentage</label>
                  <p className="text-gray-900">{taData.applicationData.percentage || 'N/A'}%</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-yellow-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-yellow-900 mb-3 flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Academic Profile
              </h3>
              <p className="text-yellow-800 text-sm">No application data available for this TA.</p>
            </div>
          )}

          {/* Course Preferences */}
          {taData.applicationData && (
            <div className="bg-purple-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-purple-900 mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Course Preferences
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Preferred Domains</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {taData.applicationData.preferredDomains?.map((domain, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium"
                      >
                        {domain.replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Preferred Terms</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {taData.applicationData.preferredTerms?.map((term, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium"
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Preferred Courses</label>
                  <div className="space-y-2 mt-1">
                    {taData.applicationData.courseDisplayNames?.map((course, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="w-6 h-6 bg-purple-200 text-purple-800 rounded-full flex items-center justify-center text-xs font-bold">
                          {taData.applicationData.coursePriorities?.[index] || index + 1}
                        </span>
                        <span className="text-gray-900">{course}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Experience & Skills */}
          {taData.applicationData && (
            <div className="bg-orange-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-orange-900 mb-3 flex items-center gap-2">
                <Award className="w-5 h-5" />
                Experience & Skills
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">TA Summary</label>
                  <p className="text-gray-900 mt-1 leading-relaxed">
                    {taData.applicationData.taSummary}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Skills</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {taData.applicationData.skills?.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Qualifications</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {taData.applicationData.qualifications?.map((qual, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium"
                      >
                        {qual}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Relevant Courses</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {taData.applicationData.relevantCourses?.map((course, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium"
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
                {taData.applicationData.teachingExperience && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Teaching Experience</label>
                    <p className="text-gray-900 mt-1 leading-relaxed">
                      {taData.applicationData.teachingExperience}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Application Status */}
          {taData.applicationData && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Application Status
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Status</label>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                    taData.applicationData.status === 'submitted' 
                      ? 'bg-green-100 text-green-800'
                      : taData.applicationData.status === 'reviewed'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {taData.applicationData.status}
                  </span>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Created</label>
                  <p className="text-gray-900 text-sm">
                    {taData.applicationData.createdAt ? 
                      new Date(taData.applicationData.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Submitted</label>
                  <p className="text-gray-900 text-sm">
                    {taData.applicationData.submittedAt ? 
                      new Date(taData.applicationData.submittedAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TADetailsContent; 