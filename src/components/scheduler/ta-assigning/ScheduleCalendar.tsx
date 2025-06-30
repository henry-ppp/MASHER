import Calendar from "@/components/scheduler/ta-assigning/Calendar";

export default function ScheduleCalendar({ events }: { events: any[] }) {
  return <Calendar events={events} />;
}