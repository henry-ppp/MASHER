import React from 'react';
import { PlusIcon, RefreshCwIcon, EyeIcon, Trash2Icon, CheckIcon } from 'lucide-react';
import DutyCard from './DutyCard';

interface TAApplication {
  applicationId: string;
  applicantId: string;
  name: string;
  email?: string;
  status?: string;
}

interface Duty {
  id: string;
  dutyName: string;
  assignedHours: number;
  useCourseMeetingTime: boolean;
  ta: { name: string; email?: string; id: string };
  status?: string;
}

interface SectionDutiesProps {
  sectionKey: string; // offeringId
  isAdminOrScheduler: boolean;
}

const SectionDuties: React.FC<SectionDutiesProps> = ({ sectionKey, isAdminOrScheduler }) => {
  const [editingDutyId, setEditingDutyId] = React.useState<string | null>(null);
  const [duties, setDuties] = React.useState<Duty[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch TA duties on mount/section change
  React.useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/calendar/courses/duties?offeringId=${sectionKey}`)
      .then(res => res.json())
      .then(dutiesData => {
        setDuties(dutiesData);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load TA duties');
        setLoading(false);
      });
  }, [sectionKey]);

  // Edit duty
  const handleEditDuty = async (id: string, updated: any) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/calendar/courses/duties`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          ...updated,
        })
      });
      if (!res.ok) throw new Error('Failed to update duty');
      const updatedDuty = await res.json();
      setDuties(duties => duties.map(d => d.id === id ? { ...d, ...updatedDuty } : d));
      setEditingDutyId(null);
    } catch (err) {
      setError('Failed to update duty');
    }
    setLoading(false);
  };

  // Delete duty
  const handleDeleteDuty = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/calendar/courses/duties?id=${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${res.status}: ${res.statusText}`);
      }
      setDuties(duties => duties.filter(d => d.id !== id));
      setEditingDutyId(null);
    } catch (err) {
      console.error('Delete duty error:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete duty');
      throw err; // Re-throw so the DutyCard can handle it
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-gray-500">Loading TA duties...</div>;
  }
  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-3">
      <label className="block text-md font-semibold text-blue-800 mb-2 mt-6">Assigned TAs</label>
      {/* Duty items (dynamic, persistent) */}
      {duties.length === 0 && <div className="text-gray-500">No TAs assigned yet.</div>}
      <div className="flex flex-row flex-wrap gap-6">
        {duties.map((item) => (
          <div key={item.id} className="w-[340px] max-w-full">
            <DutyCard
              item={item}
              editingDutyId={editingDutyId}
              setEditingDutyId={setEditingDutyId}
              handleEditDuty={handleEditDuty}
              handleDeleteDuty={handleDeleteDuty}
              isAdminOrScheduler={isAdminOrScheduler}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SectionDuties; 