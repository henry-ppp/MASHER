interface AssignmentSummary {
  courseCode: string;
  section: string;
  duty: string;
  daysMet: string;
  time: string;
  hoursPerWeek: number;
  additionalTasks: string;
}

interface AssignmentSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: AssignmentSummary | null;
}

export default function AssignmentSummaryModal({ isOpen, onClose, assignment }: AssignmentSummaryModalProps) {
  if (!isOpen || !assignment) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-4 w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">TA Assignment Summary</h3>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 text-xl"
          >
            &times;
          </button>
        </div>
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-4">
            for {assignment.courseCode} {assignment.section} (2025W1)
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">Course Code:</span>
              <span>{assignment.courseCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Section:</span>
              <span>{assignment.section}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Duty:</span>
              <span>{assignment.duty}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Day(s) Met:</span>
              <span>{assignment.daysMet}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Time:</span>
              <span>{assignment.time}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">TA Hours / Week:</span>
              <span>{assignment.hoursPerWeek}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Additional Tasks:</span>
              <span>{assignment.additionalTasks}</span>
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
} 