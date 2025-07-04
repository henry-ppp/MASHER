import AnalyticsSidebar from '@/components/ui/sidebar';
import Calendar from '@/components/Calendar';
import ProfileIcon from '@/components/ProfileButton';
import TaskToday from '@/components/ui/task-today';

export default function DashboardPage() {
  return (
    <div className="flex h-screen">
      <AnalyticsSidebar />
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <ProfileIcon />
        </header>
        <main className="flex-1 p-6 flex gap-6">
          <div className="flex-1">
            <Calendar />
          </div>
          <div className="w-80">
            <TaskToday />
          </div>
        </main>
      </div>
    </div>
  );
}
