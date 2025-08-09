import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { courseMeetings } from '@/db/schema/academic';
import type { InferModel } from 'drizzle-orm';

type CourseMeeting = InferModel<typeof courseMeetings>;

interface CourseMeetingWithRelations extends CourseMeeting {
  offering: {
    course: {
      subject: string;
      number: string;
      title: string;
    };
    term: {
      code: string;
    };
    section: string;
  };
}

interface CourseMeetingTableProps {
  meetings: CourseMeetingWithRelations[];
  offerings: any[];
  onAdd: (meeting: Partial<CourseMeeting>) => void;
  onEdit: (meeting: CourseMeetingWithRelations) => void;
  onDelete: (meetingId: string) => void;
}

export default function CourseMeetingTable({ meetings, offerings, onAdd, onEdit, onDelete }: CourseMeetingTableProps) {
  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Course Offering</TableHead>
            <TableHead>Day</TableHead>
            <TableHead>Time</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {meetings.map((meeting) => (
            <TableRow key={meeting.id} className="hover:bg-gray-50 transition-colors">
              <TableCell className="font-medium">
                {meeting.offering.course.subject} {meeting.offering.course.number} - {meeting.offering.course.title}
                <br />
                <span className="text-sm text-gray-500">
                  {meeting.offering.term.code} - Section {meeting.offering.section}
                </span>
              </TableCell>
              <TableCell className="capitalize">{meeting.dayOfWeek}</TableCell>
              <TableCell>
                {formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(meeting)}
                    className="h-8 w-8 p-0 hover:bg-gray-100"
                    aria-label="Edit meeting"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(meeting.id)}
                    className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                    aria-label="Delete meeting"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
} 