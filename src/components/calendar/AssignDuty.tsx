import React from 'react';
import { PlusIcon, RefreshCwIcon, EyeIcon } from 'lucide-react';

interface AssignDutyProps {
  sectionKey: string;
  isAdminOrScheduler: boolean;
  onAssigned?: () => void;
}

const AssignDuty: React.FC<AssignDutyProps> = ({ sectionKey, isAdminOrScheduler, onAssigned }) => {
  const [showAddDuty, setShowAddDuty] = React.useState(false);
  const [newDuty, setNewDuty] = React.useState({
    dutyName: '',
    time: '',
    applicationId: '',
    hours: '',
  });
  const [applications, setApplications] = React.useState<any[]>([]);
  const [assignLoading, setAssignLoading] = React.useState(false);
  const [assignError, setAssignError] = React.useState<string | null>(null);

  const isAssignDisabled =
    !newDuty.dutyName || !newDuty.time || !newDuty.applicationId || !newDuty.hours;

  // Load TA applications when the form becomes visible
  React.useEffect(() => {
    if (!showAddDuty) return;
    setAssignLoading(true);
    setAssignError(null);
    fetch(`/api/calendar/courses/applications?offeringId=${sectionKey}`)
      .then((res) => res.json())
      .then((data) => {
        setApplications(data);
      })
      .catch(() => setAssignError('Failed to load TA applications'))
      .finally(() => setAssignLoading(false));
  }, [showAddDuty, sectionKey]);

  const handleAssignDuty = async () => {
    setAssignLoading(true);
    setAssignError(null);
    try {
      const app = applications.find((a) => a.applicationId === newDuty.applicationId);
      if (!app) throw new Error('TA application not found');
      const res = await fetch(`/api/calendar/courses/duties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: app.applicationId,
          offeringId: sectionKey,
          dutyName: newDuty.dutyName,
          assignedHours: Number(newDuty.hours),
          useCourseMeetingTime: newDuty.time === 'Same as section',
        }),
      });
      if (!res.ok) throw new Error('Failed to assign duty');
      // Reset form
      setShowAddDuty(false);
      setNewDuty({ dutyName: '', time: '', applicationId: '', hours: '' });
      if (onAssigned) onAssigned();
    } catch {
      setAssignError('Failed to assign duty');
    } finally {
      setAssignLoading(false);
    }
  };

  if (!isAdminOrScheduler) return null;

  return (
    <div className="space-y-3">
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
                onChange={(e) => setNewDuty((d) => ({ ...d, dutyName: e.target.value }))}
              />
            </div>
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">Time</label>
              <select
                className="border rounded px-2 py-1 w-full min-w-0"
                value={newDuty.time}
                onChange={(e) => setNewDuty((d) => ({ ...d, time: e.target.value }))}
              >
                <option value="" disabled>
                  Select time
                </option>
                <option value="Same as section">Same as section</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
            <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 mb-1">TA Name</label>
              <div className="flex flex-row items-center gap-x-2">
                <button
                  type="button"
                  className="p-1 rounded hover:bg-blue-100"
                  title="Find TAs available for this schedule"
                >
                  <RefreshCwIcon className="w-4 h-4 text-blue-600" />
                </button>
                <select
                  className="border rounded px-2 py-1 w-full min-w-0"
                  value={newDuty.applicationId}
                  onChange={(e) => setNewDuty((d) => ({ ...d, applicationId: e.target.value }))}
                >
                  <option value="" disabled>
                    Select TA
                  </option>
                  {applications.map((app) => (
                    <option key={app.applicationId} value={app.applicationId}>
                      {app.name}
                    </option>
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
                  onChange={(e) => setNewDuty((d) => ({ ...d, hours: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex flex-row justify-end gap-2 mt-2">
              <button
                type="button"
                className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isAssignDisabled || assignLoading}
                onClick={handleAssignDuty}
              >
                Assign
              </button>
              <button
                type="button"
                className="px-3 py-1 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700"
                onClick={() => setShowAddDuty(false)}
              >
                Cancel
              </button>
            </div>
            {assignError && <div className="text-red-500 text-xs mt-1">{assignError}</div>}
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignDuty;
