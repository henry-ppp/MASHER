import CalendarWithEvents from '@/components/calendar/CalendarWithEvents';

export default function CalendarPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Course Calendar</h1>
        <CalendarWithEvents />
      </div>
    </div>
  );
} 