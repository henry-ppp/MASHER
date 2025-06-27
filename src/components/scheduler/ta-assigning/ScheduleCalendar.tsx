import Calendar from "@/components/Calendar";

export default function ScheduleCalendar({ events }: { events: any[] }) {
  return <Calendar events={events} />;
} 