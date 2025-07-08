import React, { useEffect, useState } from 'react';

interface TA {
  id: string;
  name: string;
}

interface TAListProps {
  onDragStartTA?: (ta: TA) => void;
}

const TAList: React.FC<TAListProps> = ({ onDragStartTA }) => {
  const [tas, setTAs] = useState<TA[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/calendar/tas')
      .then(res => res.json())
      .then(data => {
        setTAs(data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load TAs');
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-4 text-gray-500">Loading TAs...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;

  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col items-center mt-4">
      <div className="font-semibold text-gray-800 mb-2 text-lg">Available TAs</div>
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
          >
            {ta.name}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TAList; 