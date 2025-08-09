import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { useState } from 'react';
import { courses, terms, courseOfferings } from '@/db/schema/academic';
import { offeringStatusEnum } from '@/db/schema/enums';
import type { InferModel } from 'drizzle-orm';

type Course = InferModel<typeof courses>;
type Term = InferModel<typeof terms>;
type CourseOffering = InferModel<typeof courseOfferings>;
type OfferingStatus = typeof offeringStatusEnum.enumValues[number];

interface CourseOfferingWithRelations extends CourseOffering {
  course: Course;
  term: Term;
}

interface CourseOfferingTableProps {
  offerings: CourseOfferingWithRelations[];
  courses: Course[];
  terms: Term[];
  onAdd: (offering: Partial<CourseOffering>) => void;
  onEdit: (offering: CourseOfferingWithRelations) => void;
  onDelete: (offeringId: string) => void;
}

export default function CourseOfferingTable({ offerings, courses, terms, onAdd, onEdit, onDelete }: CourseOfferingTableProps) {
  const [confirmationDialog, setConfirmationDialog] = useState({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  const handleDelete = (offeringId: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Delete Course Offering',
      description: 'Are you sure you want to delete this offering? This action cannot be undone.',
      onConfirm: () => {
        onDelete(offeringId);
      },
    });
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Course</TableHead>
            <TableHead>Term</TableHead>
            <TableHead>Section</TableHead>
            <TableHead>Seats</TableHead>
            <TableHead>Start Date</TableHead>
            <TableHead>End Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {offerings.map((offering) => (
            <TableRow key={offering.id} className="hover:bg-gray-50 transition-colors">
              <TableCell className="font-medium">
                {offering.course.subject} {offering.course.number} - {offering.course.title}
              </TableCell>
              <TableCell>{offering.term.code}</TableCell>
              <TableCell>{offering.section}</TableCell>
              <TableCell>{offering.seats}</TableCell>
              <TableCell>{offering.startDate ? new Date(offering.startDate).toLocaleDateString() : '-'}</TableCell>
              <TableCell>{offering.endDate ? new Date(offering.endDate).toLocaleDateString() : '-'}</TableCell>
              <TableCell>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                  ${offering.status === 'open' ? 'bg-green-100 text-green-800' : ''}
                  ${offering.status === 'closed' ? 'bg-red-100 text-red-800' : ''}
                  ${offering.status === 'draft' ? 'bg-gray-100 text-gray-800' : ''}
                  ${offering.status === 'archived' ? 'bg-yellow-100 text-yellow-800' : ''}
                `}>
                  {offering.status}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(offering)}
                    className="h-8 w-8 p-0 hover:bg-gray-100"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(offering.id)}
                    className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmationDialog.open}
        onOpenChange={(open) => setConfirmationDialog(prev => ({ ...prev, open }))}
        title={confirmationDialog.title}
        description={confirmationDialog.description}
        onConfirm={confirmationDialog.onConfirm}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
} 