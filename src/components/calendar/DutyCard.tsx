import React from 'react';
import { RefreshCwIcon, EyeIcon, Trash2Icon, CheckIcon } from 'lucide-react';

interface DutyCardProps {
  item: {
    id: string;
    dutyName: string;
    assignedHours: number;
    useCourseMeetingTime: boolean;
    ta: { name: string; email?: string; id: string };
    status?: string;
  };
  editingDutyId: string | null;
  setEditingDutyId: (id: string | null) => void;
  handleEditDuty: (id: string, updated: any) => void;
  handleDeleteDuty: (id: string) => void;
  isAdminOrScheduler?: boolean;
}

const DutyCard: React.FC<DutyCardProps> = ({
  item,
  editingDutyId,
  setEditingDutyId,
  handleEditDuty,
  handleDeleteDuty,
  isAdminOrScheduler = false,
}) => {
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [confirmingDelete, setConfirmingDelete] = React.useState(false);

  const handleDelete = async () => {
    console.log('Deleting duty:', item);
    setIsDeleting(true);
    try {
      await handleDeleteDuty(item.id);
    } catch (error) {
      console.error('Failed to delete duty:', error);
      alert('Failed to delete duty. Please try again.');
    } finally {
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <div className="p-3 border rounded-lg bg-blue-50 w-full relative">
      <div className="flex flex-col gap-y-2 w-full">
        <div className="flex flex-col w-full">
          <label className="text-xs text-gray-600 mb-1">TA Duty</label>
          <input
            type="text"
            className="border rounded px-2 py-1 w-full min-w-0"
            value={item.dutyName ?? ''}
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
              value={item.assignedHours ?? ''}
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
          <div className="flex flex-row gap-2 ml-2 mb-1">
            {/* Only show delete button for admin or scheduler */}
            {isAdminOrScheduler && (
              <button
                type="button"
                className="p-1 rounded hover:bg-gray-200 disabled:opacity-50"
                title="Delete"
                onClick={() => setConfirmingDelete(true)}
                disabled={isDeleting}
              >
                <Trash2Icon className="w-5 h-5 text-red-500" />
              </button>
            )}
            {editingDutyId === item.id && (
              <button type="button" className="p-1 rounded hover:bg-gray-200" title="Done" onClick={() => setEditingDutyId(null)}>
                <CheckIcon className="w-5 h-5 text-green-600" />
              </button>
            )}
          </div>
        </div>
      </div>
      {confirmingDelete && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-20">
          <div className="bg-white rounded-lg shadow-lg p-6 flex flex-col items-center gap-4 max-w-[220px]">
            <span className="text-lg font-semibold text-red-600 text-center">Delete this duty?</span>
            <div className="flex gap-3">
              <button
                type="button"
                className="px-4 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-60"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                Yes
              </button>
              <button
                type="button"
                className="px-4 py-1.5 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 disabled:opacity-60"
                onClick={() => setConfirmingDelete(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DutyCard; 