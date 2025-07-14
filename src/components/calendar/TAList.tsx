import React, { useEffect, useState } from 'react';

interface TA {
  id: string;
  name: string;
  email?: string;
  assignedHours?: number;
  status?: string;
}

interface TAListProps {
  courseId?: string | null;
  onDragStartTA?: (ta: TA) => void;
}

const TAList: React.FC<TAListProps> = ({ courseId, onDragStartTA }) => {
  const [tas, setTAs] = useState<TA[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  if (!courseId) {
    return (
      <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col items-center mt-4">
        <div className="font-semibold text-gray-800 mb-2 text-lg">TAs in the Course</div>
        <div className="text-gray-500 text-sm">Select a course to view TAs</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col items-center mt-4">
        <div className="font-semibold text-gray-800 mb-2 text-lg">TAs in the Course</div>
        <div className="text-gray-500">Loading TAs...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col items-center mt-4">
        <div className="font-semibold text-gray-800 mb-2 text-lg">TAs in the Course</div>
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col items-center mt-4">
      <div className="font-semibold text-gray-800 mb-2 text-lg">
        TAs in the Course {tas.length > 0 && `(${tas.length})`}
      </div>
      {tas.length === 0 ? (
        <div className="text-gray-500 text-sm">No TAs assigned to this course</div>
      ) : (
        <div className="flex flex-wrap gap-2 justify-center">
          {tas.map(ta => (
            <div
              key={ta.id}
              className="px-3 py-1 bg-blue-100 text-blue-800 rounded-lg shadow cursor-grab hover:bg-blue-200 select-none"
              draggable
              onDragStart={e => {
                e.dataTransfer.setData('text/plain', ta.id);
                if (onDragStartTA) onDragStartTA(ta);
              }}
              title={`${ta.name}${ta.assignedHours ? ` - ${ta.assignedHours}h` : ''}`}
            >
              {ta.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TAList; 