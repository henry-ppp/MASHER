import { TARoleBadge } from './TARole';

interface Course {
  id: number;
  courseCode: string;
  courseName: string;
  instructor: string;
  taRole: string;
  availability: string;
  status: string;
  canApply: boolean;
}

interface TACourseListProps {
  courses: Course[];
  onApply: (courseId: number) => void;
}

export const TACourseList = ({ courses, onApply }: TACourseListProps) => {
  return (
    <div className="bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-blue-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Course</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Instructor</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">TA Role</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Availability</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-900">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {courses.map((course) => (
              <tr key={course.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <div className="font-medium text-gray-900">{course.courseCode}</div>
                    <div className="text-sm text-gray-500">{course.courseName}</div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{course.instructor}</td>
                <td className="px-6 py-4">
                  <TARoleBadge role={course.taRole} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{course.availability}</td>
                <td className="px-6 py-4">
                </td>
                <td className="px-6 py-4">
                  {course.canApply ? (
                    <button
                      onClick={() => onApply(course.id)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
                    >
                      Apply
                    </button>
                  ) : (
                    <span className="text-gray-400 text-sm">Not Available</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};