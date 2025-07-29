import React, { useEffect, useState } from 'react';
import TACard from './TACard';

interface TA {
  id: string;
  name: string;
  email?: string;
  assignedHours?: number;
  status?: string;
  section?: string; // e.g., "CPSC 110 - 001"
}

interface TAListProps {
  courseId?: string | null;
  onDragStartTA?: (ta: TA) => void;
}

const TAList: React.FC<TAListProps> = ({ courseId, onDragStartTA }) => {
  const [tas, setTAs] = useState<TA[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTA, setIsTA] = useState(false);

  useEffect(() => {
    // Check user role on mount
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setIsTA(Array.isArray(user.roles) && (user.roles.includes('student') || user.roles.includes('grad_student')));
  }, []);

  useEffect(() => {
    if (!courseId) {
      setTAs([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    fetch(`/api/calendar/tas?courseId=${courseId}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        console.log('TAs loaded for course:', courseId, data);
        setTAs(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading TAs:', err);
        setError('Failed to load TAs');
        setLoading(false);
      });
  }, [courseId]);

  if (isTA) return null;

  if (!courseId) {
    return (
      <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col items-center mt-4">
        <div className="font-semibold text-gray-800 mb-2 text-sm">TAs in the Course</div>
        <div className="text-gray-500 text-sm">Select a course to view TAs</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col items-center mt-4">
        <div className="font-semibold text-gray-800 mb-2 text-sm">TAs in the Course</div>
        <div className="text-gray-500">Loading TAs...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col items-center mt-4">
        <div className="font-semibold text-gray-800 mb-2 text-sm">TAs in the Course</div>
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col mt-4">
      <div className="font-semibold text-gray-800 mb-2 text-sm">
        TAs in the Course {tas.length > 0 && `(${tas.length})`}
      </div>
      {tas.length === 0 ? (
        <div className="text-gray-500 text-sm">No TAs assigned to this course</div>
      ) : (
        <div className="flex flex-row gap-4 overflow-x-auto py-2">
          {tas.map(ta => (
            <div key={ta.id} className="min-w-[220px] flex-shrink-0">
              <TACard ta={ta} onDragStart={onDragStartTA} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TAList; 