import AnalyticsSidebar from '../components/analytics/sidebar';
import CourseTable from '../components/analytics/course-table';
import DownloadUploadButtons from '../components/analytics/download-upload';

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
            <DownloadUploadButtons />
          </div>
        </div>
      </main>
    </div>
  );
}
