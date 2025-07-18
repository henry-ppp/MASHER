import React from 'react';
import { PlusIcon, RefreshCwIcon, EyeIcon, Trash2Icon, CheckIcon } from 'lucide-react';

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
  const [showAddDuty, setShowAddDuty] = React.useState(false);
  const [newDuty, setNewDuty] = React.useState({
    dutyName: '',
    time: '',
    applicationId: '',
    hours: ''
  });
  const isAssignDisabled = !newDuty.dutyName || !newDuty.time || !newDuty.applicationId || !newDuty.hours;

  const [duties, setDuties] = React.useState<Duty[]>([]);
  const [applications, setApplications] = React.useState<TAApplication[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch TA applications and duties on mount/section change
  React.useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      fetch(`/api/calendar/courses/applications?offeringId=${sectionKey}`).then(res => res.json()),
      fetch(`/api/calendar/courses/duties?offeringId=${sectionKey}`).then(res => res.json())
    ])
      .then(([appsData, dutiesData]) => {
        setApplications(appsData);
        setDuties(dutiesData);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load TA duties or applications');
        setLoading(false);
      });
  }, [sectionKey]);

  // Add new duty
  const handleAssignDuty = async () => {
    setLoading(true);
    setError(null);
    try {
      const app = applications.find(a => a.applicationId === newDuty.applicationId);
      if (!app) throw new Error('TA application not found');
      const res = await fetch(`/api/calendar/courses/duties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: app.applicationId,
          requestId: sectionKey,
          dutyName: newDuty.dutyName,
          assignedHours: Number(newDuty.hours),
          useCourseMeetingTime: newDuty.time === 'Same as section',
        })
      });
      if (!res.ok) throw new Error('Failed to assign duty');
      const created = await res.json();
      setDuties(duties => [...duties, {
        ...created,
        ta: { id: app.applicantId, name: app.name, email: app.email }
      }]);
      setShowAddDuty(false);
      setNewDuty({ dutyName: '', time: '', applicationId: '', hours: '' });
    } catch (err) {
      setError('Failed to assign duty');
    }
    setLoading(false);
  };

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
      if (!res.ok) throw new Error('Failed to delete duty');
      setDuties(duties => duties.filter(d => d.id !== id));
      setEditingDutyId(null);
    } catch (err) {
      setError('Failed to delete duty');
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="text-gray-500">Loading TA duties...</div>;
  }
  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-3">
      {/* Add New Duty Card or Button */}
      {!showAddDuty ? (
        <div className="flex justify-end mb-2">
          <button
            type="button"
            className="w-full border bg-blue-50 px-4 py-2 rounded-lg text-blue-800 font-semibold shadow-sm hover:bg-blue-100 transition flex items-center justify-center"
            onClick={() => setShowAddDuty(true)}
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Assign TA
          </button>
        </div>
      ) : (
        <div className="p-3 border rounded-lg bg-blue-50 w-full flex flex-col items-stretch mb-2">
          <div className="flex flex-col gap-y-2 w-full">
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">TA Duty</label>
              <input
                type="text"
                className="border rounded px-2 py-1 w-full min-w-0"
                placeholder="Enter duty"
                value={newDuty.dutyName}
                onChange={e => setNewDuty(d => ({ ...d, dutyName: e.target.value }))}
              />
            </div>
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">Time</label>
              <select
                className="border rounded px-2 py-1 w-full min-w-0"
                value={newDuty.time}
                onChange={e => setNewDuty(d => ({ ...d, time: e.target.value }))}
              >
                <option value="" disabled>Select time</option>
                <option value="Same as section">Same as section</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">TA Name</label>
              <div className="flex flex-row items-center gap-x-2">
                <button type="button" className="p-1 rounded hover:bg-blue-100" title="Find TAs available for this schedule">
                  <RefreshCwIcon className="w-4 h-4 text-blue-600" />
                </button>
                <select
                  className="border rounded px-2 py-1 w-full min-w-0"
                  value={newDuty.applicationId}
                  onChange={e => setNewDuty(d => ({ ...d, applicationId: e.target.value }))}
                >
                  <option value="" disabled>Select TA</option>
                  {applications.map(app => (
                    <option key={app.applicationId} value={app.applicationId}>{app.name}</option>
                  ))}
                </select>
                <button type="button" className="p-1 rounded hover:bg-gray-200" title="View TA Details">
                  <EyeIcon className="w-4 h-4 text-blue-700" />
                </button>
              </div>
            </div>
            <div className="flex flex-row items-end gap-x-2 w-full">
              <div className="flex flex-col w-full max-w-xs">
                <label className="text-xs text-gray-600 mb-1">TA Hours</label>
                <input
                  type="number"
                  className="border rounded px-2 py-1 w-full min-w-0"
                  placeholder="0"
                  min={0}
                  value={newDuty.hours}
                  onChange={e => setNewDuty(d => ({ ...d, hours: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex flex-row justify-end gap-2 mt-2">
              <button
                type="button"
                className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isAssignDisabled}
                onClick={handleAssignDuty}
              >
                Assign
              </button>
              <button type="button" className="px-3 py-1 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700" onClick={() => setShowAddDuty(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <label className="block text-md font-semibold text-blue-800 mb-2 mt-6">Assigned TAs</label>
      {/* Duty items (dynamic, persistent) */}
      {duties.length === 0 && <div className="text-gray-500">No TAs assigned yet.</div>}
      {duties.map((item) => (
        <div key={item.id} className="p-3 border rounded-lg bg-blue-50 w-full relative">
          <div className="flex flex-col gap-y-2 w-full">
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">TA Duty</label>
              <input
                type="text"
                className="border rounded px-2 py-1 w-full min-w-0"
                value={editingDutyId === item.id ? item.dutyName : item.dutyName}
                disabled={editingDutyId !== item.id}
                onChange={e => {
                  if (editingDutyId === item.id) {
                    handleEditDuty(item.id, { dutyName: e.target.value });
                  }
                }}
                onFocus={() => setEditingDutyId(item.id)}
              />
            </div>
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">Time</label>
              <select
                className="border rounded px-2 py-1 w-full min-w-0"
                value={item.useCourseMeetingTime ? 'Same as section' : 'Flexible'}
                disabled={editingDutyId !== item.id}
                onChange={e => {
                  if (editingDutyId === item.id) {
                    handleEditDuty(item.id, { useCourseMeetingTime: e.target.value === 'Same as section' });
                  }
                }}
                onFocus={() => setEditingDutyId(item.id)}
              >
                <option value="Same as section">Same as section</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">TA Name</label>
              <div className="flex flex-row items-center gap-x-2">
                <button type="button" className="p-1 rounded hover:bg-blue-100" title="Find TAs available for this schedule">
                  <RefreshCwIcon className="w-4 h-4 text-blue-600" />
                </button>
                <select
                  className="border rounded px-2 py-1 w-full min-w-0"
                  value={item.ta.name}
                  disabled
                >
                  <option value={item.ta.name}>{item.ta.name}</option>
                </select>
                <button type="button" className="p-1 rounded hover:bg-gray-200" title="View TA Details">
                  <EyeIcon className="w-4 h-4 text-blue-700" />
                </button>
              </div>
            </div>
            <div className="flex flex-row items-end gap-x-2 w-full">
              <div className="flex flex-col w-full max-w-xs">
                <label className="text-xs text-gray-600 mb-1">TA Hours</label>
                <input
                  type="number"
                  className="border rounded px-2 py-1 w-full min-w-0"
                  value={item.assignedHours}
                  min={0}
                  disabled={editingDutyId !== item.id}
                  onChange={e => {
                    if (editingDutyId === item.id) {
                      handleEditDuty(item.id, { assignedHours: Number(e.target.value) });
                    }
                  }}
                  onFocus={() => setEditingDutyId(item.id)}
                />
              </div>
              {editingDutyId === item.id && (
                <div className="flex flex-row gap-2 ml-2 mb-1">
                  <button type="button" className="p-1 rounded hover:bg-gray-200" title="Delete" onClick={() => handleDeleteDuty(item.id)}>
                    <Trash2Icon className="w-5 h-5 text-red-500" />
                  </button>
                  <button type="button" className="p-1 rounded hover:bg-gray-200" title="Done" onClick={() => setEditingDutyId(null)}>
                    <CheckIcon className="w-5 h-5 text-green-600" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SectionDuties; 