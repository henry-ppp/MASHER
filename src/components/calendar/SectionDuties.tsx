import React from 'react';
import { PlusIcon, RefreshCwIcon, EyeIcon, Trash2Icon, CheckIcon, XIcon } from 'lucide-react';

const mockTAs = [
  { id: 1, name: 'Alice Brown' },
  { id: 2, name: 'Bob Wilson' },
  { id: 3, name: 'Carol Davis' },
];

interface SectionDutiesProps {
  sectionKey: string;
  isAdminOrScheduler: boolean;
}

const SectionDuties: React.FC<SectionDutiesProps> = ({ sectionKey, isAdminOrScheduler }) => {
  const [editingDutyId, setEditingDutyId] = React.useState<number | null>(null);
  const [showAddDuty, setShowAddDuty] = React.useState(false);
  const [newDuty, setNewDuty] = React.useState({
    duty: '',
    time: '',
    ta: '',
    hours: ''
  });
  const isAssignDisabled = !newDuty.duty || !newDuty.time || !newDuty.ta || !newDuty.hours;

  const [duties, setDuties] = React.useState<any[]>([]);

  // Load duties from localStorage on mount
  React.useEffect(() => {
    const stored = localStorage.getItem(sectionKey);
    if (stored) {
      try {
        setDuties(JSON.parse(stored));
      } catch {
        setDuties([]);
      }
    } else {
      setDuties([]);
    }
  }, [sectionKey]);

  // Helper to persist duties
  const persistDuties = (newDuties: any[]) => {
    setDuties(newDuties);
    localStorage.setItem(sectionKey, JSON.stringify(newDuties));
  };

  // Add new duty
  const handleAssignDuty = () => {
    const newId = Date.now();
    const duty = {
      id: newId,
      duty: newDuty.duty,
      time: newDuty.time,
      name: newDuty.ta,
      hours: Number(newDuty.hours)
    };
    persistDuties([...duties, duty]);
    setShowAddDuty(false);
    setNewDuty({ duty: '', time: '', ta: '', hours: '' });
  };

  // Edit duty
  const handleEditDuty = (id: number, updated: any) => {
    const newDuties = duties.map(d => d.id === id ? { ...d, ...updated } : d);
    persistDuties(newDuties);
    setEditingDutyId(null);
  };

  // Delete duty
  const handleDeleteDuty = (id: number) => {
    const newDuties = duties.filter(d => d.id !== id);
    persistDuties(newDuties);
    setEditingDutyId(null);
  };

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
                value={newDuty.duty}
                onChange={e => setNewDuty(d => ({ ...d, duty: e.target.value }))}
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
                  value={newDuty.ta}
                  onChange={e => setNewDuty(d => ({ ...d, ta: e.target.value }))}
                >
                  <option value="" disabled>Select TA</option>
                  {mockTAs.map(ta => (
                    <option key={ta.id} value={ta.name}>{ta.name}</option>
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
                value={editingDutyId === item.id ? item.duty : item.duty}
                disabled={editingDutyId !== item.id}
                onChange={e => {
                  if (editingDutyId === item.id) {
                    handleEditDuty(item.id, { duty: e.target.value });
                  }
                }}
                onFocus={() => setEditingDutyId(item.id)}
              />
            </div>
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">Time</label>
              <select
                className="border rounded px-2 py-1 w-full min-w-0"
                value={item.time}
                disabled={editingDutyId !== item.id}
                onChange={e => {
                  if (editingDutyId === item.id) {
                    handleEditDuty(item.id, { time: e.target.value });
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
                  value={item.name}
                  disabled={editingDutyId !== item.id}
                  onChange={e => {
                    if (editingDutyId === item.id) {
                      handleEditDuty(item.id, { name: e.target.value });
                    }
                  }}
                  onFocus={() => setEditingDutyId(item.id)}
                >
                  <option value="" disabled>Select TA</option>
                  {mockTAs.map(ta => (
                    <option key={ta.id} value={ta.name}>{ta.name}</option>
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
                  value={item.hours}
                  min={0}
                  disabled={editingDutyId !== item.id}
                  onChange={e => {
                    if (editingDutyId === item.id) {
                      handleEditDuty(item.id, { hours: Number(e.target.value) });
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