import AnalyticsSidebar from '../components/analytics/AnalyticsSidebar';
import CourseTable from '../components/analytics/CourseTable';
import TaskToday from '../components/analytics/TaskToday';
// Update the import path below to match the actual file name and location, e.g.:
import CalendarWidget from '../components/analytics/CalendarWidget'; // <-- Change this if the file is named differently, e.g. CalendarWidget.tsx or calendar-widget.tsx

export default function AnalyticsPage() {
  return (
    <div className="flex h-screen">
      <AnalyticsSidebar />
      <main className="flex-1 flex flex-col p-6 bg-gray-50">
        <div className="flex gap-6">
          <div className="flex-1">
            <CourseTable />
          </div>
          <div className="w-96 flex flex-col gap-6">
            <CalendarWidget />
            <TaskToday />
          </div>
        </div>
      </main>
    </div>
  );
}